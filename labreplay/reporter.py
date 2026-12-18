import base64
import re
from html import escape
from uuid import uuid4

from .models import PROJECT, validate_batch_id, sha256_bytes
from .store import dump, inside, load, save
from .verifier import verify_report_draft

STATIC = PROJECT/"labreplay/static"
RULE = "仅确定性规则核算（待补模型回合）"


def analysis_for(store, batch_id, rid):
    return load(inside(inside(store.batch(batch_id),"analyses"),validate_batch_id(rid)+".json"))


def sections(payload):
    yield "#",payload["title"]
    yield "",payload["executive_summary"]
    yield "##","复盘发现"
    for f in payload["findings"]:
        yield "-", " ".join([f["claim"],f.get("confidence_note",""),*(f"[{r}]" for r in f["citations"])])
    for key,title in (("confounders_and_gaps","混杂与缺口"),("next_experiments","下一轮实验")):
        yield "##",title
        for item in payload.get(key,[]):
            yield "-",item
    if payload.get("external_literature"):
        yield "##","外部文献参考 · 与本批实测事实隔离"
        for item in payload["external_literature"]:
            yield "-",f'{item["title"]} · {item["doi_or_url"]} · {item["status"]}'


def html_report(store, data, payload):
    images = {}
    for ref,item in data["evidence_index"].items():
        if "photo" in item:
            photo = item["photo"]
            try:
                path = store.asset(data["batch_id"], photo["asset_filename"])
                raw = path.read_bytes()
            except OSError:
                continue
            if sha256_bytes(raw)==photo["sha256"]:
                mime = "image/jpeg" if path.suffix==".jpg" else "image/png"
                images[ref] = f"data:{mime};base64,"+base64.b64encode(raw).decode("ascii")
    body = []
    for marker, value in sections(payload):
        tag = {"#":"h1","##":"h2","-":"article","":"p"}[marker]
        safe = re.sub(r"\[?(EVID:[A-Za-z0-9:_-]+)\]?",r'<button data-ref="\1">\1</button>',escape(value))
        body.append(f"<{tag}>{safe}</{tag}>")
        if marker=="":
            body.append('<section id="chart"></section>')
    script = (STATIC/"chart.js").read_text(encoding="utf-8")
    embedded = dump(dict(data=data,images=images)).replace("<",r"\u003c")
    return """<!doctype html><html lang="zh-CN"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:">
<title>实验回放 · """+escape(payload["title"])+"""</title>
<style>body{margin:0 auto;max-width:1000px;background:#f4f7fa;color:#142f44;font:16px/1.7 system-ui;padding:4vw;overflow-wrap:anywhere}
header{color:#007b70;font-weight:bold}section,article,dialog{border:1px solid #dde6ed;border-radius:12px;padding:16px;margin-bottom:10px;background:white}
button{color:#007b70;border:0;border-radius:6px;background:#e4f5f2;padding:7px;margin:4px;cursor:pointer}
.plot{width:100%;min-width:690px;font:14px system-ui}section{overflow:auto}[role=button]{cursor:pointer}circle:hover{fill:#007b70}
dialog{margin:auto;width:min(90vw,700px)}dialog::backdrop{background:#10283e99}pre{white-space:pre-wrap;overflow-wrap:anywhere}
.close{float:right}.photo{position:relative}img{width:100%;display:block}.photo svg{position:absolute;inset:0;width:100%}</style>
<header>LABREPLAY　/　"""+escape(data["batch_id"])+"　·　"+data["snapshot_id"]+"</header>"+ "\n".join(body)+"""
<h2>原始证据索引</h2><div id="refs"></div><dialog></dialog>
<script id="payload" type="application/json">"""+embedded+"</script><script>"+script+"""
const {data, images}=JSON.parse(document.getElementById('payload').textContent);
const openRef=ref=>evidenceDialog(data.evidence_index[ref],images[ref]);
chart(document.getElementById('chart'),data,(s,p,ref)=>openRef(ref));
document.querySelectorAll('[data-ref]').forEach(b=>b.onclick=()=>openRef(b.dataset.ref));
for(const ref of Object.keys(data.evidence_index)) document.getElementById('refs').append(chip(ref,openRef));
</script></html>"""


def export_report(store, batch_id, analysis_run_id, report_payload, *, rule_only=False):
    with store.writing():
        data = analysis_for(store,batch_id,analysis_run_id)
        root = store.batch(batch_id)
        m = load(root/"manifest.json")
        if data["snapshot_id"] != m["snapshot_id"] or data["batch_id"] != batch_id:
            return dict(verified=False,verification_errors=["STALE_SNAPSHOT"])
        check = verify_report_draft(data,report_payload)
        if not check["verified"]:
            return dict(check,verification_errors=check["errors"])
        rid = uuid4().hex
        reports = inside(root,"reports")
        folder = reports/rid
        folder.mkdir()
        result = dict(analysis=data, report=report_payload, verification=check, run_id=rid, rule_only=rule_only)
        save(folder/"result.json", result)
        markdown = "\n\n".join(f"{marker} {escape(value,quote=False)}" for marker,value in sections(report_payload))
        (folder/"report.md").write_text(markdown, encoding="utf-8")
        (folder/"report.html").write_text(html_report(store,data,report_payload), encoding="utf-8")
        if not data["redact_event_ids"]:
            save(reports/"latest.json", dict(run_id=rid,snapshot_id=m["snapshot_id"]))
            m["version_token"] = uuid4().hex
            save(root/"manifest.json",m)
        base = folder.relative_to(PROJECT if folder.is_relative_to(PROJECT) else store.root)
        return dict(verified=True, verification_errors=[], run_id=rid,
                    report_md_path=(base/"report.md").as_posix(), report_html_path=(base/"report.html").as_posix(),
                    result_json_path=(base/"result.json").as_posix(), web_url=f"http://127.0.0.1:8765/#batch={batch_id}")


def build_rule_only_report(store, batch_id, analysis_run_id):
    data = analysis_for(store,batch_id,analysis_run_id)
    findings = []
    for s in data["segments"]:
        parts = []
        if s["n_recorded"]:
            parts.append(f'实测 {s["n_recorded"]} 点，{s["first"]} → {s["last"]}')
            if s["pct_change"] is not None:
                parts.append(f'段内 {s["pct_change"]:+.2f}%')
        if s["exact_stats_blocked"]:
            parts.append(f'饱和截断，峰强 >{s["lower_bound"]}')
        if s.get("per_cycle_missing"):
            parts.append(f'仅日志范围 {s["range_min"]}–{s["range_max"]}' if "range_min" in s else "范围缺失")
        if s.get("quant_values_absent"):
            parts.append("仅定性观察，缺逐圈数值")
        findings.append(dict(claim=f'{s["run_id"]} · {s["sample_id"]}　'+("，".join(parts) or "缺失"),
                             citations=s["curve_refs"]+s["log_refs"],confidence_note=""))
    for e in data["confirmed_events"]:
        refs = ["EVID:event:"+e["event_id"]]
        if "confirmation_event_id" in e:
            refs.append("EVID:event:"+e["confirmation_event_id"])
        if e["photo_attachment"]:
            refs.append("EVID:photo:"+e["photo_attachment"]["sha256"][:12])
        findings.append(dict(claim=e["event_id"]+" 现场记录已确认", citations=refs,confidence_note=""))
    if not findings and data["evidence_index"]:
        findings.append(dict(claim="时序判定 "+data["order_status"] if "order_status" in data else "已有原始材料",
                             citations=list(data["evidence_index"]),confidence_note=""))
    return export_report(store,batch_id,analysis_run_id,dict(title="实验回放 · "+batch_id,
                         executive_summary=RULE, findings=findings,
                         confounders_and_gaps=data["confounders"]+data["missing"],
                         next_experiments=data["next_questions"]),rule_only=True)
