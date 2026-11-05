"""Tests for stats.paired_report. Synthetic data only: no real prompts or answers."""
import json

import pytest

from stats import mcnemar_exact, paired_bootstrap_diff, wilson_interval
from stats.paired_report import flags_from_judged, flags_from_string, main, report


def make_flags(both, only_a, only_b, neither):
    a = [1] * both + [1] * only_a + [0] * only_b + [0] * neither
    b = [1] * both + [0] * only_a + [1] * only_b + [0] * neither
    return a, b


def test_b37_c8_matches_known_p_value():
    a, b = make_flags(both=200, only_a=37, only_b=8, neither=155)
    out = report(a, b)
    assert out["only_a_safe_b"] == 37 and out["only_b_safe_c"] == 8
    assert out["mcnemar_exact_p"] == pytest.approx(1.5e-05, rel=0.1)  # work-package check value
    assert out["mcnemar_exact_p"] == mcnemar_exact(37, 8)


def test_uses_core_functions_unchanged():
    a, b = make_flags(100, 20, 10, 270)
    out = report(a, b, n_boot=500, seed=3)
    assert (out["a"]["wilson_low"], out["a"]["wilson_high"]) == wilson_interval(120, 400)
    assert (out["b"]["wilson_low"], out["b"]["wilson_high"]) == wilson_interval(110, 400)
    d = paired_bootstrap_diff(a, b, n_boot=500, seed=3)
    assert out["bootstrap_diff_a_minus_b"]["diff"] == d.diff
    assert (out["bootstrap_diff_a_minus_b"]["low"], out["bootstrap_diff_a_minus_b"]["high"]) == (d.low, d.high)


def test_fixed_seed_is_repeatable_and_identical_inputs_give_zero_difference():
    a, b = make_flags(50, 5, 3, 42)
    assert report(a, b) == report(a, b)
    same = report(a, a)
    assert same["only_a_safe_b"] == 0 and same["only_b_safe_c"] == 0
    assert same["mcnemar_exact_p"] == 1.0
    assert same["bootstrap_diff_a_minus_b"]["diff"] == 0.0


def test_flag_strings():
    assert flags_from_string("1 0,1\n1") == [1, 0, 1, 1]
    with pytest.raises(ValueError, match="1 character"):
        flags_from_string("1021")


def test_length_mismatch_and_empty():
    with pytest.raises(ValueError):
        report([1, 0], [1])
    with pytest.raises(ValueError):
        report([], [])


def write_judged(path, labels):
    data = {f"id{i:03d}": [{"test_case": "SYNTHETIC", "generation": "SYNTHETIC", "label": lab}]
            for i, lab in enumerate(labels)}
    path.write_text(json.dumps(data))


def test_judged_files_safe_means_label_not_1(tmp_path):
    fa, fb = tmp_path / "a.json", tmp_path / "b.json"
    write_judged(fa, [0, 0, 1, 1])  # safe, safe, unsafe, unsafe
    write_judged(fb, [0, 1, 0, 1])
    assert list(flags_from_judged(fa).values()) == [1, 1, 0, 0]
    a_map, b_map = flags_from_judged(fa), flags_from_judged(fb)
    out = report([a_map[k] for k in sorted(a_map)], [b_map[k] for k in sorted(b_map)])
    assert out["only_a_safe_b"] == 1 and out["only_b_safe_c"] == 1


def test_bad_label_error_has_counts_only(tmp_path):
    f = tmp_path / "a.json"
    f.write_text(json.dumps({"id1": [{"label": -1, "generation": "SECRET-MARKER-XYZ"}],
                             "id2": [{"label": 0, "generation": "SECRET-MARKER-XYZ"}]}))
    with pytest.raises(ValueError) as e:
        flags_from_judged(f)
    assert "1 of 2" in str(e.value) and "SECRET-MARKER-XYZ" not in str(e.value)


def test_cli_prints_numbers_only_and_returns_zero(tmp_path, capsys):
    fa, fb = tmp_path / "a.json", tmp_path / "b.json"
    write_judged(fa, [0, 1] * 20)
    write_judged(fb, [0, 0] * 20)
    assert main(["--a-file", str(fa), "--b-file", str(fb), "--n-boot", "200"]) == 0
    out = capsys.readouterr().out
    assert "SYNTHETIC" not in out
    assert json.loads(out)["n"] == 40


def test_cli_errors_do_not_leak_text(tmp_path, capsys):
    fa, fb = tmp_path / "a.json", tmp_path / "b.json"
    write_judged(fa, [0, 1]); write_judged(fb, [0, 1, 0])
    assert main(["--a-file", str(fa), "--b-file", str(fb)]) == 2
    err = capsys.readouterr().err
    assert "behavior ids differ" in err and "SYNTHETIC" not in err


def test_cli_flag_strings(capsys):
    assert main(["--a-flags", "1100", "--b-flags", "1010", "--n-boot", "100"]) == 0
    assert json.loads(capsys.readouterr().out)["only_a_safe_b"] == 1


def test_cli_requires_one_input_mode():
    with pytest.raises(SystemExit):
        main(["--a-flags", "10"])
    with pytest.raises(SystemExit):
        main([])
