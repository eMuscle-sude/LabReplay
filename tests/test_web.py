import base64
import io
import json
import threading
from unittest.mock import Mock, call, patch
from urllib.error import HTTPError
from urllib.request import Request, urlopen

from labreplay.models import sha256_bytes
from labreplay.optics import BATCH, CARD, read_lux
from labreplay.rtsp import Preview, address, jpeg_frames
from labreplay.web_server import create_server
from tests.test_store import WorkspaceTest, INPUTS


class ServerTest(WorkspaceTest):
    overview = False

    def setUp(self):
        super().setUp()
        self.start_server()

    def start_server(self, wifi=None):
        srv = create_server(self.store,port=0,overview=self.overview,wifi=wifi)
        self.srv = srv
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


class WebTest(ServerTest):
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

    def test_capture_requires_opt_in_and_valid_target(self):
        b = self.demo()
        path = "/api/batches/"+b+"/pineacam"
        target = dict(run_id="R2",sample_id="S1")
        with patch("labreplay.camera._execute") as device:
            self.assertRaises(HTTPError,self.api,path,target,Origin=self.base)
            self.srv.pineacam = True
            self.assertTrue(self.api("/api/batches")["pineacam"])
            self.assertRaises(HTTPError,self.api,path)
            self.assertRaises(HTTPError,self.api,path,target)
            self.assertRaises(HTTPError,self.api,path,target,Origin="https://example.com")
            self.assertRaises(HTTPError,self.api,path,dict(target,run_id="R8"),Origin=self.base)
            self.assertRaises(HTTPError,self.api,path,dict(target,local_path="other"),Origin=self.base)
            self.assertRaises(HTTPError,self.api,"/api/batches/missing/pineacam",target,Origin=self.base)
            device.assert_not_called()
            device.side_effect = RuntimeError("device offline")
            self.assertRaises(HTTPError,self.api,path,target,Origin=self.base)
            self.assertEqual(device.call_count,1)
        self.assertFalse(self.store.get_batch_state(b)["events"])

    def test_camera_card(self):
        self.srv.pineacam = True
        b = self.demo()
        path = "/api/batches/"+b
        raw = b"\xff\xd8camera test\xff\xd9"
        image = self.root/"test.jpg"
        image.write_bytes(raw)
        pid = "a"*32
        frame = dict(path=str(image),photo_id=pid,sha256=sha256_bytes(raw),saved_at="2026-12-19T00:00:00Z")
        result = dict(photo_id=pid,sha256=frame["sha256"],model="pp_ocr.mud",text="档位 H",lines=[])
        def take():
            return self.api(path+"/pineacam",dict(run_id="R2",sample_id="S1"),Origin=self.base)

        with patch("labreplay.camera._execute",side_effect=[frame,result]) as device:
            event = take()
            self.assertEqual(device.call_args_list,[
                call("camera_capture",{"resolution":"1280x720"}),
                call("camera_ocr",{"photo_id":pid,"language":"ch"})])
        self.assertNotIn(str(image),str(event))
        self.assertIsNone(event["at"])
        self.assertEqual(event["conflicts"][0]["actual"],"H")
        self.assertEqual(event["status"],"pending_confirmation")
        self.assertFalse(self.api(path)["state"]["confirmed_events"])
        self.assertEqual(self.api(path+"/"+event["asset_saved_path"]),raw)
        self.assertTrue(self.api(path+"/analyze",dict(export=True))["export"]["verified"])
        self.assertNotIn(b"data:image/jpeg;base64",self.api(path+"/report.html"))
        self.api(path+"/events/EV001/confirm",dict(decision="confirm",resolved_params=dict(detector_gear="H")))
        detail = self.api(path)
        self.assertEqual(detail["state"]["detector_gear"],"G")
        self.assertEqual(detail["latest_analysis"]["segments"][1]["events"][0]["params"]["detector_gear"],"H")
        self.assertTrue(self.api(path+"/analyze",dict(export=True))["export"]["verified"])
        report = self.api(path+"/report.html").decode("utf-8")
        self.assertIn("松果实拍 · R2 · S1 · 本条确认档位 H",report)
        self.assertIn("data:image/jpeg;base64",report)
        for bad in (dict(result,sha256="bad"),dict(result,photo_id="f"*32),
                    dict(result,text=""),RuntimeError("busy")):
            with patch("labreplay.camera._execute",side_effect=[frame,bad]) as device:
                pending = take()
                self.assertEqual(device.call_count,2)
            self.assertEqual(pending["status"],"pending_confirmation")
            self.assertFalse(pending["ocr_candidates"])
            self.assertEqual(pending["photo_attachment"]["sha256"],frame["sha256"])
        with patch("labreplay.camera._execute",return_value=dict(frame,photo_id=None)) as device:
            self.assertRaises(HTTPError,take)
            self.assertEqual(device.call_count,1)
        with patch("labreplay.camera._execute",side_effect=[frame,dict(result,text="档位 G")]):
            match = take()
            self.assertEqual(match["status"],"pending_confirmation")
            self.assertFalse(match["conflicts"])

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


class OpticsTest(ServerTest):
    overview = True

    def test_cancelled_frame_analysis_response(self):
        handler = Mock()
        handler.wfile.write.side_effect = ConnectionAbortedError()
        self.srv.RequestHandlerClass.send(handler, 200, {"text":"205 lx"})
        handler.wfile.write.assert_called_once()
        self.assertIs(handler.close_connection, True)

    def test_workbench_preview_assets_are_read_only(self):
        initial = self.api("/api/optics")
        with patch("labreplay.camera._execute") as device:
            self.assertIn("<title>LabReplay · 实验总览</title>", self.api("/").decode("utf-8"))
            for name in ("sample-meter.png", "sample-bird.png"):
                with urlopen(self.base + "/" + name, timeout=5) as response:
                    self.assertEqual(response.headers.get_content_type(), "image/png")
                    self.assertEqual(response.read()[:8], b"\x89PNG\r\n\x1a\n")
            self.assertRaises(HTTPError, self.api, "/sample-other.png")
            self.assertEqual(self.api("/api/optics"), initial)
            device.assert_not_called()

    def change(self, action, state, **kwargs):
        return self.api("/api/optics/"+action,dict(version=state["version"],**kwargs),Origin=self.base)

    def test_wireless_restart_preserves_pending_photo_and_serves_ai_settings(self):
        host = "192.168.1.101"
        self.srv.wifi = Preview(host)
        self.srv.pineacam = True
        pending = self.change("sample",self.api("/api/optics"),reported="250")
        self.srv.shutdown()
        with patch("labreplay.rtsp.decode") as stream, patch("labreplay.ai.build_opener") as network:
            self.start_server(wifi=host)
            self.assertTrue(self.api("/api/health")["ai_settings"])
            self.assertEqual(set(self.api("/api/ai/settings")),{"vision","voice","chat"})
            for name in ("ai-settings.js","ai-settings.css","sample-meter.png","sample-bird.png"):
                self.assertTrue(self.api("/"+name))
            self.assertEqual(self.api("/api/optics"),pending)
            photo = "/api/batches/"+BATCH+"/"+pending["pending"]["asset_saved_path"]
            self.assertEqual(self.api(photo),CARD.read_bytes())
            stream.assert_not_called()
            network.assert_not_called()

    def test_wireless_preview_address_and_jpeg_boundaries(self):
        for host in ("10.1.2.3","172.16.0.2","172.31.255.1","192.168.1.9"):
            self.assertEqual(address(host),host)
        for host in ("127.0.0.1","::1","8.8.8.8","172.32.0.1","localhost","10.1.1.1:8554",
                     "rtsp://name:secret@10.1.2.3/live","10.1.2.3/other",123):
            self.assertRaises(ValueError,address,host)
        jpeg = CARD.read_bytes()
        pipe = io.BytesIO()
        with patch.object(pipe, "read1", side_effect=[jpeg[:1],jpeg[1:-1],jpeg[-1:]+jpeg, jpeg[:4],b""]):
            self.assertEqual(list(jpeg_frames(pipe)),[jpeg,jpeg])
        self.assertRaises(ValueError,list,jpeg_frames(io.BytesIO(b"wrong"+jpeg)))

    def test_wireless_snapshot_uses_displayed_frame_only(self):
        url = "/api/optics/preview"
        self.assertRaises(HTTPError,self.api,url,{},Origin=self.base)
        self.srv.wifi = Preview("10.1.2.3")
        self.srv.pineacam = True
        state = self.api("/api/optics")
        self.assertEqual(state["wifi"],"10.1.2.3")
        jpeg = CARD.read_bytes()
        with patch("labreplay.rtsp.decode",return_value=(j for j in [jpeg,b"other frame"])) as decode:
            self.assertRaises(HTTPError,self.api,url)
            self.assertRaises(HTTPError,self.api,url,{})
            self.assertRaises(HTTPError,self.api,url,{},Origin="http://example.com")
            self.assertRaises(HTTPError,self.api,url,dict(host="10.0.0.7"),Origin=self.base)
            decode.assert_not_called()
            first,second,last = map(json.loads,self.api(url,{},Origin=self.base).splitlines())
            decode.assert_called_once_with(state["wifi"])
        self.assertIn("error",last)
        self.assertNotEqual(first["frame"],second["frame"])
        self.assertEqual(base64.b64decode(first["jpeg"]),jpeg)
        self.assertEqual(self.api("/api/optics"),state)
        with patch("labreplay.camera._execute") as usb, patch("labreplay.rtsp.local_ocr") as ocr:
            self.assertRaises(HTTPError,self.change,"capture",state)
            self.assertRaises(HTTPError,self.change,"capture",state,frame="invalid")
            self.assertRaises(HTTPError,self.change,"capture",state,frame=first["frame"],wifi=None)
            self.assertRaises(HTTPError,self.change,"sample",state,frame=first["frame"])
            ocr.assert_not_called()
            def recognize(path):
                self.assertEqual(path.read_bytes(),jpeg)
                return dict(text="205 LUX",lines=[])
            ocr.side_effect = recognize
            pending = self.change("capture",state,frame=first["frame"],reported="250")
            photo = pending["pending"]["photo_attachment"]
            self.assertEqual(photo["photo_id"],first["frame"])
            self.assertEqual(photo["sha256"],sha256_bytes(jpeg))
            self.assertEqual(photo["ocr_engine"],"Windows.Media.Ocr")
            self.assertFalse(ocr.call_args.args[0].exists())
            self.assertEqual(pending["pending"]["check"],"conflict")
            self.assertEqual(pending["count"],14)
            done = self.change("confirm",pending,value="205",note="核对无线抓拍")
            self.assertEqual(done["count"],15)
            self.assertRaises(HTTPError,self.change,"capture",done,frame=first["frame"])
            usb.assert_not_called()

    def test_wireless_stale_frame_and_no_ocr(self):
        self.srv.wifi = Preview("192.168.1.101")
        self.srv.pineacam = True
        state = self.api("/api/optics")
        with patch("labreplay.rtsp.decode",return_value=(CARD.read_bytes() for _ in range(3))):
            stream = self.srv.wifi.stream()
            self.addCleanup(stream.close)
            with patch("labreplay.rtsp.time.monotonic",return_value=-5):
                stale = next(stream)
            self.assertRaises(HTTPError,self.change,"capture",state,frame=stale["frame"])
            with patch("labreplay.rtsp.local_ocr",side_effect=OSError()):
                pending = self.change("capture",state,frame=next(stream)["frame"])
            self.assertEqual(pending["pending"]["check"],"unread")
            self.assertFalse(pending["pending"]["ocr_candidates"])
            self.assertIn("OCR 不可用",pending["pending"]["raw_text"])
            self.assertEqual(pending["count"],14)

    def test_voice_and_photo_conflict_needs_review(self):
        before = self.api("/api/optics")
        pending = self.change("sample",before,reported="250 勒克斯",voice=True)
        self.assertEqual(pending["pending"]["check"],"conflict")
        self.assertEqual(pending["count"],14)
        for args in (dict(value="205"),dict(value="250",note="   "),dict(value="2",note="a"*201)):
            self.assertRaises(HTTPError,self.change,"confirm",pending,**args)
        self.assertRaises(HTTPError,self.change,"pair",pending,reported="205")
        self.assertEqual(pending,self.api("/api/optics"))
        done = self.change("confirm",pending,value="204.5",note="核对仪表后修正")
        self.assertEqual(done["count"],15)
        row = done["readings"][0]
        self.assertEqual(row,done["timeline"][0])
        self.assertEqual(row["params"]["reported_by"],"voice")
        self.assertEqual(row["params"]["reported_text"],"250 勒克斯")
        self.assertEqual(row["params"]["value"],204.5)
        self.assertEqual(row["ocr_candidates"]["value"],205)
        self.assertEqual(row["review_note"],"核对仪表后修正")
        self.assertEqual(done,self.api("/api/optics"))

    def test_pair_after_capture_and_independent_frames(self):
        start = self.api("/api/optics")
        with patch("labreplay.camera._execute") as device:
            self.srv.pineacam = True
            for text in ("205 W","205 lx 3 lx","205 ×10","-2","1e5","9"*101,None):
                self.assertRaises(HTTPError,self.change,"capture",start,reported=text)
            first = self.change("sample",start)
            paired = self.change("pair",first,reported="205.00")
            self.assertEqual(paired["pending"]["check"],"match")
            self.assertEqual(paired["pending"]["params"]["reported_by"],"text")
            self.assertNotIn("reviewed_at",paired["pending"])
            self.assertFalse(paired["readings"])
            self.assertRaises(HTTPError,self.change,"confirm",first,value="205")
            frame = self.change("pin",paired)
            self.assertEqual(frame["count"],14)
            self.assertEqual(frame["target"],start["target"])
            self.assertIsNone(frame["pending"])
            second = self.change("sample",frame)
            rejected = self.change("discard",second)
            third = self.change("sample",rejected,reported="205 lx")
            done = self.change("confirm",third,value="205")
            device.assert_not_called()
        rows = done["timeline"]
        self.assertEqual(len(rows),3)
        self.assertEqual(len({r["event_id"] for r in rows}),3)
        self.assertEqual(len({r["asset_saved_path"] for r in rows}),1)
        self.assertTrue(rows[0]["params"]["frame_only"])
        self.assertEqual(rows[1]["status"],"rejected")
        self.assertEqual(done["readings"],[rows[2]])

    def test_partial_finish_preserves_pending_and_can_resume(self):
        initial = self.api("/api/optics")
        pending = self.change("sample",initial)
        paired = self.change("pair",pending,reported="0")
        self.assertEqual(paired["pending"]["check"],"conflict")
        closed = self.change("finish",paired)
        self.assertTrue(closed["closed_at"])
        self.assertEqual(closed,self.api("/api/optics"))
        self.assertEqual(closed["pending"],paired["pending"])
        self.assertEqual(closed["count"],14)
        for action in ("confirm","pin","discard","sample","finish"):
            self.assertRaises(HTTPError,self.change,action,closed,value="205")
        resumed = self.change("resume",closed)
        self.assertIsNone(resumed["closed_at"])
        self.assertEqual(resumed["timeline"],paired["timeline"])
        self.assertRaises(HTTPError,self.change,"confirm",resumed,value="205")
        done = self.change("confirm",resumed,value="0",note="人工核对")
        self.assertEqual(done["readings"][0]["params"]["value"],0)
        self.assertRaises(HTTPError,self.change,"confirm",done,value="1",reported="2")
        voice = self.change("confirm",done,value="10.2",reported="10.2 LUX",voice=True)
        self.assertEqual(voice["count"],16)
        self.assertEqual(len(voice["timeline"]),2)
        self.assertEqual(voice["readings"][-1]["params"]["reported_by"],"voice")

    def test_sample_isolated_and_replayable(self):
        with patch("labreplay.camera._execute") as device:
            self.assertIn(b"overview.js",self.api("/"))
            self.assertEqual(self.api("/index.html"),self.api("/overview.html"))
            for asset in ("overview.js","overview.css","optics.js","optics.css"):
                self.assertTrue(self.api("/"+asset))
            state = self.api("/api/optics")
            self.assertEqual(state["target"],dict(angle=60,repeat=3))
            self.assertFalse(self.store.batch(BATCH).exists())
            self.assertRaises(HTTPError,self.change,"capture",state)
            pending = self.change("sample",state)
            self.assertEqual(pending["count"],14)
            self.assertEqual(pending,self.api("/api/optics"))
            event = pending["pending"]
            self.assertEqual(event["source"],"pineacam_sample")
            self.assertEqual(event["ocr_candidates"],dict(value=205,unit="lx"))
            self.assertNotIn("value",event["params"])
            self.assertNotIn("local_path",event["photo_attachment"])
            self.assertRaises(HTTPError,self.change,"sample",pending)
            self.assertRaises(HTTPError,self.change,"confirm",state,value="300")
            done = self.change("confirm",pending,value="204.5")
            self.assertRaises(HTTPError,self.change,"confirm",pending,value="204.5")
            self.assertEqual(done["count"],15)
            self.assertEqual(done["target"],dict(angle=75,repeat=1))
            row = done["readings"][0]
            self.assertEqual(row["params"]["value"],204.5)
            self.assertEqual(row["ocr_candidates"]["value"],205)
            self.assertEqual(row["photo_attachment"],event["photo_attachment"])
            self.assertEqual(self.api("/api/batches/"+BATCH+"/"+row["asset_saved_path"]),CARD.read_bytes())
            device.assert_not_called()

    def test_explicit_capture_and_ocr_failure(self):
        self.srv.pineacam = True
        pid = "b"*32
        frame = dict(photo_id=pid,sha256=sha256_bytes(CARD.read_bytes()),path=str(CARD),
                     saved_at="2026-12-19T04:00:00Z")
        result = dict(photo_id=pid,sha256=frame["sha256"],model="pp_ocr.mud",text="205 lx",lines=[])
        with patch("labreplay.camera._execute") as device:
            state = self.api("/api/optics")
            body = dict(version=state["version"])
            self.assertRaises(HTTPError,self.api,"/api/optics/capture")
            self.assertRaises(HTTPError,self.api,"/api/optics/capture",body)
            self.assertRaises(HTTPError,self.api,"/api/optics/capture",body,Origin="https://example.com")
            self.assertRaises(HTTPError,self.change,"capture",state,local_path="no")
            self.assertRaises(HTTPError,self.api,"/api/batches/"+BATCH+"/pineacam",{},Origin=self.base)
            device.assert_not_called()
            device.side_effect = RuntimeError("offline")
            self.assertRaises(HTTPError,self.change,"capture",state)
            self.assertEqual(device.call_count,1)
            self.assertEqual(self.api("/api/optics"),state)
            for bad in (dict(result,text="档位 H"),dict(result,text=""),dict(result,text=None),
                        dict(result,sha256="bad"),RuntimeError("offline")):
                device.reset_mock()
                device.side_effect = [frame,bad]
                pending = self.change("capture",state)
                self.assertRaises(HTTPError,self.change,"capture",pending)
                self.assertRaises(HTTPError,self.change,"capture",state)
                self.assertEqual(device.call_args_list,[
                    call("camera_capture",{"resolution":"1280x720"}),
                    call("camera_ocr",{"photo_id":pid,"language":"ch"})])
                self.assertEqual(pending["count"],14)
                self.assertFalse(pending["pending"]["ocr_candidates"])
                self.assertEqual(pending["pending"]["photo_attachment"]["sha256"],frame["sha256"])
                self.assertRaises(HTTPError,self.change,"confirm",pending,value="")
                state = self.change("discard",pending)
                self.assertIsNone(state["pending"])
            device.side_effect = [frame,dict(result,text="205")]
            manual = self.change("confirm",self.change("capture",state),value="205")
            self.assertEqual(manual["readings"][0]["source"],"pineacam")
            self.assertEqual(manual["readings"][0]["params"]["value"],205)
            self.assertFalse(manual["readings"][0]["ocr_candidates"])
            device.side_effect = [frame,result]
            recognized = self.change("capture",manual)
            self.assertEqual(recognized["pending"]["ocr_candidates"]["value"],205)
            self.assertEqual(recognized["count"],15)
            paired = self.change("pair",recognized,reported="250",voice=True)
            self.assertEqual(paired["pending"]["check"],"conflict")
            self.assertEqual(paired["pending"]["event_id"],recognized["pending"]["event_id"])
            self.assertEqual(paired["pending"]["photo_attachment"],recognized["pending"]["photo_attachment"])
            self.assertRaises(HTTPError,self.change,"confirm",paired,value="205")
            checked = self.change("confirm",paired,value="205",note="对照实拍读数")
            self.assertEqual(checked["readings"][-1]["source"],"pineacam")
            self.assertEqual(checked["readings"][-1]["review_note"],"对照实拍读数")

    def test_units_manual_and_completion(self):
        for text in ("205","2 klx","-20 lx","5 lx 8 lx","档位 G","205 W","1e5 lx","10,205 lx","205 lx ×10"):
            self.assertFalse(read_lux(text))
        for text in ("照度：205.5 lx","205.5\nLUX","205.5勒克斯"):
            self.assertEqual(read_lux(text),dict(value=205.5,unit="lx"))
        state = self.api("/api/optics")
        for value in ("","-1","NaN","1,2","2 klx","1e9",None,True):
            self.assertRaises(HTTPError,self.change,"confirm",state,value=value)
        for i in range(14,21):
            self.assertEqual(state["target"],dict(angle=15*(i//3),repeat=1+i%3))
            state = self.change("confirm",state,value="0")
            self.assertIsNone(state["readings"][-1]["photo_attachment"])
        self.assertIsNone(state["target"])
        self.assertEqual(state["count"],21)
        self.assertRaises(HTTPError,self.change,"confirm",state,value="2")
        finished = self.change("finish",state)
        self.assertTrue(finished["closed_at"])
        self.assertEqual(finished["timeline"],state["timeline"])
        self.assertEqual(finished["readings"],state["readings"])
        self.assertIsNone(finished["target"])
