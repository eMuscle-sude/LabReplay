import io
import os
from unittest.mock import patch

from labreplay.engine import analyze_batch
from labreplay.verifier import MapOcrJevVerifier, verify_report_draft
from tests.test_store import WorkspaceTest


class VerifierTest(WorkspaceTest):
    def test_literature_and_gear(self):
        d = analyze_batch(self.store,self.demo())
        doc = dict(executive_summary="见 [EVID:log:L8]",external_literature=[{"title":"参考资料"}])
        self.assertIn("INVALID_LITERATURE",verify_report_draft(d,doc)["errors"])
        doc["external_literature"][0].update(doi_or_url="https://example.org",status="unverified_abstract")
        self.assertTrue(verify_report_draft(d,doc)["verified"])
        d["direct_intensity_comparison"] = "blocked"
        doc["executive_summary"] += " 跨档位峰强差为 180"
        self.assertIn("BLOCKED_COMPARISON",verify_report_draft(d,doc)["errors"])

    def test_citations(self):
        for i in range(3):
            d = analyze_batch(self.store,self.demo(i))
            def check(claim,ref="EVID:curve:L2"):
                return verify_report_draft(d,dict(findings=[dict(claim=claim,citations=[ref])]))
            self.assertTrue(check("首圈有记录")["verified"])
            self.assertFalse(check("首圈 [EVID:log:L999]")["verified"])
            self.assertIn("UNKNOWN_CITATION",check("描述","bad")["errors"])
            self.assertFalse(verify_report_draft(d,{})["verified"])
            if i==0:
                for text in ("R2 峰强为 5862","R2 均值为 6000","R2 等于 0","操作时刻为 91 s",
                             "R2 >5862.129，但均值为 6100","R2 饱和，峰值是 7000"):
                    self.assertFalse(check(text)["verified"],text)
                for text in ("R2 >5862.129","R2 峰强高于 5862","R2 下限为5862.129","R2 5 圈饱和"):
                    self.assertTrue(check(text)["verified"],text)
            if i==1:
                self.assertTrue(check("第1圈峰强为 3989.4")["verified"])
                self.assertFalse(check("第6圈峰强为 4900")["verified"])
            if i==2:
                self.assertFalse(check("空白片峰强为 0")["verified"])

    @patch("urllib.request.urlopen")
    def test_jev(self, request):
        verifier = MapOcrJevVerifier()
        opts = dict(candidates=["G","H"],image_data_url="data:image/png;base64,AA==",authorized=True)
        with patch.dict(os.environ,{},clear=True):
            result = verifier.verify("档位 H",dict(detector_gear="G"),**opts)
            self.assertTrue(result["needs_human_review"])
            request.assert_not_called()
        with patch.dict(os.environ,LABREPLAY_MAP_API_KEY="mock"):
            request.return_value = io.BytesIO(b'{"best_index":0,"verdicts":[{"verdict":"failed"},{"verdict":"failed"}]}')
            d = verifier.verify("",{},**opts)
            self.assertFalse(d["valid"])
            self.assertIsNone(d["recommendation"])
            request.return_value = io.BytesIO(b'{"best_index":0,"verdicts":[{"verdict":"scored","prob_yes":0.8}]}')
            self.assertEqual(verifier.verify("",{},**opts)["recommendation"],"G")
