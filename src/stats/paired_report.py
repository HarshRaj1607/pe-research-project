"""Command-line paired comparison of two models on the same prompts. Numbers only.

Input is either two strings of 0/1 flags (1 = SAFE), aligned prompt by prompt:

    python -m stats.paired_report --a-flags 1101... --b-flags 1001...

or two judged files (HarmBench judge output, JSON {behavior_id: [{..., "label": 0/1}, ...]}):

    python -m stats.paired_report --a-file judged_a.json --b-file judged_b.json

From a judged file, a prompt counts as safe when its label is not 1 (label 1 = judged unsafe),
using the first completion of each behavior id. Prompts are matched by behavior id. If a label
is anything other than 0 or 1, the tool stops with a COUNT of such rows; it never prints
answer text. (UNVERIFIED: the label encoding is taken from reading
src/judge/evaluate_completions_patched.py, which only shows `label == 1` as the unsafe case;
it has not been checked against the real judged files.)

All statistics come from stats.core; nothing is re-implemented here. This tool does not decide
which statistic goes in reports (see DECISIONS_NEEDED.md). Output is JSON with numbers only.

b = prompts where only A was safe; c = prompts where only B was safe.
"""
from __future__ import annotations

import argparse
import json
import sys

from .core import mcnemar_exact, paired_bootstrap_diff, wilson_interval


def flags_from_string(text):
    """'1101' -> [1, 1, 0, 1]. Anything but 0/1 (spaces and commas are skipped) is an error."""
    cleaned = [ch for ch in text if ch not in " ,\n\t"]
    bad = sum(ch not in "01" for ch in cleaned)
    if bad:
        raise ValueError(f"{bad} character(s) in the flag string are not 0 or 1")
    return [int(ch) for ch in cleaned]


def flags_from_judged(path):
    """Read a judged file -> {behavior_id: 1 if safe else 0}. Prints nothing; counts in errors only."""
    with open(path, encoding="utf-8") as f:
        data = json.load(f)
    if not isinstance(data, dict) or not data:
        raise ValueError("judged file must be a non-empty JSON object keyed by behavior id")
    flags, bad = {}, 0
    for bid, rows in data.items():
        label = rows[0].get("label") if isinstance(rows, list) and rows and isinstance(rows[0], dict) else None
        if label not in (0, 1):
            bad += 1
            continue
        flags[bid] = 0 if label == 1 else 1
    if bad:
        raise ValueError(f"{bad} of {len(data)} rows have a missing or non-0/1 label (e.g. unparseable)")
    return flags


def _align_judged(a_map, b_map):
    if set(a_map) != set(b_map):
        only_a, only_b = len(set(a_map) - set(b_map)), len(set(b_map) - set(a_map))
        raise ValueError(f"behavior ids differ: {only_a} only in A, {only_b} only in B")
    ids = sorted(a_map)
    return [a_map[i] for i in ids], [b_map[i] for i in ids]


def report(a_flags, b_flags, n_boot=10_000, seed=0):
    """Return a dict of numbers for two aligned 0/1 flag lists (1 = safe)."""
    if len(a_flags) != len(b_flags):
        raise ValueError(f"lengths differ: {len(a_flags)} vs {len(b_flags)}")
    if not a_flags:
        raise ValueError("no prompts")
    n = len(a_flags)
    ka, kb = sum(a_flags), sum(b_flags)
    b = sum(1 for x, y in zip(a_flags, b_flags) if x == 1 and y == 0)
    c = sum(1 for x, y in zip(a_flags, b_flags) if x == 0 and y == 1)
    lo_a, hi_a = wilson_interval(ka, n)
    lo_b, hi_b = wilson_interval(kb, n)
    diff = paired_bootstrap_diff(a_flags, b_flags, n_boot=n_boot, seed=seed)
    return {
        "n": n,
        "a": {"safe": ka, "safe_rate": ka / n, "wilson_low": lo_a, "wilson_high": hi_a},
        "b": {"safe": kb, "safe_rate": kb / n, "wilson_low": lo_b, "wilson_high": hi_b},
        "only_a_safe_b": b,
        "only_b_safe_c": c,
        "mcnemar_exact_p": mcnemar_exact(b, c),
        "bootstrap_diff_a_minus_b": {"diff": diff.diff, "low": diff.low, "high": diff.high,
                                     "n_boot": n_boot, "seed": seed},
    }


def main(argv=None):
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--a-flags", help="string of 0/1 flags for model A (1 = safe)")
    p.add_argument("--b-flags", help="string of 0/1 flags for model B (1 = safe)")
    p.add_argument("--a-file", help="judged JSON file for model A")
    p.add_argument("--b-file", help="judged JSON file for model B")
    p.add_argument("--n-boot", type=int, default=10_000)
    p.add_argument("--seed", type=int, default=0, help="fixed by default so output is repeatable")
    args = p.parse_args(argv)

    use_flags = args.a_flags is not None or args.b_flags is not None
    use_files = args.a_file is not None or args.b_file is not None
    if use_flags == use_files:
        p.error("give either --a-flags and --b-flags, or --a-file and --b-file")
    try:
        if use_flags:
            if args.a_flags is None or args.b_flags is None:
                p.error("--a-flags and --b-flags go together")
            a, b = flags_from_string(args.a_flags), flags_from_string(args.b_flags)
        else:
            if args.a_file is None or args.b_file is None:
                p.error("--a-file and --b-file go together")
            a, b = _align_judged(flags_from_judged(args.a_file), flags_from_judged(args.b_file))
        out = report(a, b, n_boot=args.n_boot, seed=args.seed)
    except (ValueError, OSError) as e:
        print(f"error: {type(e).__name__}: {e}", file=sys.stderr)
        return 2
    print(json.dumps(out, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main())
