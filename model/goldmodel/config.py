"""Static settings for the phase 1 model."""
from __future__ import annotations

# Horizons in trading days. The month horizon only gets a volatility range (no
# probability), because ~180 independent monthly cases cannot prove a direction edge.
HORIZONS = {"day": 1, "week": 5, "month": 21}
PROBABILITY_HORIZONS = ("day", "week")

# FRED series. `lag` = business days between the observation date and the day the
# value is safely public. A value is only used from (date + lag) on, so the model
# never sees a number before it was published.
FRED_SERIES = {
    "DFII10": {"name_ar": "العائد الحقيقي 10 سنوات", "lag": 1},
    "DTWEXBGS": {"name_ar": "مؤشر الدولار الواسع", "lag": 6},   # published weekly
    "T10YIE": {"name_ar": "توقعات التضخم 10 سنوات", "lag": 1},
    "DGS2": {"name_ar": "عائد سنتين", "lag": 1},
    "DFF": {"name_ar": "الفائدة الفعلية للفيدرالي", "lag": 1},
    "VIXCLS": {"name_ar": "مؤشر الخوف VIX", "lag": 1},
    "USEPUINDXD": {"name_ar": "مؤشر عدم اليقين في السياسات EPU", "lag": 2},
    "DCOILWTICO": {"name_ar": "سعر النفط WTI", "lag": 6},        # published weekly
}

HISTORY_START = "2005-01-01"

# Training: weekly retrain on a moving window, recent 3 years weighted double.
TRAIN_WINDOW_YEARS = 15
RECENT_YEARS = 3
RECENT_WEIGHT = 2.0
MIN_TRAIN_YEARS = 4
LOGIT_C = 0.05  # strong L2 regularisation: hard to memorise noise

# Evaluation.
SIGNIFICANCE = 0.05
SUSPICIOUS_ACCURACY = 0.65
STABILITY_PERIODS = {"2015-2019": ("2015-01-01", "2019-12-31"), "2022-2026": ("2022-01-01", "2026-12-31")}

# Price range.
RANGE_CONFIDENCE = 0.80
GARCH_WINDOW_DAYS = 2520  # ~10 years

# Unit conversion.
USD_TO_SAR = 3.75
GRAMS_PER_TROY_OUNCE = 31.1034768

# Data freshness rules (from the plan's monitoring table).
GOLD_MAX_STALE_TRADING_DAYS = 1
FRED_WARN_BUSINESS_DAYS = 3
FRED_HIDE_BUSINESS_DAYS = 5
JOB_MAX_AGE_HOURS = 26

MODEL_FAMILY = "logit-v1"
