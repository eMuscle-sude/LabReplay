"""Single-shot capture using the optional, locally paired PineaCAM service."""
import re
import threading

from .models import PROJECT

_busy = threading.Lock()


def _execute(name, args):
    if not (PROJECT/"pineacam/server.py").is_file():
        raise ValueError("本机缺少松果服务，请使用手动录入")
    try:
        from pineacam.server import execute
    except ImportError as exc:
        raise ValueError("请使用已配置松果服务的 Python 环境") from exc
    return execute(name, args)


def read_card(frame):
    # Never call OCR without an ID: the device would silently take another photo.
    pid = frame.get("photo_id")
    if not isinstance(pid, str) or not re.fullmatch("[a-f0-9]{32}", pid):
        raise ValueError("照片编号无效，已停止识别")
    photo = dict(photo_id=pid, local_path=frame["path"], sha256=frame["sha256"],
                 saved_at=frame["saved_at"])
    try:
        result = _execute("camera_ocr", {"photo_id":pid, "language":"ch"})
        if result.get("photo_id") != pid or result.get("sha256") != photo["sha256"]:
            return photo, "同图校验失败，请人工核对原图"
        if not isinstance(result["text"], str) or not isinstance(result["lines"], list):
            raise ValueError("识别结果格式无效")
        photo.update(ocr_engine=result["model"], ocr_text=result["text"], ocr_lines=result["lines"])
    except (RuntimeError, OSError, ValueError, KeyError, TypeError, AttributeError):
        return photo, "识别中断，请人工核对原图"
    return photo, "" if photo["ocr_text"].strip() else "未读到文字，请人工核对原图"


def take_photo():
    if not _busy.acquire(blocking=False):
        raise ValueError("松果正在处理上一张照片，请稍候")
    try:
        try:
            frame = _execute("camera_capture", {"resolution":"1280x720"})
        except (RuntimeError, OSError) as exc:
            raise ValueError("拍摄未完成，请检查 USB 连接、配对和相机占用情况。未自动重拍。") from exc
        return read_card(frame)
    finally:
        _busy.release()


def capture(store, batch_id, *, run_id=None, sample_id=None):
    state = store.get_batch_state(batch_id)
    segments = state["segments_overview"]
    if (segments or run_id is not None or sample_id is not None) and not any(
            (s["run_id"], s["sample_id"]) == (run_id, sample_id) for s in segments):
        raise ValueError("请重新选择本批次的测量段和样品")
    photo, note = take_photo()
    return store.log_event(batch_id, "evidence", "松果实拍 · "+(note or "档位核对"), source="pineacam",
                           run_id=run_id, sample_id=sample_id, photo_attachment=photo)
