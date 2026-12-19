"""Scoring and significance tests for walk-forward results.

- Brier score and direction accuracy for the model and the three baselines.
- Diebold-Mariano test with a HAC (Newey-West) standard error.
- Circular block bootstrap of the mean loss difference as a second check.
- The launch gate from the plan: beat the strongest baseline at 5%.
"""
from __future__ import annotations

import math

import numpy as np
import pandas as pd
from scipy import stats

from . import config

BASELINE_COLS = {"no_change": "p_no_change", "always_up": "p_always_up", "momentum": "p_momentum"}


def brier_loss(p: np.ndarray, y: np.ndarray) -> np.ndarray:
    return (p - y) ** 2


def direction_loss(p: np.ndarray, y: np.ndarray) -> np.ndarray:
    """0 = right direction, 1 = wrong. A 50/50 call counts as half wrong."""
    call = np.where(p > 0.5, 1.0, np.where(p < 0.5, 0.0, 0.5))
    return np.abs(call - y)


def newey_west_var(d: np.ndarray, lag: int | None = None) -> float:
    n = len(d)
    if lag is None:
        lag = int(math.floor(4 * (n / 100) ** (2 / 9)))
    x = d - d.mean()
    v = float(x @ x) / n
    for k in range(1, lag + 1):
        w = 1 - k / (lag + 1)
        v += 2 * w * float(x[k:] @ x[:-k]) / n
    return max(v, 1e-18)


def diebold_mariano(loss_model: np.ndarray, loss_base: np.ndarray) -> dict:
    """One-sided test of H1: the model has lower expected loss than the baseline."""
    d = np.asarray(loss_model, float) - np.asarray(loss_base, float)
    n = len(d)
    if n < 10 or np.allclose(d, 0):
        return {"n": n, "mean_diff": float(d.mean()) if n else 0.0, "stat": 0.0, "p_value": 1.0}
    stat = d.mean() / math.sqrt(newey_west_var(d) / n)
    p = float(stats.t.cdf(stat, df=n - 1))
    return {"n": n, "mean_diff": float(d.mean()), "stat": float(stat), "p_value": p}


def block_bootstrap_p(loss_model, loss_base, n_boot: int = 2000, seed: int = 7) -> float:
    """p-value of H1 (model better) from a circular block bootstrap under the null."""
    d = np.asarray(loss_model, float) - np.asarray(loss_base, float)
    n = len(d)
    if n < 10 or np.allclose(d, 0):
        return 1.0
    block = max(2, int(round(n ** (1 / 3))))
    rng = np.random.default_rng(seed)
    centred = d - d.mean()
    n_blocks = int(math.ceil(n / block))
    starts = rng.integers(0, n, size=(n_boot, n_blocks))
    offs = (starts[:, :, None] + np.arange(block)[None, None, :]) % n
    means = centred[offs.reshape(n_boot, -1)[:, :n]].mean(axis=1)
    return float((means <= d.mean()).mean())


def min_detectable_accuracy_gain(loss_model, loss_base, alpha=config.SIGNIFICANCE, power=0.8) -> float:
    d = np.asarray(loss_model, float) - np.asarray(loss_base, float)
    n = len(d)
    if n < 10:
        return float("nan")
    se = math.sqrt(newey_west_var(d) / n)
    return float((stats.norm.ppf(1 - alpha) + stats.norm.ppf(power)) * se)


def reliability_table(p: np.ndarray, y: np.ndarray, bins: int = 10) -> list[dict]:
    edges = np.linspace(0, 1, bins + 1)
    rows = []
    for lo, hi in zip(edges[:-1], edges[1:]):
        m = (p >= lo) & (p < hi if hi < 1 else p <= hi)
        if m.sum() == 0:
            continue
        rows.append({"bin": f"{lo:.1f}-{hi:.1f}", "n": int(m.sum()), "mean_p": float(p[m].mean()), "freq_up": float(y[m].mean())})
    return rows


def score(df: pd.DataFrame) -> dict:
    y = df["y"].to_numpy()
    out = {"n": int(len(df))}
    for name, col in [("model", "p_model")] + list(BASELINE_COLS.items()):
        p = df[col].to_numpy()
        out[name] = {
            "brier": float(brier_loss(p, y).mean()),
            "accuracy": float(1 - direction_loss(p, y).mean()),
        }
    return out


def evaluate_horizon(df: pd.DataFrame, horizon: str) -> dict:
    if df.empty:
        return {"horizon": horizon, "n": 0, "gate": {"passed": False, "reasons": ["لا توجد بيانات كافية للتقييم"]}}
    y = df["y"].to_numpy()
    pm = df["p_model"].to_numpy()
    res = {"horizon": horizon, "period": [str(df.index.min().date()), str(df.index.max().date())]}
    res["overall"] = score(df)
    res["up_rate"] = float(y.mean())

    tests = {}
    for name, col in BASELINE_COLS.items():
        pb = df[col].to_numpy()
        tests[name] = {
            "brier_dm": diebold_mariano(brier_loss(pm, y), brier_loss(pb, y)),
            "brier_bootstrap_p": block_bootstrap_p(brier_loss(pm, y), brier_loss(pb, y)),
            "accuracy_dm": diebold_mariano(direction_loss(pm, y), direction_loss(pb, y)),
        }
    res["tests"] = tests
    strongest = min(BASELINE_COLS, key=lambda b: res["overall"][b]["brier"])
    res["strongest_baseline"] = strongest
    res["min_detectable_accuracy_gain"] = min_detectable_accuracy_gain(
        direction_loss(pm, y), direction_loss(df["p_always_up"].to_numpy(), y)
    )
    res["reliability"] = reliability_table(pm, y)

    periods = {}
    for label, (a, b) in config.STABILITY_PERIODS.items():
        part = df.loc[a:b]
        if len(part) < 30:
            continue
        sc = score(part)
        pb = part[BASELINE_COLS[strongest]].to_numpy()
        worse = diebold_mariano(brier_loss(pb, part["y"].to_numpy()), brier_loss(part["p_model"].to_numpy(), part["y"].to_numpy()))
        periods[label] = {"n": sc["n"], "model": sc["model"], strongest: sc[strongest], "baseline_better_p": worse["p_value"]}
    res["periods"] = periods

    # The gate.
    reasons = []
    t = tests[strongest]
    brier_ok = t["brier_dm"]["mean_diff"] < 0 and t["brier_dm"]["p_value"] < config.SIGNIFICANCE and t["brier_bootstrap_p"] < config.SIGNIFICANCE
    if not brier_ok:
        reasons.append(
            f"Brier لا يتفوق على أقوى مرجع ({strongest}) بدلالة 5% "
            f"(DM p={t['brier_dm']['p_value']:.3f}، bootstrap p={t['brier_bootstrap_p']:.3f})"
        )
    acc_model = res["overall"]["model"]["accuracy"]
    acc_up = res["overall"]["always_up"]["accuracy"]
    acc_ok = acc_model > acc_up and tests["always_up"]["accuracy_dm"]["p_value"] < config.SIGNIFICANCE
    if not acc_ok:
        reasons.append(
            f"دقة الاتجاه {acc_model:.1%} مقابل {acc_up:.1%} لمرجع «الصعود دائمًا» "
            f"(p={tests['always_up']['accuracy_dm']['p_value']:.3f})"
        )
    for label, p in periods.items():
        if p["baseline_better_p"] < config.SIGNIFICANCE:
            reasons.append(f"أسوأ من المرجع بوضوح في فترة {label}")
    suspicious = acc_model > config.SUSPICIOUS_ACCURACY
    if suspicious:
        reasons.append(f"دقة {acc_model:.1%} أعلى من 65%: إنذار بخطأ في التقييم، لا إنجاز")
    res["gate"] = {"passed": brier_ok and acc_ok and not reasons, "reasons": reasons, "suspicious": suspicious}
    return res
