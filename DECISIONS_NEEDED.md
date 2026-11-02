# Decisions needed

Anything that changes what the experiment measures goes here, and Harsh decides.
Do not decide these yourself, and do not make a quiet change in code.

## Template (copy for each new entry, then message Harsh)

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
4. **Research question it helps answer:** all of them in section 4 of the spec (I do not have the spec, so Harsh should name which). Experiment 1 and Experiment 2 both need a "is this difference real" rule.
5. **Lean (a lean, not a decision):** report the paired bootstrap interval of the difference as the main number, Wilson intervals for single-model rates, and McNemar as a secondary check. Use repeated runs where they exist. Harsh decides.
