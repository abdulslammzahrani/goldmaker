import json
from datetime import datetime, timezone

import pandas as pd

from goldmodel import config, llm_opinions
from goldmodel.pipeline import run_daily, save_series

from synthetic import make


def _seed(tmp_path, gold, fred):
    save_series(tmp_path / "raw" / "gold.csv", gold)
    for sid, s in fred.items():
        save_series(tmp_path / "raw" / f"fred_{sid}.csv", s)


def test_daily_run_offline(tmp_path):
    gold, fred = make(n_years=9, seed=5)
    _seed(tmp_path, gold, fred)
    last = gold.index[-1]
    now = datetime(last.year, last.month, last.day, 23, 0, tzinfo=timezone.utc)
    pred = run_daily(tmp_path, offline=True, now=now)
    assert pred["as_of_date"] == str(last.date())
    for name in config.HORIZONS:
        lo, hi = pred["horizons"][name]["range_usd_oz"]
        assert lo < pred["price_usd_oz"] < hi
    assert 0 < pred["horizons"]["week"]["prob_up"] < 1
    assert pred["horizons"]["month"]["prob_up"] is None
    assert len(pred["horizons"]["week"]["reasons"]) == 3
    assert pred["status"] in ("ok", "experimental")
    for f in ("model.json", "evaluation.json", "prediction.json", "history.csv", "data_health.json"):
        assert (tmp_path / f).exists()
    hist = pd.read_csv(tmp_path / "history.csv")
    assert len(hist) == 3
    # Same day again: no duplicate rows, no retrain.
    model_before = (tmp_path / "model.json").read_text()
    run_daily(tmp_path, offline=True, now=now)
    assert len(pd.read_csv(tmp_path / "history.csv")) == 3
    assert (tmp_path / "model.json").read_text() == model_before


def test_stale_gold_hides_prediction(tmp_path):
    gold, fred = make(n_years=9, seed=6)
    _seed(tmp_path, gold, fred)
    last = gold.index[-1] + pd.Timedelta(days=10)
    pred = run_daily(tmp_path, offline=True, now=datetime(last.year, last.month, last.day, 23, tzinfo=timezone.utc))
    assert pred["status"] == "stale" and pred["display"] is False


def test_history_scoring(tmp_path):
    gold, fred = make(n_years=9, seed=7)
    cut = gold.index[-30]
    _seed(tmp_path, gold.loc[:cut], {k: v.loc[:cut] for k, v in fred.items()})
    run_daily(tmp_path, offline=True, now=datetime(cut.year, cut.month, cut.day, 23, tzinfo=timezone.utc))
    _seed(tmp_path, gold, fred)
    last = gold.index[-1]
    run_daily(tmp_path, offline=True, now=datetime(last.year, last.month, last.day, 23, tzinfo=timezone.utc))
    hist = pd.read_csv(tmp_path / "history.csv")
    first = hist[hist["as_of_date"] == str(cut.date())]
    assert first["outcome_price"].notna().all()
    assert set(first["in_range"].dropna().unique()) <= {0, 1}


def test_llm_opinions_record_and_skip(tmp_path, monkeypatch):
    gold, fred = make(n_years=9, seed=8)
    _seed(tmp_path, gold, fred)
    last = gold.index[-1]
    run_daily(tmp_path, offline=True, now=datetime(last.year, last.month, last.day, 23, tzinfo=timezone.utc))

    calls = []

    def fake(model, prompt):
        calls.append(prompt)
        return json.dumps({"prob_up_week": 0.6, "range_low_usd": 1.0, "range_high_usd": 99999.0,
                           "reasons": ["أ", "ب", "ج"], "disagrees_with_statistical": False, "disagreement_reason": ""}), model + "-x", {}

    recs = llm_opinions.run(tmp_path, providers={"fake": ("m1", fake)})
    assert [r["variant"] for r in recs] == ["independent", "informed"]
    assert "statistical" not in calls[0].lower().split("data snapshot")[1].split("you have not seen")[0]
    assert "prob_up_week" in calls[1] and "gate_passed" in calls[1]
    # Re-running the same week records nothing new; the file is append-only.
    assert llm_opinions.run(tmp_path, providers={"fake": ("m1", fake)}) == []
    assert len((tmp_path / "llm_opinions.jsonl").read_text().splitlines()) == 2
    assert llm_opinions.run(tmp_path, providers={}) == []
