import tempfile
import unittest
from pathlib import Path

from labreplay.models import PROJECT
from labreplay.parsers import detect_and_parse, parse_generic_csv

INPUTS = sorted((PROJECT/"科研实验记录与批次复盘_演示数据/inputs").iterdir())
OLD = PROJECT/"开工包/样例/data"


class ParsersTest(unittest.TestCase):
    def test_demo(self):
        a, b, c = map(detect_and_parse, INPUTS)
        for d, n, gear in zip((a,b,c), (20,23,30), "GGH"):
            self.assertEqual((len(d["points"]), d["meta"]["detector_gear"]), (n,gear))
            self.assertIs(d["meta"]["has_numeric_alert_threshold"], False)
            self.assertTrue(d["meta"]["operation_timestamps_missing"])
        self.assertEqual([e["run_id"] for e in a["log_entries"]], ["R1","R2","R3","R4"])
        p = a["points"][5]
        self.assertEqual((p["line_no"],p["value"],p["status"],p["lower_bound"]), (7,None,"saturated",5862.129))
        self.assertEqual(b["meta"]["planned_cycles"],15)
        r = b["meta"]["range_notes"][0]
        self.assertEqual([r[k] for k in ("start_cycle","end_cycle","range_min","range_max")], [6,23,4872.3,5016.507])
        p = c["points"][13]
        self.assertEqual((p["sample_id"],p["status"],p["value"]), ("S2","segment_only",None))

    def test_csv(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp)/"curve.csv"
            for encoding in ("utf-8-sig", "gb18030"):
                path.write_text("step,温度,备注\n0,2,a\n1,,b",encoding=encoding)
                d = parse_generic_csv(path)
                self.assertEqual(d["meta"]["value_column"], "温度")
                self.assertEqual(d["points"][1]["status"], "missing")
                self.assertEqual(d["points"][0]["cycle"], 0)
            text = (INPUTS[0]/"curve.csv").read_text(encoding="utf-8")
            for bad in ("NaN","inf","-inf"):
                path.write_text(text.replace("3662.4",bad),encoding="utf-8")
                self.assertRaises(ValueError, detect_and_parse, tmp)

    def test_legacy(self):
        for name in "ABC":
            d = detect_and_parse(OLD/f"{name}.json")
            self.assertEqual(len(d["points"]), 8)
        self.assertIsNone(d["events"][1]["at"])
