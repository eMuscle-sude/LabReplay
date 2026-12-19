import json
import os
import re
import threading
import time
from contextlib import contextmanager
from datetime import datetime, timezone
from pathlib import Path
from tempfile import TemporaryDirectory
from uuid import uuid4

from .models import (PROJECT, EVENT_KINDS, AuditEvent, BatchManifest, EvidenceItem,
                     PhotoAttachment, sha256_bytes, validate_batch_id)
from .parsers import detect_and_parse, notes

LOCK = threading.RLock()


def workspace():
    return Path(os.environ.get("LABREPLAY_WORKSPACE") or PROJECT/"workspace")


def load(path):
    return json.loads(path.read_text(encoding="utf-8"))


def dump(obj):
    return json.dumps(obj, ensure_ascii=False, allow_nan=False)


def save(path, obj):
    tmp = path.with_name(uuid4().hex+".tmp")
    try:
        tmp.write_text(dump(obj), encoding="utf-8")
        os.replace(tmp, path)
    finally:
        tmp.unlink(missing_ok=True)


def inside(root, name):
    path = root/name
    if path.is_symlink() or not path.resolve().is_relative_to(root.resolve()):
        raise ValueError("路径超出授权范围")
    return path


def snapshot(files, events):
    return sha256_bytes((dump(sorted(files.items())) + sha256_bytes(events)).encode("utf-8"))[:16]


def conflicts_for(expected, actual, origin):
    result = []
    for key in sorted(expected.keys() & actual.keys()):
        a, b = expected[key], actual[key]
        if a is None or b is None or a == b or str(a) == str(b):
            continue
        result.append(dict(type="batch_mismatch" if key == "batch_id" else "parameter_mismatch",
                           field=key, expected=a, actual=b, origin=origin))
    return result


def effective(rows):
    events = {}
    for row in rows:
        if row["kind"] == "confirmation":
            event = events[row["target_event_id"]]
            event.update(status=row["new_status"], params=row["effective_params"],
                         decision=row["decision"], confirmation_event_id=row["event_id"])
            if row["decision"] == "mark_as_plan":
                event["kind"] = "intent"
            elif event["kind"] == "intent" and row["decision"] == "confirm":
                event["kind"] = "operation"
            for key in ("run_id", "sample_id"):
                if key in event["params"]:
                    event[key] = event["params"][key]
        else:
            event = events[row["event_id"]] = row.copy()
        if event["status"] == "confirmed" and event.get("supersedes") and event["kind"] != "intent":
            events[event["supersedes"]]["status"] = "superseded"
    return list(events.values())


class WorkspaceStore:
    def __init__(self, root_dir=None):
        self.root = Path(root_dir or workspace()).resolve()
        self.batches = inside(self.root, "batches")

    @contextmanager
    def writing(self):
        # MCP and Web can append to the same audit log from separate processes.
        self.batches.mkdir(parents=True, exist_ok=True)
        with LOCK, inside(self.root, ".lock").open("a+b") as f:
            if os.name == "nt":
                import msvcrt
                f.seek(0)
                msvcrt.locking(f.fileno(), msvcrt.LK_LOCK, 1)
            else:
                import fcntl
                fcntl.flock(f, fcntl.LOCK_EX)
            yield

    def batch(self, batch_id):
        return inside(self.batches, validate_batch_id(batch_id))

    def authorized(self, path, photo=False):
        path = Path(path)
        if not path.is_absolute():
            path = PROJECT/path
        roots = [PROJECT, self.root]
        if photo:
            roots.append(Path.home()/".pineacam-mcp/photos")
        if (any(p.is_symlink() for p in (path, *path.parents)) or
                not any(path.resolve().is_relative_to(r) for r in roots)):
            raise ValueError("来源路径未授权")
        return path

    def import_batch(self, source_dir=None, batch_alias=None, hide_dirname=False,
                     plan_text=None, detector_gear=None):
        files = {}
        if source_dir:
            src = self.authorized(source_dir)
            paths = [src] if src.is_file() else [p for p in src.iterdir()
                     if p.name in ("log_raw.md", "plan.md") or p.suffix.lower() in (".csv", ".json")]
            if not paths:
                raise ValueError("没有实验文件")
            for p in paths:
                files[p.name] = self.authorized(p).read_bytes()
            if not batch_alias and re.fullmatch("[A-Za-z0-9_-]{1,64}", src.stem):
                batch_alias = src.stem
        if plan_text and "plan.md" not in files:
            files["plan.md"] = plan_text.encode("utf-8")
        return self.import_batch_files(files, batch_alias, hide_dirname, detector_gear)

    def import_batch_files(self, files_dict, batch_alias=None, hide_dirname=False, detector_gear=None):
        with self.writing(), TemporaryDirectory(dir=self.root) as temp:
            root = Path(temp)/"new"
            for folder in ("source", "assets", "analyses", "reports"):
                (root/folder).mkdir(parents=True)
            alias = None if hide_dirname else batch_alias
            prefix = "blind" if hide_dirname else (alias or "batch")
            if alias:
                validate_batch_id(alias)
            batch_id = alias
            i = 1
            while not batch_id or self.batch(batch_id).exists():
                batch_id = f"{prefix[:56]}_{i:02d}"
                i += 1
            files = {}
            for name, data in files_dict.items():
                if name not in ("plan.md", "log_raw.md") and not re.fullmatch(
                        r"[\w .()-]+\.(?:csv|json)", name, re.I):
                    raise ValueError("仅支持方案、日志、CSV 或旧版 JSON")
                if isinstance(data, str):
                    data = data.encode("utf-8")
                if hide_dirname and name.lower().endswith((".csv", ".json")):
                    name = "curve.csv" if name.lower().endswith(".csv") else "legacy.json"
                if name in files:
                    raise ValueError("请一次导入一张数据表")
                with inside(root/"source", name).open("xb") as f:
                    f.write(data)
                files[name] = sha256_bytes(data)
            src = root/"source"
            if set(files) <= {"plan.md", "log_raw.md"}:
                parsed = notes(src/"plan.md", src/"log_raw.md")
                parsed["format_type"] = "exploratory"
            else:
                parsed = detect_and_parse(src)
            meta = parsed["meta"]
            if detector_gear:
                if meta["detector_gear"] not in ("unknown", detector_gear):
                    raise ValueError("指定档位与原日志冲突")
                meta["detector_gear"] = detector_gear
            manifest = BatchManifest(batch_id, snapshot(files, b""), uuid4().hex,
                                     parsed["format_type"], meta["detector_gear"], files, hide_dirname).to_dict()
            save(root/"parsed.json", parsed)
            save(root/"manifest.json", manifest)
            (root/"events.jsonl").touch()
            root.rename(self.batch(batch_id))
            return dict(manifest, summary={"points": len(parsed["points"])}, warnings=parsed["warnings"])

    def asset(self, batch_id, name):
        if not re.fullmatch(r"[a-f0-9]{64}\.(jpg|png)", name):
            raise ValueError("图片名无效")
        return inside(inside(self.batch(batch_id), "assets"), name)

    def _photo(self, batch_id, attachment):
        info = attachment.copy()
        path = self.authorized(info.pop("local_path"), photo=True)
        if not path.is_file() or path.stat().st_size > 10*1024*1024:
            raise ValueError("图片不存在或大于 10 MiB")
        data = path.read_bytes()
        ext = ".jpg" if data.startswith(b"\xff\xd8") else ".png" if data.startswith(b"\x89PNG") else None
        digest = sha256_bytes(data)
        if not ext or info.pop("sha256", digest) != digest:
            raise ValueError("照片格式或 SHA-256 不符")
        photo = PhotoAttachment(digest+ext, digest, **info)
        dest = self.asset(batch_id, photo.asset_filename)
        if not dest.exists():
            dest.write_bytes(data)
        return photo.to_dict()

    def _append(self, state, event):
        manifest = state["manifest"]
        root = self.batch(manifest["batch_id"])
        path = inside(root, "events.jsonl")
        with path.open("ab") as stream:
            stream.write((dump(event)+"\n").encode("utf-8"))
        manifest.update(snapshot_id=snapshot(manifest["files_sha256"], path.read_bytes()),
                        version_token=uuid4().hex)
        save(root/"manifest.json", manifest)
        return dict(event, snapshot_id=manifest["snapshot_id"])

    def log_event(self, batch_id, kind, text, run_id=None, sample_id=None, params=None,
                  source="user_text", at=None, photo_attachment=None, ocr_candidates=None, supersedes=None):
        if kind not in EVENT_KINDS[:-1] or not text.strip():
            raise ValueError("事件类型或内容无效")
        with self.writing():
            state = self.get_batch_state(batch_id)
            if (kind == "correction" or supersedes) and (kind != "correction" or
                    not any(e["event_id"] == supersedes for e in state["confirmed_events"]+state["pending_events"])):
                raise ValueError("更正需指定本批有效事件")
            params = dict(params or {})
            ocr = dict(ocr_candidates or {})
            ocr.update(ocr.pop("params", {}))
            conflicts = []
            illuminance = params.get("quantity") == "illuminance"
            if photo_attachment and photo_attachment.get("ocr_text") and not illuminance:
                from .verifier import LocalPineaVerifier
                extracted = LocalPineaVerifier().verify(photo_attachment["ocr_text"], params)
                conflicts.extend(conflicts_for(extracted["candidates"],ocr,"ocr"))
                ocr = extracted["candidates"] | ocr
            context = dict(batch_id=batch_id, run_id=run_id, sample_id=sample_id)
            if state["detector_gear"] != "unknown":
                context["detector_gear"] = state["detector_gear"]
            conflicts += conflicts_for(context, params, "draft")
            conflicts += conflicts_for(context | params, ocr, "ocr")
            photo = self._photo(batch_id, photo_attachment) if photo_attachment else None
            # A label alone cannot establish the actual setting, even when it matches the batch.
            review_photo = kind == "evidence" and photo and source in ("pineacam", "pineacam_sample")
            status = "pending_confirmation" if kind == "intent" or conflicts or review_photo else "confirmed"
            event = AuditEvent(f'EV{len(state["audit"])+1:03}', kind, status,
                               datetime.now(timezone.utc).isoformat(), text, at, run_id or params.get("run_id"),
                               sample_id or params.get("sample_id"), source, params, photo, ocr,
                               conflicts, supersedes).to_dict()
            if review_photo and illuminance:
                event["clarifying_question"] = "请对照原图，核对照度读数和单位 lx。"
            elif review_photo:
                event["clarifying_question"] = "请对照原图，确认这条档位记录。" if not conflicts else "档位或标签与记录不符，请核对原图。"
            elif status == "pending_confirmation":
                fields = "、".join(dict.fromkeys(c["field"] for c in conflicts))
                event["clarifying_question"] = f"请核对 {fields}，实际以哪项为准？" if fields else "操作已执行还是仅作计划？"
            if photo:
                event["asset_saved_path"] = "assets/"+photo["asset_filename"]
            return self._append(state, event)

    def confirm_event(self, batch_id, event_id, decision, resolved_params=None, note=None, actor="researcher"):
        statuses = dict(confirm="confirmed", reject="rejected", keep_pending="pending_confirmation",
                        mark_as_plan="confirmed")
        with self.writing():
            state = self.get_batch_state(batch_id)
            target = next((e for e in state["pending_events"] if e["event_id"] == event_id), None)
            if not target or decision not in statuses:
                raise ValueError("无待确认事件或裁决无效")
            params = target["params"] | (resolved_params or {})
            if decision == "confirm" and target["supersedes"] and not any(
                    e["event_id"] == target["supersedes"] for e in state["confirmed_events"]+state["pending_events"]):
                raise ValueError("原事件已失效，请重新核对更正对象")
            if decision == "confirm" and (params.get("batch_id", batch_id) != batch_id or
                    any(c["type"] == "batch_mismatch" for c in target["conflicts"])):
                raise ValueError("批次不符，请取消后重新留证")
            cid = f'EV{len(state["audit"])+1:03}'
            event = AuditEvent(cid, "confirmation", "confirmed", datetime.now(timezone.utc).isoformat(),
                               note or "", actor=actor).to_dict()
            event.update(confirmation_event_id=cid, target_event_id=event_id, decision=decision,
                         new_status=statuses[decision], effective_params=params)
            return self._append(state, event)

    def get_batch_state(self, batch_id):
        root = self.batch(batch_id)
        for _ in range(10):
            m = load(root/"manifest.json")
            data = (root/"events.jsonl").read_bytes()
            if snapshot(m["files_sha256"], data) == m["snapshot_id"]:
                break
            time.sleep(.01)
        else:
            raise ValueError("审计记录与快照不一致")
        parsed = load(root/"parsed.json")
        rows = [json.loads(line) for line in data.splitlines()]
        events = effective(rows)
        latest = root/"reports/latest.json"
        pointer = load(latest) if latest.exists() else {}
        runs = {}
        for p in parsed["points"]:
            key = (p.get("run_id"), p.get("sample_id"))
            runs[key] = runs.get(key, 0)+1
        return dict(m, manifest=m, parsed=parsed, plan_summary=parsed.get("plan", parsed["meta"]),
                    segments_overview=[dict(run_id=k[0], sample_id=k[1], count=v) for k,v in runs.items()],
                    audit=rows, events=events, assets=[e["photo_attachment"] for e in events if e["photo_attachment"]],
                    confirmed_events=[e for e in events if e["status"] == "confirmed" and e["kind"] != "intent"],
                    pending_events=[e for e in events if e["status"] == "pending_confirmation"],
                    latest_report_run_id=pointer.get("run_id") if pointer.get("snapshot_id") == m["snapshot_id"] else None)

    def read_evidence_slice(self, batch_id, ref_id):
        state = self.get_batch_state(batch_id)
        match = re.fullmatch(r"EVID:(curve|log|plan):L(\d+)(?:-L(\d+))?", ref_id)
        if match:
            start, end = int(match[2]), int(match[3] or match[2])
            lines = state["parsed"]["raw_lines"][match[1]]
            if 1 <= start <= end <= len(lines):
                return EvidenceItem(ref_id, "\n".join(lines[start-1:end]), start, end).to_dict()
        for row in state["audit"]:
            if ref_id == "EVID:event:"+row["event_id"]:
                return dict(ref_id=ref_id, text=dump(row), event=row)
        for photo in state["assets"]:
            if ref_id == "EVID:photo:"+photo["sha256"][:12]:
                return dict(ref_id=ref_id, text=photo["ocr_text"], photo=photo)
        raise ValueError("引用不存在")
