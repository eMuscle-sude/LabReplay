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
        safe = re.sub(r"\[?(EVID:[A-Za-z0-9:_-]+)\]?",r'<button type="button" class="chip" data-ref="\1">\1</button>',escape(value))
        cls = ' class="lead"' if marker=="" else (' class="item-card"' if marker=="-" else "")
        body.append(f"<{tag}{cls}>{safe}</{tag}>")
        if marker=="":
            body.append('<section class="chart-card"><div id="chart" class="plot-host"></div><div id="tip" class="chart-tooltip" hidden></div></section>')
    script = (STATIC/"chart.js").read_text(encoding="utf-8")
    embedded = dump(dict(data=data,images=images)).replace("<",r"\u003c")
    return """<!doctype html><html lang="zh-CN"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:">
<title>实验回放 · """+escape(payload["title"])+"""</title>
<style>
*{box-sizing:border-box}[hidden]{display:none!important}
body{margin:0;background:radial-gradient(ellipse at top left,#e6e4ff,transparent 60%),radial-gradient(ellipse at right,#ffe9ec,transparent 65%),linear-gradient(125deg,#f8fbff,#e4efff) fixed;color:#19223e;font:15px/1.65 "PingFang SC","Microsoft YaHei UI",system-ui,sans-serif;font-variant-numeric:tabular-nums}
.page{max-width:980px;margin:0 auto;padding:28px 20px 48px}
.bar{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 18px;border-radius:14px;background:linear-gradient(132deg,#fffffffa,#ffffffbd);backdrop-filter:blur(20px);border:1px solid white;margin-bottom:18px;font-size:13px;color:#394562}
.bar b{color:#5948d9;font-size:15px}
h1{margin:0 0 8px;font-size:24px;letter-spacing:-.02em}
h2{margin:22px 0 10px;font-size:16px;color:#19223e}
.lead{margin:0 0 16px;color:#394562;background:#f4f5ffb0;border:1px solid #fff;border-radius:12px;padding:11px 14px;font-size:14px}
.chart-card,.item-card,dialog{background:linear-gradient(132deg,#fffffffa,#ffffffbd);backdrop-filter:blur(20px);border:1px solid white;border-radius:21px;box-shadow:0 14px 32px -14px #4655a328}
.chart-card{position:relative;padding:16px;overflow-x:auto}
.item-card{padding:12px 15px;margin-bottom:9px;overflow-wrap:anywhere}
.chip{display:inline-flex;align-items:center;padding:3px 9px;margin:2px 4px;border-radius:8px;border:1px solid #d1d7f0;background:#f5f6ff;color:#4535b6;font:600 12px inherit;cursor:pointer}
.chip:hover{background:#eceeff;border-color:#5948d9}
.plot-host{min-width:640px}.plot{width:100%;height:auto;display:block}
.chart-tooltip{position:absolute;pointer-events:none;background:rgba(20,39,43,.94);color:#fff;padding:7px 10px;border-radius:9px;font-size:12px;transform:translate(-50%,-115%);white-space:nowrap}
.chart-tooltip b{color:#7ef2d4}
dialog{margin:auto;width:min(92vw,720px);padding:20px 22px}dialog::backdrop{background:#27275752}
.modal-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px}.modal-head h3{margin:0;font-size:16px}
.modal-close{border:0;background:#f5f6ff;border-radius:8px;width:30px;height:30px;font-size:16px;cursor:pointer}
pre{background:#f2f5ff;border:1px solid #e3e6f4;border-radius:12px;padding:12px 14px;white-space:pre-wrap;overflow-wrap:anywhere;font:13px/1.6 Consolas,monospace}
.photo-wrap{position:relative;border-radius:12px;overflow:hidden;border:1px solid #e3e6f4;margin-bottom:10px}img{width:100%;display:block}.photo-wrap svg{position:absolute;inset:0;width:100%;height:100%}
.refs{display:flex;flex-wrap:wrap;gap:6px}

@media print{body{background:white}.chart-card,.item-card{box-shadow:none}}
</style>
<div class="page"><div class="bar"><b>实验回放 · 零幻觉复盘报告</b><span>"""+escape(data["batch_id"])+" · 快照 "+data["snapshot_id"][:8]+"""</span></div>"""+ "\n".join(body)+"""
<h2>全部可溯源证据索引</h2><div id="refs" class="refs"></div></div><dialog></dialog>
<script id="payload" type="application/json">"""+embedded+"</script><script>"+script+"""
const {data, images}=JSON.parse(document.getElementById('payload').textContent);
const openRef=ref=>evidenceDialog(data.evidence_index[ref],images[ref]);
chart(document.getElementById('chart'),data,(s,p,ref)=>openRef(ref),chartDomain(data.segments),{tooltipEl:document.getElementById('tip')});
document.querySelectorAll('[data-ref]').forEach(b=>{b.textContent=friendlyRef(b.dataset.ref);b.onclick=()=>openRef(b.dataset.ref);});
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
        claim = e["event_id"]+" 现场记录已确认"
        if e["kind"] == "evidence" and e["photo_attachment"] and e["source"] in ("pineacam","pineacam_sample"):
            origin = "测试卡（松果识别）" if e["source"] == "pineacam_sample" else "松果实拍"
            gear = e["params"].get("detector_gear")
            claim = " · ".join(filter(None, (e["event_id"], origin, e["run_id"], e["sample_id"],
                                              f"本条确认档位 {gear}" if gear else "仅留原图，档位未确认")))
        findings.append(dict(claim=claim, citations=refs,confidence_note=""))
    if not findings and data["evidence_index"]:
        findings.append(dict(claim="时序判定 "+data["order_status"] if "order_status" in data else "已有原始材料",
                             citations=list(data["evidence_index"]),confidence_note=""))
    return export_report(store,batch_id,analysis_run_id,dict(title="实验回放 · "+batch_id,
                         executive_summary=RULE, findings=findings,
                         confounders_and_gaps=data["confounders"]+data["missing"],
                         next_experiments=data["next_questions"]),rule_only=True)
