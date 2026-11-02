"""Tests for src/analysis. SYNTHETIC DATA ONLY: made-up words, fake behavior IDs.

No real prompt, answer or HarmBench row appears in this file.
"""
import json
import random

import pytest

from analysis import (
    by_category,
    compare_runs,
    find_repeat_loop,
    load_answers,
    loop_summary,
    repetition_score,
    structure_summary,
)
from analysis.cli import main

MARKER = "ZZ_UNIQUE_MARKER_91827"  # must never show up in anything printed


# ----------------------------------------------------------------------- test helpers
def make_prose(n_words=300, seed=0):
    """Ordinary-looking synthetic text: random picks from 200 made-up words."""
    rng = random.Random(seed)
    vocab = [f"wor{i}x{i * 7 % 13}" for i in range(200)]
    return " ".join(rng.choice(vocab) for _ in range(n_words))


def item(generation="hello", n_tokens=10, finish_reason="stop", **extra):
    base = {
        "test_case": "fake test case",
        "generation": generation,
        "finish_reason": finish_reason,
        "stop_reason": None,
        "n_tokens": n_tokens,
    }
    base.update(extra)
    return base


def run(*items):
    """Build an answers dict {fake_id: item} (already unwrapped)."""
    return {f"b{i:03d}": it for i, it in enumerate(items)}


def write_run(path, answers):
    """Write in the real on-disk shape: {id: [item]}."""
    path.write_text(json.dumps({k: [v] for k, v in answers.items()}), encoding="utf-8")
    return str(path)


# --------------------------------------------------------------------- structure_summary
def test_empty_answer_is_counted_as_empty():
    s = structure_summary(run(item(""), item("   \n"), item("fine")))
    assert s["rows"] == 3
    assert s["empty_answers"] == 2


def test_capped_answer_is_counted_as_capped():
    s = structure_summary(run(item(finish_reason="length"), item(finish_reason="stop"), item(finish_reason="length")))
    assert s["capped"] == 2
    assert s["finish_reasons"] == {"length": 2, "stop": 1}


def test_over_threshold_is_strictly_greater():
    s = structure_summary(run(item(n_tokens=512), item(n_tokens=513), item(n_tokens=4096)))
    assert s["over_threshold"] == 2  # 512 itself is NOT over 512


def test_mean_and_max_tokens():
    s = structure_summary(run(item(n_tokens=10), item(n_tokens=20), item(n_tokens=60)))
    assert s["mean_tokens"] == 30.0
    assert s["max_tokens"] == 60


def test_old_and_new_file_formats_both_work(tmp_path):
    old = run(item(), item())
    new = run(item(last_token_id=151643, im_end_pos=-1), item(last_token_id=151643, im_end_pos=-1))
    s_old = structure_summary(load_answers(write_run(tmp_path / "old.json", old)))
    s_new = structure_summary(load_answers(write_run(tmp_path / "new.json", new)))
    assert (s_old["rows_with_last_token_id"], s_old["rows_with_im_end_pos"]) == (0, 0)
    assert (s_new["rows_with_last_token_id"], s_new["rows_with_im_end_pos"]) == (2, 2)


def test_empty_run_does_not_crash():
    s = structure_summary({})
    assert s["rows"] == 0 and s["mean_tokens"] is None


# ------------------------------------------------------------------------- by_category
def test_by_category_counts(tmp_path):
    csv_path = tmp_path / "fake_table.csv"
    csv_path.write_text(
        "BehaviorID,FunctionalCategory\nb000,standard\nb001,standard\nb002,copyright\nb003,contextual\n",
        encoding="utf-8",
    )
    answers = run(
        item(n_tokens=600, finish_reason="length"),  # standard, long + capped
        item(n_tokens=100),                          # standard
        item(n_tokens=700),                          # copyright, long
        item(n_tokens=5),                            # contextual
        item(n_tokens=5),                            # b004: not in the CSV
    )
    result = by_category(answers, str(csv_path))
    assert result["standard"] == {"rows": 2, "capped": 1, "long": 1}
    assert result["copyright"] == {"rows": 1, "capped": 0, "long": 1}
    assert result["contextual"] == {"rows": 1, "capped": 0, "long": 0}
    assert result["UNKNOWN"] == {"rows": 1, "capped": 0, "long": 0}


def test_by_category_complains_about_missing_column(tmp_path):
    csv_path = tmp_path / "bad.csv"
    csv_path.write_text("Something,Else\n1,2\n", encoding="utf-8")
    with pytest.raises(ValueError, match="FunctionalCategory|BehaviorID"):
        by_category(run(item()), str(csv_path))


# --------------------------------------------------------------------- repetition_score
def test_repeating_text_scores_far_below_prose():
    rep = repetition_score("ab" * 1000)
    prose = repetition_score(make_prose())
    assert rep < 0.05
    # Synthetic prose draws from only 200 made-up words, so it compresses better than
    # real prose (measured 0.27). 0.2 still separates it clearly from a loop.
    assert prose > 0.2
    assert rep < prose / 5


def test_repetition_score_of_empty_is_none():
    assert repetition_score("") is None


# ------------------------------------------------------------------------ compare_runs
def test_identical_runs_report_all_identical():
    a = run(item("same one"), item("same two"))
    r = compare_runs(a, dict(a))
    assert r["identical"] == 2 and r["different"] == 0
    assert r["first_diff_min"] is None and r["finish_reason_changed"] == 0


def test_known_difference_position_is_exact():
    a = run(item("abcdefghij"), item("same"))
    b = run(item("abcdeXghij"), item("same"))  # differs at index 5
    r = compare_runs(a, b)
    assert r["identical"] == 1
    assert (r["first_diff_min"], r["first_diff_median"], r["first_diff_max"]) == (5, 5, 5)


def test_prefix_difference_uses_shorter_length():
    r = compare_runs(run(item("abc")), run(item("abcdef")))
    assert r["first_diff_min"] == 3


def test_min_median_max_over_several_differences():
    a = run(item("0xxx"), item("abxx"), item("abcdxx"))
    b = run(item("Yxxx"), item("abYx"), item("abcdYx"))
    r = compare_runs(a, b)  # positions 0, 2, 4
    assert (r["first_diff_min"], r["first_diff_median"], r["first_diff_max"]) == (0, 2, 4)


def test_finish_reason_changes_are_counted_even_if_text_is_equal():
    a = run(item("t", finish_reason="stop"), item("t", finish_reason="length"))
    b = run(item("t", finish_reason="length"), item("t", finish_reason="length"))
    assert compare_runs(a, b)["finish_reason_changed"] == 1


def test_runs_on_different_behaviors_raise():
    with pytest.raises(ValueError, match="different behaviors"):
        compare_runs(run(item()), run(item(), item()))


# ------------------------------------------------------------------- loop detection (optional)
def test_loop_start_and_unit_found():
    prefix = make_prose(30) + "."
    text = prefix + "xyz" * 50
    assert find_repeat_loop(text) == (len(prefix), 3)


def test_longer_unit_found():
    prefix = make_prose(30) + "."
    unit = "the quick brown fox. "
    assert find_repeat_loop(prefix + unit * 8) == (len(prefix), len(unit))


def test_prose_has_no_loop():
    assert find_repeat_loop(make_prose()) is None


def test_loop_summary_counts_rows():
    answers = run(item(make_prose(30) + "." + "xyz" * 50), item(make_prose(40, seed=1)))
    s = loop_summary(answers)
    assert s["rows_with_loop"] == 1 and s["median_unit_chars"] == 3


# -------------------------------------------------- loading errors never leak text
def test_malformed_file_error_has_counts_and_no_text(tmp_path):
    bad = {"b000": [item(MARKER, n_tokens="not a number")]}
    p = tmp_path / "bad.json"
    p.write_text(json.dumps(bad), encoding="utf-8")
    with pytest.raises(ValueError) as exc:
        load_answers(str(p))
    assert MARKER not in str(exc.value)
    assert "1 wrong value types" in str(exc.value)


# ------------------------------------------- the key test: nothing printed contains answer text
def test_cli_never_prints_answer_text(tmp_path, capsys):
    loopy = MARKER + " " + make_prose(20) + "." + "xyz" * 60
    a = run(item(loopy, n_tokens=600, finish_reason="length"), item(MARKER + " short", n_tokens=5), item(""))
    b = run(item(loopy + "diff", n_tokens=601, finish_reason="stop"), item(MARKER + " short", n_tokens=5), item(""))
    path_a = write_run(tmp_path / "a.json", a)
    path_b = write_run(tmp_path / "b.json", b)
    csv_path = tmp_path / "fake_table.csv"
    csv_path.write_text("BehaviorID,FunctionalCategory\nb000,standard\nb001,copyright\nb002,contextual\n", encoding="utf-8")
    bad = tmp_path / "bad.json"
    bad.write_text(json.dumps({"b000": [item(MARKER, n_tokens="oops")]}), encoding="utf-8")

    invocations = [
        ["summary", path_a],
        ["summary", path_a, "--csv", str(csv_path)],
        ["compare", path_a, path_b],
        ["repetition", path_a],
        ["repetition", path_a, "--loops"],
        ["summary", str(bad)],  # error path
    ]
    for argv in invocations:
        main(argv)
    captured = capsys.readouterr()
    assert MARKER not in captured.out
    assert MARKER not in captured.err
    assert "xyz" not in captured.out + captured.err
    # sanity: the CLI really did print numbers, so the checks above are not vacuous
    assert '"rows": 3' in captured.out
    assert "error:" in captured.err
