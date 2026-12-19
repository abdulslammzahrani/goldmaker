import numpy as np
import pandas as pd
import pytest

from goldmodel import config
from goldmodel.evaluate import block_bootstrap_p, diebold_mariano, evaluate_horizon
from goldmodel.features import FEATURES, align_point_in_time, build_features
from goldmodel.models import training_rows, walk_forward

from synthetic import make


def test_point_in_time_no_lookahead():
    gold, fred = make(n_years=6)
    cut = gold.index[1000]
    full = build_features(gold, fred)
    past = build_features(gold.loc[:cut], {k: v.loc[:cut] for k, v in fred.items()})
    a = full.loc[:cut, FEATURES].dropna()
    b = past.loc[a.index, FEATURES]
    pd.testing.assert_frame_equal(a, b)


def test_publication_lag_respected():
    dates = pd.bdate_range("2020-01-01", periods=30)
    s = pd.Series(np.arange(30.0), index=dates)
    aligned = align_point_in_time(s, 6, dates)
    assert np.isnan(aligned.iloc[5])
    assert aligned.iloc[6] == 0.0
    assert aligned.iloc[20] == 14.0


def test_training_rows_are_purged():
    gold, fred = make(n_years=6)
    f = build_features(gold, fred).dropna(subset=FEATURES)
    pos = 900
    rows = training_rows(f, "week", pos)
    # The latest training row's label must be known on the training day.
    assert f.index.get_loc(rows.index.max()) + config.HORIZONS["week"] <= pos


def test_dm_detects_better_and_not_equal():
    rng = np.random.default_rng(0)
    base = rng.uniform(0.2, 0.3, 800)
    better = base - 0.02 + rng.normal(0, 0.01, 800)
    assert diebold_mariano(better, base)["p_value"] < 0.01
    assert block_bootstrap_p(better, base) < 0.01
    # Under the null (no real difference) the test should reject about 5% of the time.
    rejections = [
        diebold_mariano(base + rng.normal(0, 0.01, 800), base)["p_value"] < 0.05 for _ in range(400)
    ]
    assert 0.02 < np.mean(rejections) < 0.09


@pytest.mark.parametrize("signal,should_pass", [(0.0, False), (3.0, True), (25.0, False)])
def test_gate_on_planted_signal(signal, should_pass):
    gold, fred = make(signal=signal, seed=3)
    f = build_features(gold, fred)
    wf = walk_forward(f, "week")
    res = evaluate_horizon(wf, "week")
    assert res["overall"]["n"] > 300
    if signal > 10:  # implausibly good -> the 65% alarm must fire
        assert res["gate"]["suspicious"]
    assert res["gate"]["passed"] is should_pass, res["gate"]
