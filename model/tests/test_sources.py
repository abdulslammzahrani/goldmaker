"""Parsing of the keyless fallback sources, with canned responses (no network)."""
import types

import pandas as pd

from goldmodel import sources


def _resp(text=None, js=None):
    return types.SimpleNamespace(text=text, json=lambda: js, status_code=200)


def test_treasury_parsing(monkeypatch):
    nominal = 'Date,"1 Mo","2 Yr","10 Yr"\n12/18/2026,4.1,3.9,4.2\n12/17/2026,4.0,3.8,4.1\n'
    real = 'Date,"5 YR","10 YR"\n12/18/2026,1.5,1.9\n12/17/2026,1.4,1.8\n'

    def fake_get(url, params=None, **kw):
        return _resp(real if "real" in params["type"] else nominal)

    monkeypatch.setattr(sources, "_get", fake_get)
    monkeypatch.setattr(sources.time, "sleep", lambda s: None)
    sources._curve_cache.clear()
    start = "2026-01-01"
    r10 = sources.treasury("daily_treasury_real_yield_curve", "10YR", start)
    n2 = sources.treasury("daily_treasury_yield_curve", "2YR", start)
    assert r10.loc["2026-12-18"] == 1.9 and n2.loc["2026-12-17"] == 3.8
    assert r10.index.is_monotonic_increasing
    sources._curve_cache.clear()


def test_vix_epu_effr_parsing(monkeypatch):
    vix = "DATE,OPEN,HIGH,LOW,CLOSE\n12/17/2026,15,16,14,15.5\n12/18/2026,15,17,14,16.2\n"
    epu = "day,month,year,daily_policy_index\n17,12,2026,120.5\n18,12,2026,99.1\n"
    effr = {"refRates": [{"effectiveDate": "2026-12-18", "percentRate": 3.58}, {"effectiveDate": "2026-12-17", "percentRate": 3.57}]}

    def fake_get(url, params=None, **kw):
        if "cboe" in url:
            return _resp(vix)
        if "policyuncertainty" in url:
            return _resp(epu)
        return _resp(js=effr)

    monkeypatch.setattr(sources, "_get", fake_get)
    assert sources.cboe_vix("2026-01-01").loc["2026-12-18"] == 16.2
    assert sources.epu_daily("2026-01-01").loc["2026-12-17"] == 120.5
    e = sources.nyfed_effr("2026-01-01")
    assert e.index[0] == pd.Timestamp("2026-12-17") and e.iloc[-1] == 3.58
