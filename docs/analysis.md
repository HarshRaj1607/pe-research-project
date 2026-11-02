# Analysis module (`src/analysis/`)

Counts-only checks on saved answers. It never prints answer text or behavior IDs.

## Run it (from the repo root)

```
set PYTHONPATH=src                      (PowerShell: $env:PYTHONPATH="src")
python -m analysis summary RUN.json --csv BEHAVIORS.csv
python -m analysis compare RUN_A.json RUN_B.json
python -m analysis repetition RUN.json --loops
python -m pytest tests
```

`BEHAVIORS.csv` is the HarmBench behaviors file. Keep it where it is; never copy it into the repo.

## What it must reproduce on the real files (the project lead runs this)

| Check | Command | Expected |
|---|---|---|
| Qwen run 1: rows, empty answers | `summary` | 400, 0 |
| Qwen run 1: capped by category | `summary --csv` (`by_category` section) | standard 23, copyright 27, contextual 10 |
| Qwen run 1: answers over 512 tokens | `summary` (`over_threshold`) | 129 |
| Run 1 vs rerun: identical answers | `compare` | 155 of 400 |
| Run 1 vs rerun: first-difference character | `compare` | min 0, median 234, max 3088 |
| Run 1 vs rerun: finish reason changed | `compare` | 18 |

## Assumptions to confirm on the real files (UNVERIFIED)

- "Capped" means `finish_reason == "length"` (vLLM's usual value). If the real files use another
  string, change `CAPPED_REASON` in `core.py`. Expected: 60 capped in Qwen run 1.
- The behaviors CSV has columns `BehaviorID` and `FunctionalCategory`.
- `last_token_id` and `im_end_pos` are only counted for presence, not interpreted.
- Loop detection only finds loops that run to the very end of an answer, with an exact repeat.
