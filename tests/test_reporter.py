from labreplay.engine import analyze_batch
from labreplay.reporter import build_rule_only_report, export_report
from tests.test_store import WorkspaceTest


class ReportTest(WorkspaceTest):
    def test_offline(self):
        for i in range(3):
            b = self.demo(i)
            rid = analyze_batch(self.store,b)["analysis_run_id"]
            result = build_rule_only_report(self.store,b,rid)
            self.assertTrue(result["verified"],result)
            for key in ("report_md_path","report_html_path","result_json_path"):
                self.assertTrue((self.root/result[key]).exists())
            text = (self.root/result["report_html_path"]).read_text(encoding="utf-8")
            self.assertIn("evidenceDialog",text)
            self.assertNotIn("<script src=",text)
            self.assertEqual(self.store.get_batch_state(b)["latest_report_run_id"],result["run_id"])
            self.assertFalse(export_report(self.store,b,rid,{})["verified"])
            self.assertEqual(self.store.get_batch_state(b)["latest_report_run_id"],result["run_id"])
            self.store.log_event(b,"operation","补记")
            self.assertFalse(build_rule_only_report(self.store,b,rid)["verified"])
            self.assertIsNone(self.store.get_batch_state(b)["latest_report_run_id"])

    def test_escape(self):
        b = self.demo()
        attack = "</script><img src=x onerror=alert(1)>"
        self.store.log_event(b,"observation",attack)
        rid = analyze_batch(self.store,b)["analysis_run_id"]
        result = export_report(self.store,b,rid,dict(title=attack,executive_summary=attack,
                 findings=[dict(claim=attack,citations=["EVID:event:EV001"])]))
        text = (self.root/result["report_html_path"]).read_text(encoding="utf-8")
        self.assertNotIn(attack,text)
