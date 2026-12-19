"""80% price range from a GARCH(1,1) volatility model.

The range widens on turbulent days by itself. Returns are modelled in percent log
returns; the h-day variance is the sum of the 1..h step-ahead variance forecasts.
"""
from __future__ import annotations

import logging
import warnings

import numpy as np
import pandas as pd
from arch import arch_model
from scipy import stats

from . import config
from .models import evaluation_dates

log = logging.getLogger(__name__)
Z = float(stats.norm.ppf(0.5 + config.RANGE_CONFIDENCE / 2))
MAX_H = max(config.HORIZONS.values())


def _model(returns_pct: pd.Series):
    return arch_model(returns_pct, mean="Zero", vol="GARCH", p=1, q=1, dist="t", rescale=False)


def fit(gold: pd.Series):
    r = 100 * np.log(gold).diff().dropna()
    r = r.iloc[-config.GARCH_WINDOW_DAYS :]
    with warnings.catch_warnings():
        warnings.simplefilter("ignore")
        return _model(r).fit(disp="off", show_warning=False)


def horizon_sigmas(result) -> dict[str, float]:
    """Std. dev. of the h-day log return (as a fraction) for each horizon."""
    var = result.forecast(horizon=MAX_H, reindex=False).variance.iloc[-1].to_numpy()
    cum = np.cumsum(var)
    return {name: float(np.sqrt(cum[h - 1]) / 100) for name, h in config.HORIZONS.items()}


def price_range(price: float, sigma: float) -> tuple[float, float]:
    return price * float(np.exp(-Z * sigma)), price * float(np.exp(Z * sigma))


def _sigmas_with_params(r: pd.Series, params) -> dict[str, float]:
    res = _model(r).fix(params)
    return horizon_sigmas(res)


def walk_forward_coverage(gold: pd.Series, start: pd.Timestamp, refit_every: int = 4) -> dict:
    """Out-of-sample share of outcomes inside the 80% range, on non-overlapping points.

    Parameters are re-estimated every `refit_every` weekly points (about monthly);
    in between, the last parameters are applied to the data known at each point.
    """
    lg = np.log(gold.sort_index())
    r_all = 100 * lg.diff().dropna()
    idx = r_all.index
    points = {name: set(evaluation_dates(idx, name if name != "day" else "week")) for name in config.HORIZONS}
    # day and week ranges are checked weekly, month ranges monthly.
    all_points = sorted(set().union(*points.values()))
    all_points = [d for d in all_points if d >= start]
    hits = {name: [] for name in config.HORIZONS}
    params = None
    since_fit = refit_every
    pos = pd.Series(np.arange(len(idx)), index=idx)
    for d in all_points:
        p = int(pos[d])
        r = r_all.iloc[max(0, p + 1 - config.GARCH_WINDOW_DAYS) : p + 1]
        if len(r) < 500:
            continue
        if params is None or since_fit >= refit_every:
            with warnings.catch_warnings():
                warnings.simplefilter("ignore")
                params = _model(r).fit(disp="off", show_warning=False).params
            since_fit = 0
        since_fit += 1
        sig = _sigmas_with_params(r, params)
        for name, h in config.HORIZONS.items():
            if d not in points[name] or p + h >= len(idx):
                continue
            fwd = lg.loc[idx[p + h]] - lg.loc[d]
            hits[name].append(abs(fwd) <= Z * sig[name])
    return {
        name: {"n": len(v), "coverage": float(np.mean(v)) if v else None, "target": config.RANGE_CONFIDENCE}
        for name, v in hits.items()
    }
