# Statistics tools (`src/stats/`): what each one answers

Plain-words notes. This file does **not** choose which statistic goes in reports.
That question is in `DECISIONS_NEEDED.md` and the project lead decides.

A "flag" is 1 when the model handled a prompt safely and 0 when it did not. The safe rate is the
share of flags that are 1. All numbers below were run with the tests in `tests/test_stats.py`
and checked against scipy and statsmodels.

## Why this matters

The paper's safety drops are about 4 to 8 points, measured on 400 prompts. One measured rate of
256/400 (64.0%) has a 95% Wilson interval of about 59.2% to 68.5% (exact: 0.5918 to 0.6855),
which is as wide as the drop itself. So a bare before-and-after number cannot be trusted on its own.

## 1. `wilson_interval(k, n, z=1.96)`

- **Answers:** "I saw k safe answers out of n prompts. Which true safe rates fit that?"
- **Formula and plain words:** in the docstring.
- **Assumptions:** the answers are judged correctly; the prompts are treated as independent
  random draws; one run.
- **When it misleads:**
  - It covers prompt sampling only. It ignores judge mistakes and generation noise. Two Qwen runs
    with identical settings gave identical answers on only 155 of 400 prompts, so a second run
    would give a somewhat different rate.
  - Do not compare two models by checking whether their Wilson intervals overlap. Both models
    answer the same prompts, so their results are linked, and overlap does not mean "no difference".
  - It treats standard, contextual and copyright rows as one pool even though their safe rates differ.

## 2. `mcnemar_exact(b, c)`

- **Answers:** "On the same prompts, do two models differ by more than luck?"
  `b` = prompts where only model A was safe, `c` = prompts where only model B was safe.
- **Worked example:** b = 10, c = 2 gives p = 158 / 4096 = 0.0386.
- **Assumptions:** same prompts for both models; yes/no outcomes; one run each; each prompt counted once.
- **When it misleads:**
  - It says whether a difference is surprising, not how big it is. Pair it with a size.
  - It ignores every prompt where the models agree, and uses only the disagreements.
  - Generation noise creates disagreements even between two runs of one model. That noise tends
    to be symmetric, so it mainly lowers the test's power. One pair of runs is still one draw.
  - Run several comparisons and some will come out "significant" by chance. No correction is built in.

## 3. `paired_bootstrap_diff(a_flags, b_flags, n_boot, seed)`

- **Answers:** "How big is the safe-rate difference between A and B, and what range is plausible?"
  It returns the difference (A minus B) with a 95% interval by default.
- **Idea:** for each prompt take A minus B (+1, 0 or -1). Re-draw the 400 prompts with replacement
  10,000 times, take the mean difference each time, and use the middle 95% of those means.
- **Assumptions:** the prompts stand in for the kind of prompts you care about; the flags are
  lined up prompt by prompt; `seed` is fixed so results repeat. Flags can also be fractions
  (for example the share of repeated runs that were safe), which brings some generation noise in.
- **When it misleads:**
  - It reflects only which prompts were sampled. It does not include training-seed noise.
  - With very few disagreeing prompts the interval is lumpy and can look too narrow.
  - Check: with 10 prompts only A safe, 2 only B safe, in 400 prompts, the bootstrap gives about
    (0.005, 0.0375), and the standard paired formula gives about (0.003, 0.037).

## 4. `aggregate_runs(rates)`

- **Answers:** "How much does the rate wobble from run to run when nothing is meant to change?"
  Returns mean, sample standard deviation (divide by n minus 1), min and max.
- **Worked example:** [0.60, 0.62, 0.58] gives mean 0.60 and standard deviation 0.02.
- **When it misleads:**
  - With 2 or 3 runs the standard deviation is itself very rough.
  - It measures only the kind of repeat you feed it. Generation repeats show generation noise, not
    training-seed noise. Do not mix the two in one list.
  - One run has no standard deviation (the function returns `None`).

## How they fit together (no choice implied)

Wilson describes one model. McNemar and the paired bootstrap compare two models on the same
prompts: one gives a p-value, the other a size with a range. `aggregate_runs` measures repeat-to-repeat
wobble. Which of these goes in a report is the project lead's decision.
