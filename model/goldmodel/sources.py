"""Download raw data. Every function returns a pandas Series indexed by date.

Sources (all free, no key needed for history):
- FRED via the public CSV endpoint (or the JSON API when FRED_API_KEY is set).
- Gold daily close: Yahoo Finance COMEX front-month futures (GC=F), with Stooq
  XAUUSD as a fallback. GoldAPI is used only for the current spot price shown
  beside the forecast, because it has no affordable 15-year history.
"""
from __future__ import annotations

import io
import logging
import os
import time

import pandas as pd
import requests

from . import config

log = logging.getLogger(__name__)
# FRED's public CSV endpoint stalls requests that do not look like a browser.
UA = {
    "user-agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36",
    "accept": "text/csv,application/json;q=0.9,*/*;q=0.8",
}


def _get(url: str, *, params=None, headers=None, tries: int = 4, timeout: int = 60) -> requests.Response:
    last: Exception | None = None
    for attempt in range(tries):
        try:
            res = requests.get(url, params=params, headers={**UA, **(headers or {})}, timeout=timeout)
            if res.status_code == 200:
                return res
            last = RuntimeError(f"HTTP {res.status_code} from {url}")
        except requests.RequestException as exc:  # network hiccup
            last = exc
        time.sleep(2 ** attempt)
    raise RuntimeError(f"download failed: {url}: {last}")


def fetch_fred(series_id: str, start: str = config.HISTORY_START) -> pd.Series:
    key = os.environ.get("FRED_API_KEY", "").strip()
    if key:
        res = _get(
            "https://api.stlouisfed.org/fred/series/observations",
            params={"series_id": series_id, "api_key": key, "file_type": "json", "observation_start": start},
        )
        obs = res.json()["observations"]
        s = pd.Series({o["date"]: o["value"] for o in obs})
    else:
        try:
            res = _get("https://fred.stlouisfed.org/graph/fredgraph.csv", params={"id": series_id}, tries=2)
        except RuntimeError as exc:
            raise RuntimeError(
                f"{exc}. FRED's public CSV endpoint often blocks cloud servers such as GitHub Actions: "
                "add a free FRED API key as the FRED_API_KEY secret (https://fredaccount.stlouisfed.org/apikeys)."
            ) from exc
        df = pd.read_csv(io.StringIO(res.text))
        s = pd.Series(df.iloc[:, 1].values, index=df.iloc[:, 0].values)
    s.index = pd.to_datetime(s.index)
    s = pd.to_numeric(s.replace(".", None), errors="coerce").dropna()
    s.name = series_id
    return s[s.index >= pd.Timestamp(start)]


def fetch_gold_yahoo(start: str = config.HISTORY_START) -> pd.Series:
    import yfinance as yf

    df = yf.download("GC=F", start=start, progress=False, auto_adjust=False, threads=False)
    if df is None or df.empty:
        raise RuntimeError("yahoo returned no gold data")
    close = df["Close"]
    if isinstance(close, pd.DataFrame):
        close = close.iloc[:, 0]
    s = close.dropna().astype(float)
    s.index = pd.to_datetime(s.index).tz_localize(None).normalize()
    s.name = "gold"
    return s


def fetch_gold_stooq(start: str = config.HISTORY_START) -> pd.Series:
    res = _get("https://stooq.com/q/d/l/", params={"s": "xauusd", "i": "d"})
    df = pd.read_csv(io.StringIO(res.text))
    if "Close" not in df.columns:
        raise RuntimeError("stooq returned no gold data")
    s = pd.Series(df["Close"].values, index=pd.to_datetime(df["Date"]), name="gold").astype(float)
    return s[s.index >= pd.Timestamp(start)].dropna()


def fetch_gold(start: str = config.HISTORY_START) -> tuple[pd.Series, str]:
    errors = []
    for name, fn in (("yahoo:GC=F", fetch_gold_yahoo), ("stooq:XAUUSD", fetch_gold_stooq)):
        try:
            s = fn(start)
            if len(s) > 1000:
                return s, name
            errors.append(f"{name}: only {len(s)} rows")
        except Exception as exc:  # try the next source
            errors.append(f"{name}: {exc}")
            log.warning("gold source %s failed: %s", name, exc)
    raise RuntimeError("all gold sources failed: " + "; ".join(errors))


def fetch_goldapi_spot() -> dict | None:
    key = os.environ.get("GOLDAPI_KEY", "").strip()
    if not key:
        return None
    try:
        res = _get("https://www.goldapi.io/api/XAU/USD", headers={"x-access-token": key}, tries=2)
        data = res.json()
        return {"price_usd_oz": float(data["price"]), "timestamp": int(data.get("timestamp", 0))}
    except Exception as exc:
        log.warning("GoldAPI spot failed: %s", exc)
        return None
