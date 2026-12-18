import json
import os
import re
import urllib.request
from abc import ABC, abstractmethod

from .store import conflicts_for, dump


def exact_saturation(body, run, bound):
    subject = rf"{run}(?!\d)|饱和|截断|{str(bound).split('.')[0]}"
    for clause in re.split(r'[。；;！"\n]', body):
        if not re.search(subject, clause):
            continue
        # A valid inequality in one part of a sentence cannot excuse a fabricated mean elsewhere.
        clause = re.sub(r"(?:下限|高于|大于|超过|[>＞])\s*(?:为|是|[=:：])?\s*\+?[\d.]+", "", clause)
        if re.search(rf"(?:峰强|峰值|强度|均值|平均值|读数|数值|{run})\s*(?:为|是|等于|=|约|[:：])\s*[-+]?\d"
                     r"|(?:峰强|峰值|读数|均值)\s*\d|(?:等于|=)\s*\d", clause):
            return True
    return False


def verify_report_draft(analysis_result, report_payload):
    index = analysis_result["evidence_index"]
    errors, warnings = [], []
    text = dump(report_payload)
    refs = set(re.findall(r"EVID:[A-Za-z0-9:_-]+", text))
    refs.update(report_payload.get("citations_used", []))
    for finding in report_payload.get("findings", []):
        citations = finding.get("citations", [])
        if not citations:
            errors.append("EMPTY_CITATIONS")
        refs.update(citations)
    if not refs:
        errors.append("EMPTY_CITATIONS")
    unknown = sorted(refs-index.keys())
    if unknown:
        errors.append("UNKNOWN_CITATION")
    body = re.sub(r"EVID:[A-Za-z0-9:_-]+", "", text)
    for seg in analysis_result.get("segments", []):
        run = re.escape(seg["run_id"])
        if seg.get("exact_stats_blocked") or seg.get("status") == "saturated":
            if exact_saturation(body,run,seg["lower_bound"]):
                errors.append("SATURATED_EXACT_VALUE")
        if seg.get("per_cycle_missing"):
            missing = {p["cycle"] for p in seg["points"] if p["status"]=="range_only"}
            claimed = re.findall(r"第\s*(\d+)\s*圈(?:的)?(?:峰强|峰值|读数)?\s*(?:为|是|=|约|[:：])\s*\d",body)
            if (any(int(c) in missing for c in claimed) or
                    re.search(r"(?:均值|平均值|RSD|标准差)\s*(?:为|是|=|约|[:：])\s*\d",body,re.I)):
                errors.append("RANGE_ONLY_EXACT_VALUE")
        if seg.get("quant_values_absent") and re.search(
                rf'(?:{run}|零线|空白片)[^。，"]{{0,18}}(?:为|是|=|等于)\s*\d',body):
            errors.append("SEGMENT_ONLY_EXACT_VALUE")
    if analysis_result.get("timing_status",{}).get("operation_times_known") is False and re.search(
            r"(?:操作|换液|加样|静置)(?:时刻|时间|时长)?\s*(?:为|在|=|[:：])?\s*\+?\d+\s*(?:s|秒|分|:)",body):
        errors.append("UNSUPPORTED_TIME")
    if analysis_result.get("direct_intensity_comparison") == "blocked" and re.search(
            r"(?:峰强|绝对值|强度).{0,10}(?:差|高出|低于).{0,6}\d",body):
        errors.append("BLOCKED_COMPARISON")
    for item in report_payload.get("external_literature",[]):
        if (not all(item.get(k,"").strip() for k in ("title","doi_or_url"))
                or item.get("status") not in ("verified_doi","unverified_abstract")):
            errors.append("INVALID_LITERATURE")
        else:
            warnings.append("外部文献仅作参考，与本批次实测事实隔离")
    return dict(verified=not errors, errors=sorted(set(errors)), warnings=warnings,
                checked_citations=sorted(refs), unknown_citations=unknown)


class VisualVerifier(ABC):
    @abstractmethod
    def verify(self, ocr_text, params, **kwargs):
        pass


class LocalPineaVerifier(VisualVerifier):
    def verify(self, ocr_text, params, **kwargs):
        fields = {}
        for key, pattern in dict(detector_gear=r"档位\s*[:：]?\s*([A-Za-z0-9]+)",
                                 batch_id=r"批次\s*[:：]?\s*([\w-]+)", run_id=r"\b(R\d+)\b",
                                 conc_mM=r"(\d+(?:\.\d+)?)\s*mM", value=r"阈值\s*[:：]?\s*(\d+)").items():
            match = re.search(pattern,ocr_text)
            if match:
                fields[key] = float(match[1]) if key in ("conc_mM","value") else match[1]
        conflicts = conflicts_for(params, fields, "ocr")
        return dict(candidates=fields, conflicts=conflicts, needs_human_review=bool(conflicts or not fields),
                    valid=bool(fields), recommendation=None)


class MapOcrJevVerifier(VisualVerifier):
    def verify(self, ocr_text, params, *, candidates=(), image_data_url=None, authorized=False):
        key = os.environ.get("LABREPLAY_MAP_API_KEY")
        result = LocalPineaVerifier().verify(ocr_text, params)
        if not (authorized and key and image_data_url and candidates):
            return result
        result.update(valid=False, needs_human_review=True)
        payload = dict(model="MiniCPM-OCR-Jev", task="score_best", candidates=candidates,
                       messages=[dict(role="user", content=[dict(type="image_url",image_url={"url":image_data_url})])])
        request = urllib.request.Request("https://api.modelbest.cn/v1/chat/completions",
                    data=dump(payload).encode("utf-8"),
                    headers={"Authorization":"Bearer "+key, "Content-Type":"application/json"})
        try:
            with urllib.request.urlopen(request,timeout=10) as stream:
                answer = json.load(stream)
            if "choices" in answer:
                answer = json.loads(answer["choices"][0]["message"]["content"])
            i = answer["best_index"]
            if type(i) is int and 0 <= i < len(candidates):
                chosen = answer["verdicts"][i]
                score = chosen.get("prob_yes")
                if (chosen.get("verdict")=="scored" and chosen.get("valid",True) is True
                        and type(score) in (int,float) and 0 <= score <= 1):
                    result.update(valid=True, recommendation=candidates[i], prob_yes=score)
        except (OSError, ValueError, TypeError, KeyError, IndexError, AttributeError):
            pass
        return result
