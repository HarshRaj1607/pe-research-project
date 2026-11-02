"""Statistics utilities for safe rates measured on a fixed set of prompts (400 for HarmBench).

Four tools, each answering a different question:

  wilson_interval      how uncertain is ONE measured safe rate?
  mcnemar_exact        do two models differ, on the same prompts, by more than luck?
  paired_bootstrap_diff  how big is the difference, and what range is plausible?
  aggregate_runs       how much does the rate wobble from run to run?

This module does not decide which one goes in reports. That is the project lead's call
(see DECISIONS_NEEDED.md). Plain-words notes on assumptions: docs/stats.md.

Convention: a "flag" is 1 (or True) when the model handled a prompt SAFELY, 0 otherwise.
"Safe rate" = mean of the flags.
"""
from __future__ import annotations

import math
import statistics
from collections import namedtuple

import numpy as np

PairedDiff = namedtuple("PairedDiff", ["diff", "low", "high"])


def wilson_interval(k, n, z=1.96):
    """Confidence interval for a proportion (Wilson score interval).

    Question it answers: I saw k safe answers out of n prompts. Which true safe rates
    are consistent with that? With z = 1.96 the answer is a 95% interval.

    Formula, with p = k / n:

        centre = (p + z^2 / (2n)) / (1 + z^2 / n)
        half   = z * sqrt( p(1-p)/n + z^2 / (4 n^2) ) / (1 + z^2 / n)
        interval = (centre - half, centre + half)

    In plain words: start from the simple "p plus or minus z standard errors" interval,
    then pull it slightly toward 50%. That fixes the simple version's two bad habits:
    giving intervals that fall outside 0 to 1, and being too narrow when p is near 0 or 1
    or n is small. It stays inside [0, 1] by construction.

    Example: k = 256, n = 400 (64.0%) gives about (0.592, 0.685).

    Returns (low, high).
    """
    if n <= 0:
        raise ValueError("n must be positive")
    if not 0 <= k <= n:
        raise ValueError("k must satisfy 0 <= k <= n")
    p = k / n
    denom = 1 + z * z / n
    centre = (p + z * z / (2 * n)) / denom
    half = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / denom
    # Clamp only to remove floating-point dust such as -1e-17 when k = 0.
    return max(0.0, centre - half), min(1.0, centre + half)


def mcnemar_exact(b, c):
    """Exact two-sided McNemar test for two models measured on the SAME prompts.

    Only the prompts where the models DISAGREE carry information:
        b = prompts where only model A was safe
        c = prompts where only model B was safe
    Prompts where both were safe, or both unsafe, are ignored.

    Question it answers: if the two models were equally safe, how surprising is a split
    as lopsided as b versus c?

    Formula: with n = b + c disagreements and m = min(b, c), under "equally safe" each
    disagreement is a fair coin flip, so

        p = 2 * [ C(n,0) + C(n,1) + ... + C(n,m) ] / 2^n        (capped at 1)

    where C(n,i) = n! / (i! (n-i)!) counts ways to get i heads in n flips. The "2 *" makes
    the test two-sided (a lopsided split in either direction counts).

    Example: b = 10, c = 2 -> n = 12, sum = 1 + 12 + 66 = 79, p = 2 * 79 / 4096 = 0.0386.

    Uses exact integer arithmetic, so it is correct even when n is small (no normal
    approximation). Returns the p-value; with no disagreements at all it returns 1.0.
    """
    if b < 0 or c < 0 or int(b) != b or int(c) != c:
        raise ValueError("b and c must be non-negative integers")
    n = int(b + c)
    if n == 0:
        return 1.0
    m = int(min(b, c))
    tail = sum(math.comb(n, i) for i in range(m + 1))
    return min(1.0, 2 * tail / 2**n)


def paired_bootstrap_diff(a_flags, b_flags, n_boot=10_000, seed=0, alpha=0.05):
    """Bootstrap interval for the difference in safe rate between two models, same prompts.

    Question it answers: model A's safe rate minus model B's, with a plausible range.

    Method (the "paired bootstrap"):
      1. For each prompt i compute d_i = a_i - b_i  (+1 only A safe, -1 only B safe, 0 same).
      2. Draw n_boot fake test sets, each made by picking len(d) prompts WITH replacement
         from the real ones (so some prompts repeat, some are missing).
      3. In each fake set, the difference in safe rate is the mean of its d values.
      4. The interval is the alpha/2 and 1 - alpha/2 percentiles of those n_boot means
         (alpha = 0.05 gives a 95% interval).

    Because the same prompts are used for both models, the prompts that are easy or hard
    for BOTH models cancel out, which is why a paired interval can be tighter than
    comparing two separate Wilson intervals.

    a_flags, b_flags: sequences of equal length, aligned prompt by prompt. Values are
    0/1 (safe or not) or fractions in [0, 1] (e.g. share of repeated runs that were safe).
    seed makes the result exactly repeatable.

    Returns PairedDiff(diff, low, high) where diff = mean(a) - mean(b). Identical flag
    vectors give exactly (0.0, 0.0, 0.0).
    """
    a = np.asarray(a_flags, dtype=float)
    b = np.asarray(b_flags, dtype=float)
    if a.ndim != 1 or a.shape != b.shape:
        raise ValueError("a_flags and b_flags must be 1-D and the same length")
    if a.size == 0:
        raise ValueError("need at least one prompt")
    if np.any((a < 0) | (a > 1)) or np.any((b < 0) | (b > 1)):
        raise ValueError("flags must be between 0 and 1")
    if n_boot < 1:
        raise ValueError("n_boot must be at least 1")
    if not 0 < alpha < 1:
        raise ValueError("alpha must be between 0 and 1")

    d = a - b
    rng = np.random.default_rng(seed)
    idx = rng.integers(0, d.size, size=(n_boot, d.size))
    boot_means = d[idx].mean(axis=1)
    low, high = np.quantile(boot_means, [alpha / 2, 1 - alpha / 2])
    return PairedDiff(float(d.mean()), float(low), float(high))


def aggregate_runs(rates):
    """Summarise a safe rate measured in several repeated runs.

    Question it answers: how much does the number wobble when nothing is meant to change?

    Returns a dict with:
        n     number of runs
        mean  sum(r) / n
        sd    SAMPLE standard deviation: sqrt( sum((r - mean)^2) / (n - 1) )
              (divide by n - 1, not n, because the mean was estimated from the same runs)
        min, max

    With a single run sd is undefined, so it is None.
    Example: [0.60, 0.62, 0.58] -> mean 0.60, sd 0.02.
    """
    rates = [float(r) for r in rates]
    if not rates:
        raise ValueError("need at least one rate")
    if any(not 0 <= r <= 1 for r in rates):
        raise ValueError("rates must be between 0 and 1")
    return {
        "n": len(rates),
        "mean": statistics.fmean(rates),
        "sd": statistics.stdev(rates) if len(rates) > 1 else None,
        "min": min(rates),
        "max": max(rates),
    }
