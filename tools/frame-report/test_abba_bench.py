import json
import sys
import tempfile
import unittest
from pathlib import Path

from abba_bench import compare_abba, run_matrix


SAMPLE_A = """\
2026-12-23T14:20:41.000000Z INFO larp_gpu::meter: times between presents over 600: median 16.67, 95th percentile 19.50, longest 24.00
2026-12-23T14:20:41.000001Z INFO larp_gpu::meter: 60.0 fps, 16.67 ms/frame (2.50 ms preparing), 1200 draws/frame, dropped per frame: 0.0
2026-12-23T14:20:42.000000Z INFO larp_gpu::cardzones: card's time by what ran per frame over 600 frames: graphics queue 14.20 ms, a submission not yet sent 0.40, a submission sent and not begun 0.20, behind a wait for the copy queue 0.10, ray-tracing structure builds 1.10
"""

SAMPLE_B_GOOD = """\
2026-12-23T14:25:41.000000Z INFO larp_gpu::meter: times between presents over 600: median 16.00, 95th percentile 18.20, longest 22.00
2026-12-23T14:25:41.000001Z INFO larp_gpu::meter: 62.5 fps, 16.00 ms/frame (2.30 ms preparing), 1200 draws/frame, dropped per frame: 0.0
2026-12-23T14:25:42.000000Z INFO larp_gpu::cardzones: card's time by what ran per frame over 600 frames: graphics queue 13.50 ms, a submission not yet sent 0.35, a submission sent and not begun 0.18, behind a wait for the copy queue 0.08, ray-tracing structure builds 1.05
"""

SAMPLE_B_REGRESS = """\
2026-12-23T14:30:41.000000Z INFO larp_gpu::meter: times between presents over 600: median 20.00, 95th percentile 24.00, longest 31.00
2026-12-23T14:30:41.000001Z INFO larp_gpu::meter: 50.0 fps, 20.00 ms/frame (3.10 ms preparing), 1200 draws/frame, dropped per frame: 0.0
2026-12-23T14:30:42.000000Z INFO larp_gpu::cardzones: card's time by what ran per frame over 600 frames: graphics queue 18.00 ms, a submission not yet sent 0.50, a submission sent and not begun 0.25, behind a wait for the copy queue 0.15, ray-tracing structure builds 1.20
"""


class AbbaBenchTest(unittest.TestCase):
    def test_window_summary_never_fabricates_global_p99_without_raw_frames(self):
        with tempfile.TemporaryDirectory() as td:
            root = Path(td)
            a1, a2 = root / "a1.log", root / "a2.log"
            b1, b2 = root / "b1.log", root / "b2.log"
            bad = root / "bad.log"
            for p in (a1, a2):
                p.write_text(SAMPLE_A, encoding="utf-8")
            for p in (b1, b2):
                p.write_text(SAMPLE_B_GOOD, encoding="utf-8")
            bad.write_text(SAMPLE_B_REGRESS, encoding="utf-8")

            ok = compare_abba([a1, a2], [b1, b2])
            self.assertTrue(ok["passed"])
            self.assertIsNone(ok["a"]["median"]["p99"])
            self.assertIsNone(ok["a"]["median"]["low_1pct_fps"])
            self.assertLess(ok["deltas"]["median_window_p95"]["delta"], 0.0)

            fail = compare_abba([a1, a2], [bad])
            self.assertFalse(fail["passed"])
            self.assertEqual(len(fail["reasons"]), 2)

    def test_raw_frame_samples_compute_true_p99_and_1pct_low(self):
        with tempfile.TemporaryDirectory() as td:
            root = Path(td)
            raw_a = "\n".join(f"frame_ms={16.0 + (i % 5):.2f}" for i in range(100))
            raw_b = "\n".join(f"frame_ms={14.0 + (i % 4):.2f}" for i in range(100))
            a, b = root / "a.log", root / "b.log"
            a.write_text(SAMPLE_A + "\n" + raw_a + "\n", encoding="utf-8")
            b.write_text(SAMPLE_B_GOOD + "\n" + raw_b + "\n", encoding="utf-8")

            res = compare_abba([a], [b])
            self.assertTrue(res["passed"])
            self.assertIsNotNone(res["a"]["median"]["p99"])
            self.assertGreater(res["b"]["median"]["low_1pct_fps"], res["a"]["median"]["low_1pct_fps"])

    def test_frame_ms_samples_and_presentmon_csv_compute_true_p99(self):
        with tempfile.TemporaryDirectory() as td:
            root = Path(td)
            samples_a = ",".join(f"{16.0 + (i % 5):.3f}" for i in range(100))
            samples_b = ",".join(f"{14.0 + (i % 4):.3f}" for i in range(100))
            a, b = root / "a.log", root / "b.log"
            a.write_text(SAMPLE_A + f"\nframe_ms_samples={samples_a}\n", encoding="utf-8")
            b.write_text(SAMPLE_B_GOOD + f"\nframe_ms_samples={samples_b}\n", encoding="utf-8")
            res = compare_abba([a], [b])
            self.assertTrue(res["passed"])
            self.assertEqual(res["a"]["runs"][0]["raw_frame_samples"], 100)
            self.assertGreater(res["b"]["median"]["low_1pct_fps"], res["a"]["median"]["low_1pct_fps"])

            ca, cb = root / "a.csv", root / "b.csv"
            ca.write_text("MsBetweenPresents\n" + "\n".join(f"{16.0 + (i % 5):.3f}" for i in range(100)), encoding="utf-8")
            cb.write_text("MsBetweenPresents\n" + "\n".join(f"{14.0 + (i % 4):.3f}" for i in range(100)), encoding="utf-8")
            csv_res = compare_abba([ca], [cb])
            self.assertTrue(csv_res["passed"])
            self.assertIsNotNone(csv_res["a"]["median"]["p99"])

    def test_run_matrix_executes_abba_and_archives_logs(self):
        with tempfile.TemporaryDirectory() as td:
            root = Path(td)
            log_src = root / "play.log"
            writer = root / "write_log.py"
            writer.write_text(
                f"import pathlib\npathlib.Path(r'{log_src}').write_text({SAMPLE_B_GOOD!r}, encoding='utf-8')\n",
                encoding="utf-8",
            )
            matrix = root / "matrix.json"
            matrix.write_text(
                json.dumps(
                    {
                        "min_pairs": 2,
                        "scenes": [
                            {
                                "id": "city_day",
                                "exe_a": sys.executable,
                                "exe_b": sys.executable,
                                "args": [str(writer)],
                                "log_src": str(log_src),
                            }
                        ],
                    }
                ),
                encoding="utf-8",
            )
            out = run_matrix(matrix, root / "out")
            self.assertTrue(out["passed"])
            self.assertTrue((root / "out" / "city_day" / "run_01_A.log").is_file())
            self.assertTrue((root / "out" / "city_day" / "run_04_A.log").is_file())
            self.assertTrue((root / "out" / "city_day" / "run_meta.json").is_file())


if __name__ == "__main__":
    unittest.main()
