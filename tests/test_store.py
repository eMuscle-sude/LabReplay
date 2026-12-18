import tempfile
import unittest
from pathlib import Path

from labreplay.store import WorkspaceStore
from tests.test_parsers import INPUTS


class WorkspaceTest(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.store = WorkspaceStore(self.root)

    def demo(self, n=0):
        return self.store.import_batch(INPUTS[n])["batch_id"]


class StoreTest(WorkspaceTest):
    def test_import(self):
        a,b = [self.store.import_batch_files({"x.csv": f"step,value\n0,{i}"}, "x") for i in range(2)]
        self.assertNotEqual(a["snapshot_id"], b["snapshot_id"])
        d = self.store.import_batch(INPUTS[0], hide_dirname=True)
        self.assertEqual(d["batch_id"], "blind_01")
        self.assertNotIn("intervention", str(d))
        self.assertEqual(len(self.store.read_evidence_slice("blind_01","EVID:curve:L7-L11")["text"].splitlines()), 5)
        self.assertRaises(ValueError, self.store.get_batch_state, "../../secret")
        self.assertRaises(ValueError, self.store.import_batch_files, {"../a.csv":"x"})

    def test_conflicts(self):
        b = self.demo()
        e = self.store.log_event(b,"operation","口述",params={"value":15,"detector_gear":"G"},
                                 ocr_candidates={"detector_gear":"H","params":{"value":150}})
        self.assertEqual(len(e["conflicts"]),2)
        self.assertEqual(e["status"],"pending_confirmation")
        self.assertFalse(self.store.get_batch_state(b)["confirmed_events"])
        result = self.store.confirm_event(b,"EV001","confirm",{"value":150})
        self.assertNotEqual(result["snapshot_id"], e["snapshot_id"])
        self.assertRaises(ValueError, self.store.confirm_event,b,"EV001","confirm")
        self.store.log_event(b,"correction","更正",supersedes="EV001")
        self.assertEqual(self.store.get_batch_state(b)["events"][0]["status"],"superseded")
        self.assertEqual(self.store.read_evidence_slice(b,"EVID:event:EV001")["event"]["params"]["value"],15)

    def test_plan_and_mismatch(self):
        b = self.store.import_batch(plan_text="计划")["batch_id"]
        self.store.log_event(b,"intent","下次")
        self.store.confirm_event(b,"EV001","mark_as_plan")
        e = self.store.log_event(b,"evidence","错批",ocr_candidates={"batch_id":"other"})
        self.assertEqual(e["conflicts"][0]["type"],"batch_mismatch")
        self.assertRaises(ValueError,self.store.confirm_event,b,e["event_id"],"confirm")
        self.assertFalse(self.store.get_batch_state(b)["confirmed_events"])

    def test_photo(self):
        b = self.demo()
        p = self.root/"photo.jpg"
        info = dict(local_path=str(p), saved_at="today")
        p.write_bytes(b"wrong")
        self.assertRaises(ValueError,self.store.log_event,b,"evidence","图",photo_attachment=info)
        p.write_bytes(b"\xff\xd8test")
        self.assertRaises(ValueError,self.store.log_event,b,"evidence","图",photo_attachment=dict(info,sha256="wrong"))
        e = self.store.log_event(b,"evidence","图",photo_attachment=info)
        self.assertIsNone(e["at"])
        self.assertNotIn(str(p),str(e))
        self.assertEqual((self.store.batch(b)/e["asset_saved_path"]).read_bytes(),p.read_bytes())
        self.assertRaises(ValueError,self.store.asset,b,"../photo.jpg")

    def test_photo_limits_and_ocr(self):
        b = self.demo()
        p = self.root/"large.png"
        with p.open("wb") as f:
            f.write(b"\x89PNG")
            f.truncate(10*1024*1024+1)
        for path in (p,self.root.parent/"not-authorized.png"):
            self.assertRaises(ValueError,self.store.log_event,b,"evidence","图",
                              photo_attachment={"local_path":str(path)})
        p.write_bytes(b"\x89PNG")
        result = self.store.log_event(b,"operation","记录",params={"detector_gear":"G"},
                    photo_attachment={"local_path":str(p),"ocr_text":"档位 H"},
                    ocr_candidates={"detector_gear":"G"})
        self.assertEqual(result["status"],"pending_confirmation")
