from collections import Counter
from datetime import datetime
from itertools import pairwise
from uuid import uuid4

from .models import EVIDENCE_STATUSES, EvidenceItem
from .store import dump, inside, save


def change(first, last):
    delta = last-first
    return dict(delta=delta, pct_change=delta/first*100 if first else None)


def trend(diffs):
    if not diffs:
        return "single_point"
    if len(diffs) >= 2 and diffs[-2:] == [0, 0]:
        return "plateau_tail"
    if all(d > 0 for d in diffs):
        return "monotonic_inc"
    if all(d < 0 for d in diffs):
        return "monotonic_dec"
    return "mixed"


def add_lines(parsed, index, kind, start, end=None):
    end = end or start
    ref = f"EVID:{kind}:L{start}" + (f"-L{end}" if end > start else "")
    text = "\n".join(parsed["raw_lines"][kind][start-1:end])
    index[ref] = EvidenceItem(ref, text, start, end).to_dict()
    return ref


def segment(points, parsed, index, events):
    points.sort(key=lambda p: p["cycle"])
    first = points[0]
    run, sample = first["run_id"], first["sample_id"]
    logs = [e for e in parsed["log_entries"] if e["run_id"] == run]
    refs = [f'EVID:log:L{e["line_no"]}' for e in logs]
    rows = sorted(p["line_no"] for p in points)
    start = prev = rows[0]
    curve = []
    for line in rows[1:]:
        if line != prev+1:
            curve.append(add_lines(parsed,index,"curve",start,prev))
            start = line
        prev = line
    curve.append(add_lines(parsed,index,"curve",start,prev))
    linked = [e for e in events if e["run_id"] == run and e["sample_id"] in (None,sample)]
    counts = Counter(p["status"] for p in points)
    values = [p["value"] for p in points if p["status"] == "recorded"]
    s = dict(run_id=run, sample_id=sample, run_start_s=first["run_start_s"], points=points,
             counts_by_status={k:counts[k] for k in EVIDENCE_STATUSES}, n_recorded=len(values),
             status=first["status"] if len(counts)==1 else "mixed", n=len(points),
             operation=" ".join(e["operation"] for e in logs if e["operation"]),
             observation=" ".join(e["observation"] for e in logs if e["observation"]),
             curve_refs=curve, log_refs=refs, events=linked, exact_stats_blocked=bool(counts["saturated"]))
    if values:
        diffs = [b["value"]-a["value"] for a,b in pairwise(points)
                 if a["status"] == b["status"] == "recorded"]
        s.update(first=values[0], last=values[-1], min=min(values), max=max(values),
                 step_diffs=diffs, trend=trend(diffs) if len(diffs)==len(values)-1 else "mixed",
                 **change(values[0], values[-1]))
    if counts["saturated"]:
        s["lower_bound"] = min(p["lower_bound"] for p in points if p["status"] == "saturated")
    if counts["segment_only"]:
        s["quant_values_absent"] = True
    if counts["range_only"]:
        s["per_cycle_missing"] = True
        cycles = {p["cycle"] for p in points if p["status"] == "range_only"}
        for note in parsed["meta"]["range_notes"]:
            if (note["run_id"] in (None,run) and min(cycles)==note["start_cycle"]
                    and max(cycles)==note["end_cycle"] and note["unit"] in ("",first["unit"])):
                low, high = note["range_min"], note["range_max"]
                s.update(range_min=low, range_max=high, span=high-low,
                         rel_span_pct=(high-low)/low*100 if low else None, range_ref=f'EVID:log:L{note["line_no"]}')
                break
    return s


def transition(a, b):
    p, q = a["points"][-1], b["points"][0]
    start, end = a["run_start_s"], b["run_start_s"]
    t = dict(from_run_id=a["run_id"], to_run_id=b["run_id"], comparable=True,
             dt_start_s=end-start if start is not None and end is not None else None)
    if a["sample_id"] != b["sample_id"]:
        t.update(comparable=False, blocked_reason="different_sample")
    elif p["value"] is not None and q["value"] is not None:
        t.update(change(p["value"],q["value"]))
    else:
        t["exact_delta_blocked"] = True
        if q["status"] == "saturated" and p["value"] is not None and q["lower_bound"] > p["value"]:
            t["delta_lower_bound"] = q["lower_bound"]-p["value"]
        if p["status"] == "saturated" and q["value"] is not None and p["lower_bound"] > q["value"]:
            t["drop_lower_bound"] = p["lower_bound"]-q["value"]
    return t


def legacy(parsed, hidden):
    plan = parsed["plan"]
    original = [e for e in parsed["events"] if e["kind"]=="operation" and e["confirmed"]]
    ops = [e for e in original if e["id"] not in hidden]
    result = dict(order_status="no_trigger", last_operation_id=None, gap_ms=None, delta_pp=None,
                  parameter_deviations=[dict(id=e["id"], deviation=e["value"]-plan["target"], unit=e["unit"])
                                        for e in ops if e["key"]==plan["key"] and e["value"]!=plan["target"]])
    def percent(p):
        # Stored percentages are rounded. Keep the original counts until the final subtraction.
        return 100*p["bright"]/p["pixels"] if p.get("pixels") else p["value"]

    for prev, point in pairwise(parsed["points"]):
        d = percent(point)-percent(prev)
        if abs(d) < plan["alert_abs_pp"]:
            continue
        result.update(point_id=point["id"], delta_pp=round(d, 6), order_status="uncertain")
        at = datetime.fromisoformat(point["at"])
        if len(ops) != len(original) or any(not e["at"] or datetime.fromisoformat(e["at"]) == at for e in ops):
            break
        before = [(datetime.fromisoformat(e["at"]), e["id"]) for e in ops if datetime.fromisoformat(e["at"]) < at]
        if before:
            last, eid = max(before)
            if sum(t == last for t,_ in before) == 1:
                result.update(order_status="known", last_operation_id=eid,
                              gap_ms=round((at-last).total_seconds()*1000))
        break
    return result


def compute(state, focus_run_id=None, focus_point_id=None, focus_sample_id=None, redact_event_ids=None):
    parsed = state["parsed"]
    hidden = set(redact_event_ids or [])
    meta = parsed["meta"]
    index = {}
    for kind, lines in parsed["raw_lines"].items():
        if kind=="curve" and parsed["format_type"]=="legacy_replay_json" and hidden:
            # Legacy JSON embeds the audit events alongside measurements.
            continue
        for i, line in enumerate(lines, 1):
            if line.strip():
                add_lines(parsed,index,kind,i)
    events = [e for e in state["confirmed_events"]
              if e["event_id"] not in hidden and e.get("confirmation_event_id") not in hidden]
    for e in events:
        ref = "EVID:event:"+e["event_id"]
        raw = next(row for row in state["audit"] if row["event_id"] == e["event_id"])
        index[ref] = dict(ref_id=ref, text=dump(raw), event=raw)
        if "confirmation_event_id" in e:
            confirmation = next(row for row in state["audit"] if row["event_id"] == e["confirmation_event_id"])
            ref = "EVID:event:"+confirmation["event_id"]
            index[ref] = dict(ref_id=ref, text=dump(confirmation), event=confirmation)
        photo = e["photo_attachment"]
        if photo:
            ref = "EVID:photo:"+photo["sha256"][:12]
            index[ref] = dict(ref_id=ref, text=photo["ocr_text"], photo=photo)
    result = dict(batch_id=state["batch_id"], snapshot_id=state["snapshot_id"], meta=meta,
                  format_type=state["format_type"], evidence_index=index, segments=[], transitions=[],
                  pending_warnings=[e["clarifying_question"] for e in state["pending_events"] if e["event_id"] not in hidden],
                  confirmed_events=events, confounders=[], plan_checks=[], timing_status={}, missing=[],
                  next_questions=[], redact_event_ids=sorted(hidden))
    if parsed["format_type"] == "legacy_replay_json":
        result.update(legacy(parsed,hidden))
        return result
    groups = {}
    for point in parsed["points"]:
        groups.setdefault((point["run_id"],point["sample_id"]), []).append(point)
    segments = result["segments"]
    checks = result["plan_checks"]
    last_sample = {}
    for (run,sample), points in groups.items():
        s = segment(points,parsed,index,events)
        s["focused"] = bool(focus_run_id or focus_sample_id or focus_point_id is not None) and (
            focus_run_id in (None,run) and focus_sample_id in (None,sample)
            and (focus_point_id is None or any(str(p["point_id"])==str(focus_point_id) for p in points)))
        if segments:
            result["transitions"].append(transition(segments[-1],s))
            if sample in last_sample and last_sample[sample] is not segments[-1]:
                t = transition(last_sample[sample],s)
                result["transitions"].append(t)
                result["confounders"].append(f'{run} 同片复测跨过其他电极段，开测间隔 {t["dt_start_s"]} s，核对换液和累计扫描影响')
        if "晃匀" in s["operation"] and "加" in s["operation"]:
            result["confounders"].append(f'{run} 加样与晃匀并行，无法单独归因')
        if sample in last_sample and "加" in s["operation"] and "加" in last_sample[sample]["operation"]:
            result["confounders"].append(f'{run} 同片连续加样，浓度与累计扫描共同变化')
        last_sample[sample] = s
        segments.append(s)
        expected = meta["planned_cycles"]
        checks.append(dict(run_id=run, sample_id=sample, planned_cycles=expected, actual_cycles=len(points),
                           cycles_met=len(points)>=expected if expected else None,
                           per_cycle_complete=len(points)==s["n_recorded"],
                           plan_alert="saturation_detected" if s["exact_stats_blocked"] else None,
                           blank_control="空白片" in s["operation"]))
        if s["n_recorded"] < len(points):
            result["missing"].append(f'{run} 缺 {len(points)-s["n_recorded"]} 个逐圈精确值')
    if meta["has_numeric_alert_threshold"] is False:
        checks.append(dict(note="原方案未设数值告警线"))
    if not parsed["plan_clauses"]:
        result["missing"].append("无方案，探索模式")
    peak_missing = sum(p["peak_time_s"] is None for p in parsed["points"])
    known = not meta["operation_timestamps_missing"] and not parsed["log_entries"] and any(
        e["kind"]=="operation" for e in events) and all(e["at"] for e in events if e["kind"]=="operation")
    result["timing_status"] = dict(operation_times_known=known, peak_time_missing_count=peak_missing,
                                   peak_times_known=bool(groups) and not peak_missing)
    if not known:
        result["missing"].append("操作时刻未记或不完整")
    if peak_missing and parsed["format_type"] == "ecl_bundle":
        result["missing"].append("峰时 peak_time_s 缺失")
    if any(s["exact_stats_blocked"] for s in segments):
        result["next_questions"].append("能否下调检测器档位复测截断段，分别设置仅加样、仅晃匀对照？")
    if result["confounders"]:
        result["next_questions"].append("能否用独立新片做单因素对照，补记加样与静置时间？")
    if result["missing"]:
        result["next_questions"].append("能否补充原始逐点数据和操作时间记录？")
    return result


def analyze_batch(store, batch_id, focus_run_id=None, focus_point_id=None, focus_sample_id=None, redact_event_ids=None):
    result = compute(store.get_batch_state(batch_id), focus_run_id, focus_point_id, focus_sample_id, redact_event_ids)
    rid = result["analysis_run_id"] = uuid4().hex
    save(inside(store.batch(batch_id),"analyses")/(rid+".json"), result)
    return result


def compare_batches(store, batch_id_a, batch_id_b):
    a,b = [compute(store.get_batch_state(k)) for k in (batch_id_a,batch_id_b)]
    diff = {k:[d["meta"].get(k) for d in (a,b)] for k in ("detector_gear","unit","potential_window")}
    ga,gb = diff["detector_gear"]
    level, reason = "full_absolute", "档位、单位和扫描窗口一致，可对照基线"
    if ga != gb or ga in (None,"unknown",""):
        level, reason = "trend_only_blocked_gear", f"档位 {ga} 与 {gb} 不同或未知，已阻断绝对峰强求差与共轴叠图"
    elif any(not x or x!=y for x,y in (diff["unit"],diff["potential_window"])):
        level, reason = "trend_only_blocked_unit", "单位或扫描窗口不同或未知，已阻断绝对峰强对比"
    allowed = level=="full_absolute"

    def summary(data, keys):
        return [{k:s[k] for k in ("run_id","sample_id",*keys) if k in s} for s in data["segments"]]

    trends = ("pct_change","status","n","n_recorded","trend")
    values = ("first","last","range_min","range_max","lower_bound")
    return dict(comparable_level=level, guardrail_reason=reason, meta_diff=diff,
                direct_intensity_comparison="allowed" if allowed else "blocked",
                segment_trends_a=summary(a,trends), segment_trends_b=summary(b,trends),
                absolute_comparison=dict(a=summary(a,values),b=summary(b,values)) if allowed else None,
                evidence_index={d["batch_id"]:d["evidence_index"] for d in (a,b)})
