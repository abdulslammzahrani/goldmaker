"""Point-in-time feature table.

Each row is a gold trading day t and uses only information public at the close of t:
- gold prices up to t,
- each FRED value only from (observation date + publication lag) on.
All features are changes, ratios or bounded levels, so they stay valid when gold
reaches new price levels.
"""
from __future__ import annotations

import numpy as np
import pandas as pd
from pandas.tseries.offsets import BDay

from . import config

# Arabic text for "why": (text when the feature value is positive, text when negative).
FEATURE_TEXT: dict[str, tuple[str, str]] = {
    "ret_1": ("الذهب صعد أمس", "الذهب هبط أمس"),
    "ret_5": ("الذهب صاعد خلال 5 أيام", "الذهب هابط خلال 5 أيام"),
    "ret_20": ("الذهب صاعد خلال 20 يومًا", "الذهب هابط خلال 20 يومًا"),
    "vol_20": ("التذبذب مرتفع", "التذبذب منخفض"),
    "vol_ratio": ("التذبذب أعلى من متوسط السنة", "التذبذب أقل من متوسط السنة"),
    "rsi_14": ("مؤشر RSI في منطقة قوة", "مؤشر RSI في منطقة ضعف"),
    "dist_ma50": ("السعر فوق متوسط 50 يومًا", "السعر تحت متوسط 50 يومًا"),
    "dist_ma200": ("السعر فوق متوسط 200 يوم", "السعر تحت متوسط 200 يوم"),
    "d_ry_5": ("العائد الحقيقي يرتفع منذ 5 أيام", "العائد الحقيقي ينخفض منذ 5 أيام"),
    "d_ry_20": ("العائد الحقيقي ارتفع خلال 20 يومًا", "العائد الحقيقي انخفض خلال 20 يومًا"),
    "d_usd_5": ("الدولار يقوى منذ أسبوع", "الدولار يضعف منذ أسبوع"),
    "d_usd_20": ("الدولار قوي خلال 20 يومًا", "الدولار ضعيف خلال 20 يومًا"),
    "d_be_20": ("توقعات التضخم ترتفع", "توقعات التضخم تنخفض"),
    "curve_2y_ff": ("عائد سنتين أعلى من الفائدة (السوق يتوقع رفعًا)", "عائد سنتين أقل من الفائدة (السوق يتوقع خفضًا)"),
    "d_2y_20": ("عائد سنتين ارتفع خلال 20 يومًا", "عائد سنتين انخفض خلال 20 يومًا"),
    "log_vix": ("الخوف في الأسواق مرتفع (VIX)", "الخوف في الأسواق منخفض (VIX)"),
    "d_vix_5": ("مؤشر الخوف VIX يرتفع", "مؤشر الخوف VIX ينخفض"),
    "d_epu_20": ("عدم اليقين في السياسات يزداد", "عدم اليقين في السياسات يتراجع"),
    "oil_20": ("النفط صاعد خلال 20 يومًا", "النفط هابط خلال 20 يومًا"),
    "corr_ry_90": ("علاقة الذهب بالعائد الحقيقي ضعيفة أو معكوسة", "الذهب يتحرك عكس العائد الحقيقي كالمعتاد"),
}
FEATURES = list(FEATURE_TEXT)
# Features centred around a non-zero neutral point (used for the positive/negative wording).
FEATURE_CENTRE = {"rsi_14": 50.0, "vol_ratio": 0.0, "log_vix": float(np.log(20.0))}


def align_point_in_time(series: pd.Series, lag_bdays: int, dates: pd.DatetimeIndex) -> pd.Series:
    """Value known at each date in `dates`, given a publication lag in business days."""
    s = series.dropna().copy()
    s.index = s.index + BDay(lag_bdays)
    s = s[~s.index.duplicated(keep="last")].sort_index()
    return s.reindex(dates.union(s.index)).ffill().reindex(dates)


def _rsi(close: pd.Series, n: int = 14) -> pd.Series:
    delta = close.diff()
    up = delta.clip(lower=0).ewm(alpha=1 / n, adjust=False).mean()
    down = (-delta.clip(upper=0)).ewm(alpha=1 / n, adjust=False).mean()
    rs = up / down.replace(0, np.nan)
    return 100 - 100 / (1 + rs)


def build_features(gold: pd.Series, fred: dict[str, pd.Series]) -> pd.DataFrame:
    gold = gold.sort_index().astype(float)
    dates = gold.index
    g = np.log(gold)
    m = {sid: align_point_in_time(s, config.FRED_SERIES[sid]["lag"], dates) for sid, s in fred.items()}

    f = pd.DataFrame(index=dates)
    f["price"] = gold
    ret1 = g.diff()
    f["ret_1"] = ret1
    f["ret_5"] = g.diff(5)
    f["ret_20"] = g.diff(20)
    f["vol_20"] = ret1.rolling(20).std() * np.sqrt(252)
    f["vol_ratio"] = np.log(f["vol_20"] / f["vol_20"].rolling(250).mean())
    f["rsi_14"] = _rsi(gold)
    f["dist_ma50"] = g - np.log(gold.rolling(50).mean())
    f["dist_ma200"] = g - np.log(gold.rolling(200).mean())

    ry = m["DFII10"]
    f["d_ry_5"] = ry.diff(5)
    f["d_ry_20"] = ry.diff(20)
    usd = np.log(m["DTWEXBGS"])
    f["d_usd_5"] = usd.diff(5)
    f["d_usd_20"] = usd.diff(20)
    f["d_be_20"] = m["T10YIE"].diff(20)
    f["curve_2y_ff"] = m["DGS2"] - m["DFF"]
    f["d_2y_20"] = m["DGS2"].diff(20)
    f["log_vix"] = np.log(m["VIXCLS"])
    f["d_vix_5"] = f["log_vix"].diff(5)
    epu7 = np.log(m["USEPUINDXD"].rolling(7).mean())
    f["d_epu_20"] = epu7.diff(20)
    f["oil_20"] = np.log(m["DCOILWTICO"].where(m["DCOILWTICO"] > 0)).diff(20)
    f["corr_ry_90"] = ret1.rolling(90).corr(ry.diff())

    for name, h in config.HORIZONS.items():
        fwd = g.shift(-h) - g
        f[f"fwd_{name}"] = fwd
        f[f"up_{name}"] = (fwd > 0).astype(float).where(fwd.notna())
    return f


def feature_matrix(f: pd.DataFrame) -> pd.DataFrame:
    return f[FEATURES]


def usable_rows(f: pd.DataFrame) -> pd.DataFrame:
    """Rows where every feature exists (targets may still be missing at the end)."""
    return f.dropna(subset=FEATURES)
