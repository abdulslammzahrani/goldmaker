"""Synthetic market data for tests (no network)."""
import numpy as np
import pandas as pd

from goldmodel import config


def make(n_years: int = 14, signal: float = 0.0, seed: int = 1):
    rng = np.random.default_rng(seed)
    dates = pd.bdate_range("2008-01-01", periods=252 * n_years)
    n = len(dates)
    fred = {}
    for sid in config.FRED_SERIES:
        level = {"DFII10": 1.0, "DTWEXBGS": 110.0, "T10YIE": 2.2, "DGS2": 2.0, "DFF": 1.5,
                 "VIXCLS": 18.0, "USEPUINDXD": 100.0, "DCOILWTICO": 70.0}[sid]
        steps = rng.normal(0, 0.02 if level < 10 else 0.004 * level, n)
        s = level + np.cumsum(steps) * (0.2 if sid in ("DFII10", "DGS2", "DFF", "T10YIE") else 1)
        if sid in ("VIXCLS", "USEPUINDXD", "DCOILWTICO", "DTWEXBGS"):
            s = np.abs(s) + 5
        fred[sid] = pd.Series(s, index=dates, name=sid)
    # Gold: noise, plus (optionally) a push from the publicly known dollar change.
    usd = np.log(fred["DTWEXBGS"]).diff(5).shift(7).fillna(0).to_numpy()  # lag 6 + 1 day
    r = rng.normal(0.0002, 0.01, n) - signal * usd / 5
    gold = pd.Series(1200 * np.exp(np.cumsum(r)), index=dates, name="gold")
    return gold, fred
