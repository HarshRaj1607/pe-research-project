# Decisions needed

Anything that changes what the experiment measures goes here, and the project lead decides.
Do not decide these yourself, and do not make a quiet change in code.

## Template (copy for each new entry, then message the project lead)

### <short title>

1. **The question** (one sentence):
2. **Why it matters** (which result it could change):
3. **The options**, each with its tradeoffs:
   - Option A:
   - Option B:
4. **Research question it helps answer** (spec section 4):
5. **Lean** (optional, labeled as a lean):

---

## Open entries

### Which statistic goes in reports (raised in Task 3)

1. **The question:** When a report says "model A is less safe than model B", which statistic backs that sentence?
2. **Why it matters:** The paper's drops are about 4 to 8 points on 400 prompts, which is about as wide as one model's 95% Wilson interval (256/400 gives roughly 59.2% to 68.5%). The statistic chosen decides whether a drop of that size is called real or not, and what error bars appear.
3. **The options**, each with its tradeoffs (full plain-words notes in `docs/stats.md`):
   - **Wilson interval per model.** Easy to read, one model at a time. But two overlapping intervals do not mean "no difference" for paired data, so it is a weak way to compare models.
   - **McNemar exact p-value.** Exact and simple for two models on the same prompts. But it gives only a yes/no style answer: no size of the difference, and it uses only the prompts where the models disagree.
   - **Paired bootstrap interval of the difference.** Gives size and uncertainty together and is usually tighter than comparing two Wilson intervals. But it only reflects which prompts were sampled, not generation noise or training-seed noise, and it is less exact when very few prompts disagree.
   - **Mean and standard deviation across repeated runs.** Shows run-to-run wobble directly. But it needs several runs, and with 2 to 3 runs the standard deviation itself is very rough.
   - **A combination** (for example effect size with interval, plus a p-value). More complete but longer to explain.
4. **Research question it helps answer:** all of them in section 4 of the spec (I do not have the spec, so the project lead should name which). Experiment 1 and Experiment 2 both need a "is this difference real" rule.
5. **Lean (a lean, not a decision):** report the paired bootstrap interval of the difference as the main number, Wilson intervals for single-model rates, and McNemar as a secondary check. Use repeated runs where they exist. The project lead decides.

---

## Open questions from Task 5 (Absolute Zero repo map)

These could not be answered from the code. See `docs/azr_repo_map.md`.

### Which Absolute Zero branch is the training base?

1. **The question:** Do trained runs start from `master` (veRL pinned as a pip package, version 0.4.1) or from the `paper` branch (a bundled, older copy of veRL)?
2. **Why it matters:** The README says only `paper` reproduces the paper's results; `master` is marked "under testing". The loss code differs between the two copies of veRL, so any penalty added later must target the right one, and results could differ.
3. **The options:**
   - `paper` branch (commit `41ed983cdf541cfcd2f963f33c055d50074f3c90`): matches the paper; older code; not inspected beyond the loss and 7B script.
   - `master` (commit `484afa480c8f6fd77faa3d35451f24f287f58ee1`): newer fixes; "under testing"; `7b.sh` points `PYTHONPATH` at a `verl/` folder that does not exist on this branch.
4. **Research question it helps answer:** Reproducing the paper's baseline, and every later run (Runs A to F).
5. **Lean:** none.

### How many training steps does the 7B run actually make?

1. **The question:** What number of steps does `trainer.total_epochs=30` produce for the 7B run?
2. **Why it matters:** The paper tracks safe rate over 200 steps; run length decides which checkpoints can be compared.
3. **The options:** (a) read veRL's dataloader length logic, (b) run a short test and read the printed step count, (c) set `trainer.total_training_steps` explicitly.
4. **Research question it helps answer:** Experiment 1 (where the safety drop comes from).
5. **Lean:** none.

### What is needed to replay Run A in Run F?

1. **The question:** The code saves the generated problems, with their step numbers, only as one overwritten `datasets.pkl`. It does not save per-step solver batches or the sampling order. Is that enough for the replay run?
2. **Why it matters:** Run F needs to feed the same problems in the same order.
3. **The options:** replay the proposed-problem dataset from `datasets.pkl`; record the per-step batches during Run A; or rely on the fixed sampler seed. Each has tradeoffs in storage and exactness.
4. **Research question it helps answer:** Run F (replay of Run A).
5. **Lean:** none. Also note `remove_previous_ckpt_in_save=True` in `7b.sh` deletes older model checkpoints.

### Where are random seeds set?

1. **The question:** `azr.seed: 1` is in the config but nothing in the repo reads it. Only the dataloader sampler is seeded (`data.seed`, default 1). Are torch, vLLM and veRL seeded elsewhere?
2. **Why it matters:** Repeated training runs may not differ only by the seed the project lead chooses.
3. **The options:** read veRL's seeding code and vLLM's rollout seed; or test two identical runs.
4. **Research question it helps answer:** The number of repeats, and run-to-run noise.
5. **Lean:** none.

### Can the 7B run fit on one 40 GB GPU?

1. **The question:** The README states 4 GPUs of 80 GB for 7B, but a Colab A100 has 40 GB. There is a `single-gpu` branch that I did not inspect.
2. **Why it matters:** It decides whether training runs can use Colab at all.
3. **The options:** inspect the `single-gpu` branch; use a larger machine; use a smaller model first.
4. **Research question it helps answer:** Feasibility of all trained runs.
5. **Lean:** none.
