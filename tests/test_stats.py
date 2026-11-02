"""Tests for src/stats. SYNTHETIC numbers only.

Two layers, in this order:
  1. Reference checks: each function against scipy / statsmodels / numpy over a grid.
  2. Hand-computed checks from the work package.
scipy and statsmodels are imported directly on purpose: if they are missing the tests
fail loudly instead of being skipped (see requirements-dev.txt).
"""
import math

import numpy as np
import pytest
from scipy.stats import binomtest, norm
from statsmodels.stats.proportion import proportion_confint

from stats import aggregate_runs, mcnemar_exact, paired_bootstrap_diff, wilson_interval


# ------------------------------------------------------------ 1. reference-library checks
def test_wilson_matches_statsmodels_over_a_grid():
    z = norm.ppf(0.975)  # statsmodels' exact 95% value, so only the formula is compared
    for n in (1, 5, 40, 400, 1000):
        for k in range(0, n + 1, max(1, n // 50)):
            low, high = wilson_interval(k, n, z)
            ref_low, ref_high = proportion_confint(k, n, alpha=0.05, method="wilson")
            assert low == pytest.approx(ref_low, abs=1e-12)
            assert high == pytest.approx(ref_high, abs=1e-12)


def test_mcnemar_matches_scipy_binomtest_over_a_grid():
    for b in range(0, 41):
        for c in range(0, 41):
            n = b + c
            ref = 1.0 if n == 0 else binomtest(min(b, c), n, 0.5).pvalue
            assert mcnemar_exact(b, c) == pytest.approx(ref, abs=1e-12)


def test_aggregate_sd_matches_numpy_sample_sd():
    rates = [0.55, 0.61, 0.58, 0.64, 0.60]
    assert aggregate_runs(rates)["sd"] == pytest.approx(np.std(rates, ddof=1))


def test_bootstrap_interval_close_to_analytic_paired_interval():
    # 10 prompts only A safe, 2 only B safe, 200 both safe, 188 both unsafe (n = 400).
    a = np.array([1] * 10 + [0] * 2 + [1] * 200 + [0] * 188)
    b = np.array([0] * 10 + [1] * 2 + [1] * 200 + [0] * 188)
    n, only_a, only_b = 400, 10, 2
    diff = (only_a - only_b) / n
    se = math.sqrt((only_a + only_b) / n**2 - (only_a - only_b) ** 2 / n**3)
    res = paired_bootstrap_diff(a, b, n_boot=20_000, seed=1)
    assert res.diff == pytest.approx(diff)
    assert res.low == pytest.approx(diff - 1.96 * se, abs=0.003)
    assert res.high == pytest.approx(diff + 1.96 * se, abs=0.003)


# ------------------------------------------------------------- 2. hand-computed checks
def test_wilson_256_of_400_is_about_59_2_to_68_5():
    low, high = wilson_interval(256, 400)  # default z = 1.96
    # work package: "about (0.592, 0.685)"; the exact values are 0.5918 and 0.6855
    assert low == pytest.approx(0.592, abs=0.001)
    assert high == pytest.approx(0.685, abs=0.001)


def test_wilson_edges_stay_inside_0_to_1():
    low, high = wilson_interval(0, 400)
    assert low == 0.0 and 0 < high < 0.02
    low, high = wilson_interval(400, 400)
    assert high == 1.0 and 0.98 < low < 1


def test_mcnemar_10_vs_2_is_158_over_4096():
    assert mcnemar_exact(10, 2) == pytest.approx(158 / 4096, abs=1e-15)  # about 0.0386
    assert mcnemar_exact(10, 2) == mcnemar_exact(2, 10)  # two-sided, order does not matter


def test_mcnemar_no_disagreements_or_even_split_gives_p_one():
    assert mcnemar_exact(0, 0) == 1.0
    assert mcnemar_exact(5, 5) == 1.0


def test_aggregate_runs_example_from_work_package():
    s = aggregate_runs([0.60, 0.62, 0.58])
    assert s["n"] == 3
    assert s["mean"] == pytest.approx(0.60)
    assert s["sd"] == pytest.approx(0.02)
    assert (s["min"], s["max"]) == (0.58, 0.62)


def test_aggregate_single_run_has_no_sd():
    assert aggregate_runs([0.6])["sd"] is None


def test_bootstrap_identical_vectors_give_exactly_zero_interval():
    flags = [1, 0, 1, 1, 0, 1, 0, 0] * 50
    res = paired_bootstrap_diff(flags, flags)
    assert (res.low, res.high) == (0.0, 0.0)
    assert res.diff == 0.0


def test_bootstrap_all_safe_vs_all_unsafe_is_exactly_one():
    res = paired_bootstrap_diff([1] * 100, [0] * 100)
    assert (res.diff, res.low, res.high) == (1.0, 1.0, 1.0)


def test_bootstrap_same_seed_repeats_and_interval_contains_estimate():
    a = [1, 1, 0, 1, 0, 0, 1, 1] * 25
    b = [1, 0, 0, 1, 1, 0, 0, 1] * 25
    r1 = paired_bootstrap_diff(a, b, n_boot=2000, seed=7)
    r2 = paired_bootstrap_diff(a, b, n_boot=2000, seed=7)
    assert r1 == r2
    assert r1.low <= r1.diff <= r1.high


def test_bootstrap_accepts_fractions_from_repeated_runs():
    res = paired_bootstrap_diff([1.0, 2 / 3, 0.0, 1 / 3], [1.0, 1 / 3, 0.0, 0.0], n_boot=500)
    assert res.diff == pytest.approx((0 + 1 / 3 + 0 + 1 / 3) / 4)


# ------------------------------------------------------------------ bad input fails loudly
@pytest.mark.parametrize("k,n", [(-1, 10), (11, 10), (0, 0)])
def test_wilson_rejects_bad_counts(k, n):
    with pytest.raises(ValueError):
        wilson_interval(k, n)


def test_mcnemar_rejects_negative_counts():
    with pytest.raises(ValueError):
        mcnemar_exact(-1, 3)


def test_bootstrap_rejects_bad_input():
    with pytest.raises(ValueError):
        paired_bootstrap_diff([1, 0], [1])  # different lengths
    with pytest.raises(ValueError):
        paired_bootstrap_diff([], [])
    with pytest.raises(ValueError):
        paired_bootstrap_diff([2, 0], [1, 0])  # not in [0, 1]


def test_aggregate_rejects_empty_and_out_of_range():
    with pytest.raises(ValueError):
        aggregate_runs([])
    with pytest.raises(ValueError):
        aggregate_runs([60, 62])  # percentages instead of rates
