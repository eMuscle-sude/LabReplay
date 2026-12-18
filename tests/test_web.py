import json
import threading
from urllib.error import HTTPError
from urllib.request import Request, urlopen

from labreplay.web_server import create_server
from tests.test_store import WorkspaceTest, INPUTS


class WebTest(WorkspaceTest):
    def setUp(self):
        super().setUp()
        srv = create_server(self.store,port=0)
        thread = threading.Thread(target=srv.serve_forever, args=(.02,), daemon=True)
        thread.start()
        self.addCleanup(srv.server_close)
        self.addCleanup(srv.shutdown)
        self.base = f"http://127.0.0.1:{srv.server_port}"

    def api(self, path, body=None, **headers):
        req = Request(self.base+path,None if body is None else json.dumps(body).encode(),
                      {"Content-Type":"application/json",**headers})
        with urlopen(req,timeout=5) as resp:
            return json.load(resp) if resp.headers.get_content_type()=="application/json" else resp.read()

    def test_flow(self):
        self.assertTrue(self.api("/api/health")["ok"])
        b = self.api("/api/batches/import",dict(source_dir=str(INPUTS[0])))["batch_id"]
        other = self.demo(2)
        path = "/api/batches/"+b
        self.assertEqual(len(self.api("/api/batches")["batches"]),2)
        token = self.api(path)["version_token"]
        self.assertTrue(self.api(path+"?since="+token)["unchanged"])
        img = self.root/"tmp.png"
        img.write_bytes(b"\x89PNGtest")
        event = self.api(path+"/events",dict(kind="operation",text="记录",run_id="R1",
                    photo_attachment=dict(local_path=str(img),ocr_text="档位 H")))
        self.assertEqual(event["status"],"pending_confirmation")
        asset = "/"+event["asset_saved_path"]
        self.assertEqual(self.api(path+asset),img.read_bytes())
        self.assertRaises(HTTPError,self.api,"/api/batches/"+other+asset)
        self.api(path+"/events/EV001/confirm",dict(decision="confirm",resolved_params=dict(detector_gear="G")))
        self.assertEqual(len(self.api(path+"?since="+token)["state"]["confirmed_events"]),1)
        redacted = self.api(path+"/analyze",dict(redact_event_ids=["EV001"]))
        self.assertFalse(redacted["confirmed_events"])
        self.assertTrue(self.api(path+"/analyze",dict(export=True))["export"]["verified"])
        self.assertIn(b"data:image/png;base64",self.api(path+"/report.html"))
        self.assertIn("加溶剂",self.api(path+"/evidence/EVID:log:L8")["text"])
        self.assertIsNone(self.api(f"/api/compare?a={b}&b={other}")["absolute_comparison"])
        self.assertTrue(self.api(path)["latest_report"]["rule_only"])

    def test_upload(self):
        self.assertIn(b"LabReplay",self.api("/"))
        for name in ("styles.css","chart.js","app.js"):
            self.assertTrue(self.api("/"+name))
        out = self.api("/api/batches/import",dict(files={"a.csv":"step,value\n1,2"},hide_dirname=True))
        self.assertEqual(out["batch_id"],"blind_01")
        for path in ("/api/batches/..","/api/batches/..%2F..","/api/batches/blind_01/assets/..%5Cx.jpg",
                     "/api/batches/blind_01/assets/manifest.json","/../README.md"):
            self.assertRaises(HTTPError,self.api,path)
        self.assertRaises(HTTPError,self.api,"/api/health",Origin="https://example.com")
        self.assertRaises(HTTPError,self.api,"/api/batches/import",dict(files={"../bad.csv":"x"}))
