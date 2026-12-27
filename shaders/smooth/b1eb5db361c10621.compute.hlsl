// b1eb5db361c10621, the filter of the local lights' ray-traced shadows, with softer edges: Smooth lamp shadows
// (`shadow_smoothing`). Vodka Continued's own form of shaders/replace/b1eb5db361c10621.compute.hlsl, which runs with the
// setting off and says what the console's program does, its inputs and its atlases. The start is that file's.
//
// The console takes eight taps, turned by a pattern that repeats every 3 pixels, and for some pixels eight more inside
// their own 8 x 8 tile. With one ray a pixel that leaves grain, and the pattern shows in it. Here:
// - up to 49 taps lie evenly over the same radius and count less the further out they are;
// - the radius is two pixels at least;
// - a tap counts where its depth lies on the plane of the pixel, so a floor seen at an angle keeps its taps.
// Its sibling for every second column (c07823591d4c66c0) has no such form.
//
// The compiled file beside it is part of the program (larp-gpu, shader_replace.rs). README.md says how to make it.
#include "../replace/shadow_atlas_byte.hlsli"

static uint _167;

ByteAddressBuffer table_lists : register(t252, space1);
ByteAddressBuffer view_shifts : register(t253, space1);
cbuffer UserData : register(b0, space0) { uint4 ud[2]; };

ByteAddressBuffer heap_ByteAddressBuffer(uint i) { ByteAddressBuffer r = ResourceDescriptorHeap[i]; return r; }
RWByteAddressBuffer heap_RWByteAddressBuffer(uint i) { RWByteAddressBuffer r = ResourceDescriptorHeap[i]; return r; }
Texture2D<float4> heap_Texture2D_float4(uint i) { Texture2D<float4> r = ResourceDescriptorHeap[i]; return r; }
RWTexture2D<float4> heap_RWTexture2D_float4(uint i) { RWTexture2D<float4> r = ResourceDescriptorHeap[i]; return r; }

static uint3 gl_WorkGroupID;
static uint gl_LocalInvocationIndex;
// PR #310: 3x3 neighbour cell LDS cache for the 8x8 pixel workgroup.
// All 64 lanes share the same base cell (_177, _181), so every dense 5x5 / 9x9
// tap (and nearby wide taps) reads cell metadata directly from groupshared
// memory instead of re-fetching 5 descriptor-heap textures per tap.
groupshared uint g_cell_place[9];
groupshared uint g_cell_tile_x[9];
groupshared uint g_cell_tile_y[9];
groupshared float g_cell_flat_tap[9];
groupshared float g_cell_flat_age[9];
groupshared uint g_cell_flat_override[9];
// 16x16 screen-space depth tile (8x8 workgroup + 4-pixel halo on all sides).
// Covers 100% of plane-slope lookups and 100% of dense 5x5 / 9x9 depth taps.
groupshared float g_depth[256];
struct SPIRV_Cross_Input
{
    uint3 gl_WorkGroupID : SV_GroupID;
    uint gl_LocalInvocationIndex : SV_GroupIndex;
};

void comp_main()
{
    uint4 _55 = ud[1u];
    // The console lane: the group is one console wave of 64 (numthreads 64), its lanes the threads in
    // order; v0 = lane % 8, v1 = (lane / 8) % 8, as the translation numbers them.
    uint _76 = gl_LocalInvocationIndex;
    uint _73 = _76 % 8u;
    uint _78 = (_76 / 8u) % 8u;
    uint _79 = _55.y;
    // Each entry of table 1's list read once (the list does not change within a dispatch: larp-gpu
    // draw.rs, table_lists): tl_<table>_<byte offset of the descriptor>.
    uint tl_1_0 = table_lists.Load((_79 >> 5u) << 2u);
    uint tl_1_32 = table_lists.Load(((_79 + 32u) >> 5u) << 2u);
    uint tl_1_64 = table_lists.Load(((_79 + 64u) >> 5u) << 2u);
    uint tl_1_96 = table_lists.Load(((_79 + 96u) >> 5u) << 2u);
    uint tl_1_128 = table_lists.Load(((_79 + 128u) >> 5u) << 2u);
    uint tl_1_160 = table_lists.Load(((_79 + 160u) >> 5u) << 2u);
    uint tl_1_192 = table_lists.Load(((_79 + 192u) >> 5u) << 2u);
    uint tl_1_224 = table_lists.Load(((_79 + 224u) >> 5u) << 2u);
    uint tl_1_256 = table_lists.Load(((_79 + 256u) >> 5u) << 2u);
    uint tl_1_288 = table_lists.Load(((_79 + 288u) >> 5u) << 2u);
    uint tl_1_320 = table_lists.Load(((_79 + 320u) >> 5u) << 2u);
    uint _82 = ((gl_WorkGroupID.x + _55.w) + (_73 >> 3u)) * 12u;
    uint _97 = tl_1_256;
    uint _112 = ((_97 >> 31u) != 0u) ? (_97 << 4u) : view_shifts.Load(min(_97, 2097151u) << 2u);
    uint _113 = _82 + _112;
    uint _116 = min(_97, 999999u);
    uint _121 = min(((_113 < _112) ? _82 : _113), 2147483584u) >> 2u;
    uint _123 = heap_RWByteAddressBuffer(_116).Load<uint>(_121 * 4 + 0);
    uint _126 = heap_RWByteAddressBuffer(_116).Load<uint>((_121 + 1u) * 4 + 0);
    float2 _130 = asfloat(uint2(_123, _126));
    uint _132 = asuint(_130.x);
    uint _134 = asuint(_130.y);
    uint _135 = _55.x;
    // Each entry of table 0's list read once (the list does not change within a dispatch: larp-gpu
    // draw.rs, table_lists): tl_<table>_<byte offset of the descriptor>.
    uint tl_0_768 = table_lists.Load(((_135 + 768u) >> 5u) << 2u);
    uint tl_0_3520 = table_lists.Load(((_135 + 3520u) >> 5u) << 2u);
    uint tl_0_4672 = table_lists.Load(((_135 + 4672u) >> 5u) << 2u);
    uint tl_0_5696 = table_lists.Load(((_135 + 5696u) >> 5u) << 2u);
    uint _145 = tl_0_5696;
    bool _147 = (_145 >> 31u) != 0u;
    uint _151 = _147 ? (_145 << 4u) : 0u;
    uint _152 = min((_147 ? 606783u : _145), 999999u);
    uint _162 = asuint(asfloat(heap_ByteAddressBuffer(_152).Load<uint>((min((_151 + 80u), 2147483584u) >> 2u) * 4 + 0)));
    uint _175 = asuint(asfloat(uint3(_167, _167, heap_ByteAddressBuffer(_152).Load<uint>(((min((_151 + 128u), 2147483584u) >> 2u) + 2u) * 4 + 0))).z);
    uint _177 = _132 & 16383u;
    uint _181 = (_132 >> 14u) & 1023u;
    uint _201 = asuint(heap_Texture2D_float4(min(tl_1_192, 999999u)).Load(int3(uint2(_177, _181), 0u)).x);
    uint _235 = asuint(heap_Texture2D_float4(min(tl_1_96, 999999u)).Load(int3(uint2(_177, _181), 0u)).x);
    float _270 = 1.0f / float(_162);
    float _272 = 4294966784.0f * _270;
    uint _278 = uint((_270 == 0.0f) ? 0.0f : _272);
    uint _279 = 7u & _73;
    uint _293 = (4u & (~(_175 << 2u))) + 4u;
    uint _294 = 4294967040u + _201;
    bool _297 = 256u > _235;
    uint64_t _299 = uint64_t(_278 + uint((uint64_t(_278) * uint64_t((-_162) * _278)) >> 32ull));
    uint _302 = uint((uint64_t(_294) * _299) >> 32ull);
    uint _306 = _294 - (_302 * _162);
    bool _307 = _162 <= _306;
    uint _309 = _307 ? (1u + _302) : _302;
    uint _313 = (_162 <= (_307 ? (_306 - _162) : _306)) ? (1u + _309) : _309;
    bool _319 = 1u == (1u & (asuint(heap_Texture2D_float4(min(tl_1_64, 999999u)).Load(int3(uint2(_177, _181), 0u)).x) >> 2u));
    uint _323 = ((_134 << 3u) & 524280u) | _279;
    uint _326 = (((_134 >> 16u) & 65535u) << 3u) + _78;
    uint _327 = _313 << 3u;
    uint _328 = _293 * (_294 - (_313 * _162));
    bool _329 = 4294967295u != _201;
    uint _335 = _76 & 63u;
    float _363 = 1.0f / asfloat(((1u & _175) == 1u) ? 1097859072u : 1132396544u);
    uint _364 = asuint(_363);
    float _366 = asfloat(_329 ? asuint(float(_201)) : _313);
    float _367 = asfloat(_329 ? _364 : 0u);
    float _368 = _366 * _367;
    uint _418;
    uint _419;
    uint _420;
    if (_329 ? (!(255u < _201)) : true)
    {
        _418 = _329 ? asuint(((_366 == 0.0f) || (_367 == 0.0f)) ? 0.0f : _368) : 0u;
        _419 = _201;
        _420 = _329 ? asuint(float(_329 ? asuint(heap_Texture2D_float4(min(tl_1_32, 999999u)).Load(int3(uint2(_177, _181), 0u)).x) : 0u)) : 0u;
    }
    else
    {
        uint _400 = asuint(heap_Texture2D_float4(min(tl_1_128, 999999u)).Load(int3(uint2(_328 + _279, _327 + _78), 0u)).x);
        float _405 = float((_400 >> 2u) & 255u);
        float _409 = 0.01587301678955554962158203125f * _405;
        float _412 = (_405 == 0.0f) ? 0.0f : _409;
        float _414 = _412 * _412;
        _418 = asuint(_414);
        _419 = asuint(_412);
        _420 = asuint(float((_400 & 3u) & 255u));
    }
    bool _421 = _297 && _319;
    uint _423 = asuint(float(_235));
    float _426 = asfloat(_421 ? _423 : _419);
    float _427 = asfloat(_421 ? _364 : _418);
    float _428 = _426 * _427;
    uint _434 = _421 ? asuint(((_426 == 0.0f) || (_427 == 0.0f)) ? 0.0f : _428) : _418;
    uint _444 = tl_0_768;
    bool _446 = (_444 >> 31u) != 0u;
    uint _449 = min((_446 ? 606783u : _444), 999999u);
    uint _459 = _446 ? (_444 << 4u) : view_shifts.Load(min(_444, 2097151u) << 2u);
    uint _460 = 1532u + _459;
    uint _470 = 1536u + _459;
    uint _482 = _421 ? asuint(float(asuint(heap_Texture2D_float4(min(tl_1_224, 999999u)).Load(int3(uint2(_177, _181), 0u)).x))) : _420;
    float _483 = asfloat(_482);
    uint _484 = uint(_483);
    float _486 = float(asuint(asfloat(heap_ByteAddressBuffer(_449).Load<uint>((min(((_460 < _459) ? 1532u : _460), 2147483584u) >> 2u) * 4 + 0))) + _323);
    float _487 = 0.3333333432674407958984375f * _486;
    float _490 = (_486 == 0.0f) ? 0.0f : _487;
    float _491 = frac(_490);
    float _493 = (_491 >= 1.0f) ? 0.999999940395355224609375f : _491;
    float _495 = (-0.0f) - _490;
    float _498 = (-0.0f) - _493;
    float _499 = (_490 >= _495) ? _493 : _498;
    float _501 = 3.0f * _499;
    float _505 = float(asuint(asfloat(heap_ByteAddressBuffer(_449).Load<uint>((min(((_470 < _459) ? 1536u : _470), 2147483584u) >> 2u) * 4 + 0))) + _326);
    float _506 = 0.3333333432674407958984375f * _505;
    float _508 = (_505 == 0.0f) ? 0.0f : _506;
    float _509 = frac(_508);
    float _511 = (_509 >= 1.0f) ? 0.999999940395355224609375f : _509;
    float _512 = (-0.0f) - _508;
    float _514 = (-0.0f) - _511;
    uint _518 = uint(int(mad(9.0f, (_508 >= _512) ? _511 : _514, (_499 == 0.0f) ? 0.0f : _501)));
    bool _519 = 0u != _518;
    float _537 = asfloat(_519 ? asuint(float((_519 ? ((407331666u >> ((_519 ? (28u & (_519 ? ((_518 << 2u) + 28u) : 1063675494u)) : 1063675494u) & 31u)) & 15u) : 1063675494u) & 255u)) : 1063675494u);
    float _538 = 0.100000001490116119384765625f * _537;
    float _544 = float(int(asuint(heap_Texture2D_float4(min(tl_1_160, 999999u)).Load(int3(uint2(_177, _181), 0u)).x)));
    uint _545 = asuint(_544);
    float _548 = mad(asfloat(_519 ? asuint((_537 == 0.0f) ? 0.0f : _538) : 1063675494u), 1.111111164093017578125f, 0.0555555559694766998291015625f);
    float4 _564 = heap_Texture2D_float4(min(tl_0_4672, 999999u)).Load(int3(uint2(_323, _326), 0u));
    float _566 = _564.y;
    float _567 = _564.z;
    float _568 = _564.w;
    uint _578 = tl_1_320;
    bool _580 = (_578 >> 31u) != 0u;
    uint _583 = _580 ? (_578 << 4u) : 0u;
    uint _584 = min((_580 ? 606783u : _578), 999999u);
    uint _588 = min((_583 + 128u), 2147483584u) >> 2u;
    float3 _598 = asfloat(uint3(heap_ByteAddressBuffer(_584).Load<uint>(_588 * 4 + 0), heap_ByteAddressBuffer(_584).Load<uint>((_588 + 1u) * 4 + 0), heap_ByteAddressBuffer(_584).Load<uint>((_588 + 2u) * 4 + 0)));
    float _600 = _598.y;
    uint _605 = min((_583 + 144u), 2147483584u) >> 2u;
    float3 _615 = asfloat(uint3(heap_ByteAddressBuffer(_584).Load<uint>(_605 * 4 + 0), heap_ByteAddressBuffer(_584).Load<uint>((_605 + 1u) * 4 + 0), heap_ByteAddressBuffer(_584).Load<uint>((_605 + 2u) * 4 + 0)));
    float _617 = _615.y;
    float _619 = 255.0f * _566;
    float _623 = 255.0f * _567;
    float _626 = 255.0f * _568;
    uint _633 = (uint((_567 == 0.0f) ? 0.0f : _623) << 8u) | uint((_566 == 0.0f) ? 0.0f : _619);
    float _642 = mad(0.0004884005174972116947174072265625f, float(4095u & _633), -1.0f);
    float _645 = mad(0.0004884005174972116947174072265625f, float((((uint((_568 == 0.0f) ? 0.0f : _626) << 16u) | _633) >> 12u) & 4095u), -1.0f);
    float _647 = 1.0f - abs(_642);
    float _650 = _647 - abs(_645);
    float _651 = (-0.0f) - _650;
    float _658 = clamp(_651, 0.0f, 1.0f);
    float _659 = (-0.0f) - _658;
    float _662 = ((0.0f <= _645) ? _659 : _658) + _645;
    bool _664 = 0u == _484;
    float _665 = _662 * _662;
    bool _666 = _662 == 0.0f;
    float _668 = ((0.0f <= _642) ? _659 : _658) + _642;
    float _669 = 0.636619746685028076171875f * _544;
    float _672 = (_544 == 0.0f) ? 0.0f : _669;
    float _675 = rsqrt(mad(_650, _650, mad(_668, _668, _665)));
    float _676 = _662 * _675;
    bool _677 = _675 == 0.0f;
    float _679 = (_666 || _677) ? 0.0f : _676;
    float _680 = _668 * _675;
    float _683 = ((_668 == 0.0f) || _677) ? 0.0f : _680;
    float _684 = _675 * _650;
    float _687 = (_677 || (_650 == 0.0f)) ? 0.0f : _684;
    float _688 = _600 * _679;
    bool _690 = _679 == 0.0f;
    float _693 = _617 * _679;
    float _701 = abs(mad(_598.z, _687, mad(_598.x, _683, ((_600 == 0.0f) || _690) ? 0.0f : _688)));
    float _702 = 1.0f - _701;
    float _703 = abs(mad(_615.z, _687, mad(_615.x, _683, ((_617 == 0.0f) || _690) ? 0.0f : _693)));
    float _704 = 1.0f - _703;
    float _705 = _701 * _701;
    bool _706 = _701 == 0.0f;
    float _707 = _705;
    float _711 = _703 * _703;
    bool _712 = _703 == 0.0f;
    float _713 = _711;
    float _715 = sqrt(_702);
    float _716 = 0.0187292993068695068359375f * _701;
    float _721 = 0.0187292993068695068359375f * _703;
    float _724 = sqrt(_704);
    float _725 = (-0.0f) - (_706 ? 0.0f : _716);
    float _726 = mad(_725, _707, mad(0.074261002242565155029296875f, _707, mad(-0.212114393711090087890625f, _701, 1.570728778839111328125f)));
    float _727 = (-0.0f) - (_712 ? 0.0f : _721);
    float _728 = mad(_727, _713, mad(0.074261002242565155029296875f, _713, mad(-0.212114393711090087890625f, _703, 1.570728778839111328125f)));
    float _729 = _672 * _715;
    bool _730 = _672 == 0.0f;
    float _733 = (_730 || (_715 == 0.0f)) ? 0.0f : _729;
    float _734 = 0.15915493667125701904296875f * _548;
    float _738 = _672 * _724;
    float _741 = (_730 || (_724 == 0.0f)) ? 0.0f : _738;
    float _742 = _733 * _726;
    float _747 = (-0.0f) - _733;
    float _750 = _741 * _728;
    float _755 = (-0.0f) - _741;
    float _757 = mad(0.25f, mad(_726, _747, _544), ((_733 == 0.0f) || (_726 == 0.0f)) ? 0.0f : _742);
    uint _759 = asuint(_757);
    float _760 = (-0.0f) - trunc((_548 == 0.0f) ? 0.0f : _734);
    float _761 = mad(_548, 0.15915493667125701904296875f, _760);
    float _762 = mad(0.25f, mad(_728, _755, _544), ((_741 == 0.0f) || (_728 == 0.0f)) ? 0.0f : _750);
    uint _763 = asuint(_762);
    float _765 = _761 - round(_761);
    float _767 = (_761 == 0.0f) ? _761 : _765;
    float _768 = _767 * 6.283185482025146484375f;
    float _771 = abs(_767);
    float _773 = (_771 == 0.25f) ? 0.0f : cos(_768);
    uint _774 = asuint(_773);
    float _781 = (((_759 | _763) & 2147483647u) == 0u) ? asfloat(_759 & _763) : max(_757, _762);
    float _786 = (_771 == 0.5f) ? 0.0f : sin(_768);
    uint _787 = asuint(_786);
    float _788 = float(_484);
    uint _789 = asuint(_788);
    bool _790 = 3.0f < _781;
    bool _792 = _664 ? false : (!_790);
    float _794 = _757 * _757;
    bool _795 = _757 == 0.0f;
    uint _797 = asuint(_794);
    float _799 = _762 * _762;
    bool _800 = _762 == 0.0f;
    uint _802 = asuint(_799);
    float _805 = asfloat(_792 ? _797 : _484);
    float _806 = (-1.082021236419677734375f) * _805;
    float _812 = asfloat(_792 ? _802 : 1065353216u);
    float _813 = (-1.082021236419677734375f) * _812;
    float _827 = 1.0f - asfloat(_792 ? asuint(exp2(asfloat(_792 ? asuint((_805 == 0.0f) ? 0.0f : _806) : _484))) : _484);
    uint _829 = _792 ? asuint(_827) : _484;
    float _831 = 1.0f - asfloat(_792 ? asuint(exp2(asfloat(_792 ? asuint((_812 == 0.0f) ? 0.0f : _813) : 1065353216u))) : 1065353216u);
    uint _833 = _792 ? asuint(_831) : 1065353216u;
    float _848 = asfloat(_792 ? asuint(((_833 & 2147483647u) == 0u) ? 0.0f : max(0.0f, asfloat(_833))) : 1065353216u);
    float _849 = asfloat(_792 ? asuint(((_829 & 2147483647u) == 0u) ? 0.0f : max(0.0f, asfloat(_829))) : _484);
    float _850 = _848 * _849;
    uint _856 = _792 ? asuint(((_848 == 0.0f) || (_849 == 0.0f)) ? 0.0f : _850) : 1065353216u;
    float4 _870 = heap_Texture2D_float4(min(tl_0_3520, 999999u)).Load(int3(uint2(_323, _326), 0u));
    float _872 = _870.x;
    uint _873 = asuint(_872);
    uint _881 = tl_1_0;
    bool _883 = (_881 >> 31u) != 0u;
    uint _886 = min((_883 ? 606783u : _881), 999999u);
    uint _896 = _883 ? (_881 << 4u) : view_shifts.Load(min(_881, 2097151u) << 2u);
    uint _897 = 8u + _896;
    uint _905 = 12u + _896;
    uint _913 = uint(_544);
    float _914 = asfloat(heap_ByteAddressBuffer(_886).Load<uint>((min(((_905 < _896) ? 12u : _905), 2147483584u) >> 2u) * 4 + 0)) + 1.0f;
    float _915 = _914 - _872;
    float _916 = 1.0f / _915;
    float _917 = abs(asfloat(heap_ByteAddressBuffer(_886).Load<uint>((min(((_897 < _896) ? 8u : _897), 2147483584u) >> 2u) * 4 + 0)));
    float _918 = abs(_916);
    float _919 = _917 * _918;
    bool _920 = _917 == 0.0f;
    float _923 = (_920 || (_918 == 0.0f)) ? 0.0f : _919;
    uint _924 = asuint(_923);
    bool _925 = 0u == _913;
    bool _927 = _297 && (_319 && _925);
    uint _928 = _927 ? _423 : _323;
    float _930 = asfloat(_928);
    float _931 = asfloat(_927 ? _364 : _434);
    float _932 = _930 * _931;
    uint _938 = _927 ? asuint(((_930 == 0.0f) || (_931 == 0.0f)) ? 0.0f : _932) : _434;
    float _943 = 0.5f + _483;
    uint _951 = _938 & 2147483647u;
    uint _952 = _951 - 939524096u;
    uint _959 = ((_952 + 4095u) + ((_952 >> 13u) & 1u)) >> 13u;
    uint _966 = _951 >> 23u;
    uint _968 = 126u - _966;
    uint _971 = (_968 > 31u) ? 31u : _968;
    uint _977 = (_966 == 0u) ? 0u : ((_951 & 8388607u) | 8388608u);
    uint _978 = _977 >> _971;
    uint _979 = _971 - 1u;
    uint _1008 = _924 & 2147483647u;
    uint _1009 = _1008 - 939524096u;
    uint _1014 = ((_1009 + 4095u) + ((_1009 >> 13u) & 1u)) >> 13u;
    uint _1019 = _1008 >> 23u;
    uint _1020 = 126u - _1019;
    uint _1022 = (_1020 > 31u) ? 31u : _1020;
    uint _1026 = (_1019 == 0u) ? 0u : ((_1008 & 8388607u) | 8388608u);
    uint _1027 = _1026 >> _1022;
    uint _1028 = _1022 - 1u;
    uint _1050 = ((((_1008 > 2139095040u) ? (((_1008 >> 13u) & 1023u) | 32256u) : ((_1008 < 947912704u) ? (_1027 + (((_1026 >> _1028) & 1u) & (uint((_1026 & ((1u << _1028) - 1u)) != 0u) | (_1027 & 1u)))) : ((_1008 == 2139095040u) ? 31744u : ((_1014 >= 31744u) ? 31744u : _1014)))) | ((_924 >> 16u) & 32768u)) & 65535u) << 16u;
    uint _1052 = _925 ? (((_925 ? ((_938 & 4294901760u) | ((((_951 > 2139095040u) ? (((_951 >> 13u) & 1023u) | 32256u) : ((_951 < 947912704u) ? (_978 + (((_977 >> _979) & 1u) & (uint((_977 & ((1u << _979) - 1u)) != 0u) | (_978 & 1u)))) : ((_951 == 2139095040u) ? 31744u : ((_959 >= 31744u) ? 31744u : _959)))) | ((_938 >> 16u) & 32768u)) & 65535u)) : _938) & 65535u) | _1050) : _938;
    uint _1055 = _925 ? uint(asfloat(_925 ? asuint(_943) : _177)) : _177;
    uint _1068 = lit_byte(((_925 ? uint(asfloat(_925 ? asuint(mad(63.0f, asfloat(_925 ? asuint(sqrt(asfloat(_938))) : _928), 0.5f)) : _928)) : _928) << 2u) | (_925 ? ((3u < _1055) ? 3u : _1055) : _177));
    uint _1069 = _925 ? _1068 : _73;
    uint _1072 = _925 ? ((_78 + (_925 ? (_73 << 3u) : _482)) << 2u) : _928;
    uint _1074 = _925 ? (_327 + _78) : _482;
    uint _1076 = _925 ? (_328 + _279) : _177;
    uint _1077 = _925 ? _1068 : _327;
    uint _1078 = _925 ? _1068 : _279;
    uint _1079 = _925 ? _1068 : _78;
    if (_925)
    {
        heap_RWTexture2D_float4(min(tl_1_288, 999999u))[uint2(_1076, _1074)] = float4(asfloat(_1069), asfloat(_1079), asfloat(_1078), asfloat(_1077));
    }
    // Populate the 3x3 neighbour cell cache uniformly across the workgroup
    // before entering the divergent !_925 branch so GroupMemoryBarrierWithGroupSync
    // is always reached by all 64 threads.
    if (_76 < 9u)
    {
        int2 dc = int2(int(_76 % 3u) - 1, int(_76 / 3u) - 1);
        int3 cell = int3(int2(_177, _181) + dc, 0);
        uint place = asuint(heap_Texture2D_float4(min(tl_1_192, 999999u)).Load(cell).x);
        g_cell_place[_76] = place;
        if (place != 4294967295u)
        {
            uint flat_value = asuint(heap_Texture2D_float4(min(tl_1_96, 999999u)).Load(cell).x);
            bool has_flat = flat_value < 256u
                && ((asuint(heap_Texture2D_float4(min(tl_1_64, 999999u)).Load(cell).x) >> 2u) & 1u) != 0u;
            g_cell_flat_override[_76] = has_flat ? 1u : 0u;
            if (has_flat)
            {
                g_cell_flat_tap[_76] = float(flat_value) * (1.0f / 255.0f);
                g_cell_flat_age[_76] = float(asuint(heap_Texture2D_float4(min(tl_1_224, 999999u)).Load(cell).x));
                g_cell_tile_x[_76] = 0u;
                g_cell_tile_y[_76] = 0u;
            }
            else if (place < 256u)
            {
                g_cell_flat_tap[_76] = float(place) * _363;
                g_cell_flat_age[_76] = float(asuint(heap_Texture2D_float4(min(tl_1_32, 999999u)).Load(cell).x));
                g_cell_tile_x[_76] = 0u;
                g_cell_tile_y[_76] = 0u;
            }
            else
            {
                uint p = place - 256u;
                g_cell_tile_x[_76] = (p % _162) * _293;
                g_cell_tile_y[_76] = (p / _162) * 8u;
                g_cell_flat_tap[_76] = 0.0f;
                g_cell_flat_age[_76] = 0.0f;
            }
        }
        else
        {
            g_cell_flat_override[_76] = 0u;
            g_cell_flat_tap[_76] = 0.0f;
            g_cell_flat_age[_76] = 0.0f;
            g_cell_tile_x[_76] = 0u;
            g_cell_tile_y[_76] = 0u;
        }
    }
    int2 wg_depth_base = int2((_134 << 3u) & 524280u, ((_134 >> 16u) & 65535u) << 3u) - int2(4, 4);
    Texture2D<float4> depths = heap_Texture2D_float4(min(tl_0_3520, 999999u));
    [unroll] for (uint dk = 0u; dk < 4u; dk++)
    {
        uint di = _76 + dk * 64u;
        int2 dp = wg_depth_base + int2(int(di & 15u), int(di >> 4u));
        g_depth[di] = depths.Load(int3(dp, 0)).x;
    }
    GroupMemoryBarrierWithGroupSync();
    if (!_925)
    {
        // Live extra blur strength from unused ud[0].x (0.0..=1.0), tagged by ud[0].y == "SMTH" (0x534D5448).
        // 0.0 is the exact proven flicker-free PR #360 / PR #310 baseline (never bypass denoising
        // with raw 1-spp rays); 1..10 smoothly increases the spatial filter reach up to 2.0x.
        float smooth_amt = (ud[0u].y == 0x534D5448u) ? saturate(asfloat(ud[0u].x)) : 0.0f;
        // The radius of the blur in pixels, squeezed along the surface's slope.
        // PR #360: keep a dense stride=1 inner core when reprojection succeeds
        // (!young) so lamp penumbras stay grain-free during camera motion, and
        // restrict youngest-age resets to immediate +/-1 pixel neighbours.
        bool young = _483 < 3.0f;
        float2 reach_base = clamp(float2(_757, _762), young ? 3.0f : 2.0f, young ? 6.0f : 1000000.0f);
        float2 reach = reach_base * (1.0f + smooth_amt);
        float2 wide_stride = max(reach * (1.0f / 3.0f), 1.0f);
        int dense_row = young ? 9 : 5;
        int dense_half = dense_row / 2;
        int dense_taps = dense_row * dense_row;
        int taps = dense_taps + (young ? 0 : 7 * 7);
        float value = asfloat(_434), frames = _483, weight = 1.0f, youngest = _483;
        // Depth is linear on screen over a plane. The nearer neighbour on each axis gives the plane of this surface.
        int2 here = int2(_323, _326);
        int2 local_p = int2(_279, _78) + int2(4, 4);
        float right = g_depth[(local_p.y) * 16 + (local_p.x + 1)] - _872, left = _872 - g_depth[(local_p.y) * 16 + (local_p.x - 1)];
        float below = g_depth[(local_p.y + 1) * 16 + (local_p.x)] - _872, above = _872 - g_depth[(local_p.y - 1) * 16 + (local_p.x)];
        float2 slope = float2(abs(right) < abs(left) ? right : left, abs(below) < abs(above) ? below : above);
        float room = 0.0025f * abs(_915); // a quarter of a percent of the distance
        [loop] for (int n = 0; n < taps; n++)
        {
            int2 offset;
            if (n < dense_taps)
            {
                offset = int2(n % dense_row, n / dense_row) - dense_half;
                if (all(offset == 0))
                    continue;
            }
            else
            {
                int w_n = n - dense_taps;
                int2 step = int2(w_n % 7, w_n / 7) - 3;
                offset = int2(round(float2(step) * wide_stride));
                if (all(abs(offset) <= 2))
                    continue;
            }
            float2 away = float2(offset) / reach;
            float w = exp(-2.0f * dot(away, away));
            if (w < 0.02f)
                continue;
            int2 lp = local_p + offset;
            float depth = (lp.x >= 0 && lp.x < 16 && lp.y >= 0 && lp.y < 16)
                ? g_depth[lp.y * 16 + lp.x]
                : depths.Load(int3(here + offset, 0)).x;
            if (!(abs(depth - _872 - dot(slope, float2(offset))) < room))
                continue;
            int2 at = int2(_279, _78) + offset;
            int2 dc = at >> 3;
            float tap, age;
            if (dc.x >= -1 && dc.x <= 1 && dc.y >= -1 && dc.y <= 1)
            {
                uint ci = uint((dc.y + 1) * 3 + (dc.x + 1));
                uint place = g_cell_place[ci];
                if (place == 4294967295u)
                    continue;
                if (g_cell_flat_override[ci] != 0u || place < 256u)
                {
                    tap = g_cell_flat_tap[ci];
                    age = g_cell_flat_age[ci];
                }
                else
                {
                    uint2 tile = uint2(g_cell_tile_x[ci], g_cell_tile_y[ci]);
                    uint b = asuint(heap_Texture2D_float4(min(tl_1_128, 999999u)).Load(int3(tile + uint2(at & 7), 0u)).x);
                    tap = float((b >> 2u) & 63u) * (1.0f / 63.0f);
                    tap *= tap;
                    age = float(b & 3u);
                }
            }
            else
            {
                int3 cell = int3(int2(_177, _181) + dc, 0);
                uint place = asuint(heap_Texture2D_float4(min(tl_1_192, 999999u)).Load(cell).x);
                if (place == 4294967295u)
                    continue;
                if (place < 256u)
                {
                    tap = float(place) * _363;
                    age = float(asuint(heap_Texture2D_float4(min(tl_1_32, 999999u)).Load(cell).x));
                }
                else
                {
                    uint2 tile = uint2((place - 256u) % _162, (place - 256u) / _162) * uint2(_293, 8u);
                    uint b = asuint(heap_Texture2D_float4(min(tl_1_128, 999999u)).Load(int3(tile + uint2(at & 7), 0u)).x);
                    tap = float((b >> 2u) & 63u) * (1.0f / 63.0f);
                    tap *= tap;
                    age = float(b & 3u);
                }
                // A tile whose rays all agreed this frame has its value beside the atlas.
                uint flat_value = asuint(heap_Texture2D_float4(min(tl_1_96, 999999u)).Load(cell).x);
                if (flat_value < 256u && ((asuint(heap_Texture2D_float4(min(tl_1_64, 999999u)).Load(cell).x) >> 2u) & 1u) != 0u)
                {
                    tap = float(flat_value) * (1.0f / 255.0f);
                    age = float(asuint(heap_Texture2D_float4(min(tl_1_224, 999999u)).Load(cell).x));
                }
            }
            value += w * tap;
            frames += w * age;
            weight += w;
            if (all(abs(offset) <= 1))
                youngest = min(youngest, age);
        }
        value /= weight;
        uint age = youngest == 0.0f ? 0u : min(uint(frames / weight + 0.5f), 3u);
        uint b = lit_byte((uint(mad(63.0f, sqrt(value), 0.5f)) << 2u) | age);
        heap_RWTexture2D_float4(min(tl_1_288, 999999u))[uint2(_328 + _279, _327 + _78)] = asfloat(b).xxxx;
    }
}

[WaveSize(32)]
[numthreads(64, 1, 1)]
void main(SPIRV_Cross_Input stage_input)
{
    gl_WorkGroupID = stage_input.gl_WorkGroupID;
    gl_LocalInvocationIndex = stage_input.gl_LocalInvocationIndex;
    comp_main();
}
