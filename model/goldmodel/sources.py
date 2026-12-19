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
        res = _get("https://fred.stlouisfed.org/graph/fredgraph.csv", params={"id": series_id}, tries=1, timeout=20)
        df = pd.read_csv(io.StringIO(res.text))
        s = pd.Series(df.iloc[:, 1].values, index=df.iloc[:, 0].values)
    s.index = pd.to_datetime(s.index)
    s = pd.to_numeric(s.replace(".", None), errors="coerce").dropna()
    s.name = series_id
    return s[s.index >= pd.Timestamp(start)]


def fetch_yahoo(ticker: str, start: str = config.HISTORY_START, name: str | None = None) -> pd.Series:
    import yfinance as yf

    df = yf.download(ticker, start=start, progress=False, auto_adjust=False, threads=False)
    if df is None or df.empty:
        raise RuntimeError(f"yahoo returned no data for {ticker}")
    close = df["Close"]
    if isinstance(close, pd.DataFrame):
        close = close.iloc[:, 0]
    s = close.dropna().astype(float)
    s.index = pd.to_datetime(s.index).tz_localize(None).normalize()
    s.name = name or ticker
    return s


def fetch_gold_yahoo(start: str = config.HISTORY_START) -> pd.Series:
    return fetch_yahoo("GC=F", start, "gold")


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


# ---------------------------------------------------------------- keyless fallbacks
# FRED's public CSV endpoint blocks many cloud servers (GitHub Actions included), and
# its API needs a key. These official or widely used sources give the same (or a
# close equivalent) series without any key.
TREASURY = "https://home.treasury.gov/resource-center/data-chart-center/interest-rates/daily-treasury-rates.csv"


def _treasury_curve(kind: str, start: str) -> pd.DataFrame:
    frames = []
    for year in range(pd.Timestamp(start).year, pd.Timestamp.today().year + 1):
        res = _get(
            f"{TREASURY}/{year}/all",
            params={"type": kind, "field_tdr_date_value": year, "page": "", "_format": "csv"},
            tries=3,
        )
        df = pd.read_csv(io.StringIO(res.text))
        df.columns = [str(c).strip().strip('"').upper().replace(" ", "") for c in df.columns]
        frames.append(df)
        time.sleep(0.3)
    df = pd.concat(frames, ignore_index=True)
    df.index = pd.to_datetime(df.pop("DATE"), format="mixed")
    return df.sort_index().apply(pd.to_numeric, errors="coerce")


_curve_cache: dict[str, pd.DataFrame] = {}


def treasury(kind: str, column: str, start: str) -> pd.Series:
    if kind not in _curve_cache:
        _curve_cache[kind] = _treasury_curve(kind, start)
    return _curve_cache[kind][column].dropna()


def nyfed_effr(start: str) -> pd.Series:
    res = _get(
        "https://markets.newyorkfed.org/api/rates/unsecured/effr/search.json",
        params={"startDate": start, "endDate": pd.Timestamp.today().strftime("%Y-%m-%d")},
    )
    rows = res.json()["refRates"]
    return pd.Series({r["effectiveDate"]: float(r["percentRate"]) for r in rows}).rename(index=pd.Timestamp).sort_index()


def cboe_vix(start: str) -> pd.Series:
    res = _get("https://cdn.cboe.com/api/global/us_indices/daily_prices/VIX_History.csv")
    df = pd.read_csv(io.StringIO(res.text))
    s = pd.Series(df["CLOSE"].values, index=pd.to_datetime(df["DATE"], format="mixed")).astype(float)
    return s[s.index >= pd.Timestamp(start)]


def epu_daily(start: str) -> pd.Series:
    res = _get("https://www.policyuncertainty.com/media/All_Daily_Policy_Data.csv")
    df = pd.read_csv(io.StringIO(res.text)).dropna(subset=["year", "month", "day"])
    idx = pd.to_datetime(dict(year=df["year"].astype(int), month=df["month"].astype(int), day=df["day"].astype(int)))
    s = pd.Series(df["daily_policy_index"].astype(float).values, index=idx)
    return s[s.index >= pd.Timestamp(start)]


def fallback(series_id: str, start: str = config.HISTORY_START) -> tuple[pd.Series, str]:
    real, nominal = "daily_treasury_real_yield_curve", "daily_treasury_yield_curve"
    if series_id == "DFII10":
        s, src = treasury(real, "10YR", start), "US Treasury real yield curve 10Y"
    elif series_id == "DGS2":
        s, src = treasury(nominal, "2YR", start), "US Treasury yield curve 2Y"
    elif series_id == "T10YIE":
        s = (treasury(nominal, "10YR", start) - treasury(real, "10YR", start)).dropna()
        src = "US Treasury 10Y nominal minus 10Y real"
    elif series_id == "DFF":
        s, src = nyfed_effr(start), "New York Fed EFFR"
    elif series_id == "VIXCLS":
        s, src = cboe_vix(start), "Cboe VIX history"
    elif series_id == "DTWEXBGS":
        s, src = fetch_yahoo("DX-Y.NYB", start), "Yahoo DX-Y.NYB (ICE dollar index)"
    elif series_id == "DCOILWTICO":
        s, src = fetch_yahoo("CL=F", start), "Yahoo CL=F (WTI futures)"
    elif series_id == "USEPUINDXD":
        s, src = epu_daily(start), "policyuncertainty.com daily EPU"
    else:
        raise KeyError(series_id)
    s = s.dropna()
    s.name = series_id
    if len(s) < 1000:
        raise RuntimeError(f"fallback for {series_id} returned only {len(s)} rows")
    return s, src


_fred_down = False


def fetch_macro(series_id: str, start: str = config.HISTORY_START) -> tuple[pd.Series, str]:
    """FRED first; if FRED is unreachable, the keyless equivalent."""
    global _fred_down
    if not _fred_down:
        try:
            return fetch_fred(series_id, start), "FRED"
        except Exception as exc:
            _fred_down = True  # don't wait on FRED again in this run
            log.warning("FRED %s failed (%s); using keyless sources", series_id, exc)
    return fallback(series_id, start)
