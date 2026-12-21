//! DLSS-G bidirectional distortion field for a pure rotation about the camera center.
//! Adapted from VODKA (`skuza-oss/vodka`, GPL-3.0-or-later) and `tomk134/vodka-fw`.
//! With zero translation, the two clip-to-clip rotation matrices (`target_to_rendered`
//! and `rendered_to_target`) give both normalized UV offset mappings directly at every
//! depth, with no depth SRV and no per-frame descriptor edits.

use std::mem::ManuallyDrop;

use windows::Win32::Graphics::Direct3D12::*;
use windows::Win32::Graphics::Dxgi::Common::*;
use windows::core::s;

use crate::host::{self, transition};

pub(crate) const REST: D3D12_RESOURCE_STATES = D3D12_RESOURCE_STATE_NON_PIXEL_SHADER_RESOURCE;
const FORMAT: DXGI_FORMAT = DXGI_FORMAT_R16G16B16A16_FLOAT;

// Streamline v2.14.16 ProgrammingGuideDLSS_G sections 5.1 and 5.4 specify
// signed offsets in normalized UV space.
const SOURCE: &str = r#"
cbuffer Constants : register(b0) {
    row_major float4x4 target_to_rendered;
    row_major float4x4 rendered_to_target;
    uint2 size;
    uint identity;
    uint padding;
};
RWTexture2D<float4> field : register(u0);

float2 offsetUV(float4 clip, float2 uv) {
    return (clip.xy / clip.w) * float2(0.5, -0.5) + 0.5 - uv;
}

[numthreads(8, 8, 1)]
void main(uint3 id : SV_DispatchThreadID) {
    if (id.x >= size.x || id.y >= size.y) return;
    if (identity != 0u) {
        field[id.xy] = float4(0.0, 0.0, 0.0, 0.0);
        return;
    }
    float2 uv = (float2(id.xy) + 0.5) / float2(size);
    float4 clip = float4(uv.x * 2.0 - 1.0, 1.0 - uv.y * 2.0, 0.0, 1.0);
    float2 rg = offsetUV(mul(clip, target_to_rendered), uv);
    float2 ba = offsetUV(mul(clip, rendered_to_target), uv);
    field[id.xy] = float4(rg, ba);
}
"#;

#[repr(C)]
struct Constants {
    target_to_rendered: [f32; 16],
    rendered_to_target: [f32; 16],
    size: [u32; 2],
    identity: u32,
    padding: u32,
}

const WORDS: u32 = (size_of::<Constants>() / 4) as u32;

fn matrix_safe_for_fp16(m: &[f32; 16]) -> bool {
    if !m.iter().all(|v| v.is_finite()) {
        return false;
    }
    // `w` is affine over the screen; checking the 4 NDC corners catches poles and FP16 overflow.
    for x in [-1.0_f32, 1.0] {
        for y in [-1.0_f32, 1.0] {
            let component = |i: usize| x * m[i] + y * m[i + 4] + m[i + 12];
            let w = component(3);
            if !w.is_finite()
                || w <= 1e-6
                || ![0, 1].into_iter().all(|i| (component(i) / w).abs() <= 65504.0)
            {
                return false;
            }
        }
    }
    true
}

fn field_size(window: [u32; 2]) -> Option<[u32; 2]> {
    window
        .iter()
        .all(|n| (1..=D3D12_REQ_TEXTURE2D_U_OR_V_DIMENSION).contains(n))
        .then(|| window.map(|n| n.div_ceil(2)))
}

#[derive(Clone)]
pub(crate) struct Field {
    pub(crate) texture: ID3D12Resource,
    pub(crate) size: [u32; 2],
    heap: ID3D12DescriptorHeap,
    root: ID3D12RootSignature,
    pipeline: ID3D12PipelineState,
}

impl Field {
    pub(crate) fn ensure(
        slot: &mut Option<Self>,
        device: &ID3D12Device,
        window: [u32; 2],
    ) -> Result<(), String> {
        let size = field_size(window).ok_or_else(|| format!("invalid window {window:?}"))?;
        if slot.as_ref().is_some_and(|field| field.size == size) {
            return Ok(());
        }
        *slot = Some(Self::new(device, size)?);
        Ok(())
    }

    fn new(device: &ID3D12Device, size: [u32; 2]) -> Result<Self, String> {
        let mut support = D3D12_FEATURE_DATA_FORMAT_SUPPORT {
            Format: FORMAT,
            ..Default::default()
        };
        // SAFETY: output buffer matches the requested D3D12 feature query size.
        unsafe {
            device.CheckFeatureSupport(
                D3D12_FEATURE_FORMAT_SUPPORT,
                (&raw mut support).cast(),
                size_of_val(&support) as u32,
            )
        }
        .map_err(|e| format!("query RGBA16F support: {e}"))?;
        if !support.Support1.contains(
            D3D12_FORMAT_SUPPORT1_TEXTURE2D
                | D3D12_FORMAT_SUPPORT1_SHADER_LOAD
                | D3D12_FORMAT_SUPPORT1_SHADER_SAMPLE
                | D3D12_FORMAT_SUPPORT1_TYPED_UNORDERED_ACCESS_VIEW,
        ) || !support.Support2.contains(D3D12_FORMAT_SUPPORT2_UAV_TYPED_STORE)
        {
            return Err("RGBA16F field sampling or typed stores unsupported".into());
        }

        let range = D3D12_DESCRIPTOR_RANGE {
            RangeType: D3D12_DESCRIPTOR_RANGE_TYPE_UAV,
            NumDescriptors: 1,
            ..Default::default()
        };
        let table = D3D12_ROOT_PARAMETER {
            ParameterType: D3D12_ROOT_PARAMETER_TYPE_DESCRIPTOR_TABLE,
            Anonymous: D3D12_ROOT_PARAMETER_0 {
                DescriptorTable: D3D12_ROOT_DESCRIPTOR_TABLE {
                    NumDescriptorRanges: 1,
                    pDescriptorRanges: &range,
                },
            },
            ShaderVisibility: D3D12_SHADER_VISIBILITY_ALL,
        };
        let params = [host::root_param_constants(0, WORDS), table];
        let desc = D3D12_ROOT_SIGNATURE_DESC {
            NumParameters: params.len() as u32,
            pParameters: params.as_ptr(),
            ..Default::default()
        };
        // SAFETY: root signature descriptor and bytecode live through the D3D12 calls.
        let (root, pipeline) = unsafe {
            let mut blob = None;
            D3D12SerializeRootSignature(&desc, D3D_ROOT_SIGNATURE_VERSION_1, &mut blob, None)
                .map_err(|e| format!("field root signature serialize: {e}"))?;
            let blob = blob.ok_or("missing field root signature blob")?;
            let bytes = std::slice::from_raw_parts(
                blob.GetBufferPointer().cast::<u8>(),
                blob.GetBufferSize(),
            );
            let root: ID3D12RootSignature = device
                .CreateRootSignature(0, bytes)
                .map_err(|e| format!("field root signature: {e}"))?;
            let code = host::compile(SOURCE, s!("main"), s!("cs_5_1"))
                .map_err(|e| format!("field shader: {e}"))?;
            let pso_desc = D3D12_COMPUTE_PIPELINE_STATE_DESC {
                pRootSignature: ManuallyDrop::new(Some(root.clone())),
                CS: D3D12_SHADER_BYTECODE {
                    pShaderBytecode: code.as_ptr().cast(),
                    BytecodeLength: code.len(),
                },
                ..Default::default()
            };
            let pipeline = device.CreateComputePipelineState(&pso_desc);
            drop(ManuallyDrop::into_inner(pso_desc.pRootSignature));
            let pipeline = pipeline.map_err(|e| format!("field pipeline: {e}"))?;
            (root, pipeline)
        };

        let props = D3D12_HEAP_PROPERTIES {
            Type: D3D12_HEAP_TYPE_DEFAULT,
            ..Default::default()
        };
        let tex_desc = D3D12_RESOURCE_DESC {
            Dimension: D3D12_RESOURCE_DIMENSION_TEXTURE2D,
            Width: u64::from(size[0]),
            Height: size[1],
            DepthOrArraySize: 1,
            MipLevels: 1,
            Format: FORMAT,
            SampleDesc: DXGI_SAMPLE_DESC { Count: 1, Quality: 0 },
            Flags: D3D12_RESOURCE_FLAG_ALLOW_UNORDERED_ACCESS,
            ..Default::default()
        };
        let mut texture: Option<ID3D12Resource> = None;
        // SAFETY: single-sampled RGBA16F texture with private shader-visible UAV descriptor heap.
        unsafe {
            device
                .CreateCommittedResource(
                    &props,
                    D3D12_HEAP_FLAG_NONE,
                    &tex_desc,
                    REST,
                    None,
                    &mut texture,
                )
                .map_err(|e| format!("field texture {size:?}: {e}"))?;
            let texture = texture.ok_or("missing field texture")?;
            let heap: ID3D12DescriptorHeap = device
                .CreateDescriptorHeap(&D3D12_DESCRIPTOR_HEAP_DESC {
                    Type: D3D12_DESCRIPTOR_HEAP_TYPE_CBV_SRV_UAV,
                    NumDescriptors: 1,
                    Flags: D3D12_DESCRIPTOR_HEAP_FLAG_SHADER_VISIBLE,
                    NodeMask: 0,
                })
                .map_err(|e| format!("field descriptor heap: {e}"))?;
            let uav = D3D12_UNORDERED_ACCESS_VIEW_DESC {
                Format: FORMAT,
                ViewDimension: D3D12_UAV_DIMENSION_TEXTURE2D,
                Anonymous: D3D12_UAV_DIMENSION_TEXTURE2D_UAV_DEFAULT(),
            };
            device.CreateUnorderedAccessView(
                &texture,
                None,
                Some(&uav),
                heap.GetCPUDescriptorHandleForHeapStart(),
            );
            Ok(Self { texture, size, heap, root, pipeline })
        }
    }

fn flatten4x4(m: [[f32; 4]; 4]) -> [f32; 16] {
    [
        m[0][0], m[0][1], m[0][2], m[0][3],
        m[1][0], m[1][1], m[1][2], m[1][3],
        m[2][0], m[2][1], m[2][2], m[2][3],
        m[3][0], m[3][1], m[3][2], m[3][3],
    ]
}

    pub(crate) fn record_matrices(
        &self,
        list: &ID3D12GraphicsCommandList,
        target_to_rendered: [[f32; 4]; 4],
        rendered_to_target: [[f32; 4]; 4],
        identity: bool,
    ) -> bool {
        let target_to_rendered = Self::flatten4x4(target_to_rendered);
        let rendered_to_target = Self::flatten4x4(rendered_to_target);
        if !identity && (!matrix_safe_for_fp16(&target_to_rendered) || !matrix_safe_for_fp16(&rendered_to_target)) {
            return false;
        }
        let c = Constants {
            target_to_rendered,
            rendered_to_target,
            size: self.size,
            identity: u32::from(identity),
            padding: 0,
        };
        // SAFETY: `self.texture` starts and ends in `REST`, `self.heap` holds its UAV at slot 0.
        unsafe {
            list.ResourceBarrier(&[transition(&self.texture, REST, D3D12_RESOURCE_STATE_UNORDERED_ACCESS)]);
            list.SetComputeRootSignature(&self.root);
            list.SetPipelineState(&self.pipeline);
            list.SetDescriptorHeaps(&[Some(self.heap.clone())]);
            list.SetComputeRoot32BitConstants(0, WORDS, (&raw const c).cast(), 0);
            list.SetComputeRootDescriptorTable(1, self.heap.GetGPUDescriptorHandleForHeapStart());
            list.Dispatch(self.size[0].div_ceil(8), self.size[1].div_ceil(8), 1);
            list.ResourceBarrier(&[transition(&self.texture, D3D12_RESOURCE_STATE_UNORDERED_ACCESS, REST)]);
        }
        true
    }
}

#[allow(non_snake_case)]
fn D3D12_UAV_DIMENSION_TEXTURE2D_UAV_DEFAULT() -> D3D12_UNORDERED_ACCESS_VIEW_DESC_0 {
    D3D12_UNORDERED_ACCESS_VIEW_DESC_0 {
        Texture2D: D3D12_TEX2D_UAV::default(),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn field_size_halves_with_ceil_and_rejects_zero() {
        assert_eq!(field_size([3840, 2160]), Some([1920, 1080]));
        assert_eq!(field_size([1921, 1081]), Some([961, 541]));
        assert_eq!(field_size([0, 1080]), None);
    }

    #[test]
    fn fp16_matrix_check_accepts_identity_and_rejects_nan_or_zero_w() {
        let id = [
            1.0, 0.0, 0.0, 0.0,
            0.0, 1.0, 0.0, 0.0,
            0.0, 0.0, 1.0, 0.0,
            0.0, 0.0, 0.0, 1.0,
        ];
        assert!(matrix_safe_for_fp16(&id));
        let mut bad_w = id;
        bad_w[15] = 0.0;
        assert!(!matrix_safe_for_fp16(&bad_w));
        let mut nan_m = id;
        nan_m[0] = f32::NAN;
        assert!(!matrix_safe_for_fp16(&nan_m));
    }

    #[test]
    #[cfg(windows)]
    fn d3dcompile_accepts_rotation_field_shader() {
        assert!(host::compile(SOURCE, s!("main"), s!("cs_5_1")).is_ok());
    }
}
