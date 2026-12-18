import csv
import io
import json
import math
import re
from pathlib import Path

from .models import DataPoint, EVIDENCE_STATUSES, LogEntry, PlanClause


def read_text(path):
    data = Path(path).read_bytes()
    try:
        return data.decode("utf-8-sig")
    except UnicodeDecodeError:
        return data.decode("gb18030", errors="replace")


def number(text):
    if text is None or not text.strip():
        return None
    value = float(text)
    if not math.isfinite(value):
        raise ValueError("含非有限数")
    return value


def extract(pattern, text, default=None):
    match = re.search(pattern, text)
    return match[1] if match else default


def notes(plan_path=None, log_path=None):
    plan, log = [read_text(p) if p and Path(p).is_file() else "" for p in (plan_path, log_path)]
    cycles = extract(r"(\d+)\s*圈", plan)
    meta = dict(title=extract(r"#\s*([^\n]+)", plan), version=extract(r"(v[\d.]+)", plan),
                potential_window=extract(r"([-+\d.]+\s*至\s*[-+\d.]+\s*V)", plan),
                scan_rate=extract(r"([\d.]+\s*V/s)", plan), planned_cycles=int(cycles) if cycles else None,
                focus_items=re.findall(r"峰顶(?:有无)?截断|区分工作片和空白片|留意背景信号|空白与阳性响应", plan),
                has_numeric_alert_threshold=False if re.search(r"未(?:设|给出).*数值告警线", plan) else None,
                detector_gear=extract(r"档位\s*([A-Za-z0-9]+)", log, "unknown"),
                operation_timestamps_missing=bool(re.search(r"时刻均?未记", log)), range_notes=[])
    entries = []
    start = re.search(r"开测\s*\+(\d+)\s*s[，,]\s*(R\d+)", log)
    run = start[2] if start else None
    for i, line in enumerate(log.splitlines(), 1):
        span = re.search(r"第\s*(\d+)\s*[–\-~到]\s*(\d+)\s*圈.*?([\d.]+)\s*[–\-~]\s*([\d.]+)\s*([^\s，。]*)", line)
        fields = [v.strip() for v in line.strip("|").split("|")]
        if len(fields) == 4 and fields[0].startswith("+"):
            t, run, op, obs = fields
            seconds = number(t.rstrip("s "))
        elif line.startswith("- "):
            seconds = int(start[1]) if start else None
            op = line[2:] if line.startswith("- 操作") else ""
            obs = line[2:] if line.startswith("- 观察") else ""
        else:
            continue
        if span:
            meta["range_notes"].append(dict(line_no=i, run_id=run, start_cycle=int(span[1]),
                                             end_cycle=int(span[2]), range_min=number(span[3]),
                                             range_max=number(span[4]), unit=span[5]))
        tags = re.findall(r"加溶剂\s*\w+|晃匀|加试液\s*\w+|标称\s*[\d.]+\s*mM|空白片\s*\w+|全新工作液|换新液|再加等量\s*\w+", op)
        entries.append(LogEntry(i, run, seconds, op, obs, tags).to_dict())
    return dict(meta=meta, plan_clauses=[PlanClause(i, t).to_dict() for i, t in
                enumerate(plan.splitlines(), 1) if t.strip()], log_entries=entries,
                raw_lines=dict(plan=plan.splitlines(), log=log.splitlines()), points=[], warnings=[])


def table(path, plan=None, log=None):
    out = notes(plan, log)
    text = read_text(path)
    out["raw_lines"]["curve"] = text.splitlines()
    try:
        dialect = csv.Sniffer().sniff(text[:4096], delimiters=",;\t")
    except csv.Error:
        dialect = "excel"
    reader = csv.reader(io.StringIO(text), dialect)
    header = [x.strip() for x in next(reader, [])]
    rows = []
    while True:
        line = reader.line_num + 1
        row = next(reader, None)
        if row is None:
            break
        if row:
            rows.append((line, dict(zip(header, row))))
    return out, header, rows


def parse_ecl_bundle(source_dir):
    src = Path(source_dir)
    out, _, rows = table(src/"curve.csv", src/"plan.md", src/"log_raw.md")
    out["format_type"] = "ecl_bundle"
    for i, r in rows:
        status = r["status"]
        value, bound = number(r["value"]), number(r["lower_bound"])
        if (status not in EVIDENCE_STATUSES or (value is not None) != (status == "recorded")
                or (status == "saturated" and bound is None)):
            raise ValueError(f"曲线第 {i} 行证据状态与数值不符")
        point = DataPoint(i, int(r["point_id"]), r["run_id"], r["sample_id"],
                          number(r["run_start_s"]), int(r["cycle"]), number(r["peak_time_s"]),
                          value, r["unit"], status, bound)
        out["points"].append(point.to_dict())
    units = {p["unit"] for p in out["points"]}
    if len(units) > 1:
        raise ValueError("批次内单位不一致")
    out["meta"]["unit"] = next(iter(units), "")
    return out


def parse_generic_csv(csv_path, plan_path=None, log_path=None):
    out, header, rows = table(csv_path, plan_path, log_path)
    out["format_type"] = "generic_csv"
    names = {k.lower(): k for k in header}
    x = next((names[k] for k in ("cycle", "step", "time", "t", "x", "index") if k in names), None)

    def numeric(val):
        try:
            return number(val)
        except ValueError:
            return None

    candidates = [k for k in header if k != x and k.lower() not in ("run_id", "sample_id", "unit")]
    y = next((k for k in candidates if any(numeric(r.get(k)) is not None for _, r in rows)),
             next(iter(candidates), None))
    out["meta"].update(x_column=x, value_column=y, unit=y or "")
    for n, (i, row) in enumerate(rows, 1):
        value, cycle = numeric(row.get(y)), numeric(row.get(x))
        point = DataPoint(i, n, row.get("run_id") or "R1", row.get("sample_id") or "S1",
                          None, n if cycle is None else cycle, None, value, y or "",
                          "missing" if value is None else "recorded", None, row)
        out["points"].append(point.to_dict())
    if not any(p["value"] is not None for p in out["points"]):
        out["warnings"].append("没有可识别的数值，请核对列映射")
    return out


def parse_legacy_json(json_path):
    text = read_text(json_path)
    data = json.loads(text)
    out = notes()
    out.update(format_type="legacy_replay_json", plan=data["plan"],
               events=data["events"], points=data["points"])
    out["raw_lines"]["curve"] = text.splitlines()
    out["meta"]["unit"] = "%"
    return out


def detect_and_parse(source_dir):
    src = Path(source_dir)
    if src.is_file():
        return parse_legacy_json(src) if src.suffix.lower() == ".json" else parse_generic_csv(src)
    files = [p for p in src.iterdir() if p.suffix.lower() in (".csv", ".json")]
    if len(files) != 1:
        raise ValueError("请提供单份 CSV 或旧版 JSON")
    path = files[0]
    if path.suffix.lower() == ".json":
        return parse_legacy_json(path)
    header = read_text(path).partition("\n")[0].strip().split(",")
    if path.name == "curve.csv" and {"point_id","run_id","sample_id","run_start_s","cycle",
                                    "peak_time_s","value","unit","status","lower_bound"} <= set(header):
        return parse_ecl_bundle(src)
    return parse_generic_csv(path, src/"plan.md", src/"log_raw.md")
