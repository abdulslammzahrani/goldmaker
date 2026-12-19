/**
 * AI Market Narrative Service
 * خدمة تفسير حركة السوق بالذكاء الاصطناعي
 *
 * يُنتج تفسيرات مثل:
 * - "السعر يرتد من Order Block صاعد عند 2640$"
 * - "اختراق مستوى مقاومة قوي مع حجم مرتفع - إشارة صعود"
 * - "السعر في منطقة FVG - احتمال ملء الفجوة"
 */

import { SRAnalysisResult } from "../ml/SmartSRService";
import { SMCAnalysisResult } from "../ml/SmartMoneyService";
import { FibonacciAnalysisResult } from "../ml/FibonacciService";
import { VolumeAnalysisResult } from "../ml/VolumeProfileService";
import { ActionSuggestion } from "../SmartAlertsSystem";

// ============================================================================
// Types
// ============================================================================

export type NarrativeType =
  | "sr_bounce"
  | "sr_break"
  | "ob_test"
  | "fvg_fill"
  | "bos"
  | "choch"
  | "liquidity_sweep"
  | "fib_level"
  | "fib_golden_zone"
  | "volume_poc"
  | "volume_value_area"
  | "trend_continuation"
  | "trend_reversal"
  | "consolidation"
  | "breakout"
  | "momentum_shift";

export type NarrativePriority = "critical" | "high" | "medium" | "low";

export interface MarketNarrative {
  id: string;
  type: NarrativeType;
  priority: NarrativePriority;
  title: string;
  titleAr: string;
  description: string;
  descriptionAr: string;
  simpleExplanation?: string;
  simpleExplanationAr?: string;
  detailedExplanation?: string;
  detailedExplanationAr?: string;
  actionSuggestion: "buy" | "sell" | "wait" | "watch";
  actionSuggestions?: ActionSuggestion;
  priceLevel: number;
  timestamp: Date;
  confidence: number; // 0-100
  relatedElements: string[]; // IDs of related chart elements
  icon: string; // Emoji or icon name
  color: string;
}

export interface MarketContext {
  currentPrice: number;
  previousClose: number;
  dayHigh: number;
  dayLow: number;
  priceChange: number;
  priceChangePercent: number;
  volume: number;
  avgVolume: number;
}

export interface NarrativeAnalysisResult {
  narratives: MarketNarrative[];
  primaryNarrative: MarketNarrative | null;
  marketSummary: string;
  marketSummaryAr: string;
  overallSentiment: "bullish" | "bearish" | "neutral";
  sentimentScore: number; // -100 to 100
  keyLevels: {
    price: number;
    label: string;
    type: "support" | "resistance" | "target";
  }[];
  suggestedAction: {
    action: "buy" | "sell" | "wait";
    confidence: number;
    reasoning: string;
    reasoningAr: string;
  };
}

// ============================================================================
// Narrative Generation Functions
// ============================================================================

/**
 * Generate narratives from Support/Resistance analysis
 */
export function generateSRNarratives(
  srAnalysis: SRAnalysisResult,
  context: MarketContext
): MarketNarrative[] {
  const narratives: MarketNarrative[] = [];
  const now = new Date();

  // Check if price is at support
  if (srAnalysis.currentSupport) {
    const zone = srAnalysis.currentSupport;
    narratives.push({
      id: `nar-sr-support-${now.getTime()}`,
      type: "sr_bounce",
      priority: zone.strength >= 70 ? "high" : "medium",
      title: "Testing Strong Support",
      titleAr: "اختبار دعم قوي",
      description: `Price testing support at $${zone.priceLevel.toFixed(
        2
      )} with ${zone.touches} previous touches. Potential bounce zone.`,
      descriptionAr: `السعر يختبر دعم قوي عند $${zone.priceLevel.toFixed(
        2
      )} مع ${zone.touches} لمسات سابقة. منطقة ارتداد محتملة.`,
      priceLevel: zone.priceLevel,
      timestamp: now,
      confidence: zone.strength,
      actionSuggestion: "watch",
      relatedElements: [zone.id],
      icon: "🛡️",
      color: "#00E676",
    });
  }

  // Check if price is at resistance
  if (srAnalysis.currentResistance) {
    const zone = srAnalysis.currentResistance;
    narratives.push({
      id: `nar-sr-resistance-${now.getTime()}`,
      type: "sr_bounce",
      priority: zone.strength >= 70 ? "high" : "medium",
      title: "Testing Strong Resistance",
      titleAr: "اختبار مقاومة قوية",
      description: `Price testing resistance at $${zone.priceLevel.toFixed(
        2
      )} with ${
        zone.touches
      } previous touches. Watch for rejection or breakout.`,
      descriptionAr: `السعر يختبر مقاومة قوية عند $${zone.priceLevel.toFixed(
        2
      )} مع ${zone.touches} لمسات سابقة. راقب الرفض أو الاختراق.`,
      priceLevel: zone.priceLevel,
      timestamp: now,
      confidence: zone.strength,
      actionSuggestion: "watch",
      relatedElements: [zone.id],
      icon: "🚧",
      color: "#FF1744",
    });
  }

  // Near support warning
  if (
    srAnalysis.nearestSupport &&
    srAnalysis.nearestSupport.distancePercent < 0.5
  ) {
    const { zone, distancePercent } = srAnalysis.nearestSupport;
    const entryPrice = zone.priceLevel * 1.001; // Slightly above support for confirmation
    const stopLoss = zone.priceLevel * 0.998; // Below support
    const takeProfit = context.currentPrice * 1.015; // 1.5% target or next resistance
    const risk = entryPrice - stopLoss;
    const reward = takeProfit - entryPrice;
    const riskRewardRatio = reward > 0 && risk > 0 ? reward / risk : 1;

    narratives.push({
      id: `nar-sr-near-support-${now.getTime()}`,
      type: "sr_bounce",
      priority: "medium",
      title: "Approaching Support",
      titleAr: "الاقتراب من الدعم",
      description: `Price ${distancePercent.toFixed(
        2
      )}% away from support at $${zone.priceLevel.toFixed(
        2
      )}. Prepare for potential bounce.`,
      descriptionAr: `السعر على بعد ${distancePercent.toFixed(
        2
      )}% من الدعم عند $${zone.priceLevel.toFixed(2)}. استعد لارتداد محتمل.`,
      simpleExplanation: `Price is getting close to a strong support level. Watch for a bounce.`,
      simpleExplanationAr: `السعر يقترب من مستوى دعم قوي عند $${zone.priceLevel.toFixed(
        2
      )}. هذا المستوى مهم لأنه تم اختباره ${zone.touches} مرات سابقاً.`,
      detailedExplanation: `Price is ${distancePercent.toFixed(
        2
      )}% away from support at $${zone.priceLevel.toFixed(
        2
      )}. This support level has been tested ${
        zone.touches
      } times previously and has a strength of ${
        zone.strength
      }%. This is a potential bounce zone where price might reverse upward.`,
      detailedExplanationAr: `الوضع الحالي: السعر على بعد ${distancePercent.toFixed(
        2
      )}% فقط من مستوى الدعم عند $${zone.priceLevel.toFixed(2)}. 

هذا المستوى مهم جداً لأن:
• تم اختباره ${zone.touches} مرات سابقاً
• قوته ${zone.strength}% (مستوى قوي)
• يعتبر منطقة ارتداد محتملة

ماذا يعني هذا؟
عندما يصل السعر لهذا المستوى، عادة ما يرتد صعوداً. لكن يجب الانتظار للتأكد من الارتداد قبل الدخول في صفقة.`,
      priceLevel: zone.priceLevel,
      timestamp: now,
      confidence: 60,
      actionSuggestion: "watch",
      actionSuggestions: {
        action: "watch",
        entryPrice: entryPrice,
        stopLoss: stopLoss,
        takeProfit: takeProfit,
        reasoning: `Wait for price to bounce from support at $${zone.priceLevel.toFixed(
          2
        )} before entering. Entry after confirmation.`,
        reasoningAr: `الإجراء المطلوب: ترقب

• راقب السعر عند وصوله لمستوى الدعم $${zone.priceLevel.toFixed(2)}
• انتظر تأكيد الارتداد (ارتفاع السعر بعد لمس الدعم)
• بعد التأكيد، يمكنك الدخول في صفقة شراء عند السعر المقترح`,
        riskLevel:
          riskRewardRatio > 2
            ? "low"
            : riskRewardRatio > 1.5
            ? "medium"
            : "high",
        riskRewardRatio: riskRewardRatio,
      },
      relatedElements: [zone.id],
      icon: "⬇️",
      color: "#00E676",
    });
  }

  // Near resistance warning
  if (
    srAnalysis.nearestResistance &&
    srAnalysis.nearestResistance.distancePercent < 0.5
  ) {
    const { zone, distancePercent } = srAnalysis.nearestResistance;
    narratives.push({
      id: `nar-sr-near-resistance-${now.getTime()}`,
      type: "sr_bounce",
      priority: "medium",
      title: "Approaching Resistance",
      titleAr: "الاقتراب من المقاومة",
      description: `Price ${distancePercent.toFixed(
        2
      )}% away from resistance at $${zone.priceLevel.toFixed(
        2
      )}. Watch for breakout or rejection.`,
      descriptionAr: `السعر على بعد ${distancePercent.toFixed(
        2
      )}% من المقاومة عند $${zone.priceLevel.toFixed(
        2
      )}. راقب الاختراق أو الرفض.`,
      priceLevel: zone.priceLevel,
      timestamp: now,
      confidence: 60,
      actionSuggestion: "watch",
      relatedElements: [zone.id],
      icon: "⬆️",
      color: "#FF1744",
    });
  }

  return narratives;
}

/**
 * Generate narratives from Smart Money Concepts analysis
 */
export function generateSMCNarratives(
  smcAnalysis: SMCAnalysisResult,
  context: MarketContext
): MarketNarrative[] {
  const narratives: MarketNarrative[] = [];
  const now = new Date();

  // Active Order Blocks
  for (const ob of smcAnalysis.activeOrderBlocks.slice(0, 2)) {
    const isNear =
      Math.abs(context.currentPrice - ob.midPrice) / context.currentPrice <
      0.005;

    if (isNear) {
      const isBullish = ob.type === "bullish";
      const entryPrice = isBullish ? ob.midPrice * 1.001 : ob.midPrice * 0.999;
      const stopLoss = isBullish ? ob.low * 0.998 : ob.high * 1.002;
      const takeProfit = isBullish
        ? ob.high + (ob.high - ob.low) * 1.5
        : ob.low - (ob.high - ob.low) * 1.5;
      const risk = Math.abs(entryPrice - stopLoss);
      const reward = Math.abs(takeProfit - entryPrice);
      const riskRewardRatio = reward > 0 && risk > 0 ? reward / risk : 1;

      narratives.push({
        id: `nar-ob-${ob.id}`,
        type: "ob_test",
        priority: "high",
        title:
          ob.type === "bullish"
            ? "Testing Bullish Order Block"
            : "Testing Bearish Order Block",
        titleAr:
          ob.type === "bullish"
            ? "اختبار Order Block صاعد"
            : "اختبار Order Block هابط",
        description: `Price testing ${
          ob.type
        } Order Block at $${ob.midPrice.toFixed(
          2
        )}. Institutional level - high probability reaction zone.`,
        descriptionAr: `السعر يختبر Order Block ${
          ob.type === "bullish" ? "صاعد" : "هابط"
        } عند $${ob.midPrice.toFixed(
          2
        )}. مستوى مؤسسي - منطقة رد فعل عالية الاحتمال.`,
        simpleExplanation: `Price is testing an institutional Order Block. This is a high-probability reaction zone.`,
        simpleExplanationAr: `السعر يختبر Order Block ${
          ob.type === "bullish" ? "صاعد" : "هابط"
        } عند $${ob.midPrice.toFixed(2)}. هذا مستوى مؤسسي مهم.`,
        detailedExplanation: `Price is testing a ${
          ob.type
        } Order Block at $${ob.midPrice.toFixed(
          2
        )}. Order Blocks are institutional levels where large orders were placed. This zone has a strength of ${
          ob.strength
        }% and represents a high-probability reaction area. ${
          isBullish
            ? "A bounce from this level could lead to upward movement."
            : "A rejection from this level could lead to downward movement."
        }`,
        detailedExplanationAr: `الوضع الحالي: السعر يختبر Order Block ${
          ob.type === "bullish" ? "صاعد" : "هابط"
        } عند $${ob.midPrice.toFixed(2)}.

ما هو Order Block؟
• مستويات مؤسسية حيث وضعت البنوك والمؤسسات الكبيرة أوامر شراء/بيع
• قوة هذا المستوى: ${ob.strength}%
• يعتبر منطقة رد فعل عالية الاحتمال

ماذا يعني هذا؟
${
  isBullish
    ? "إذا ارتد السعر من هذا المستوى صعوداً، فهذه إشارة شراء قوية. انتظر التأكيد ثم ادخل في صفقة شراء."
    : "إذا رفض السعر هذا المستوى وبدأ بالهبوط، فهذه إشارة بيع قوية. انتظر التأكيد ثم ادخل في صفقة بيع."
}`,
        priceLevel: ob.midPrice,
        timestamp: now,
        confidence: ob.strength,
        actionSuggestion: ob.type === "bullish" ? "buy" : "sell",
        actionSuggestions: {
          action: ob.type === "bullish" ? "buy" : "sell",
          entryPrice: entryPrice,
          stopLoss: stopLoss,
          takeProfit: takeProfit,
          reasoning: `${isBullish ? "Buy" : "Sell"} at Order Block reaction. ${
            isBullish
              ? "Enter on bounce confirmation."
              : "Enter on rejection confirmation."
          }`,
          reasoningAr: `الإجراء المطلوب: ${
            isBullish ? "ترقب ثم شراء" : "ترقب ثم بيع"
          }

• راقب رد فعل السعر عند Order Block $${ob.midPrice.toFixed(2)}
${
  isBullish
    ? "• إذا ارتد السعر صعوداً، هذه إشارة شراء قوية"
    : "• إذا رفض السعر وبدأ بالهبوط، هذه إشارة بيع قوية"
}
• انتظر تأكيد الحركة قبل الدخول
• بعد التأكيد، ادخل في صفقة ${isBullish ? "شراء" : "بيع"} عند السعر المقترح`,
          riskLevel:
            riskRewardRatio > 2
              ? "low"
              : riskRewardRatio > 1.5
              ? "medium"
              : "high",
          riskRewardRatio: riskRewardRatio,
        },
        relatedElements: [ob.id],
        icon: ob.type === "bullish" ? "🟢" : "🔴",
        color: ob.color,
      });
    }
  }

  // Unfilled FVGs
  for (const fvg of smcAnalysis.unfilledFVGs.slice(0, 2)) {
    const isNear =
      context.currentPrice >= fvg.low && context.currentPrice <= fvg.high;

    if (isNear) {
      narratives.push({
        id: `nar-fvg-${fvg.id}`,
        type: "fvg_fill",
        priority: "medium",
        title: "In Fair Value Gap",
        titleAr: "داخل فجوة القيمة العادلة",
        description: `Price inside ${fvg.type} FVG ($${fvg.low.toFixed(
          2
        )} - $${fvg.high.toFixed(2)}). Gap may act as support/resistance.`,
        descriptionAr: `السعر داخل فجوة ${
          fvg.type === "bullish" ? "صاعدة" : "هابطة"
        } ($${fvg.low.toFixed(2)} - $${fvg.high.toFixed(
          2
        )}). الفجوة قد تعمل كدعم/مقاومة.`,
        priceLevel: (fvg.high + fvg.low) / 2,
        timestamp: now,
        confidence: 65,
        actionSuggestion: "watch",
        relatedElements: [fvg.id],
        icon: "📊",
        color: fvg.color,
      });
    }
  }

  // Latest structure breaks
  if (smcAnalysis.lastCHoCH) {
    const choch = smcAnalysis.lastCHoCH;
    narratives.push({
      id: `nar-choch-${choch.id}`,
      type: "choch",
      priority: "critical",
      title: `Change of Character - ${
        choch.direction === "bullish" ? "Bullish Reversal" : "Bearish Reversal"
      }`,
      titleAr: `تغير الطابع - ${
        choch.direction === "bullish" ? "انعكاس صعودي" : "انعكاس هبوطي"
      }`,
      description: `Market structure shifted ${choch.direction}. Previous ${
        choch.direction === "bullish" ? "high" : "low"
      } broken at $${choch.brokenLevel.toFixed(2)}.`,
      descriptionAr: `هيكل السوق تحول إلى ${
        choch.direction === "bullish" ? "صعودي" : "هبوطي"
      }. كسر ${
        choch.direction === "bullish" ? "القمة" : "القاع"
      } السابق عند $${choch.brokenLevel.toFixed(2)}.`,
      priceLevel: choch.brokenLevel,
      timestamp: now,
      confidence: choch.significance,
      actionSuggestion: choch.direction === "bullish" ? "buy" : "sell",
      relatedElements: [choch.id],
      icon: "🔄",
      color: choch.color,
    });
  }

  if (smcAnalysis.lastBOS && !smcAnalysis.lastCHoCH) {
    const bos = smcAnalysis.lastBOS;
    narratives.push({
      id: `nar-bos-${bos.id}`,
      type: "bos",
      priority: "high",
      title: `Break of Structure - ${
        bos.direction === "bullish"
          ? "Bullish Continuation"
          : "Bearish Continuation"
      }`,
      titleAr: `كسر الهيكل - ${
        bos.direction === "bullish" ? "استمرار صعودي" : "استمرار هبوطي"
      }`,
      description: `Trend continuation confirmed. ${
        bos.direction === "bullish" ? "Higher high" : "Lower low"
      } made at $${bos.brokenLevel.toFixed(2)}.`,
      descriptionAr: `تأكيد استمرار الاتجاه. ${
        bos.direction === "bullish" ? "قمة أعلى" : "قاع أدنى"
      } عند $${bos.brokenLevel.toFixed(2)}.`,
      priceLevel: bos.brokenLevel,
      timestamp: now,
      confidence: bos.significance,
      actionSuggestion: bos.direction === "bullish" ? "buy" : "sell",
      relatedElements: [bos.id],
      icon: bos.direction === "bullish" ? "📈" : "📉",
      color: bos.color,
    });
  }

  return narratives;
}

/**
 * Generate narratives from Fibonacci analysis
 */
export function generateFibNarratives(
  fibAnalysis: FibonacciAnalysisResult,
  context: MarketContext
): MarketNarrative[] {
  const narratives: MarketNarrative[] = [];
  const now = new Date();

  if (!fibAnalysis.primarySetup) return narratives;

  const setup = fibAnalysis.primarySetup;

  // Price in golden zone
  if (setup.priceInGoldenZone) {
    const isBullish = setup.type === "bullish";
    const fib50Level = setup.levels.find((l) => l.ratio === 0.5);
    const fib618Level = setup.levels.find((l) => l.ratio === 0.618);
    const entryPrice = context.currentPrice;
    const stopLoss = isBullish
      ? (fib618Level?.price || setup.goldenZone.low) * 0.998
      : (fib50Level?.price || setup.goldenZone.high) * 1.002;
    const takeProfit = isBullish
      ? (fib618Level?.price || setup.goldenZone.low) +
        ((fib618Level?.price || setup.goldenZone.low) -
          (fib50Level?.price || setup.goldenZone.high)) *
          2
      : (fib50Level?.price || setup.goldenZone.high) -
        ((fib618Level?.price || setup.goldenZone.low) -
          (fib50Level?.price || setup.goldenZone.high)) *
          2;
    const risk = Math.abs(entryPrice - stopLoss);
    const reward = Math.abs(takeProfit - entryPrice);
    const riskRewardRatio = reward > 0 && risk > 0 ? reward / risk : 1;

    narratives.push({
      id: `nar-fib-golden-${now.getTime()}`,
      type: "fib_golden_zone",
      priority: "high",
      title: "Price in Golden Zone",
      titleAr: "السعر في المنطقة الذهبية",
      description: `Price in Fibonacci Golden Zone (50-61.8%). High probability reversal area for ${setup.type} setup.`,
      descriptionAr: `السعر في منطقة فيبوناتشي الذهبية (50-61.8%). منطقة انعكاس عالية الاحتمال للنمط ${
        setup.type === "bullish" ? "الصاعد" : "الهابط"
      }.`,
      simpleExplanation: `Price is in the Fibonacci Golden Zone (50-61.8%). This is a high-probability reversal area.`,
      simpleExplanationAr: `السعر في منطقة فيبوناتشي الذهبية بين 50% و 61.8%. هذه أهم منطقة انعكاس في التحليل الفني.`,
      detailedExplanation: `Price is currently in the Fibonacci Golden Zone between 50% ($${(
        fib50Level?.price || setup.goldenZone.high
      ).toFixed(2)}) and 61.8% ($${(
        fib618Level?.price || setup.goldenZone.low
      ).toFixed(
        2
      )}). This zone is considered one of the most reliable reversal areas in technical analysis. For a ${
        setup.type
      } setup, this represents a high-probability entry zone where price often reverses. Historical data shows that reversals from this zone have a success rate of approximately 70-75%.`,
      detailedExplanationAr: `الوضع الحالي: السعر في منطقة فيبوناتشي الذهبية بين 50% ($${(
        fib50Level?.price || setup.goldenZone.high
      ).toFixed(2)}) و 61.8% ($${(
        fib618Level?.price || setup.goldenZone.low
      ).toFixed(2)}).

ما هي المنطقة الذهبية؟
• تعتبر أهم منطقة انعكاس في التحليل الفني
• معدل نجاح الانعكاسات منها: 70-75%
• ${
        setup.type === "bullish"
          ? "في النمط الصاعد، عادة ما ينعكس السعر صعوداً من هذه المنطقة"
          : "في النمط الهابط، عادة ما ينعكس السعر هبوطاً من هذه المنطقة"
      }

ماذا يعني هذا؟
هذه فرصة جيدة للدخول في صفقة ${
        setup.type === "bullish" ? "شراء" : "بيع"
      } لأن السعر في منطقة انعكاس موثوقة. لكن يجب التأكد من الانعكاس قبل الدخول.`,
      priceLevel: context.currentPrice,
      timestamp: now,
      confidence: 75,
      actionSuggestion: setup.type === "bullish" ? "buy" : "sell",
      actionSuggestions: {
        action: setup.type === "bullish" ? "buy" : "sell",
        entryPrice: entryPrice,
        stopLoss: stopLoss,
        takeProfit: takeProfit,
        reasoning: `${
          isBullish ? "Buy" : "Sell"
        } in Fibonacci Golden Zone. This is a high-probability reversal area.`,
        reasoningAr: `الإجراء المطلوب: ${
          isBullish ? "ترقب ثم شراء" : "ترقب ثم بيع"
        }

• السعر في منطقة فيبوناتشي الذهبية (50-61.8%)
• هذه أهم منطقة انعكاس في التحليل الفني
• ${
          isBullish
            ? "إذا تأكد الانعكاس الصعودي، ادخل في صفقة شراء"
            : "إذا تأكد الانعكاس الهبوطي، ادخل في صفقة بيع"
        }
• استخدم الأسعار المقترحة أدناه للدخول والوقف والهدف`,
        riskLevel:
          riskRewardRatio > 2
            ? "low"
            : riskRewardRatio > 1.5
            ? "medium"
            : "high",
        riskRewardRatio: riskRewardRatio,
      },
      relatedElements: [setup.id],
      icon: "🎯",
      color: "#F5C518",
    });
  }

  // At specific Fibonacci level
  if (
    fibAnalysis.nearestLevel &&
    fibAnalysis.nearestLevel.distancePercent < 0.2
  ) {
    const { level } = fibAnalysis.nearestLevel;
    narratives.push({
      id: `nar-fib-level-${now.getTime()}`,
      type: "fib_level",
      priority: level.isKey ? "high" : "medium",
      title: `At Fibonacci ${level.label}`,
      titleAr: `عند فيبوناتشي ${level.label}`,
      description: `Price at ${level.label} Fibonacci ${
        level.type
      } ($${level.price.toFixed(2)}). ${
        level.isKey ? "Key level - watch for reaction." : "Watch price action."
      }`,
      descriptionAr: `السعر عند ${
        level.type === "retracement" ? "تصحيح" : "امتداد"
      } فيبوناتشي ${level.label} ($${level.price.toFixed(2)}). ${
        level.isKey ? "مستوى رئيسي - راقب رد الفعل." : "راقب حركة السعر."
      }`,
      priceLevel: level.price,
      timestamp: now,
      confidence: level.isKey ? 70 : 55,
      actionSuggestion: "watch",
      relatedElements: [setup.id],
      icon: "📐",
      color: level.color,
    });
  }

  // Potential targets
  if (fibAnalysis.potentialTargets.length > 0) {
    const target = fibAnalysis.potentialTargets[0];
    narratives.push({
      id: `nar-fib-target-${now.getTime()}`,
      type: "fib_level",
      priority: "medium",
      title: `Next Target: Fibonacci ${target.label}`,
      titleAr: `الهدف التالي: فيبوناتشي ${target.label}`,
      description: `Next Fibonacci target at $${target.price.toFixed(2)} (${
        target.label
      } ${target.type}).`,
      descriptionAr: `هدف فيبوناتشي التالي عند $${target.price.toFixed(2)} (${
        target.label
      } ${target.type === "retracement" ? "تصحيح" : "امتداد"}).`,
      priceLevel: target.price,
      timestamp: now,
      confidence: 60,
      actionSuggestion: "watch",
      relatedElements: [setup.id],
      icon: "🎯",
      color: target.color,
    });
  }

  return narratives;
}

/**
 * Generate narratives from Volume Profile analysis
 */
export function generateVolumeNarratives(
  volumeAnalysis: VolumeAnalysisResult,
  context: MarketContext
): MarketNarrative[] {
  const narratives: MarketNarrative[] = [];
  const now = new Date();

  const { profile, currentPriceZone, volumeBias } = volumeAnalysis;

  // At POC
  if (currentPriceZone === "at_poc") {
    narratives.push({
      id: `nar-vol-poc-${now.getTime()}`,
      type: "volume_poc",
      priority: "high",
      title: "At Point of Control",
      titleAr: "عند نقطة التحكم",
      description: `Price at POC ($${profile.poc.priceLevel.toFixed(
        2
      )}) - Highest volume level. Market equilibrium zone.`,
      descriptionAr: `السعر عند نقطة التحكم ($${profile.poc.priceLevel.toFixed(
        2
      )}) - أعلى مستوى حجم. منطقة توازن السوق.`,
      priceLevel: profile.poc.priceLevel,
      timestamp: now,
      confidence: 70,
      actionSuggestion: "watch",
      relatedElements: ["poc"],
      icon: "⚖️",
      color: "#F5C518",
    });
  }

  // Outside Value Area
  if (currentPriceZone === "above_vah") {
    narratives.push({
      id: `nar-vol-above-vah-${now.getTime()}`,
      type: "volume_value_area",
      priority: "medium",
      title: "Above Value Area",
      titleAr: "فوق منطقة القيمة",
      description: `Price above Value Area High ($${profile.valueAreaHigh.toFixed(
        2
      )}). Potential pullback to VAH or continuation.`,
      descriptionAr: `السعر فوق منطقة القيمة العليا ($${profile.valueAreaHigh.toFixed(
        2
      )}). تراجع محتمل أو استمرار.`,
      priceLevel: profile.valueAreaHigh,
      timestamp: now,
      confidence: 60,
      actionSuggestion: "watch",
      relatedElements: ["vah"],
      icon: "📊",
      color: "#7C4DFF",
    });
  }

  if (currentPriceZone === "below_val") {
    narratives.push({
      id: `nar-vol-below-val-${now.getTime()}`,
      type: "volume_value_area",
      priority: "medium",
      title: "Below Value Area",
      titleAr: "تحت منطقة القيمة",
      description: `Price below Value Area Low ($${profile.valueAreaLow.toFixed(
        2
      )}). Potential bounce to VAL or continuation down.`,
      descriptionAr: `السعر تحت منطقة القيمة الدنيا ($${profile.valueAreaLow.toFixed(
        2
      )}). ارتداد محتمل أو استمرار الهبوط.`,
      priceLevel: profile.valueAreaLow,
      timestamp: now,
      confidence: 60,
      actionSuggestion: "watch",
      relatedElements: ["val"],
      icon: "📊",
      color: "#7C4DFF",
    });
  }

  // Volume bias
  if (volumeBias !== "neutral") {
    const biasStrength = Math.abs(profile.overallDeltaPercent);
    if (biasStrength > 20) {
      narratives.push({
        id: `nar-vol-bias-${now.getTime()}`,
        type: "momentum_shift",
        priority: "medium",
        title:
          volumeBias === "bullish"
            ? "Strong Buying Pressure"
            : "Strong Selling Pressure",
        titleAr: volumeBias === "bullish" ? "ضغط شراء قوي" : "ضغط بيع قوي",
        description: `Volume delta shows ${biasStrength.toFixed(
          0
        )}% ${volumeBias} bias. ${
          volumeBias === "bullish" ? "Buyers" : "Sellers"
        } in control.`,
        descriptionAr: `دلتا الحجم تُظهر ميل ${
          volumeBias === "bullish" ? "صعودي" : "هبوطي"
        } بنسبة ${biasStrength.toFixed(0)}%. ${
          volumeBias === "bullish" ? "المشترون" : "البائعون"
        } يسيطرون.`,
        priceLevel: context.currentPrice,
        timestamp: now,
        confidence: Math.min(80, 50 + biasStrength),
        actionSuggestion: volumeBias === "bullish" ? "buy" : "sell",
        relatedElements: ["volume-delta"],
        icon: volumeBias === "bullish" ? "🐂" : "🐻",
        color: volumeBias === "bullish" ? "#00E676" : "#FF1744",
      });
    }
  }

  return narratives;
}

/**
 * Calculate overall sentiment from all narratives
 */
export function calculateOverallSentiment(narratives: MarketNarrative[]): {
  sentiment: "bullish" | "bearish" | "neutral";
  score: number;
} {
  if (narratives.length === 0) {
    return { sentiment: "neutral", score: 0 };
  }

  let score = 0;

  for (const narrative of narratives) {
    const weight =
      narrative.priority === "critical"
        ? 3
        : narrative.priority === "high"
        ? 2
        : narrative.priority === "medium"
        ? 1
        : 0.5;

    if (narrative.actionSuggestion === "buy") {
      score += weight * (narrative.confidence / 100);
    } else if (narrative.actionSuggestion === "sell") {
      score -= weight * (narrative.confidence / 100);
    }
  }

  // Normalize to -100 to 100
  const normalizedScore = Math.max(-100, Math.min(100, score * 20));

  const sentiment =
    normalizedScore > 15
      ? "bullish"
      : normalizedScore < -15
      ? "bearish"
      : "neutral";

  return { sentiment, score: normalizedScore };
}

/**
 * Generate market summary
 */
export function generateMarketSummary(
  narratives: MarketNarrative[],
  sentiment: "bullish" | "bearish" | "neutral",
  context: MarketContext
): { en: string; ar: string } {
  const priceDir = context.priceChange >= 0 ? "up" : "down";
  const criticalNarratives = narratives.filter(
    (n) => n.priority === "critical"
  );
  const highNarratives = narratives.filter((n) => n.priority === "high");

  if (criticalNarratives.length > 0) {
    const critical = criticalNarratives[0];
    return {
      en: `🚨 ${critical.title}. ${critical.description}`,
      ar: `🚨 ${critical.titleAr}. ${critical.descriptionAr}`,
    };
  }

  if (highNarratives.length > 0) {
    const high = highNarratives[0];
    return {
      en: `⚡ ${high.title}. Gold ${priceDir} ${Math.abs(
        context.priceChangePercent
      ).toFixed(2)}% today. Overall: ${sentiment}.`,
      ar: `⚡ ${high.titleAr}. الذهب ${
        priceDir === "up" ? "صعد" : "هبط"
      } ${Math.abs(context.priceChangePercent).toFixed(
        2
      )}% اليوم. الاتجاه العام: ${
        sentiment === "bullish"
          ? "صاعد"
          : sentiment === "bearish"
          ? "هابط"
          : "محايد"
      }.`,
    };
  }

  return {
    en: `Gold trading at $${context.currentPrice.toFixed(
      2
    )}, ${priceDir} ${Math.abs(context.priceChangePercent).toFixed(
      2
    )}% today. Market sentiment: ${sentiment}.`,
    ar: `الذهب يتداول عند $${context.currentPrice.toFixed(2)}، ${
      priceDir === "up" ? "صعود" : "هبوط"
    } ${Math.abs(context.priceChangePercent).toFixed(
      2
    )}% اليوم. معنويات السوق: ${
      sentiment === "bullish"
        ? "إيجابية"
        : sentiment === "bearish"
        ? "سلبية"
        : "محايدة"
    }.`,
  };
}

// ============================================================================
// Main Analysis Function
// ============================================================================

/**
 * Generate comprehensive market narrative
 */
export function analyzeMarketNarrative(
  context: MarketContext,
  srAnalysis?: SRAnalysisResult,
  smcAnalysis?: SMCAnalysisResult,
  fibAnalysis?: FibonacciAnalysisResult,
  volumeAnalysis?: VolumeAnalysisResult
): NarrativeAnalysisResult {
  const narratives: MarketNarrative[] = [];

  // Generate narratives from each analysis
  if (srAnalysis) {
    narratives.push(...generateSRNarratives(srAnalysis, context));
  }

  if (smcAnalysis) {
    narratives.push(...generateSMCNarratives(smcAnalysis, context));
  }

  if (fibAnalysis) {
    narratives.push(...generateFibNarratives(fibAnalysis, context));
  }

  if (volumeAnalysis) {
    narratives.push(...generateVolumeNarratives(volumeAnalysis, context));
  }

  // Sort by priority and confidence
  narratives.sort((a, b) => {
    const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
    if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    }
    return b.confidence - a.confidence;
  });

  // Calculate overall sentiment
  const { sentiment, score } = calculateOverallSentiment(narratives);

  // Generate summary
  const summary = generateMarketSummary(narratives, sentiment, context);

  // Extract key levels
  const keyLevels: NarrativeAnalysisResult["keyLevels"] = [];

  if (srAnalysis?.nearestSupport) {
    keyLevels.push({
      price: srAnalysis.nearestSupport.zone.priceLevel,
      label: "Support",
      type: "support",
    });
  }

  if (srAnalysis?.nearestResistance) {
    keyLevels.push({
      price: srAnalysis.nearestResistance.zone.priceLevel,
      label: "Resistance",
      type: "resistance",
    });
  }

  if (fibAnalysis?.potentialTargets[0]) {
    keyLevels.push({
      price: fibAnalysis.potentialTargets[0].price,
      label: `Fib ${fibAnalysis.potentialTargets[0].label}`,
      type: "target",
    });
  }

  // Generate suggested action
  const buyNarratives = narratives.filter((n) => n.actionSuggestion === "buy");
  const sellNarratives = narratives.filter(
    (n) => n.actionSuggestion === "sell"
  );

  let suggestedAction: NarrativeAnalysisResult["suggestedAction"];

  if (buyNarratives.length > sellNarratives.length && sentiment === "bullish") {
    const topBuy = buyNarratives[0];
    suggestedAction = {
      action: "buy",
      confidence: topBuy?.confidence || 50,
      reasoning: topBuy?.description || "Multiple bullish signals detected",
      reasoningAr: topBuy?.descriptionAr || "تم اكتشاف عدة إشارات صعودية",
    };
  } else if (
    sellNarratives.length > buyNarratives.length &&
    sentiment === "bearish"
  ) {
    const topSell = sellNarratives[0];
    suggestedAction = {
      action: "sell",
      confidence: topSell?.confidence || 50,
      reasoning: topSell?.description || "Multiple bearish signals detected",
      reasoningAr: topSell?.descriptionAr || "تم اكتشاف عدة إشارات هبوطية",
    };
  } else {
    suggestedAction = {
      action: "wait",
      confidence: 50,
      reasoning: "Mixed signals - wait for confirmation",
      reasoningAr: "إشارات مختلطة - انتظر التأكيد",
    };
  }

  return {
    narratives,
    primaryNarrative: narratives[0] || null,
    marketSummary: summary.en,
    marketSummaryAr: summary.ar,
    overallSentiment: sentiment,
    sentimentScore: score,
    keyLevels,
    suggestedAction,
  };
}
