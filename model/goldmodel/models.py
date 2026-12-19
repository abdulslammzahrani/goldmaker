"""Baselines, the logistic-regression model, and the walk-forward loop.

Walk-forward = train only on the past, predict the next week, slide forward.
Training rows are "purged": a row at day t is used only if its label (the price
h days later) was already known on the training day. No random splits anywhere.
"""
from __future__ import annotations

import inspect
from dataclasses import dataclass

import numpy as np
import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler

from . import config
from .features import FEATURES

BASELINES = ("no_change", "always_up", "momentum")
MOMENTUM_FEATURE = {"day": "ret_1", "week": "ret_5", "month": "ret_20"}


@dataclass
class LogitModel:
    mean: np.ndarray
    scale: np.ndarray
    coef: np.ndarray
    intercept: float

    def z(self, X: np.ndarray) -> np.ndarray:
        return (X - self.mean) / self.scale

    def predict_proba(self, X: np.ndarray) -> np.ndarray:
        logit = self.intercept + self.z(X) @ self.coef
        return 1.0 / (1.0 + np.exp(-logit))

    def contributions(self, x: np.ndarray) -> np.ndarray:
        """Per-feature push on the log-odds for one row (coef * standardised value)."""
        return self.coef * self.z(x.reshape(1, -1))[0]

    def to_json(self) -> dict:
        return {
            "features": FEATURES,
            "mean": self.mean.tolist(),
            "scale": self.scale.tolist(),
            "coef": self.coef.tolist(),
            "intercept": float(self.intercept),
        }

    @classmethod
    def from_json(cls, d: dict) -> "LogitModel":
        if d["features"] != FEATURES:
            raise ValueError("saved model uses a different feature list; retrain")
        return cls(np.array(d["mean"]), np.array(d["scale"]), np.array(d["coef"]), float(d["intercept"]))


def sample_weights(dates: pd.DatetimeIndex, as_of: pd.Timestamp) -> np.ndarray:
    recent = dates > as_of - pd.DateOffset(years=config.RECENT_YEARS)
    return np.where(recent, config.RECENT_WEIGHT, 1.0)


def training_rows(f: pd.DataFrame, horizon: str, as_of_pos: int) -> pd.DataFrame:
    """Rows usable for training on trading day index `as_of_pos` (purged + windowed)."""
    h = config.HORIZONS[horizon]
    last_label_pos = as_of_pos - h  # label of this row resolved exactly on as_of
    if last_label_pos < 0:
        return f.iloc[0:0]
    rows = f.iloc[: last_label_pos + 1]
    as_of = f.index[as_of_pos]
    rows = rows[rows.index > as_of - pd.DateOffset(years=config.TRAIN_WINDOW_YEARS)]
    return rows.dropna(subset=FEATURES + [f"up_{horizon}"])


def _logistic() -> LogisticRegression:
    # scikit-learn 1.10 renamed C to alpha (= 1/C); support both.
    if "alpha" in inspect.signature(LogisticRegression).parameters:
        return LogisticRegression(alpha=1 / config.LOGIT_C, max_iter=2000)
    return LogisticRegression(C=config.LOGIT_C, max_iter=2000)


def fit_logit(rows: pd.DataFrame, horizon: str, as_of: pd.Timestamp) -> LogitModel:
    X = rows[FEATURES].to_numpy()
    y = rows[f"up_{horizon}"].to_numpy().astype(int)
    scaler = StandardScaler().fit(X)
    clf = _logistic()
    clf.fit(scaler.transform(X), y, sample_weight=sample_weights(rows.index, as_of))
    scale = np.where(scaler.scale_ == 0, 1.0, scaler.scale_)
    return LogitModel(scaler.mean_, scale, clf.coef_[0], float(clf.intercept_[0]))


def baseline_params(rows: pd.DataFrame, horizon: str) -> dict:
    """Baseline probabilities estimated from the last 5 years of training rows."""
    recent = rows[rows.index > rows.index.max() - pd.DateOffset(years=5)]
    y = recent[f"up_{horizon}"]
    mom = recent[MOMENTUM_FEATURE[horizon]]
    up_after_up = y[mom > 0].mean() if (mom > 0).any() else 0.5
    up_after_down = y[mom <= 0].mean() if (mom <= 0).any() else 0.5
    return {"always_up": float(y.mean()), "mom_up": float(up_after_up), "mom_down": float(up_after_down)}


def baseline_probs(rows: pd.DataFrame, horizon: str, params: dict) -> pd.DataFrame:
    mom = rows[MOMENTUM_FEATURE[horizon]]
    return pd.DataFrame(
        {
            "p_no_change": 0.5,
            "p_always_up": params["always_up"],
            "p_momentum": np.where(mom > 0, params["mom_up"], params["mom_down"]),
        },
        index=rows.index,
    )


def evaluation_dates(index: pd.DatetimeIndex, horizon: str) -> pd.DatetimeIndex:
    """Non-overlapping evaluation points: every day / last day of each week / of each month."""
    s = pd.Series(index, index=index)
    if horizon == "day":
        return index
    if horizon == "week":
        return pd.DatetimeIndex(s.groupby(index.to_period("W-FRI")).max().values)
    return pd.DatetimeIndex(s.groupby(index.to_period("M")).max().values)


def walk_forward(f: pd.DataFrame, horizon: str) -> pd.DataFrame:
    """Out-of-sample predictions for the model and the three baselines."""
    f = f.dropna(subset=FEATURES)
    idx = f.index
    pos = pd.Series(np.arange(len(idx)), index=idx)
    first_date = idx[0] + pd.DateOffset(years=config.MIN_TRAIN_YEARS)
    # Retrain at the last trading day of each week.
    retrain_dates = evaluation_dates(idx, "week")
    retrain_dates = retrain_dates[retrain_dates >= first_date]
    eval_dates = evaluation_dates(idx, horizon)
    target = f"up_{horizon}"

    out = []
    for i, T in enumerate(retrain_dates):
        nxt = retrain_dates[i + 1] if i + 1 < len(retrain_dates) else idx[-1] + pd.Timedelta(days=1)
        block = f.loc[(idx > T) & (idx <= nxt) & idx.isin(eval_dates)]
        block = block.dropna(subset=[target])
        if block.empty:
            continue
        rows = training_rows(f, horizon, int(pos[T]))
        if len(rows) < 500 or rows[target].nunique() < 2:
            continue
        model = fit_logit(rows, horizon, T)
        params = baseline_params(rows, horizon)
        res = baseline_probs(block, horizon, params)
        res["p_model"] = model.predict_proba(block[FEATURES].to_numpy())
        res["y"] = block[target].to_numpy()
        res["fwd"] = block[f"fwd_{horizon}"].to_numpy()
        res["trained_on"] = T
        out.append(res)
    if not out:
        return pd.DataFrame()
    return pd.concat(out)
