from labreplay.engine import analyze_batch, compare_batches
from tests.test_parsers import OLD
from tests.test_store import WorkspaceTest


class EngineTest(WorkspaceTest):
    def check_change(self,s,delta,pct):
        self.assertAlmostEqual(s["delta"],delta)
        self.assertEqual(round(s["pct_change"],2),pct)

    def test_intervention(self):
        d = analyze_batch(self.store,self.demo())
        a,b,c,e = d["segments"]
        self.check_change(a,218.109,5.96)
        self.assertEqual(a["trend"],"plateau_tail")
        self.assertEqual((b["status"],b["lower_bound"],b["exact_stats_blocked"]),("saturated",5862.129,True))
        self.assertNotIn("delta",b)
        self.check_change(c,-1940.091,-44.17)
        self.check_change(e,-687.681,-43.79)
        t,u,v = d["transitions"]
        self.assertAlmostEqual(t["delta_lower_bound"],1981.62)
        self.assertAlmostEqual(u["drop_lower_bound"],1469.538)
        self.check_change(v,-881.919,-35.96)
        self.assertFalse(d["timing_status"]["operation_times_known"])
        self.assertEqual(d["timing_status"]["peak_time_missing_count"],20)
        self.assertIn("EVID:curve:L7-L11",d["evidence_index"])
        self.assertIn("加溶剂", d["evidence_index"]["EVID:log:L8"]["text"])

    def test_control(self):
        d = analyze_batch(self.store,self.demo(1))
        s = d["segments"][0]
        self.check_change(s,899.25,22.54)
        self.assertEqual((s["n_recorded"],s["counts_by_status"]["range_only"]), (5,18))
        self.assertEqual((s["range_min"],s["range_max"]),(4872.3,5016.507))
        self.assertAlmostEqual(s["span"],144.207)
        self.assertNotIn("mean",s)
        self.assertTrue(all(p["value"] is None for p in s["points"][5:]))

    def test_samples(self):
        d = analyze_batch(self.store,self.demo(2))
        a,b,c = d["segments"]
        self.assertEqual((a["sample_id"],a["n"],b["sample_id"],b["status"],c["sample_id"],c["n"]),
                         ("S1",13,"S2","segment_only","S1",15))
        self.check_change(a,1144.5,121.11)
        self.check_change(c,-326.346,-14.51)
        self.assertEqual(d["transitions"][0]["blocked_reason"],"different_sample")
        self.check_change(d["transitions"][2],159.576,7.64)
        self.assertEqual(d["transitions"][2]["dt_start_s"],861)

    def test_compare(self):
        a,b,c = [self.demo(i) for i in range(3)]
        self.assertEqual(compare_batches(self.store,a,b)["comparable_level"],"full_absolute")
        result = compare_batches(self.store,a,c)
        self.assertEqual(result["comparable_level"],"trend_only_blocked_gear")
        self.assertIsNone(result["absolute_comparison"])

    def test_redact(self):
        a = self.demo()
        self.store.log_event(a,"operation","X",run_id="R1")
        self.store.log_event(a,"intent","Y")
        d = analyze_batch(self.store,a,redact_event_ids=["EV001"])
        self.assertNotIn("EVID:event:EV001",d["evidence_index"])
        self.assertEqual(len(d["pending_warnings"]),1)
        self.assertEqual(len(analyze_batch(self.store,a)["segments"][0]["events"]),1)

    def test_legacy(self):
        a,b,c = [analyze_batch(self.store,self.store.import_batch(OLD/f"{k}.json")["batch_id"]) for k in "ABC"]
        self.assertEqual(a["order_status"],"no_trigger")
        self.assertEqual((b["order_status"],b["last_operation_id"],b["gap_ms"]),("known","E02",250))
        self.assertEqual((c["order_status"],c["last_operation_id"],c["gap_ms"]),("uncertain",None,None))
        for d in (b,c):
            self.assertEqual(d["parameter_deviations"][0]["deviation"],50)
            self.assertEqual(d["delta_pp"],-12.286394)
        redacted = analyze_batch(self.store,b["batch_id"],redact_event_ids=["E02"])
        self.assertIsNone(redacted["last_operation_id"])
        self.assertNotIn("E02",str(redacted["evidence_index"]))

    def test_confirmation_is_separate_evidence(self):
        b = self.demo()
        self.store.log_event(b,"operation","口述",params={"value":1},ocr_candidates={"value":2})
        self.store.confirm_event(b,"EV001","confirm",{"value":2})
        d = analyze_batch(self.store,b)
        self.assertEqual(d["evidence_index"]["EVID:event:EV001"]["event"]["params"]["value"],1)
        self.assertEqual(d["evidence_index"]["EVID:event:EV002"]["event"]["effective_params"]["value"],2)
        self.assertFalse(analyze_batch(self.store,b,redact_event_ids=["EV002"])["confirmed_events"])
