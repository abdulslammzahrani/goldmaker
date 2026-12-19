"""Command line: python -m goldmodel {daily,llm-opinions} --data-dir DIR"""
from __future__ import annotations

import argparse
import json
import logging
import sys
from pathlib import Path


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(prog="goldmodel")
    sub = ap.add_subparsers(dest="cmd", required=True)
    d = sub.add_parser("daily", help="fetch data, retrain weekly, predict, score history")
    d.add_argument("--data-dir", type=Path, required=True)
    d.add_argument("--retrain", action="store_true", help="retrain and re-evaluate now")
    d.add_argument("--offline", action="store_true", help="use saved raw data, no downloads")
    s = sub.add_parser("summary", help="print an Arabic markdown summary")
    s.add_argument("--data-dir", type=Path, required=True)
    o = sub.add_parser("llm-opinions", help="record this week's LLM opinions (needs API keys)")
    o.add_argument("--data-dir", type=Path, required=True)
    args = ap.parse_args(argv)
    logging.basicConfig(level=logging.INFO, format="%(levelname)s %(name)s: %(message)s")

    if args.cmd == "daily":
        from .pipeline import run_daily

        pred = run_daily(args.data_dir, force_retrain=args.retrain, offline=args.offline)
        summary = {k: pred[k] for k in ("as_of_date", "price_usd_oz", "status", "model_version")}
        summary["week_prob_up"] = pred["horizons"]["week"]["prob_up"]
        print(json.dumps(summary, ensure_ascii=False))
    elif args.cmd == "summary":
        from .summary import render

        print(render(args.data_dir))
    else:
        from .llm_opinions import run

        recs = run(args.data_dir)
        print(json.dumps([{k: r.get(k) for k in ("provider", "variant", "model_reported", "error")} for r in recs], ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
