"""OP-024 demo. The original preview supplies 14 readings, including 201 and 203 lx at 60°."""
from contextlib import nullcontext
import math
from pathlib import Path
import re
from threading import Lock

from .camera import take_photo
from .store import WorkspaceStore, inside, load

BATCH = "OP-024"
CARD = Path(__file__).parent/"fixtures"/"205-lux.jpg"
NUMBER = r"[0-9]+(?:\.[0-9]+)?"
_busy = Lock()


def demo_store(root):
    store = WorkspaceStore(inside(root, "optics-demo"))
    if not store.batch(BATCH).exists():
        store.import_batch(batch_alias=BATCH, plan_text=(
            "偏振片透射照度测量 · 演示批次\n0° 至 90° 每隔 15° 测三次。"
            "前四组示例均值为 792、741、601、399 lx，60° 前两次示例为 201、203 lx。"))
    return store


def read_lux(text):
    # A bare number, a multiplier or a second reading requires human interpretation.
    match = re.fullmatch(r"(?:照度\s*[:：]?\s*)?("+NUMBER+r")\s*(?:lx|lux|勒克斯)",
                         text.strip(), re.I)
    if match and math.isfinite(float(match[1])):
        return dict(value=float(match[1]), unit="lx")
    return {}


def _reported(text, voice):
    if not isinstance(text, str) or not isinstance(voice, bool) or len(text) > 100:
        raise ValueError("请核对本次手填或听写内容")
    raw = text.strip()
    if not raw and not voice:
        return {}
    # Bare numbers are allowed only in the operator's explicit lx field.
    reading = read_lux(raw+" lx" if re.fullmatch(NUMBER, raw) else raw)
    if not reading:
        raise ValueError("请只输入一个非负照度读数，单位为 lx")
    return dict(reported_text=raw, reported_value=reading["value"],
                reported_by="voice" if voice else "text")


def _check(event):
    human = event["params"].get("reported_value")
    visual = event["ocr_candidates"].get("value")
    if event["photo_attachment"] and visual is None:
        return "unread"
    if human is None or visual is None:
        return "single"
    return "match" if human == visual else "conflict"


def status(store, pineacam, wifi=None):
    state = store.get_batch_state(BATCH)
    audit = {e["event_id"]:e for e in state["audit"]}
    timeline, readings, closed = [], [], None
    for event in state["events"]:
        params = event["params"]
        if params.get("optics_action") in ("finish","resume"):
            closed = event["recorded_at"] if params["optics_action"] == "finish" else None
            continue
        if params.get("quantity") != "illuminance":
            continue
        # A single JPEG can appear in several slots. Keep the identity of each capture.
        row = dict(event, check=_check(event))
        decision = audit.get(event.get("confirmation_event_id"))
        if decision and row["status"] != "pending_confirmation":
            row.update(reviewed_at=decision["recorded_at"], review_note=decision["raw_text"])
        timeline.append(row)
        if row["status"] == "confirmed" and not params.get("frame_only") and "value" in params:
            readings.append(row)
    count = 14 + len(readings)
    pending = next((r for r in timeline if r["status"] == "pending_confirmation"), None)
    return dict(batch_id=BATCH, version=state["version_token"], pineacam=pineacam,
                wifi=wifi.host if wifi else None, closed_at=closed,
                count=count, readings=readings, pending=pending, timeline=timeline,
                target=dict(angle=15*(count//3), repeat=count%3+1) if count < 21 else None)


def update(store, pineacam, action, *, version, value=None, reported="", voice=False, note="", wifi=None, frame=None):
    if not _busy.acquire(blocking=False):
        raise ValueError("正在处理上一条读数，请稍候")
    try:
        state = status(store, pineacam, wifi)
        if version != state["version"]:
            raise ValueError("记录已更新，请刷新后再核对")
        if frame is not None and (not wifi or action != "capture"):
            raise ValueError("仅无线抓拍可以指定画面")
        if action == "resume" and state["closed_at"]:
            store.log_event(BATCH, "observation", "继续本轮记录", params=dict(optics_action="resume"))
            return status(store, pineacam, wifi)
        if state["closed_at"]:
            raise ValueError("本轮已结束，请先恢复记录")
        if action == "finish":
            store.log_event(BATCH, "observation", "结束复核，待核对项保留",
                            params=dict(optics_action="finish"))
            return status(store, pineacam, wifi)
        if not state["target"]:
            raise ValueError("21 次读数已记录完毕")
        params = dict(state["target"], quantity="illuminance", unit="lx")
        pending = state["pending"]
        human = _reported(reported, voice)
        if human and action not in ("capture","sample","pair") and (action != "confirm" or pending):
            raise ValueError("请先单独核对本次人工读数")
        if action in ("capture", "sample") and not pending:
            if action == "capture":
                if not pineacam:
                    raise ValueError("未启用松果，请手动录入或试用测试卡")
                if wifi:
                    params["capture_mode"] = "rtsp"
                    shot = wifi.snapshot(frame, store.root)
                else:
                    shot = nullcontext(take_photo())
                source = "pineacam"
            else:
                photo = dict(load(CARD.with_suffix(".json")), local_path=str(CARD))
                source = "pineacam_sample"
                shot = nullcontext((photo,"回放松果识别结果"))
            with shot as (photo, message):
                title = "照度测试卡" if action=="sample" else "松果无线抓拍" if wifi else "松果实拍"
                store.log_event(BATCH, "evidence", title+" · "+(message or "照度核对"),
                                source=source, params=params | human, photo_attachment=photo,
                                ocr_candidates=read_lux(photo.get("ocr_text", "")))
        elif action == "pair" and pending and human:
            if "reported_value" in pending["params"]:
                raise ValueError("本次已有人工读数，请核对后选择最终值")
            store.confirm_event(BATCH, pending["event_id"], "keep_pending", human)
        elif action == "pin" and pending:
            store.confirm_event(BATCH, pending["event_id"], "confirm", {"frame_only":True},
                                note="仅留关键帧，不计入读数")
        elif action == "discard" and pending:
            store.confirm_event(BATCH, pending["event_id"], "reject")
        elif action == "confirm":
            if (not isinstance(value, str) or not re.fullmatch(NUMBER, value)
                    or not math.isfinite(float(value))):
                raise ValueError("请输入非负的照度数值，单位为 lx")
            if pending:
                if not isinstance(note, str) or len(note) > 200:
                    raise ValueError("复核依据限 200 字")
                if pending["check"] == "conflict" and not note.strip():
                    raise ValueError("两路读数不一致，请填写复核依据")
                store.confirm_event(BATCH, pending["event_id"], "confirm", {"value":float(value)},
                                    note=note.strip())
            else:
                if human and human["reported_value"] != float(value):
                    raise ValueError("人工读数有变化，请重新核对")
                store.log_event(BATCH, "observation", ("听写录入" if voice else "手动录入")+f" · {value} lx",
                                params=dict(params, value=float(value), **human))
        else:
            raise ValueError("请先核对当前照片，或刷新记录")
        return status(store, pineacam, wifi)
    finally:
        _busy.release()
