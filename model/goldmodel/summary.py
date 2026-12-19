"""Arabic markdown summary of evaluation.json + prediction.json (for PR comments and logs)."""
from __future__ import annotations

import json
from pathlib import Path

NAMES = {"model": "النموذج", "no_change": "لن يتغير", "always_up": "الصعود دائمًا", "momentum": "استمرار الاتجاه"}
H = {"day": "يوم", "week": "أسبوع", "month": "شهر"}


def render(data_dir: Path) -> str:
    p = json.loads((data_dir / "prediction.json").read_text(encoding="utf-8"))
    ev_path = data_dir / "evaluation.json"
    ev = json.loads(ev_path.read_text(encoding="utf-8")) if ev_path.exists() else {}
    lines = [f"### نتيجة تشغيل نموذج الذهب على بيانات حقيقية", ""]
    lines.append(f"- آخر يوم بيانات: {p['as_of_date']}، السعر {p['price_usd_oz']}$ للأونصة ({p['price_sar_gram']} ريال للغرام)، المصدر {p.get('price_source')}")
    lines.append(f"- الحالة: `{p['status']}`، نسخة النموذج `{p['model_version']}`")
    gate = ev.get("gate", p.get("gate", {}))
    lines.append(f"- البوابة (أفق الأسبوع): {'نجح' if gate.get('passed') else 'لم ينجح'}")
    for r in gate.get("reasons", []):
        lines.append(f"  - {r}")
    lines.append("")
    for h, v in ev.get("horizons", {}).items():
        o = v.get("overall")
        if not o:
            continue
        lines.append(f"**أفق {H[h]}**: {o['n']} حالة مستقلة من {v['period'][0]} إلى {v['period'][1]}، أقوى مرجع: {NAMES[v['strongest_baseline']]}")
        lines.append("")
        lines.append("| | Brier | دقة الاتجاه |")
        lines.append("|---|---|---|")
        for k in ("model", "no_change", "always_up", "momentum"):
            lines.append(f"| {NAMES[k]} | {o[k]['brier']:.4f} | {o[k]['accuracy']:.1%} |")
        t = v["tests"][v["strongest_baseline"]]
        lines.append("")
        lines.append(
            f"Diebold-Mariano مقابل أقوى مرجع: p={t['brier_dm']['p_value']:.3f}، bootstrap p={t['brier_bootstrap_p']:.3f}. "
            f"أقل فرق دقة يمكن إثباته بهذه العينة: {v['min_detectable_accuracy_gain']:.1%}"
        )
        for label, per in v.get("periods", {}).items():
            lines.append(f"- {label}: Brier النموذج {per['model']['brier']:.4f}، دقته {per['model']['accuracy']:.1%} ({per['n']} حالة)")
        lines.append("")
    cov = ev.get("range_coverage", {})
    if cov:
        lines.append("**تغطية نطاق 80% (GARCH، خارج العينة)**: " + "، ".join(
            f"{H[k]} {c['coverage']:.1%} من {c['n']}" for k, c in cov.items() if c.get("coverage") is not None))
        lines.append("")
    lines.append("**التوقع الحالي**")
    for h, item in p["horizons"].items():
        prob = f"احتمال الصعود {item['prob_up']:.0%}، " if item.get("prob_up") is not None else ""
        lo, hi = item["range_usd_oz"]
        lines.append(f"- {H[h]}: {prob}النطاق {lo}–{hi}$")
        for r in item.get("reasons", []):
            lines.append(f"  - {r['text']} ({r['effect_ar']})")
    health = json.loads((data_dir / "data_health.json").read_text(encoding="utf-8"))
    bad = [k for k, s in health["sources"].items() if s["state"] != "ok"]
    lines.append("")
    lines.append("صحة البيانات: " + ("كل المصادر محدثة" if not bad else "متأخر: " + "، ".join(bad)))
    return "\n".join(lines)
