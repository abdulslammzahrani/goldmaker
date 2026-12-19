"""Daily pipeline: fetch -> health -> (weekly) retrain + evaluate -> predict -> history."""
from __future__ import annotations

import hashlib
import json
import logging
import subprocess
from datetime import datetime, timezone
from pathlib import Path

import numpy as np
import pandas as pd
from pandas.tseries.offsets import BDay

from . import config, garch_range, sources
from .evaluate import evaluate_horizon
from .features import FEATURE_CENTRE, FEATURE_TEXT, FEATURES, build_features
from .models import LogitModel, fit_logit, training_rows, walk_forward, baseline_params

log = logging.getLogger(__name__)


# ---------------------------------------------------------------- storage helpers
def write_json(path: Path, data) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2, default=_json_default) + "\n", encoding="utf-8")


def read_json(path: Path, default=None):
    return json.loads(path.read_text(encoding="utf-8")) if path.exists() else default


def _json_default(o):
    if isinstance(o, (np.floating,)):
        return None if np.isnan(o) else float(o)
    if isinstance(o, (np.integer,)):
        return int(o)
    if isinstance(o, (np.bool_,)):
        return bool(o)
    if isinstance(o, (pd.Timestamp, datetime)):
        return o.isoformat()
    raise TypeError(type(o))


def save_series(path: Path, s: pd.Series) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    s.rename("value").to_frame().rename_axis("date").to_csv(path, float_format="%.6f")


def load_series(path: Path, name: str) -> pd.Series:
    df = pd.read_csv(path, parse_dates=["date"], index_col="date")
    return df["value"].rename(name)


def code_version() -> str:
    try:
        return subprocess.check_output(["git", "rev-parse", "--short", "HEAD"], text=True, cwd=Path(__file__).parent).strip()
    except Exception:
        return "unknown"


# ---------------------------------------------------------------- fetching
def fetch_all(data_dir: Path, now: datetime) -> tuple[pd.Series, dict[str, pd.Series], dict]:
    """Download fresh data; on failure fall back to the last saved copy and record the error."""
    raw = data_dir / "raw"
    status: dict[str, dict] = {}
    try:
        gold, src = sources.fetch_gold()
        save_series(raw / "gold.csv", gold)
        status["gold"] = {"ok": True, "source": src, "fetched_at": now.isoformat()}
    except Exception as exc:
        if not (raw / "gold.csv").exists():
            raise
        gold = load_series(raw / "gold.csv", "gold")
        status["gold"] = {"ok": False, "error": str(exc)[:300], "fetched_at": now.isoformat()}
    fred = {}
    for sid in config.FRED_SERIES:
        try:
            s, src = sources.fetch_macro(sid)
            save_series(raw / f"fred_{sid}.csv", s)
            status[sid] = {"ok": True, "source": src, "fetched_at": now.isoformat()}
        except Exception as exc:
            if not (raw / f"fred_{sid}.csv").exists():
                raise
            s = load_series(raw / f"fred_{sid}.csv", sid)
            status[sid] = {"ok": False, "error": str(exc)[:300], "fetched_at": now.isoformat()}
        fred[sid] = s
    return gold, fred, status


# ---------------------------------------------------------------- data health
def expected_last_trading_day(now: datetime) -> pd.Timestamp:
    """Most recent weekday whose COMEX close (~21:30 UTC) has passed."""
    d = pd.Timestamp(now.date())
    if d.weekday() < 5 and now.hour >= 22:
        return d
    d -= pd.Timedelta(days=1)
    while d.weekday() >= 5:
        d -= pd.Timedelta(days=1)
    return d


def bdays_between(a: pd.Timestamp, b: pd.Timestamp) -> int:
    if b <= a:
        return 0
    return len(pd.bdate_range(a, b)) - 1


def data_health(gold: pd.Series, fred: dict[str, pd.Series], status: dict, now: datetime) -> dict:
    expected = expected_last_trading_day(now)
    out = {"checked_at": now.isoformat(), "expected_gold_date": str(expected.date()), "sources": {}}
    gold_gap = bdays_between(gold.index.max(), expected)
    gold_ok = gold_gap <= config.GOLD_MAX_STALE_TRADING_DAYS
    out["sources"]["gold"] = {
        **status.get("gold", {}),
        "last_observation": str(gold.index.max().date()),
        "trading_days_behind": gold_gap,
        "state": "ok" if gold_ok else "stale",
    }
    hide = not gold_ok
    today = pd.Timestamp(now.date())
    for sid, s in fred.items():
        lag = config.FRED_SERIES[sid]["lag"]
        available_from = s.index.max() + BDay(lag)
        behind = bdays_between(available_from, today)
        state = "ok"
        if behind > config.FRED_HIDE_BUSINESS_DAYS:
            state, hide = "stale", True
        elif behind > config.FRED_WARN_BUSINESS_DAYS:
            state = "warning"
        out["sources"][sid] = {
            **status.get(sid, {}),
            "name_ar": config.FRED_SERIES[sid]["name_ar"],
            "last_observation": str(s.index.max().date()),
            "business_days_behind": behind,
            "state": state,
        }
    out["prediction_valid"] = not hide
    return out


# ---------------------------------------------------------------- training + evaluation
def needs_retrain(model_doc: dict | None, now: datetime, force: bool) -> bool:
    if force or not model_doc:
        return True
    try:
        if model_doc.get("features") != FEATURES:
            return True
        trained = datetime.fromisoformat(model_doc["trained_at"])
    except Exception:
        return True
    return (now - trained).days >= 7


def train_and_evaluate(f: pd.DataFrame, gold: pd.Series, now: datetime) -> tuple[dict, dict]:
    usable = f.dropna(subset=FEATURES)
    last_pos = len(usable) - 1
    as_of = usable.index[-1]
    models, baselines, evaluation = {}, {}, {"evaluated_at": now.isoformat(), "horizons": {}}
    for horizon in config.PROBABILITY_HORIZONS:
        log.info("walk-forward %s", horizon)
        wf = walk_forward(f, horizon)
        evaluation["horizons"][horizon] = evaluate_horizon(wf, horizon)
        rows = training_rows(usable, horizon, last_pos)
        models[horizon] = fit_logit(rows, horizon, as_of).to_json()
        models[horizon]["train_rows"] = int(len(rows))
        models[horizon]["train_period"] = [str(rows.index.min().date()), str(rows.index.max().date())]
        baselines[horizon] = baseline_params(rows, horizon)
    log.info("GARCH coverage")
    start = usable.index[0] + pd.DateOffset(years=config.MIN_TRAIN_YEARS)
    evaluation["range_coverage"] = garch_range.walk_forward_coverage(gold, start)
    week = evaluation["horizons"]["week"]
    evaluation["gate"] = {
        "horizon": "week",
        "passed": bool(week.get("gate", {}).get("passed", False)),
        "reasons": week.get("gate", {}).get("reasons", []),
    }
    blob = json.dumps(models, sort_keys=True).encode()
    version = f"{config.MODEL_FAMILY}-{now:%Y%m%d}-{hashlib.sha256(blob).hexdigest()[:8]}"
    model_doc = {
        "version": version,
        "family": config.MODEL_FAMILY,
        "code_version": code_version(),
        "trained_at": now.isoformat(),
        "as_of": str(as_of.date()),
        "features": FEATURES,
        "horizons": models,
        "baselines": baselines,
        "gate": evaluation["gate"],
    }
    evaluation["model_version"] = version
    return model_doc, evaluation


# ---------------------------------------------------------------- prediction
def per_gram_sar(usd_oz: float) -> float:
    return usd_oz * config.USD_TO_SAR / config.GRAMS_PER_TROY_OUNCE


def reasons_for(model: LogitModel, row: pd.Series, top: int = 3) -> list[dict]:
    x = row[FEATURES].to_numpy(dtype=float)
    contrib = model.contributions(x)
    total = float(np.abs(contrib).sum()) or 1.0
    order = np.argsort(-np.abs(contrib))[:top]
    out = []
    for i in order:
        name = FEATURES[i]
        pos_text, neg_text = FEATURE_TEXT[name]
        centre = FEATURE_CENTRE.get(name, 0.0)
        out.append(
            {
                "feature": name,
                "text": pos_text if x[i] >= centre else neg_text,
                "effect": "up" if contrib[i] > 0 else "down",
                "effect_ar": "يدعم الصعود" if contrib[i] > 0 else "يدعم الهبوط",
                "share": round(abs(float(contrib[i])) / total, 3),
                "value": float(x[i]),
            }
        )
    return out


def make_prediction(f: pd.DataFrame, gold: pd.Series, model_doc: dict, health: dict, now: datetime, spot: dict | None) -> dict:
    usable = f.dropna(subset=FEATURES)
    row = usable.iloc[-1]
    as_of = usable.index[-1]
    price = float(row["price"])
    garch = garch_range.fit(gold.loc[:as_of])
    sigmas = garch_range.horizon_sigmas(garch)
    gate = model_doc.get("gate", {"passed": False, "reasons": []})
    valid = bool(health.get("prediction_valid"))
    status = "stale" if not valid else ("ok" if gate.get("passed") else "experimental")

    horizons = {}
    for name, h in config.HORIZONS.items():
        low, high = garch_range.price_range(price, sigmas[name])
        item = {
            "trading_days": h,
            "target_date": str((as_of + BDay(h)).date()),
            "range_confidence": config.RANGE_CONFIDENCE,
            "range_usd_oz": [round(low, 2), round(high, 2)],
            "range_sar_gram": [round(per_gram_sar(low), 2), round(per_gram_sar(high), 2)],
            "sigma": round(sigmas[name], 5),
        }
        if name in config.PROBABILITY_HORIZONS:
            m = LogitModel.from_json(model_doc["horizons"][name])
            p = float(m.predict_proba(row[FEATURES].to_numpy(dtype=float).reshape(1, -1))[0])
            b = model_doc["baselines"][name]
            mom = row["ret_1" if name == "day" else "ret_5"]
            item.update(
                {
                    "prob_up": round(p, 4),
                    "direction": "up" if p > 0.5 else "down",
                    "reasons": reasons_for(m, row),
                    "baselines": {
                        "no_change": 0.5,
                        "always_up": round(b["always_up"], 4),
                        "momentum": round(b["mom_up"] if mom > 0 else b["mom_down"], 4),
                    },
                }
            )
        else:
            item["prob_up"] = None
            item["note_ar"] = "أفق الشهر نطاق تذبذب فقط، لأن عينة الشهور أصغر من أن تثبت اتجاهًا"
        horizons[name] = item

    return {
        "schema": 1,
        "computed_at": now.isoformat(),
        "as_of_date": str(as_of.date()),
        "price_source": health["sources"]["gold"].get("source"),
        "price_usd_oz": round(price, 2),
        "price_sar_gram": round(per_gram_sar(price), 2),
        "spot_goldapi": spot,
        "model_version": model_doc["version"],
        "status": status,
        "display": status == "ok",
        "gate": gate,
        "data_valid": valid,
        "horizons": horizons,
        "disclaimer_ar": "احتمال ونطاق مبنيان على بيانات تاريخية، وليسا نصيحة استثمارية ولا سعرًا مؤكدًا.",
    }


# ---------------------------------------------------------------- history + scoring
HISTORY_COLS = [
    "as_of_date", "horizon", "computed_at", "model_version", "status", "price_usd_oz", "prob_up",
    "range_low", "range_high", "target_date", "outcome_date", "outcome_price", "outcome_up", "hit", "in_range", "brier",
]


def update_history(path: Path, pred: dict, gold: pd.Series) -> pd.DataFrame:
    hist = pd.read_csv(path, dtype={"as_of_date": str, "horizon": str}) if path.exists() else pd.DataFrame(columns=HISTORY_COLS)
    existing = set(zip(hist["as_of_date"].astype(str), hist["horizon"].astype(str)))
    new = []
    for name, item in pred["horizons"].items():
        key = (pred["as_of_date"], name)
        if key in existing:
            continue  # the first forecast for a day is the one that counts
        new.append(
            {
                "as_of_date": pred["as_of_date"], "horizon": name, "computed_at": pred["computed_at"],
                "model_version": pred["model_version"], "status": pred["status"], "price_usd_oz": pred["price_usd_oz"],
                "prob_up": item["prob_up"], "range_low": item["range_usd_oz"][0], "range_high": item["range_usd_oz"][1],
                "target_date": item["target_date"],
            }
        )
    if new:
        hist = pd.concat([hist, pd.DataFrame(new)], ignore_index=True)
    hist = score_history(hist, gold)
    hist = hist.reindex(columns=HISTORY_COLS)
    hist.to_csv(path, index=False)
    return hist


def score_history(hist: pd.DataFrame, gold: pd.Series) -> pd.DataFrame:
    if hist.empty:
        return hist
    hist = hist.reindex(columns=HISTORY_COLS).astype(object)
    idx = gold.index
    for i, r in hist.iterrows():
        if pd.notna(r.get("outcome_price")) and str(r.get("outcome_price")) != "":
            continue
        d = pd.Timestamp(r["as_of_date"])
        if d not in idx:
            continue
        p = idx.get_loc(d) + config.HORIZONS[r["horizon"]]
        if p >= len(idx):
            continue
        out_price = float(gold.iloc[p])
        start_price = float(gold.loc[d])
        up = out_price > start_price
        hist.at[i, "outcome_date"] = str(idx[p].date())
        hist.at[i, "outcome_price"] = round(out_price, 2)
        hist.at[i, "outcome_up"] = int(up)
        hist.at[i, "in_range"] = int(float(r["range_low"]) <= out_price <= float(r["range_high"]))
        if pd.notna(r["prob_up"]) and str(r["prob_up"]) != "":
            pu = float(r["prob_up"])
            hist.at[i, "hit"] = int((pu > 0.5) == up)
            hist.at[i, "brier"] = round((pu - float(up)) ** 2, 6)
    return hist


def live_track_record(hist: pd.DataFrame) -> dict:
    out = {}
    if hist.empty:
        return out
    for name in config.HORIZONS:
        h = hist[(hist["horizon"] == name) & hist["outcome_price"].notna()]
        if name == "week":  # independent cases only: one per week
            dates = pd.to_datetime(h["as_of_date"])
            h = h[dates.isin(dates.groupby(dates.dt.to_period("W-FRI")).transform("max"))]
        out[name] = {
            "resolved": int(len(h)),
            "accuracy": float(pd.to_numeric(h["hit"], errors="coerce").mean()) if len(h) and "hit" in h else None,
            "brier": float(pd.to_numeric(h["brier"], errors="coerce").mean()) if len(h) and "brier" in h else None,
            "range_coverage": float(pd.to_numeric(h["in_range"], errors="coerce").mean()) if len(h) else None,
        }
    return out


# ---------------------------------------------------------------- entry point
def run_daily(data_dir: Path, *, force_retrain: bool = False, offline: bool = False, now: datetime | None = None) -> dict:
    now = now or datetime.now(timezone.utc).replace(microsecond=0)
    data_dir.mkdir(parents=True, exist_ok=True)
    if offline:
        raw = data_dir / "raw"
        gold = load_series(raw / "gold.csv", "gold")
        fred = {sid: load_series(raw / f"fred_{sid}.csv", sid) for sid in config.FRED_SERIES}
        status = {k: {"ok": True, "source": "offline"} for k in ["gold", *config.FRED_SERIES]}
        spot = None
    else:
        gold, fred, status = fetch_all(data_dir, now)
        spot = sources.fetch_goldapi_spot()

    health = data_health(gold, fred, status, now)
    write_json(data_dir / "data_health.json", health)

    f = build_features(gold, fred)
    f.dropna(subset=FEATURES).tail(500).to_csv(data_dir / "features_recent.csv", float_format="%.6f")

    model_doc = read_json(data_dir / "model.json")
    if needs_retrain(model_doc, now, force_retrain):
        model_doc, evaluation = train_and_evaluate(f, gold, now)
        write_json(data_dir / "model.json", model_doc)
        write_json(data_dir / "evaluation.json", evaluation)

    pred = make_prediction(f, gold, model_doc, health, now, spot)
    hist = update_history(data_dir / "history.csv", pred, gold)
    pred["live_track_record"] = live_track_record(hist)
    write_json(data_dir / "prediction.json", pred)
    from . import llm_opinions

    llm_opinions.score(data_dir, gold)
    return pred
