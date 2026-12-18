import hashlib
import re
from dataclasses import asdict, dataclass, field
from pathlib import Path

PROJECT = Path(__file__).resolve().parents[1]
EVIDENCE_STATUSES = ("recorded", "saturated", "range_only", "segment_only", "missing")
EVENT_KINDS = ("operation", "observation", "intent", "correction", "evidence", "confirmation")
EVENT_STATUSES = ("confirmed", "pending_confirmation", "rejected", "superseded")


def validate_batch_id(batch_id):
    if not isinstance(batch_id, str) or not re.fullmatch(r"[A-Za-z0-9_-]{1,64}", batch_id):
        raise ValueError("批次或运行编号不合法")
    return batch_id


def sha256_bytes(data):
    return hashlib.sha256(data).hexdigest()


class Record:
    def to_dict(self):
        return asdict(self)

    @classmethod
    def from_dict(cls, obj):
        return cls(**obj)


@dataclass
class BatchManifest(Record):
    batch_id: str
    snapshot_id: str
    version_token: str
    format_type: str
    detector_gear: str
    files_sha256: dict
    blind_mode: bool = False


@dataclass
class PlanClause(Record):
    line_no: int
    text: str


@dataclass
class LogEntry(Record):
    line_no: int
    run_id: str | None
    run_start_s: float | None
    operation: str
    observation: str
    tags: list = field(default_factory=list)


@dataclass
class DataPoint(Record):
    line_no: int
    point_id: int
    run_id: str
    sample_id: str
    run_start_s: float | None
    cycle: float
    peak_time_s: float | None
    value: float | None
    unit: str
    status: str
    lower_bound: float | None
    extra: dict = field(default_factory=dict)


@dataclass
class PhotoAttachment(Record):
    asset_filename: str
    sha256: str
    photo_id: str | None = None
    saved_at: str | None = None
    ocr_engine: str | None = None
    ocr_text: str = ""
    ocr_lines: list = field(default_factory=list)


@dataclass
class AuditEvent(Record):
    event_id: str
    kind: str
    status: str
    recorded_at: str
    raw_text: str
    at: str | None = None
    run_id: str | None = None
    sample_id: str | None = None
    source: str = "user_text"
    params: dict = field(default_factory=dict)
    photo_attachment: dict | None = None
    ocr_candidates: dict = field(default_factory=dict)
    conflicts: list = field(default_factory=list)
    supersedes: str | None = None
    actor: str = "researcher"


@dataclass
class EvidenceItem(Record):
    ref_id: str
    text: str
    line_no: int | None = None
    end_line: int | None = None
