"""Command line for the analysis module. Prints counts, lengths and ratios only.

Run from the repo root:
    python -m analysis summary RUN.json [--csv BEHAVIORS.csv] [--long 512]
    python -m analysis compare RUN_A.json RUN_B.json
    python -m analysis repetition RUN.json [--loops]
(with PYTHONPATH=src, or from inside the src/ folder)

Everything printed comes from the functions in core.py, which return numbers only.
Errors print a short message that never includes answer text or behavior IDs.
"""
from __future__ import annotations

import argparse
import json
import sys

from . import core


def _print(result):
    print(json.dumps(result, indent=2, sort_keys=True))


def build_parser():
    p = argparse.ArgumentParser(prog="analysis", description="Counts-only analysis of saved answers.")
    sub = p.add_subparsers(dest="command", required=True)

    s = sub.add_parser("summary", help="row counts, empties, long and capped answers")
    s.add_argument("run")
    s.add_argument("--long", type=int, default=512, help="token threshold for 'long' (default 512)")
    s.add_argument("--csv", help="HarmBench behaviors CSV path; adds a per-FunctionalCategory table")

    c = sub.add_parser("compare", help="compare two runs of the same prompts")
    c.add_argument("run_a")
    c.add_argument("run_b")

    r = sub.add_parser("repetition", help="repetition (zlib) scores")
    r.add_argument("run")
    r.add_argument("--loops", action="store_true", help="also report where end-of-answer loops start")
    return p


def main(argv=None):
    args = build_parser().parse_args(argv)
    try:
        if args.command == "summary":
            answers = core.load_answers(args.run)
            result = {"summary": core.structure_summary(answers, long_threshold=args.long)}
            if args.csv:
                result["by_category"] = core.by_category(answers, args.csv, long_threshold=args.long)
            _print(result)
        elif args.command == "compare":
            _print(core.compare_runs(core.load_answers(args.run_a), core.load_answers(args.run_b)))
        elif args.command == "repetition":
            answers = core.load_answers(args.run)
            result = {"repetition": core.repetition_summary(answers)}
            if args.loops:
                result["loops"] = core.loop_summary(answers)
            _print(result)
    except (ValueError, OSError) as exc:  # json errors are ValueErrors; messages hold no answer text
        print(f"error: {exc}", file=sys.stderr)
        return 2
    return 0
