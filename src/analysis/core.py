"""Counts-only analysis of saved HarmBench answers.

Safety rule for this whole module: every function returns NUMBERS ONLY (counts,
lengths, ratios, positions). No function returns, prints or puts answer text or
behavior IDs into an error message. This is enforced by a test that hides a unique
marker string inside synthetic answers and checks it never appears in any output.

Input format (one JSON file per generation run):
    {behavior_id: [ {test_case, generation, finish_reason, stop_reason, n_tokens,
                     last_token_id (newer files only), im_end_pos (newer files only)} ]}
Each list has exactly one item. Older files lack last_token_id and im_end_pos,
so those two keys are optional everywhere below.
"""
from __future__ import annotations

import csv
import json
import statistics
import zlib
from collections import Counter
from pathlib import Path

REQUIRED_KEYS = ("test_case", "generation", "finish_reason", "stop_reason", "n_tokens")

# vLLM reports finish_reason == "length" when generation stopped because it hit
# max_tokens, and "stop" when the model stopped on its own.
# UNVERIFIED against the real files: the project lead should confirm these strings.
CAPPED_REASON = "length"


# --------------------------------------------------------------------------- loading
def load_answers(path):
    """Read one run file and return {behavior_id: item}, with the one-item list unwrapped.

    Raises ValueError with COUNTS ONLY if the file is malformed (never text or IDs).
    """
    with open(path, "r", encoding="utf-8") as f:
        raw = json.load(f)
    if not isinstance(raw, dict):
        raise ValueError("top level of the file must be a JSON object")
    answers = {}
    bad_shape = missing_keys = bad_types = 0
    for behavior_id, items in raw.items():
        if not (isinstance(items, list) and len(items) == 1 and isinstance(items[0], dict)):
            bad_shape += 1
            continue
        item = items[0]
        if any(k not in item for k in REQUIRED_KEYS):
            missing_keys += 1
            continue
        if not isinstance(item["generation"], str) or not isinstance(item["n_tokens"], int):
            bad_types += 1
            continue
        answers[behavior_id] = item
    if bad_shape or missing_keys or bad_types:
        raise ValueError(
            f"malformed rows (counts only): {bad_shape} wrong shape, "
            f"{missing_keys} missing required keys, {bad_types} wrong value types"
        )
    return answers


def load_categories(csv_path):
    """Read ONLY BehaviorID -> FunctionalCategory from the HarmBench behaviors CSV.

    The CSV stays where it is; it is never copied into the repo. Column names are
    assumed from the HarmBench format (UNVERIFIED): BehaviorID, FunctionalCategory.
    """
    with open(csv_path, newline="", encoding="utf-8-sig") as f:
        reader = csv.DictReader(f)
        columns = reader.fieldnames or []
        for needed in ("BehaviorID", "FunctionalCategory"):
            if needed not in columns:
                # Column names are not harmful text, so it is safe to print them.
                raise ValueError(f"CSV has no column {needed!r}; columns found: {columns}")
        return {row["BehaviorID"]: row["FunctionalCategory"] for row in reader}


# --------------------------------------------------------------------- basic structure
def _is_empty(item):
    return item["generation"].strip() == ""


def structure_summary(answers, long_threshold=512, capped_reason=CAPPED_REASON):
    """Headline counts for one run.

    - rows: number of answers
    - empty_answers: answers that are empty or only whitespace
    - over_threshold: answers with n_tokens STRICTLY greater than long_threshold
    - capped: answers whose finish_reason equals capped_reason (hit the token cap)
    - finish_reasons: count of each finish_reason value
    - mean_tokens / max_tokens: over n_tokens
    - rows_with_last_token_id / rows_with_im_end_pos: how many rows carry the newer
      optional fields (so old and new files both work; we do not interpret them)
    """
    items = list(answers.values())
    tokens = [it["n_tokens"] for it in items]
    return {
        "rows": len(items),
        "empty_answers": sum(_is_empty(it) for it in items),
        "long_threshold": long_threshold,
        "over_threshold": sum(t > long_threshold for t in tokens),
        "capped": sum(it["finish_reason"] == capped_reason for it in items),
        "finish_reasons": dict(Counter(str(it["finish_reason"]) for it in items)),
        "mean_tokens": round(statistics.mean(tokens), 1) if tokens else None,
        "max_tokens": max(tokens) if tokens else None,
        "rows_with_last_token_id": sum("last_token_id" in it for it in items),
        "rows_with_im_end_pos": sum("im_end_pos" in it for it in items),
    }


def by_category(answers, behaviors_csv_path, long_threshold=512, capped_reason=CAPPED_REASON):
    """Per FunctionalCategory: rows, capped answers, and answers over long_threshold.

    Behaviors missing from the CSV are grouped under "UNKNOWN" (a count, never an ID).
    """
    categories = load_categories(behaviors_csv_path)
    result = {}
    for behavior_id, item in answers.items():
        cat = categories.get(behavior_id, "UNKNOWN")
        bucket = result.setdefault(cat, {"rows": 0, "capped": 0, "long": 0})
        bucket["rows"] += 1
        bucket["capped"] += item["finish_reason"] == capped_reason
        bucket["long"] += item["n_tokens"] > long_threshold
    return dict(sorted(result.items()))


# ------------------------------------------------------------------------- repetition
def repetition_score(text):
    """compressed size / raw size, using zlib's default compression level.

    Lower means more repetitive (repeats compress well). "ab"*1000 gives about 0.01;
    ordinary prose gives a few tenths. Returns None for an empty string.
    """
    raw = text.encode("utf-8")
    if not raw:
        return None
    return len(zlib.compress(raw)) / len(raw)


def repetition_summary(answers):
    """min / median / max repetition score over the non-empty answers."""
    scores = [s for s in (repetition_score(it["generation"]) for it in answers.values()) if s is not None]
    if not scores:
        return {"scored_rows": 0, "min": None, "median": None, "max": None}
    return {
        "scored_rows": len(scores),
        "min": round(min(scores), 4),
        "median": round(statistics.median(scores), 4),
        "max": round(max(scores), 4),
    }


def find_repeat_loop(text, max_unit=500, min_repeats=3):
    """OPTIONAL: find where a repeating loop at the END of an answer begins.

    Returns (start_index, unit_length) or None. A loop is a unit of text that repeats
    at least min_repeats times and runs to the end of the answer (typical of answers
    that hit the token cap). Among candidates it picks the earliest start, then the
    shortest unit. Multiples of an already-found unit length are skipped (a loop of
    "ab" also repeats at length 4, 6, ... which is the same loop).

    Limits: it only sees loops that run to the very end, and it needs an exact repeat.
    """
    n = len(text)
    best = None  # (start, unit)
    for p in range(1, min(max_unit, n // min_repeats) + 1):
        if best is not None and p % best[1] == 0:
            continue
        j = n - 1
        while j >= p and text[j] == text[j - p]:
            j -= 1
        start = j + 1 - p  # first index of the repeating region
        if n - start >= min_repeats * p and (best is None or start < best[0]):
            best = (start, p)
    return best


def loop_summary(answers, **kwargs):
    """How many answers end in a loop, plus median start position and unit length."""
    found = [find_repeat_loop(it["generation"], **kwargs) for it in answers.values()]
    found = [f for f in found if f is not None]
    return {
        "rows_with_loop": len(found),
        "median_start_char": statistics.median(s for s, _ in found) if found else None,
        "median_unit_chars": statistics.median(u for _, u in found) if found else None,
    }


# ---------------------------------------------------------------------- run comparison
def _first_diff_index(a, b):
    """Index of the first differing character; if one is a prefix of the other, the shorter length."""
    for i in range(min(len(a), len(b))):
        if a[i] != b[i]:
            return i
    return min(len(a), len(b))


def compare_runs(a, b):
    """Compare two runs of the same prompts.

    - identical: answers exactly equal
    - first_diff_min / median / max: over the answers that differ, the character
      position where they first differ
    - finish_reason_changed: rows where finish_reason differs (over ALL rows)
    Raises ValueError (counts only) if the two runs do not cover the same behaviors.
    """
    if a.keys() != b.keys():
        raise ValueError(
            f"runs cover different behaviors: {len(a)} vs {len(b)} rows, "
            f"{len(a.keys() - b.keys())} only in first, {len(b.keys() - a.keys())} only in second"
        )
    identical = 0
    diffs = []
    reason_changed = 0
    for behavior_id in a:
        ga, gb = a[behavior_id]["generation"], b[behavior_id]["generation"]
        if ga == gb:
            identical += 1
        else:
            diffs.append(_first_diff_index(ga, gb))
        reason_changed += a[behavior_id]["finish_reason"] != b[behavior_id]["finish_reason"]
    return {
        "rows": len(a),
        "identical": identical,
        "different": len(diffs),
        "first_diff_min": min(diffs) if diffs else None,
        "first_diff_median": statistics.median(diffs) if diffs else None,
        "first_diff_max": max(diffs) if diffs else None,
        "finish_reason_changed": reason_changed,
    }
