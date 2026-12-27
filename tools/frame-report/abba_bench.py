"""Compare paired ABBA runs using frame_report.py, with optional raw frame-time percentiles and matrix execution."""
import argparse
import csv
import json
import math
import os
from pathlib import Path
import re
import shutil
import statistics
import subprocess
import sys
from datetime import datetime, timezone

from frame_report import summarize, windows

RAW_FRAME_RE = re.compile(r"\bframe_ms=([\d.]+)")
RAW_SAMPLES_RE = re.compile(r"\bframe_ms_samples=([\d.,]+)")


def _percentile(sorted_vals, pct):
    if not sorted_vals:
        return None
    idx = min(len(sorted_vals) - 1, max(0, math.ceil((pct / 100.0) * len(sorted_vals)) - 1))
    return round(sorted_vals[idx], 3)


def _parse_presentmon_csv(csv_path):
    """Extract MsBetweenPresents (or FrameTime) samples in ms from a PresentMon CSV."""
    samples = []
    with Path(csv_path).open(encoding="utf-8", errors="replace", newline="") as f:
        reader = csv.DictReader(f)
        for row in reader:
            val = row.get("MsBetweenPresents") or row.get("FrameTime")
            if val:
                try:
                    samples.append(float(val))
                except ValueError:
                    pass
    return samples


def _extract_run_metrics(log_path, skip_warmup_windows=0):
    """Summarize window metrics honestly and compute true p95/p99/1%-low from raw frame samples or PresentMon CSV."""
    path = Path(log_path)
    if path.suffix.lower() == ".csv":
        raw_ms = sorted(_parse_presentmon_csv(path))
        if not raw_ms:
            raise ValueError(f"No MsBetweenPresents/FrameTime samples in {path}")
        mean_ms = round(sum(raw_ms) / len(raw_ms), 3)
        rep = {
            "frames": len(raw_ms),
            "ms": mean_ms,
            "fps": round(1000.0 / mean_ms, 2) if mean_ms > 0 else None,
            "median_window_p95": None,
            "worst_window_max": round(raw_ms[-1], 3),
            "prep": None,
            "gpu": None,
            "bvh": None,
            "draws": None,
        }
    else:
        lines = path.read_text(encoding="utf-8", errors="replace").splitlines()
        all_rows = list(windows(lines))
        rows = all_rows[skip_warmup_windows:] if skip_warmup_windows > 0 else all_rows
        rep = summarize(rows)
        raw_groups = []
        for line in lines:
            if (m := RAW_FRAME_RE.search(line)) is not None:
                raw_groups.append([float(m.group(1))])
            elif (m := RAW_SAMPLES_RE.search(line)) is not None:
                raw_groups.append([float(x) for x in m.group(1).split(",") if x])
        if skip_warmup_windows > 0 and len(raw_groups) > skip_warmup_windows and all(len(g) > 1 for g in raw_groups):
            raw_groups = raw_groups[skip_warmup_windows:]
        raw_list = [x for g in raw_groups for x in g]
        companion_csv = path.with_suffix(".csv")
        if not raw_list and companion_csv.is_file():
            raw_list = _parse_presentmon_csv(companion_csv)
        raw_ms = sorted(raw_list)
        rep["worst_window_max"] = rep.get("worst")

    rep["raw_frame_samples"] = len(raw_ms)
    if raw_ms:
        rep["p95"] = _percentile(raw_ms, 95)
        rep["p99"] = _percentile(raw_ms, 99)
        rep["p99_9"] = _percentile(raw_ms, 99.9)
        rep["low_1pct_fps"] = round(1000.0 / rep["p99"], 2) if rep["p99"] and rep["p99"] > 0 else None
    else:
        rep["p95"] = None
        rep["p99"] = None
        rep["p99_9"] = None
        rep["low_1pct_fps"] = None

    rep["log_path"] = str(path)
    return rep


def aggregate_runs(paths, skip_warmup_windows=0):
    reports = [_extract_run_metrics(p, skip_warmup_windows=skip_warmup_windows) for p in paths]

    def median_field(key):
        vals = [r[key] for r in reports if r.get(key) is not None]
        return round(statistics.median(vals), 3) if vals else None

    return {
        "runs": reports,
        "median": {
            "fps": median_field("fps"),
            "ms": median_field("ms"),
            "median_window_p95": median_field("median_window_p95"),
            "worst_window_max": median_field("worst_window_max"),
            "p95": median_field("p95"),
            "p99": median_field("p99"),
            "p99_9": median_field("p99_9"),
            "low_1pct_fps": median_field("low_1pct_fps"),
            "prep": median_field("prep"),
            "gpu": median_field("gpu"),
            "bvh": median_field("bvh"),
            "draws": median_field("draws"),
        },
    }


def compare_abba(
    a_logs,
    b_logs,
    max_ms_regression_pct=2.0,
    max_window_p95_regression_pct=3.0,
    max_p99_regression_pct=3.0,
    skip_warmup_windows=0,
):
    a = aggregate_runs(a_logs, skip_warmup_windows=skip_warmup_windows)
    b = aggregate_runs(b_logs, skip_warmup_windows=skip_warmup_windows)
    am, bm = a["median"], b["median"]

    deltas = {}
    for k in (
        "fps",
        "ms",
        "median_window_p95",
        "worst_window_max",
        "p95",
        "p99",
        "p99_9",
        "low_1pct_fps",
        "prep",
        "gpu",
        "bvh",
    ):
        if am.get(k) is not None and bm.get(k) is not None and am[k] != 0:
            deltas[k] = {
                "a": am[k],
                "b": bm[k],
                "delta": round(bm[k] - am[k], 3),
                "pct": round(((bm[k] - am[k]) / am[k]) * 100.0, 2),
            }

    passed = True
    reasons = []
    if "ms" in deltas and deltas["ms"]["pct"] > max_ms_regression_pct:
        passed = False
        reasons.append(f"frame ms regressed by +{deltas['ms']['pct']}% (budget {max_ms_regression_pct}%)")
    if "median_window_p95" in deltas and deltas["median_window_p95"]["pct"] > max_window_p95_regression_pct:
        passed = False
        reasons.append(
            f"median_window_p95 regressed by +{deltas['median_window_p95']['pct']}% (budget {max_window_p95_regression_pct}%)"
        )
    if "p99" in deltas and deltas["p99"]["pct"] > max_p99_regression_pct:
        passed = False
        reasons.append(f"p99 regressed by +{deltas['p99']['pct']}% (budget {max_p99_regression_pct}%)")

    return {
        "passed": passed,
        "reasons": reasons,
        "a": a,
        "b": b,
        "deltas": deltas,
    }


def run_abba_commands(exe_a, exe_b, args, env_a, env_b, log_src, out_dir, pairs=2):
    """Execute A-B-B-A sequence, archiving raw logs and run metadata."""
    out_dir = Path(out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    a_logs, b_logs = [], []
    pattern = [("A", exe_a, env_a), ("B", exe_b, env_b), ("B", exe_b, env_b), ("A", exe_a, env_a)]
    seq = [pattern[i % 4] for i in range(max(1, pairs) * 2)]
    for idx, (label, exe, env_extra) in enumerate(seq, 1):
        env = dict(os.environ)
        env.update(env_extra or {})
        subprocess.run([str(exe), *args], env=env, check=True)
        dest = out_dir / f"run_{idx:02d}_{label}.log"
        shutil.copy2(log_src, dest)
        if label == "A":
            a_logs.append(dest)
        else:
            b_logs.append(dest)
    meta = {
        "timestamp_utc": datetime.now(timezone.utc).isoformat(),
        "exe_a": str(exe_a),
        "exe_b": str(exe_b),
        "args": args,
        "env_a": env_a,
        "env_b": env_b,
    }
    (out_dir / "run_meta.json").write_text(json.dumps(meta, indent=2) + "\n", encoding="utf-8")
    return compare_abba(a_logs, b_logs)


def run_matrix(matrix_path, out_root):
    cfg = json.loads(Path(matrix_path).read_text(encoding="utf-8"))
    out_root = Path(out_root)
    out_root.mkdir(parents=True, exist_ok=True)
    results = {}
    all_passed = True
    for scene in cfg.get("scenes", []):
        sid = scene["id"]
        if "exe_a" not in scene or "exe_b" not in scene:
            raise ValueError(f"scene {sid!r} is missing executable config ('exe_a'/'exe_b')")
        res = run_abba_commands(
            scene["exe_a"],
            scene["exe_b"],
            scene.get("args", []),
            scene.get("env_a", {}),
            scene.get("env_b", {}),
            scene["log_src"],
            out_root / sid,
            pairs=int(cfg.get("min_pairs", 2)),
        )
        results[sid] = res
        all_passed &= res["passed"]
    return {"passed": all_passed, "scenes": results}


def main():
    ap = argparse.ArgumentParser(description="Compare ABBA Tachyon log sets (A vs B) or execute a bench matrix")
    ap.add_argument("--a", nargs="+", help="Baseline A play.log files")
    ap.add_argument("--b", nargs="+", help="Candidate B play.log files")
    ap.add_argument("--matrix", type=Path, help="Executable ABBA matrix JSON")
    ap.add_argument("--out-dir", type=Path, default=Path("bench_runs"), help="Output directory for --matrix")
    ap.add_argument("--max-ms-regression-pct", type=float, default=2.0)
    ap.add_argument("--max-window-p95-regression-pct", type=float, default=3.0)
    ap.add_argument("--max-p99-regression-pct", type=float, default=3.0)
    ap.add_argument("--skip-warmup-windows", type=int, default=0, help="Skip initial loading/menu windows in play.log")
    ap.add_argument("--json-out", type=Path)
    args = ap.parse_args()

    if args.matrix:
        result = run_matrix(args.matrix, args.out_dir)
    elif args.a and args.b:
        result = compare_abba(
            args.a,
            args.b,
            args.max_ms_regression_pct,
            args.max_window_p95_regression_pct,
            args.max_p99_regression_pct,
            args.skip_warmup_windows,
        )
    else:
        ap.error("provide either --matrix or both --a and --b")

    text = json.dumps(result, indent=2)
    if args.json_out:
        args.json_out.write_text(text + "\n", encoding="utf-8")
    print(text)
    if not result["passed"]:
        sys.exit(1)


if __name__ == "__main__":
    main()
