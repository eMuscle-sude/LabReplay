import base64
import io
import json
import os
from unittest.mock import patch
from urllib.error import HTTPError, URLError
from urllib.parse import parse_qs, urlsplit
import wave

from labreplay import ai, optics, xfyun
from tests.test_web import ServerTest


class ModelTest(ServerTest):
    overview = True

    def setUp(self):
        super().setUp()
        self.vision = dict(kind="vision", base_url="https://images.invalid/v1/",
                           model="qwen3.5-flash", key="only-for-pictures")
        self.voice = dict(kind="voice", base_url="https://sound.invalid/v1/chat/completions",
                          model="qwen3.5-omni-flash", key="only-for-audio")

    def post(self, action, body):
        return self.api("/api/ai/"+action, body, Origin=self.base)

    def fail_call(self, action, body):
        with self.assertRaises(HTTPError) as failed:
            self.post(action, body)
        with failed.exception as response:
            self.assertEqual(response.code, 400)
            return json.load(response)["error"]

    def test_origin_and_secret_scope(self):
        for action in ("save", "test", "run", "clear"):
            for headers in ({}, {"Origin":"https://other.invalid"}):
                with self.assertRaises(HTTPError) as failed:
                    self.api("/api/ai/"+action, self.vision, **headers)
                self.assertEqual(failed.exception.code, 403)
        with patch("labreplay.ai.build_opener") as network:
            v = self.post("save", self.vision)
            a = self.post("save", self.voice)
            self.assertEqual(a["base_url"], "https://sound.invalid/v1")
            self.assertEqual(set(a), {"revision", "model", "base_url"})
            self.assertEqual(self.api("/api/ai/settings"), dict(vision=v, voice=a, chat=ai._public({})))
            self.assertNotIn("only-for-", json.dumps(self.api("/api/ai/settings")))
            for k, cfg in [("vision", self.vision), ("voice", self.voice)]:
                path = self.srv.store.root/(".env.ai-"+k)
                if os.name == "nt":
                    self.assertNotIn(cfg["key"].encode(), path.read_bytes())
                else:
                    self.assertEqual(path.stat().st_mode & 0o777, 0o600)
                self.assertRaises(HTTPError, self.api, "/"+path.name)
            self.assertIn("设置已更新", self.fail_call("clear", dict(kind="vision")))
            self.post("clear", dict(kind="voice", revision=a["revision"]))
            self.assertFalse(self.api("/api/ai/settings")["voice"]["revision"])
            self.assertEqual(v, self.api("/api/ai/settings")["vision"])
            network.assert_not_called()

    def test_url_and_key_binding(self):
        v = self.post("save", self.vision)
        with patch("labreplay.ai.build_opener") as network:
            for url in ("http://remote.invalid", "https://user:pw@remote.invalid",
                        "https://remote.invalid/v1?key=bad", "https://remote.invalid/../v1",
                        "https://remote.invalid:99999", "https://remote.invalid/#a",
                        "https://{WorkspaceId}.example", "file:///test", "https://a\r\nheader"):
                self.fail_call("test", dict(self.vision, revision=v["revision"], base_url=url))
            draft = dict(v, kind="vision", model="other", key="")
            self.fail_call("test", dict(draft, base_url=self.voice["base_url"]))
            self.fail_call("save", dict(draft, base_url=self.voice["base_url"]))
            self.fail_call("save", dict(draft, key="key\nheader"))
            self.assertEqual(v, self.api("/api/ai/settings")["vision"])
            network.assert_not_called()

    @patch("labreplay.ai.build_opener")
    def test_drafts_use_only_fixed_samples(self, opener):
        send = opener.return_value.open
        send.side_effect = [
            io.BytesIO(b'{"choices":[{"message":{"content":"205 lx"}}]}'),
            io.BytesIO(b'data: {"choices":[{"delta":{"content":"25"}}]}\n\n'
                       b'data: {"choices":[{"delta":{"content":"0 lx"}}]}\n\ndata: [DONE]\n'),
            io.BytesIO(b'{"choices":[{"message":{"content":"202 lx"}}]}')]
        with patch("labreplay.camera._execute") as device:
            self.assertTrue(self.post("test", self.vision)["matched"])
            self.assertTrue(self.post("test", self.voice)["matched"])
            self.assertFalse(self.post("test", self.vision)["matched"])
            device.assert_not_called()
        self.assertFalse(any(c["revision"] for c in self.api("/api/ai/settings").values()))
        requests = [item.args[0] for item in send.call_args_list]
        self.assertEqual(requests[0].get_header("Authorization"), "Bearer "+self.vision["key"])
        self.assertEqual(requests[1].get_header("Authorization"), "Bearer "+self.voice["key"])
        self.assertEqual(requests[1].full_url, self.voice["base_url"])
        image, audio = (json.loads(req.data) for req in requests[:2])
        self.assertTrue(audio["stream"])
        self.assertEqual(audio["modalities"], ["text"])
        picture = image["messages"][0]["content"][0]["image_url"]["url"]
        sound = audio["messages"][0]["content"][0]["input_audio"]["data"]
        self.assertEqual(base64.b64decode(picture.split(",")[1]), optics.CARD.read_bytes())
        self.assertEqual(base64.b64decode(sound.split(",")[1]), ai.VOICE_SAMPLE.read_bytes())

    @patch("labreplay.ai.build_opener")
    def test_saved_models_live_use_keeps_batch_unchanged(self, opener):
        send = opener.return_value.open
        send.side_effect = lambda *a, **kw: io.BytesIO(b'{"choices":[{"message":{"content":"204 lx"}}]}')
        v = self.post("save", self.vision)
        v = self.post("save", dict(v, kind="vision", model="replacement", key=""))
        self.fail_call("run", dict(kind="vision", task="lux", revision="stale"))
        initial = self.api("/api/optics")
        pending = self.api("/api/optics/sample", dict(version=initial["version"], reported="250"),
                           Origin=self.base)
        run = dict(kind="vision", revision=v["revision"], task="lux")
        self.fail_call("run", dict(run, event_id="old"))
        send.assert_not_called()
        result = self.post("run", dict(run, event_id=pending["pending"]["event_id"],
                                       base_url="https://other.invalid"))
        self.assertEqual(result["reading"], 204)
        req = send.call_args.args[0]
        self.assertEqual(req.full_url, "https://images.invalid/v1/chat/completions")
        self.assertEqual(req.get_header("Authorization"), "Bearer "+self.vision["key"])
        self.assertEqual(json.loads(req.data)["model"], "replacement")
        self.assertEqual(pending, self.api("/api/optics"))
        self.assertEqual(pending["pending"]["check"], "conflict")
        a = self.post("save", dict(self.voice, model="qwen3.8-omni-flash"))
        voice = dict(kind="voice", revision=a["revision"])
        self.fail_call("run", dict(voice, task="dictate", data="bad!"))
        self.fail_call("run", dict(voice, task="dictate", data="AAAA"))
        self.fail_call("run", dict(voice, task="image", data="AAAA"))
        self.fail_call("run", dict(run, task="image", data="AAAA"))
        data = base64.b64encode(ai.VOICE_SAMPLE.read_bytes()).decode()
        self.assertEqual(self.post("run", dict(voice, task="dictate", data=data))["reading"], 204)
        self.assertNotIn("reading", self.post("run", dict(voice, task="ask", data=data)))
        self.assertNotIn("reading", self.post("run", dict(voice, task="transcribe", data=data)))
        self.post("run", dict(voice, task="text", text="本次测试"))
        self.assertEqual(json.loads(send.call_args.args[0].data)["reasoning_effort"], "none")
        self.assertEqual(pending, self.api("/api/optics"))

    @patch("labreplay.ai.build_opener")
    def test_errors_and_partial_stream_are_not_results(self, opener):
        send = opener.return_value.open
        secret = self.vision["key"]
        send.side_effect = [
            HTTPError("https://example.invalid", 401, secret, {}, io.BytesIO(secret.encode())),
            URLError(secret), TimeoutError(secret),
            io.BytesIO(b'data: {"choices":[{"delta":{"content":"20 lx"}}]}\n'),
            io.BytesIO(b'{"error":"secret"}'),
            io.BytesIO(json.dumps({"choices":[{"message":{"content":secret}}]}).encode()),
            io.BytesIO(b" "* (ai.MAX_RESPONSE+1))]
        for msg in ("401", "无法连接", "无法连接", "完整文本", "完整文本", "敏感内容", "过长"):
            error = self.fail_call("test", self.vision)
            self.assertIn(msg, error)
            self.assertNotIn(secret, error)
        self.assertIsNone(ai._NoRedirect().redirect_request(None, None, 307, "", {}, "https://other.invalid"))

    @patch("labreplay.xfyun._exchange")
    def test_iflytek_picture_credentials_and_response(self, exchange):
        draft = dict(kind="vision", base_url=xfyun.IMAGE, model="imagev3",
                     app_id="abcd1234", key="picture_key", secret="picture_secret")
        for field in ("app_id", "key", "secret"):
            self.fail_call("test", dict(draft, **{field:""}))
        self.fail_call("test", dict(draft, base_url="wss://other.invalid"))
        saved = self.post("save", draft)
        self.assertEqual(set(saved), {"base_url", "model", "revision"})
        self.assertEqual(self.api("/api/ai/settings")["vision"], saved)
        reuse = dict(saved, kind="vision")
        self.fail_call("test", dict(reuse, app_id="otherapp"))
        self.fail_call("test", dict(reuse, base_url="https://other.invalid"))
        exchange.assert_not_called()
        def chunk(status, text):
            return dict(header=dict(code=0), payload=dict(choices=dict(status=status, text=[dict(content=text)])))
        exchange.return_value = [chunk(0,"20"),chunk(2,"5 LUX")]
        self.assertTrue(self.post("test", reuse)["matched"])
        url, frames = exchange.call_args.args
        self.assertEqual(url.split("?")[0], xfyun.IMAGE)
        fields = parse_qs(urlsplit(url).query)
        auth = base64.b64decode(fields["authorization"][0]).decode()
        self.assertIn('api_key="picture_key"', auth)
        self.assertNotIn("picture_secret", auth)
        self.assertEqual(frames[0]["parameter"]["chat"]["domain"], "imagev3")
        image = frames[0]["payload"]["message"]["text"][0]
        self.assertEqual(base64.b64decode(image["content"]), optics.CARD.read_bytes())
        exchange.return_value = [chunk(1,"205 lx")]
        self.assertIn("完整文本", self.fail_call("test", reuse))
        exchange.return_value = [dict(header=dict(code=10005, message="picture_secret"))]
        error = self.fail_call("test", reuse)
        self.assertIn("10005", error)
        self.assertNotIn("picture_secret", error)

    @patch("labreplay.xfyun._exchange")
    def test_spark_audio_uses_pcm_and_complete_turn(self, exchange):
        draft = dict(kind="voice", model="spark-audio", base_url=xfyun.AUDIO, key="audio_key")
        self.fail_call("test", dict(draft, kind="vision"))
        self.fail_call("test", dict(draft, key=""))
        exchange.return_value = [{"type":"session.created"}, {"type":"response.text.delta","delta":"25"},
                                 {"type":"response.text.done","text":"250 lx"},
                                 {"type":"response.done","response":{"status":"completed"}}]
        self.assertTrue(self.post("test", draft)["matched"])
        url, frames, key = exchange.call_args.args
        self.assertEqual((url, key), (xfyun.AUDIO, draft["key"]))
        self.assertEqual(frames[0]["text"], ai.DICTATE)
        self.assertEqual(frames[-1]["type"], "input_audio_buffer.commit")
        self.assertTrue(all("text" not in frame for frame in frames[1:]))
        chunks = [base64.b64decode(frame["audio"]) for frame in frames[1:-1]]
        self.assertTrue(all(len(part)<=32000 for part in chunks))
        with wave.open(str(ai.VOICE_SAMPLE)) as wav:
            self.assertEqual(b"".join(chunks), wav.readframes(wav.getnframes()))
        saved = self.post("save", draft)
        self.post("run", dict(saved, kind="voice", task="text", text="差多少？"))
        self.assertEqual(len(exchange.call_args.args[1]), 2)
        exchange.return_value[-1]["response"]["status"] = "failed"
        self.fail_call("test", draft | saved)
        exchange.return_value = [{"type":"error","error":{"message":"audio_key"}}]
        self.assertNotIn("audio_key", self.fail_call("test", draft | saved))

    @patch("labreplay.ai.build_opener")
    def test_spark_text_has_separate_credentials_and_cannot_receive_images(self, opener):
        draft = dict(kind="chat", model="spark-x2.6", base_url=xfyun.MAAS, key="maas_key")
        self.fail_call("save", dict(draft, base_url="https://wrong.invalid"))
        self.fail_call("save", dict(draft, kind="vision"))
        self.fail_call("save", dict(draft, kind="voice"))
        saved = self.post("save", draft)
        self.fail_call("run", dict(saved, kind="chat", task="image", data="AA=="))
        send = opener.return_value.open
        send.assert_not_called()
        send.return_value = io.BytesIO(b'{"choices":[{"message":{"content":"45 lx"}}]}')
        self.assertTrue(self.post("test", dict(saved, kind="chat"))["matched"])
        req = send.call_args.args[0]
        self.assertEqual(req.full_url, xfyun.MAAS+"/chat/completions")
        self.assertEqual(req.get_header("Authorization"), "Bearer maas_key")
        body = json.loads(req.data)
        self.assertEqual(body["model"], "spark-x2.6")
        self.assertIsInstance(body["messages"][0]["content"], str)
        self.assertIn("max_completion_tokens", body)
        self.assertNotIn("max_tokens", body)
