import base64
import csv
import json
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, unquote, urlsplit

from . import ai, optics
from .camera import capture
from .engine import analyze_batch, compare_batches, compute
from .models import validate_batch_id
from .reporter import STATIC, build_rule_only_report
from .store import WorkspaceStore, dump, inside, load

TYPES = {"index.html":"text/html", "styles.css":"text/css", "app.js":"text/javascript", "chart.js":"text/javascript"}
OVERVIEW = {"overview.html":"text/html", "overview.js":"text/javascript", "overview.css":"text/css",
            "optics.js":"text/javascript", "optics.css":"text/css",
            "ai-settings.js":"text/javascript", "ai-settings.css":"text/css",
            "sample-meter.png":"image/png", "sample-bird.png":"image/png"}


def report_path(store, state):
    rid = state["latest_report_run_id"]
    if not rid:
        raise FileNotFoundError
    return inside(inside(store.batch(state["batch_id"]), "reports"), validate_batch_id(rid))


def detail(store, batch_id, since):
    token = load(store.batch(batch_id)/"manifest.json")["version_token"]
    if token == since:
        return dict(unchanged=True, version_token=token)
    state = store.get_batch_state(batch_id)
    report = None
    if state["latest_report_run_id"]:
        report = load(inside(report_path(store,state),"result.json"))
    analysis = report["analysis"] if report else compute(state)
    return dict(state=state, latest_analysis=analysis, latest_report=report,
                version_token=state["version_token"])


class Handler(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def send(self, status, data, mime="application/json; charset=utf-8"):
        if not isinstance(data,bytes):
            data = dump(data).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type",mime)
        self.send_header("Content-Length",str(len(data)))
        self.send_header("X-Content-Type-Options","nosniff")
        self.send_header("Cache-Control","no-store")
        self.send_header("Cross-Origin-Resource-Policy","same-origin")
        if mime.startswith("text/html") and self.server.overview:
            self.send_header("Content-Security-Policy","default-src 'self'; style-src 'self' 'unsafe-inline'; "
                             "object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'")
        elif mime.startswith("text/html") and unquote(urlsplit(self.path).path).strip("/") in ("","index.html"):
            self.send_header("Content-Security-Policy","default-src 'self'; object-src 'none'; frame-ancestors 'none'")
        try:
            self.end_headers()
            self.wfile.write(data)
        except ConnectionError:
            # A stopped analysis can finish after the browser has cancelled the request.
            self.close_connection = True

    def handle_api(self):
        try:
            host = self.headers.get("Host","")
            origin = self.headers.get("Origin")
            if host not in self.server.hosts or (origin and origin != "http://"+host):
                return self.send(403,{"error":"仅允许本机同源访问"})
            url = urlsplit(self.path)
            parts = unquote(url.path).strip("/").split("/")
            query = {k:v[0] for k,v in parse_qs(url.query).items()}
            if self.command=="GET":
                result = self.get(parts,query)
            else:
                n = int(self.headers.get("Content-Length","0"))
                if self.headers.get_content_type() != "application/json" or not 0 <= n <= 32*1024*1024:
                    return self.send(400,{"error":"请提交 32 MiB 以内 JSON"})
                args = json.loads(self.rfile.read(n) or b"{}")
                if not isinstance(args,dict):
                    raise ValueError()
                result = self.post(parts,args)
            if result is not None:
                self.send(200,result)
        except FileNotFoundError:
            self.send(404,{"error":"批次、资源或报告不存在"})
        except (ValueError,TypeError,KeyError,IndexError,AttributeError,OverflowError,csv.Error) as exc:
            msg = str(exc) if type(exc) is ValueError else ""
            self.send(400,{"error":msg if msg and "/" not in msg and "\\" not in msg else "请检查输入、引用和文件格式"})
        except OSError:
            self.send(409,{"error":"文件暂时不可用，请重试"})

    do_GET = do_POST = handle_api

    def get(self, parts, query):
        store = self.server.store
        if len(parts)==1:
            types = OVERVIEW if self.server.overview else TYPES
            name = parts[0] or "index.html"
            if self.server.overview and name=="index.html":
                name = "overview.html"
            if name in types:
                mime = types[name]
                if not mime.startswith("image/"):
                    mime += "; charset=utf-8"
                return self.send(200,(STATIC/name).read_bytes(),mime)
        if parts==["api","health"]:
            return {"ok":True,"ai_settings":True} if self.server.overview else {"ok":True}
        if self.server.overview and parts==["api","optics"]:
            return optics.status(store,self.server.pineacam,self.server.wifi)
        if self.server.overview and parts==["api","ai","settings"]:
            return ai.settings(store)
        if parts==["api","compare"]:
            return compare_batches(store,query["a"],query["b"])
        if parts[:2]!=["api","batches"]:
            raise FileNotFoundError
        if len(parts)==2:
            items = []
            for path in sorted(store.batches.glob("*/manifest.json")):
                if path.parent.is_symlink() or path.is_symlink():
                    continue
                m = load(path)
                items.append({k:m[k] for k in ("batch_id","detector_gear","version_token","format_type")})
            return dict(batches=items, pineacam=self.server.pineacam)
        bid = validate_batch_id(parts[2])
        if len(parts)==3:
            return detail(store,bid,query.get("since"))
        if len(parts)==5 and parts[3]=="evidence":
            return store.read_evidence_slice(bid,parts[4])
        if len(parts)==5 and parts[3]=="assets":
            path = store.asset(bid,parts[4])
            return self.send(200,path.read_bytes(),"image/png" if path.suffix==".png" else "image/jpeg")
        if parts[3:]==["report.html"]:
            path = inside(report_path(store,store.get_batch_state(bid)),"report.html")
            return self.send(200,path.read_bytes(),"text/html; charset=utf-8")
        raise FileNotFoundError

    def preview(self, args):
        wifi = self.server.wifi
        if not wifi or args:
            raise ValueError("请从已配置无线松果的工作台开启预览")
        self.send_response(200)
        self.send_header("Content-Type","application/x-ndjson")
        self.send_header("Cache-Control","no-store")
        self.send_header("Cross-Origin-Resource-Policy","same-origin")
        self.send_header("X-Content-Type-Options","nosniff")
        self.send_header("Connection","close")
        self.end_headers()
        stream = wifi.stream()
        try:
            self.connection.settimeout(7)
            try:
                for frame in stream:
                    self.wfile.write(json.dumps(frame).encode()+b"\n")
                error = "没有收到新画面，请检查 Wi-Fi 和松果 RTSP 推流。"
            except ValueError as exc:
                error = str(exc)
            self.wfile.write(json.dumps({"error":error}).encode()+b"\n")
        except OSError:
            # Closing the panel or leaving the page cancels the video response.
            pass
        finally:
            stream.close()
            self.close_connection = True

    def post(self, parts, args):
        store = self.server.store
        if self.server.overview:
            if len(parts)!=3 or parts[0]!="api" or parts[1] not in ("ai","optics"):
                raise FileNotFoundError
            if self.headers.get("Origin") != "http://"+self.headers["Host"]:
                return self.send(403,{"error":"请从本机工作台操作"})
            if parts[1]=="ai":
                if parts[2] not in ("save","clear","test","run"):
                    raise FileNotFoundError
                return ai.handle(store,parts[2],args)
            if parts[2]=="preview":
                return self.preview(args)
            return optics.update(store,self.server.pineacam,parts[2],wifi=self.server.wifi,**args)
        if parts==["api","batches","import"]:
            if "files" in args:
                files = args.pop("files")
                if args.pop("base64",False):
                    files = {k:base64.b64decode(v,validate=True) for k,v in files.items()}
                return store.import_batch_files(files,**args)
            return store.import_batch(**args)
        if len(parts)<4 or parts[:2]!=["api","batches"]:
            raise FileNotFoundError
        bid = validate_batch_id(parts[2])
        if parts[3:]==["pineacam"] and self.server.pineacam:
            if self.headers.get("Origin") != "http://"+self.headers["Host"]:
                return self.send(403,{"error":"请从本机工作台发起拍摄"})
            return capture(store,bid,**args)
        if parts[3:]==["events"]:
            return store.log_event(bid,**args)
        if len(parts)==6 and parts[3]=="events" and parts[5]=="confirm":
            return store.confirm_event(bid,parts[4],**args)
        if parts[3:]==["analyze"]:
            export = args.pop("export",False)
            result = analyze_batch(store,bid,**args)
            if export:
                result["export"] = build_rule_only_report(store,bid,result["analysis_run_id"])
            return result
        raise FileNotFoundError


def create_server(store=None, host="127.0.0.1", port=8765, *, pineacam=False, overview=False, wifi=None):
    if host not in ("localhost","127.0.0.1"):
        raise ValueError("仅允许绑定本机回环地址")
    if wifi is not None:
        if not overview or pineacam:
            raise ValueError("无线松果仅支持独立的新版总览")
        from .rtsp import Preview
        wifi = Preview(wifi)
    store = store or WorkspaceStore()
    if overview:
        store = optics.demo_store(store.root)
    server = ThreadingHTTPServer((host,port), Handler)
    server.store = store
    server.overview = overview
    server.pineacam = pineacam or bool(wifi)
    server.wifi = wifi
    server.hosts = {f"{h}:{server.server_port}" for h in ("localhost","127.0.0.1")}
    return server
