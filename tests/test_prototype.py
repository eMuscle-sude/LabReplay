import json
import os
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch

from prototype.__main__ import render


class PrototypeTest(unittest.TestCase):
    def test_standalone(self):
        with TemporaryDirectory() as folder, patch.dict(os.environ, LABREPLAY_WORKSPACE=folder):
            page = render()
            self.assertEqual(list(Path(folder).iterdir()), [])
        self.assertIn("default-src 'none'", page)
        self.assertNotIn("<script src=", page)
        self.assertNotIn("/api/", page)
        self.assertIn("function chart(", page)
        self.assertIn('<body data-view="pro" data-mode="guide">', page)
        for view in ("pro", "simple", "touch"):
            self.assertIn(f'<button data-view="{view}"', page)
        for mode in ("guide", "quiet"):
            self.assertIn(f'<button data-mode="{mode}"', page)

    def test_example_sources(self):
        payload = render().split('id="batches">', 1)[1].split("</script>", 1)[0]
        batches = json.loads(payload)
        self.assertEqual([b["gear"] for b in batches], ["G", "G", "H"])
        a, b, c = (item["analysis"] for item in batches)
        self.assertIn("分段测量", batches[0]["plan"])
        self.assertEqual(a["segments"][1]["lower_bound"], 5862.129)
        self.assertEqual(b["segments"][0]["counts_by_status"]["range_only"], 18)
        self.assertTrue(c["segments"][1]["quant_values_absent"])
        for data in (a, b, c):
            self.assertFalse(data["confirmed_events"])
            for segment in data["segments"]:
                for ref in segment["curve_refs"] + segment["log_refs"]:
                    self.assertTrue(data["evidence_index"][ref]["text"])
