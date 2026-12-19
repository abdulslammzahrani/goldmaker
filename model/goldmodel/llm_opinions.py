"""Weekly opinions from Claude, ChatGPT and Gemini, recorded for live scoring.

Each model gets the same data bundle twice:
- "independent": without the statistical forecast,
- "informed": with it.
Every reply is appended to llm_opinions.jsonl and never edited. Opinions are not
inputs to the statistical model. They are scored live only (a back-test would be
cheating, because the models already know past gold prices).

A provider runs only when its API key (and model id) is set, so nothing is spent
until the owner adds keys:
  ANTHROPIC_API_KEY  (+ optional LLM_ANTHROPIC_MODEL, default claude-opus-5-5)
  OPENAI_API_KEY     + LLM_OPENAI_MODEL
  GEMINI_API_KEY     + LLM_GEMINI_MODEL
"""
from __future__ import annotations

import hashlib
import json
import logging
import os
from datetime import datetime, timezone
from pathlib import Path

import pandas as pd
import requests

from . import config

log = logging.getLogger(__name__)

SCHEMA = {
    "type": "object",
    "properties": {
        "prob_up_week": {"type": "number", "description": "Probability (0 to 1) that gold closes higher after 5 trading days"},
        "range_low_usd": {"type": "number", "description": "Lower end of an 80% range for the price in 5 trading days, USD/oz"},
        "range_high_usd": {"type": "number", "description": "Upper end of that 80% range, USD/oz"},
        "reasons": {"type": "array", "items": {"type": "string"}, "description": "Top 3 reasons, in Arabic"},
        "disagrees_with_statistical": {"type": "boolean", "description": "Informed variant only: true if your direction differs from the statistical model; false otherwise"},
        "disagreement_reason": {"type": "string", "description": "Why you disagree, in Arabic; empty if you agree or did not see it"},
    },
    "required": ["prob_up_week", "range_low_usd", "range_high_usd", "reasons", "disagrees_with_statistical", "disagreement_reason"],
    "additionalProperties": False,
}

SYSTEM = (
    "You are an independent gold market analyst. You receive a snapshot of market and macro data "
    "that was public at the close of the as-of date. Forecast the probability that the gold price will be "
    "higher 5 trading days after that date, and an 80% price range. Use only the data given plus general "
    "economic knowledge; do not assume you know any price after the as-of date. Be calibrated: 0.5 means no edge. "
    "Answer only with the requested JSON. Write the reasons in Arabic."
)


def build_bundle(data_dir: Path) -> dict:
    pred = json.loads((data_dir / "prediction.json").read_text(encoding="utf-8"))
    feats = pd.read_csv(data_dir / "features_recent.csv", index_col=0, parse_dates=True)
    row, week_ago = feats.iloc[-1], feats.iloc[-6]
    raw = data_dir / "raw"
    macro = {}
    for sid, meta in config.FRED_SERIES.items():
        s = pd.read_csv(raw / f"fred_{sid}.csv", parse_dates=["date"], index_col="date")["value"]
        s = s[s.index <= pd.Timestamp(pred["as_of_date"])]
        macro[sid] = {
            "name": meta["name_ar"],
            "last_value": round(float(s.iloc[-1]), 4),
            "last_date": str(s.index[-1].date()),
            "value_5_obs_ago": round(float(s.iloc[-6]), 4) if len(s) > 6 else None,
        }
    week = pred["horizons"]["week"]
    return {
        "as_of_date": pred["as_of_date"],
        "gold_usd_oz": pred["price_usd_oz"],
        "gold_5d_return": round(float(row["ret_5"]), 5),
        "gold_20d_return": round(float(row["ret_20"]), 5),
        "volatility_20d_annualised": round(float(row["vol_20"]), 4),
        "rsi_14": round(float(row["rsi_14"]), 2),
        "distance_from_ma50": round(float(row["dist_ma50"]), 4),
        "distance_from_ma200": round(float(row["dist_ma200"]), 4),
        "gold_price_week_ago": round(float(week_ago["price"]), 2),
        "macro": macro,
        "garch_80pct_week_range_usd": week["range_usd_oz"],
        "classified_news": "not available yet (added in phase 2)",
        "_statistical": {
            "prob_up_week": week.get("prob_up"),
            "top_reasons": [r["text"] for r in week.get("reasons", [])],
            "model_status": pred["status"],
            "gate_passed": pred["gate"].get("passed"),
        },
    }


def prompt_for(bundle: dict, variant: str) -> str:
    data = {k: v for k, v in bundle.items() if k != "_statistical"}
    text = "Data snapshot (JSON):\n" + json.dumps(data, ensure_ascii=False, indent=1, sort_keys=True)
    if variant == "informed":
        text += (
            "\n\nOur statistical model's forecast for the same week (JSON). It has not yet passed its "
            "significance gate unless gate_passed is true:\n"
            + json.dumps(bundle["_statistical"], ensure_ascii=False, sort_keys=True)
            + "\nSay whether your direction disagrees with it, and why."
        )
    else:
        text += "\n\nYou have not seen any other forecast. Set disagrees_with_statistical to false and disagreement_reason to an empty string."
    return text


def sha(s: str) -> str:
    return hashlib.sha256(s.encode("utf-8")).hexdigest()


# ---------------------------------------------------------------- providers
def call_anthropic(model: str, prompt: str) -> tuple[str, str, dict]:
    import anthropic

    client = anthropic.Anthropic()
    resp = client.beta.messages.create(
        model=model,
        max_tokens=16000,
        betas=["server-side-fallback-2026-07-01"],
        fallbacks="default",
        output_config={"effort": "high", "format": {"type": "json_schema", "schema": SCHEMA}},
        system=SYSTEM,
        messages=[{"role": "user", "content": prompt}],
    )
    if resp.stop_reason == "refusal":
        raise RuntimeError("model refused")
    text = next(b.text for b in resp.content if b.type == "text")
    return text, resp.model, {"input_tokens": resp.usage.input_tokens, "output_tokens": resp.usage.output_tokens}


def call_openai(model: str, prompt: str) -> tuple[str, str, dict]:
    res = requests.post(
        "https://api.openai.com/v1/chat/completions",
        headers={"authorization": f"Bearer {os.environ['OPENAI_API_KEY']}"},
        json={
            "model": model,
            "messages": [{"role": "system", "content": SYSTEM}, {"role": "user", "content": prompt}],
            "response_format": {"type": "json_schema", "json_schema": {"name": "gold_opinion", "schema": SCHEMA, "strict": True}},
        },
        timeout=300,
    )
    res.raise_for_status()
    d = res.json()
    return d["choices"][0]["message"]["content"], d.get("model", model), d.get("usage", {})


def call_gemini(model: str, prompt: str) -> tuple[str, str, dict]:
    res = requests.post(
        f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
        headers={"x-goog-api-key": os.environ["GEMINI_API_KEY"]},
        json={
            "systemInstruction": {"parts": [{"text": SYSTEM}]},
            "contents": [{"role": "user", "parts": [{"text": prompt}]}],
            "generationConfig": {"responseMimeType": "application/json"},
        },
        timeout=300,
    )
    res.raise_for_status()
    d = res.json()
    text = d["candidates"][0]["content"]["parts"][0]["text"]
    return text, d.get("modelVersion", model), d.get("usageMetadata", {})


def configured_providers() -> dict:
    out = {}
    if os.environ.get("ANTHROPIC_API_KEY"):
        out["anthropic"] = (os.environ.get("LLM_ANTHROPIC_MODEL") or "claude-opus-5-5", call_anthropic)
    if os.environ.get("OPENAI_API_KEY") and os.environ.get("LLM_OPENAI_MODEL"):
        out["openai"] = (os.environ["LLM_OPENAI_MODEL"], call_openai)
    if os.environ.get("GEMINI_API_KEY") and os.environ.get("LLM_GEMINI_MODEL"):
        out["google"] = (os.environ["LLM_GEMINI_MODEL"], call_gemini)
    return out


def validate(parsed: dict) -> None:
    p = float(parsed["prob_up_week"])
    if not 0 <= p <= 1:
        raise ValueError("prob_up_week out of [0,1]")
    if float(parsed["range_low_usd"]) > float(parsed["range_high_usd"]):
        raise ValueError("range low > high")


def existing_keys(path: Path) -> set:
    keys = set()
    if path.exists():
        for line in path.read_text(encoding="utf-8").splitlines():
            if line.strip():
                r = json.loads(line)
                if r.get("parsed") is not None:
                    keys.add((r["as_of_date"], r["provider"], r["variant"]))
    return keys


def run(data_dir: Path, providers: dict | None = None, now: datetime | None = None) -> list[dict]:
    now = now or datetime.now(timezone.utc).replace(microsecond=0)
    providers = configured_providers() if providers is None else providers
    if not providers:
        log.info("no LLM provider keys configured: nothing to do")
        return []
    bundle = build_bundle(data_dir)
    bundle_hash = sha(json.dumps(bundle, sort_keys=True, ensure_ascii=False))
    path = data_dir / "llm_opinions.jsonl"
    done = existing_keys(path)
    records = []
    for provider, (model, fn) in providers.items():
        for variant in ("independent", "informed"):
            if (bundle["as_of_date"], provider, variant) in done:
                continue
            prompt = prompt_for(bundle, variant)
            rec = {
                "recorded_at": now.isoformat(), "as_of_date": bundle["as_of_date"], "horizon": "week",
                "provider": provider, "model_requested": model, "variant": variant,
                "bundle_sha256": bundle_hash, "prompt_sha256": sha(SYSTEM + "\n" + prompt),
                "statistical_prob_up_week": bundle["_statistical"]["prob_up_week"],
            }
            try:
                text, served, usage = fn(model, prompt)
                rec.update({"model_reported": served, "response_text": text, "usage": usage})
                parsed = json.loads(text)
                validate(parsed)
                rec["parsed"] = parsed
            except Exception as exc:  # record failures too, so gaps are visible
                rec.update({"parsed": None, "error": str(exc)[:500]})
                log.warning("%s/%s failed: %s", provider, variant, exc)
            records.append(rec)
    with path.open("a", encoding="utf-8") as fh:
        for r in records:
            fh.write(json.dumps(r, ensure_ascii=False) + "\n")
    return records


def score(data_dir: Path, gold: pd.Series) -> pd.DataFrame | None:
    """Derived file: each recorded opinion with its outcome once the week has passed."""
    path = data_dir / "llm_opinions.jsonl"
    if not path.exists():
        return None
    idx = gold.index
    rows = []
    for line in path.read_text(encoding="utf-8").splitlines():
        if not line.strip():
            continue
        r = json.loads(line)
        if r.get("parsed") is None:
            continue
        p = r["parsed"]
        row = {
            "as_of_date": r["as_of_date"], "provider": r["provider"], "model": r.get("model_reported"),
            "variant": r["variant"], "prob_up": p["prob_up_week"], "range_low": p["range_low_usd"],
            "range_high": p["range_high_usd"], "statistical_prob_up": r.get("statistical_prob_up_week"),
        }
        d = pd.Timestamp(r["as_of_date"])
        if d in idx and idx.get_loc(d) + 5 < len(idx):
            out = float(gold.iloc[idx.get_loc(d) + 5])
            up = out > float(gold.loc[d])
            row.update({
                "outcome_price": round(out, 2), "outcome_up": int(up), "hit": int((float(p["prob_up_week"]) > 0.5) == up),
                "brier": round((float(p["prob_up_week"]) - up) ** 2, 6),
                "in_range": int(float(p["range_low_usd"]) <= out <= float(p["range_high_usd"])),
            })
        rows.append(row)
    df = pd.DataFrame(rows)
    df.to_csv(data_dir / "llm_opinion_scores.csv", index=False)
    return df
