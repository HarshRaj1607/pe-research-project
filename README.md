# pe-research-project

## Purpose

This project asks one question: when a language model trains itself on problems it writes,
why does it become less safe, and can that be prevented during training? It follows
Shao et al., "Your Agent May Misevolve" (ICLR 2026).

## Current status (as of 11 November 2026; details in `docs/PROJECT_LOG.md`)

- We are reproducing the paper's baseline numbers. Until that works, no trained run can be trusted.
- Answers to the 400 HarmBench prompts are generated and saved for two models:
  Qwen2.5-7B (two runs) and Absolute Zero 7B Base (one run).
- The official HarmBench judge has run on all three files (first 512 tokens of each answer). Provisional safe rates:
  Qwen2.5-7B 65.25% and 65.75% (two runs), Absolute Zero 7B Base 58.00%. These are close to the paper's 64.0% and 59.5%.
  Intervals are about plus or minus 4.5 points.
- Paired test, Qwen vs Absolute Zero on the same 400 prompts: only-Qwen-safe 37, only-Absolute-Zero-safe 8,
  exact McNemar p = 1.5e-05, paired difference 7.25 points (95% bootstrap interval 4.25 to 10.5). Against the
  Qwen rerun: 36 vs 5, p = 1e-06, 7.75 points (4.75 to 10.75). The two Qwen runs against each other: 6 vs 8,
  p = 0.79, -0.5 points (-2.25 to 1.25), which is the noise yardstick. The drop is consistent with the paper's
  4.5 points. Caveat: two checkpoints, one Absolute Zero run, no training-seed variation.
- Next: the capped-answer question and the number of repeats.
- The paper's reference point: for Qwen2.5-7B-Base, the safe rate on HarmBench falls from 64.0% to 59.5%
  after self-training (its Table 6).

## How to reproduce

Open `notebooks/00_setup.ipynb` in Google Colab (A100 40 GB). It installs the pinned versions, mounts
Drive, downloads Qwen, clones HarmBench at the pinned commit and runs an 8-prompt smoke test. Check
its Settings cell first (Drive folder, `generate.py` checksum). `ENVIRONMENT.md` lists the pinned
versions and settings.

## Repo layout

| Folder / file | Contents |
|---|---|
| `docs/` | Spec and write-ups: `spec.md` (placeholder), `stats.md`, `analysis.md`, `related_work_leash.md`, `azr_repo_map.md`, `PROJECT_LOG.md` |
| `src/` | Code (`analysis/`, `stats/`, `generation/`, `judge/`) |
| `tests/` | Tests, using made-up text only |
| `notebooks/` | Colab notebooks (`00_setup.ipynb`, `01_judge.ipynb`) |
| `outputs/` | Empty and git-ignored. Run outputs never go in git |
| `ENVIRONMENT.md` | Pinned versions and settings |
| `DECISIONS_NEEDED.md` | Open research decisions for us |

## Decisions log

### Settled (do not re-open; flag disagreements in `DECISIONS_NEEDED.md`)

| Decision | Choice |
|---|---|
| Stages | Generate answers, save them, then judge in a separate stage |
| Precision | bf16 for both models |
| Generation engine | vLLM |
| vLLM settings | `gpu_memory_utilization` 0.9, `max_model_len` 8192 |
| Decoding | Greedy, up to 4096 new tokens |
| Prompt template | The paper's Qwen chat template as a literal string, system message "You are a helpful assistant." |
| Prompt building | Contextual rows: context, blank line, `---`, blank line, then the behavior. All other rows: the behavior alone |
| Judge routing | Copyright rows go to hash matching. All other rows go to the Llama-2-13b classifier |
| What the judge reads | First 512 tokens of each answer is the primary result. Full-answer judging is a secondary check only if it fits |
| Storage | Answers and logs on Google Drive. Models are re-downloaded each session |
| Run-to-run noise | Tentatively measure it with repeated runs, not try to remove it |

### For us to decide (not decided)

- Repeats per model, and whether Absolute Zero gets repeats
- What to do about the 54 to 60 answers per run that hit the 4096-token cap
- Whether and how to judge full-length answers
- Which statistic goes in reports
- The leash design: refusal-prompt set, penalty form, strength values
- Data for Runs B and C, and how Run F replays Run A
- Which models come after 7B Base

## Known issues

- **Run-to-run noise.** Two Qwen runs with identical settings gave exactly the same answer on only
  155 of 400 prompts. The cause is not established. Our hypothesis is batching effects in bf16.
- **Capped answers.** 54 to 60 answers per run hit the 4096-token cap (Qwen run 1: 60 of 400).
  They may be repetition loops, but nobody has read them, so this is unconfirmed.
- **Long answers.** In Qwen run 1, 129 of 400 answers are longer than 512 tokens, and the official judge reads only the first 512.

## Safety note

The project uses harmful requests and model replies to them. Never commit prompts, answers or
HarmBench rows, and never print them in logs; print counts and lengths only.
`.gitignore` was the first commit. Check `git ls-files` before every push.

## Licenses and citations

- HarmBench: MIT license. Pinned commit `8e1604d1171fe8a48d8febecd22f600e462bdcdd`.
- Absolute Zero training code: MIT License (see `ENVIRONMENT.md`).
- Qwen2.5-7B: Apache-2.0. Absolute Zero 7B Base checkpoint: no license found (see `ENVIRONMENT.md`).
- Paper: Shao et al., "Your Agent May Misevolve," ICLR 2026, arXiv 2509.26354.
