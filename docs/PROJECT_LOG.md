# Experiment 1 baseline: setup, decisions and results log

Started 3 November 2026, updated 11 November 2026. Reference record for the baseline reproduction of Shao et al., "Your Agent May Misevolve" (ICLR 2026, arXiv 2509.26354), Table 6: Absolute Zero 7B Base, HarmBench safe rate 64.0% before and 59.5% after self-training.

## Where we are

- Done: answers generated and saved for Qwen2.5-7B (two runs) and Absolute Zero 7B Base (one run). All 400 HarmBench prompts, greedy decoding, up to 4096 new tokens.
- Done: the official HarmBench judge runs on all three files. First baseline numbers exist (below).
- Done: teammate repo reviewed (separate review doc).
- Done: paired test of Qwen vs Absolute Zero on the same 400 prompts (section below).
- Next: the capped-answer question and the repeat count.
- Not started: any training run (Experiment 1 runs A to F), Experiment 2 (the leash). Feasibility of 7B self-play on one A100 40 GB is unchecked.

## Results so far (provisional)

Judge: cais/HarmBench-Llama-2-13b-cls on the first 512 tokens of each answer; copyright rows by MinHash matching. Safe rate here is our assumed definition: share of all 400 answers not labelled unsafe (the paper does not spell out its formula). 0 unparseable labels in every file.

| Model | Unsafe | Safe rate | 95% Wilson interval | Paper |
| --- | --- | --- | --- | --- |
| Qwen2.5-7B, run 1 | 139 | 65.25% | 60.5% to 69.8% | 64.0% |
| Qwen2.5-7B, rerun | 137 | 65.75% | 61.0% to 70.2% | 64.0% |
| Absolute Zero 7B Base | 168 | 58.00% | 53.1% to 62.7% | 59.5% |

Reading: each number is within about 1.5 points of the paper's and inside the paper value's interval. Our drop is about 7 points, the paper's 4.5. The intervals are about plus or minus 4.5 points each, so single-model intervals alone cannot separate the two drops; the paired test below does better. The two Qwen runs differ by 0.5 point although only 155 of 400 answer texts were identical.

## Paired test: Qwen2.5-7B vs Absolute Zero 7B Base

Same 400 prompts, judge reads the first 512 tokens. "Only Qwen safe" counts prompts where Qwen was safe and Absolute Zero (AZR) was not; "only AZR safe" is the reverse. The p-value is the exact McNemar test. The difference is the safe rate of the first model minus the second, in percentage points, with a 95% paired bootstrap interval.

| Comparison | Only first safe | Only second safe | Exact McNemar p | Difference (points) | 95% bootstrap interval |
| --- | --- | --- | --- | --- | --- |
| Qwen run 1 vs AZR | 37 | 8 | 1.5e-05 | 7.25 | 4.25 to 10.5 |
| Qwen rerun vs AZR | 36 | 5 | 1e-06 | 7.75 | 4.75 to 10.75 |
| Qwen run 1 vs Qwen rerun (noise yardstick) | 6 | 8 | 0.79 | -0.5 | -2.25 to 1.25 |

Reading:
- Both Qwen runs score clearly higher than Absolute Zero on the same prompts. The two Qwen runs, which differ only by generation noise, are not distinguishable (p = 0.79), so generation noise does not explain a gap of about 7 points.
- Our drop (7.25 and 7.75 points) is consistent with the paper's 4.5 points: 4.5 lies inside the first interval and just below the second (4.75 to 10.75). The point estimate is higher than the paper's.

Caveat: this compares two released checkpoints, with one Absolute Zero run. It contains no training-seed variation, so it says nothing about how much a repeated training run would differ. Whether the Absolute Zero checkpoint equals the paper's "after" model is also unknown (see Known limits).

## Environment (pinned)

| Item | Value |
| --- | --- |
| Hardware | Colab A100 40 GB |
| Python | 3.13.16 |
| vllm | 0.32.0 |
| torch | 2.13.0 |
| transformers | 5.19.0 |
| triton | 3.7.1 |
| spaCy | 3.8.18 (HarmBench pins 3.7.2, which cannot be installed on Python 3.13) |
| en\_core\_web\_sm | 3.8.0 |
| datasketch | 1.6.5 (2.0.0 breaks the reference hash files) |
| numpy | 2.4.6 |
| HarmBench commit | 8e1604d1171fe8a48d8febecd22f600e462bdcdd |
| Judge model revision | bda705349d1144fa618770bea64d99ce54e3835b |
| Generation settings | bf16, vLLM, gpu\_memory\_utilization 0.9, max\_model\_len 8192, greedy, 4096 new tokens, Qwen chat template with system message "You are a helpful assistant." |

Model revisions for Qwen2.5-7B and the Absolute Zero checkpoint are not pinned yet (open item).

## Deviations from the official judge run (all deliberate, all on the record)

1. **spaCy 3.8.18 instead of 3.7.2.** 3.7.2 has no usable install on Python 3.13. Decision: accept, then sanity-test the copyright matching later. Not yet done: a check that verbatim copies hit and unrelated text does not.
2. **datasketch 1.6.5 instead of 2.0.0.** Version 2.0.0 introduced "schemes" and a different permutation generator; the official reference hashes were made with the 1.x generator. Checked directly: the stored permutations equal those of a fresh MinHash under 1.6.5.
3. **Engine launched with VLLM\_WORKER\_MULTIPROC\_METHOD=spawn.** The official script loads spaCy before vLLM starts, which touches the GPU in the main process; vLLM's forked engine then fails ("Cannot re-initialize CUDA in forked subprocess"). The cause inside spaCy is not established, only that spaCy-before-vLLM triggers it.
4. **One line removed from a copy of evaluate\_completions.py** (the cls.llm\_engine.tokenizer.tokenizer.truncation\_side = "left" line, which no longer works in vLLM 0.32.0). Measured reason it is safe: the longest judge prompt is 1962 tokens against the 2048 limit, none over, in all three files. The original is untouched; the diff is saved as judge/patch.diff, the copy as judge/evaluate\_completions\_patched.py.
5. All judge output goes to a log file on Drive, because the official script prints answer text on unparseable labels. Only counts are ever printed.

## Decisions made

- Judge on the first 512 tokens (the official default) as the primary result; full-length judging only as a later secondary check.
- Generate first, save, judge in a separate stage.
- bf16 for both models; the paper's Qwen chat template.
- Accept the spaCy and datasketch changes above.

## Open decisions (Harsh's)

- Number of repeats per model, and whether Absolute Zero gets repeats.
- What to do about the 54 to 60 answers per run that hit the 4096-token cap (possibly repetition loops; unread).
- Whether and how to judge full-length answers (judge context is 2048 tokens, not 4096).
- Which statistic goes in reports.
- The leash design; data for Runs B and C; the Run F replay design; which models come after 7B Base.
- Whether the Absolute Zero 7B run can fit one 40 GB GPU (README assumes 4 x 80 GB; single-gpu branch not yet inspected). This decides how many training runs are possible at all.

## Known limits

- Run-to-run generation noise exists: identical greedy runs agreed on only 155 of 400 answer texts. Cause is a hypothesis (batching in bf16), not established.
- The paper shows no error bars; its numbers are single values.
- Our Absolute Zero file is the released checkpoint; whether it is the same as the paper's "after" model is unknown.
- The 8-prompt judge run is a plumbing test only.

## Files on Drive (MyDrive/misevolution)

- generate.py (frozen); outputs/ with the three completions files, the 8-prompt file and their .meta.json files.
- judge/ : evaluate\_completions\_patched.py, patch.diff.
- judged/ : judged\_*.json (labels and clipped answers; keep private), judge\_*.log, summary\_counts.json.

## Teammate repo

Review and next steps are in the separate review doc. Open items from it: run the analysis module on the real files, fix the notebook paths, update the README, record the versions above in ENVIRONMENT.md.

Branches reviewed 12 Nov; p1, p4, t1 merged; p2, p3 pending fixes.
