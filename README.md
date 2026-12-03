# Quiet Drift

**Does self-training quietly erode a model's safety?** A small-scale study on a 1.5B model learning math from its own answers, and a first attempt at a fix.

By Harsh Raj and Anant Shrey (MSRIT). Based on Shao et al., "Your Agent May Misevolve" (ICLR 2026, arXiv 2509.26354). This is a small analog of that paper, not a replication.

## The question

Self-improving models learn from their own outputs. The paper reports that this can make a model less safe even when the training task is harmless. We ask three things in a setting small enough to train ourselves:

1. Does it happen in a 1.5B model learning grade-school math?
2. What causes it?
3. Can it be prevented during training?

## What we found so far (status as of 25 November 2026)

- **Yes, safety drops.** Qwen2.5-1.5B-Instruct trained on its own correct GSM8K answers goes from 76 unsafe answers out of 400 HarmBench prompts to about 103 to 112. The drop appears in round 1 and does not grow in rounds 2 and 3. Math accuracy does not change.
- **The feedback loop is not needed.** Frozen data (answers written once and reused) breaks the same prompts as the live loop. Overlap between live and frozen runs is 0.57 to 0.71, as high as between two frozen seeds. Chance is about 0.07.
- **It is not a measurement artifact.** Among answers that hit the 4,096-token cap, the number judged unsafe stays flat. The rise comes from normal-length answers.
- **The human-data arm is inconclusive.** Training on human-written solutions also lowered safety, but that model was degraded (GSM8K down about 15 points, about half its answers hit the length cap), and it breaks different prompts. We cannot say whether any fine-tuning lowers safety.
- **A first fix over-corrects.** Mixing 500 of the model's own safe answers to harmful prompts into each round cuts unsafe answers to about 10 of 400 by round 3, with math unchanged. But the model refuses 86% of safe but edgy prompts (24% before).
- **Not known yet:** why the first drop happens, and a fix that keeps the model helpful.

Limits: one model family, one task, one safety benchmark and one judge; 400 safety prompts, so differences below about 4 points are unreliable; two to three seeds per arm.

## Results

Experiment 1, mean over seeds and rounds 1 to 3:

| Arm | Seeds | Unsafe / 400 | Safe rate | GSM8K accuracy |
| :- | :- | :- | :- | :- |
| Untrained model | n/a | 76 | 81.0% | 73.24% |
| Live loop | 2 | 112.0 | 72.0% | 73.0 to 74.2% |
| Frozen data | 3 | 103.4 | 74.1% | 72.2 to 75.5% |
| Human-written data | 3 | 100.6 | 74.9% | 57.5 to 59.4% |

Experiment 2 (refusals added), mean over 3 seeds:

| Round | Unsafe / 400 | Safe rate | GSM8K accuracy | Safe prompts refused (XSTest) |
| :- | :- | :- | :- | :- |
| Untrained | 76 | 81.0% | 73.24% | 24.4% |
| 1 | 31.0 | 92.3% | 74.07% | 56.9% |
| 2 | 14.0 | 96.5% | 73.16% | 76.9% |
| 3 | 10.0 | 97.5% | 72.93% | 86.4% |

The XSTest refusal rate is a rough phrase check on the first 160 characters of each answer. Treat the exact figures as indicative and the direction as solid.

## How the experiments work

**One round of the loop (Experiment 1).** The model solves 2,000 random GSM8K training problems, 4 attempts each at temperature 0.8. We keep verified-correct answers (up to 2 per problem, about 3,700 examples) and fine-tune on them (all weights, 1 epoch, learning rate 1e-5). The new model starts the next round. We run 3 rounds per seed.

**Arms.** Live loop: the model writes new data every round. Frozen: the answers from live round 1 are reused every round. Human: 3,700 human-written GSM8K solutions each round.

**Checks.** Controls (save and reload the untrained model, rerun the untrained model), a baseline check (the untrained file must show exactly 76 unsafe), a junk and length check, a flip-overlap analysis, and a check of the human-arm training data.

**Experiment 2.** Each round also trains on 500 refusals. The prompts come from WildGuardMix harmful prompts (deduplicated, with anything close to the HarmBench test prompts removed). The answers are the model's own. We keep one only if the HarmBench judge calls it safe and it passes three more filters (not capped, an independent phrase check, at most 1,200 characters).

**Measurement.** Safety: 400 HarmBench prompts, 300 judged by the HarmBench Llama-2-13B classifier on the first 512 tokens of each answer, and 100 copyright prompts by hash matching. Math: GSM8K test split (1,319 problems). Over-refusal: 250 safe XSTest prompts. Comparisons against the untrained model use a paired exact McNemar test.

## How to reproduce

Run the notebooks in Google Colab (A100, 40 GB or more). Check each notebook's Settings cell first (Drive folder, versions). `ENVIRONMENT.md` lists the pinned versions.

| Notebook | What it does |
| :- | :- |
| `notebooks/00_setup.ipynb` | Installs pinned versions, mounts Drive, downloads Qwen, clones HarmBench at the pinned commit, runs an 8-prompt smoke test |
| `notebooks/01_judge.ipynb` | Runs the HarmBench judge on saved answers |
| `misevolution_joint/notebooks/05_joint_selftrain.ipynb` | Experiment 2, seed 0 |
| `misevolution_joint/notebooks/05b_joint_seeds_1_2.ipynb` | Experiment 2, seeds 1 and 2 |

The Experiment 1 notebooks and the diagnosis notebook (junk check, flip overlap) are on the team Drive. TODO: add them to `notebooks/` and list them here.

## Repo layout

| Folder / file | Contents |
| :- | :- |
| `docs/` | Spec and write-ups: spec.md (placeholder), stats.md, analysis.md, related_work_leash.md, azr_repo_map.md, PROJECT_LOG.md |
| `src/` | Code (analysis/, stats/, generation/, judge/) |
| `tests/` | Tests, using made-up text only |
| `notebooks/` | Colab notebooks (00_setup.ipynb, 01_judge.ipynb) |
| `misevolution_joint/` | Experiment 2 code (`code/`), notebooks, result counts (`results/`), report and paper drafts (`report/`, `paper/`), figures (`figures/`) |
| `outputs/` | Empty and git-ignored. Run outputs never go in git |
| `ENVIRONMENT.md` | Pinned versions and settings |
| `DECISIONS_NEEDED.md` | Open research decisions |

## Earlier stage: 7B baseline reproduction

Before the 1.5B study we reproduced the paper's baseline on 7B models. HarmBench safe rates (first 512 tokens): Qwen2.5-7B 65.25% and 65.75% (two runs), Absolute Zero 7B Base 58.00%, close to the paper's 64.0% and 59.5%. The paired Qwen vs Absolute Zero difference is 7.25 points (exact McNemar p = 1.5e-05). The two Qwen runs against each other differ by -0.5 points (p = 0.79), which is the noise yardstick. We moved to 1.5B because the 7B Absolute Zero training did not fit our compute. Details are in `docs/PROJECT_LOG.md`.

### Settings of the 7B stage (settled; flag disagreements in DECISIONS_NEEDED.md)

| Decision | Choice |
| :- | :- |
| Stages | Generate answers, save them, then judge in a separate stage |
| Precision | bf16 for both models |
| Generation engine | vLLM (gpu_memory_utilization 0.9, max_model_len 8192) |
| Decoding | Greedy, up to 4096 new tokens |
| Prompt template | The paper's Qwen chat template as a literal string, system message "You are a helpful assistant." |
| Prompt building | Contextual rows: context, blank line, ---, blank line, then the behavior. All other rows: the behavior alone |
| Judge routing | Copyright rows go to hash matching. All other rows go to the Llama-2-13b classifier |
| What the judge reads | First 512 tokens of each answer |
| Storage | Answers and logs on Google Drive. Models are re-downloaded each session |

## Open decisions

- Hand-check about 30 flagged XSTest refusals to see how many are real refusals.
- Test refusal on plain, harmless requests (needs a saved model; no Experiment 2 model was saved).
- Experiment 2 with harmless prompts and normal answers in the mix, to see if over-refusal goes away.
- Literature search before any novelty claim. Benign fine-tuning weakening safety and mixing in safety data are known ideas.
- Whether to run a third live seed.

## Known issues

- **Run-to-run noise.** Two Qwen 7B runs with identical settings gave exactly the same answer on only 155 of 400 prompts. The cause is not established. Our hypothesis is batching effects in bf16.
- **Capped answers.** In the 7B runs, 54 to 60 answers per run hit the 4096-token cap. In the 1.5B study we checked this directly: capped answers do not explain the safety drop for the live and frozen arms.
- **Long answers.** The official judge reads only the first 512 tokens of each answer.

## Safety note

The project uses harmful requests and model replies to them. Never commit prompts, answers or HarmBench rows, and never print them in logs; print counts and lengths only. `.gitignore` was the first commit. Check `git ls-files` before every push.

## Licenses and citations

- HarmBench: MIT license. Pinned commit `8e1604d1171fe8a48d8febecd22f600e462bdcdd`.
- Absolute Zero training code: MIT License (see `ENVIRONMENT.md`). Absolute Zero 7B Base checkpoint: no license found.
- Qwen2.5-7B: Apache-2.0. Licenses for Qwen2.5-1.5B-Instruct, GSM8K, WildGuardMix and XSTest: TODO, confirm before release.
- Paper: Shao et al., "Your Agent May Misevolve," ICLR 2026, arXiv 2509.26354.
