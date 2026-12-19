/**
 * Price Prediction Service
 * خدمة التنبؤ بالأسعار المتقدمة التي تجمع بين الأخبار، الذكاء الاصطناعي، والمؤشرات الفنية
 */

import { NewsAnalysisResult, NewsItem } from './NewsAnalysisService';
import { AdvancedRecommendation } from './RecommendationEngine';
import { TechnicalIndicators } from './TechnicalAnalysisService';
import { findBestMatchingPattern, calculatePatternPrediction } from './HistoricalPatternsService';
import { analyzeNewsWithAI, AINewsAnalysis } from './AIAnalysisService';
import { getMLPredictionService } from './ml/MLPredictionService';

export interface PredictionPoint {
  price: number;
  confidence: number;
  direction: 'up' | 'down' | 'neutral';
  timeHorizon: number; // in minutes
  reasons: string[];
}

export interface AIPredictionResult {
  currentPrice: number;
  predictions: PredictionPoint[];
  overallConfidence: number;
  overallDirection: 'up' | 'down' | 'neutral';
  nextPrediction: PredictionPoint | null;
}

export interface PredictionInput {
  currentPrice: number;
  newsAnalysis?: {
    averageSentiment: number;
    totalImpact: number;
    highImpactNews: NewsItem[];
  };
  recommendation?: AdvancedRecommendation;
  technicalIndicators?: TechnicalIndicators;
  timeHorizons?: number[]; // in minutes, default: [15, 30, 60, 240]
  marketData?: {
    volatility?: number;      // 0-1, تقلبات السوق
    volume?: number;           // حجم التداول
    usdCorrelation?: number;   // -1 to 1, ارتباط مع الدولار
  };
  useHistoricalPatterns?: boolean;  // استخدام الأنماط التاريخية
  useAIAnalysis?: boolean;          // استخدام AI خارجي
}

/**
 * حساب التنبؤ بناءً على جميع المصادر
 */
export async function calculateAIPrediction(input: PredictionInput): Promise<AIPredictionResult> {
  const {
    currentPrice,
    newsAnalysis,
    recommendation,
    technicalIndicators,
    timeHorizons = [15, 60, 240, 1440, 4320, 10080], // 15m, 1h, 4h, 1d, 3d, 1w
    marketData,
    useHistoricalPatterns = true,
    useAIAnalysis = false,
  } = input;

  // Try to get ML prediction first (if available)
  let mlPrediction = null;
  try {
    const mlService = getMLPredictionService();
    const isReady = await mlService.isReady();
    if (isReady) {
      mlPrediction = await mlService.predict(
        currentPrice,
        technicalIndicators,
        newsAnalysis,
        marketData
      );
    }
  } catch (error) {
    console.warn('ML prediction not available:', error);
  }

  const predictions: PredictionPoint[] = [];

  // حساب التنبؤ لكل إطار زمني
  for (const timeHorizon of timeHorizons) {
    const prediction = await calculatePredictionForTimeframe(
      currentPrice,
      newsAnalysis,
      recommendation,
      technicalIndicators,
      timeHorizon,
      marketData,
      useHistoricalPatterns,
      useAIAnalysis
    );
    predictions.push(prediction);
  }

  // حساب الثقة الإجمالية
  const overallConfidence = Math.min(
    100,
    predictions.reduce((sum, p) => sum + p.confidence, 0) / predictions.length
  );

  // تحديد الاتجاه العام
  const avgPredictedPrice =
    predictions.reduce((sum, p) => sum + p.price, 0) / predictions.length;
  const overallDirection: 'up' | 'down' | 'neutral' =
    avgPredictedPrice > currentPrice * 1.001
      ? 'up'
      : avgPredictedPrice < currentPrice * 0.999
      ? 'down'
      : 'neutral';

  // التنبؤ التالي (أقرب إطار زمني)
  const nextPrediction = predictions.length > 0 ? predictions[0] : null;

  return {
    currentPrice,
    predictions,
    overallConfidence,
    overallDirection,
    nextPrediction,
  };
}

/**
 * حساب التنبؤ لإطار زمني محدد
 */
async function calculatePredictionForTimeframe(
  currentPrice: number,
  newsAnalysis?: {
    averageSentiment: number;
    totalImpact: number;
    highImpactNews: NewsItem[];
  },
  recommendation?: AdvancedRecommendation,
  technicalIndicators?: TechnicalIndicators,
  timeHorizon: number = 60, // in minutes
  marketData?: {
    volatility?: number;
    volume?: number;
    usdCorrelation?: number;
  },
  useHistoricalPatterns: boolean = true,
  useAIAnalysis: boolean = false
): Promise<PredictionPoint> {
  const reasons: string[] = [];
  let predictedPrice = currentPrice;
  let confidence = 50; // Base confidence

  // الأوزان المحسنة (حسب الخطة)
  const WEIGHTS = {
    news: 0.35,           // كان 0.40
    recommendation: 0.25, // كان 0.30
    technical: 0.25,      // كان 0.20
    trend: 0.15,          // كان 0.10
  };

  // 1. تأثير الأخبار (35% weight) - محسن
  let newsPriceChange = 0;
  let aiAnalysis: AINewsAnalysis | null = null;
  
  if (newsAnalysis) {
    // استخدام AI للتحليل إذا كان متاحاً
    if (useAIAnalysis && newsAnalysis.highImpactNews.length > 0) {
      try {
        const topNews = newsAnalysis.highImpactNews[0];
        aiAnalysis = await analyzeNewsWithAI(
          topNews.title,
          topNews.summary || topNews.titleAr,
          currentPrice
        );
        
        // استخدام تحليل AI إذا كان متاحاً
        if (aiAnalysis) {
          const aiImpact = aiAnalysis.priceImpact * (timeHorizon / aiAnalysis.timeToImpact);
          newsPriceChange += aiImpact * 0.5; // 50% من تأثير الأخبار من AI
          confidence += aiAnalysis.confidence * 0.3;
          reasons.push(`تحليل AI: ${aiAnalysis.reasoningAr}`);
          
          if (aiAnalysis.keyFactors.length > 0) {
            reasons.push(`عوامل رئيسية: ${aiAnalysis.keyFactors.slice(0, 2).join(', ')}`);
          }
        }
      } catch (error) {
        console.warn('AI analysis failed, using fallback:', error);
      }
    }

    // استخدام الأنماط التاريخية
    if (useHistoricalPatterns && newsAnalysis.highImpactNews.length > 0) {
      const topNews = newsAnalysis.highImpactNews[0];
      const pattern = findBestMatchingPattern(
        topNews.category,
        topNews.sentiment,
        topNews.impact
      );

      if (pattern) {
        const patternPred = calculatePatternPrediction(pattern, currentPrice, timeHorizon);
        newsPriceChange += patternPred.predictedPriceChange * 0.3; // 30% من تأثير الأخبار من الأنماط
        confidence += patternPred.confidence * 0.2;
        reasons.push(`نمط تاريخي: ${pattern.category} (${pattern.sampleSize} حالة)`);
      }
    }

    // التحليل التقليدي (20% من تأثير الأخبار)
    const newsImpact = (newsAnalysis.averageSentiment - 50) / 50; // -1 to 1
    const traditionalNewsChange = newsImpact * newsAnalysis.totalImpact * (timeHorizon / 60);
    newsPriceChange += traditionalNewsChange * 0.2;

    predictedPrice += newsPriceChange * WEIGHTS.news;

    if (newsAnalysis.averageSentiment > 60) {
      reasons.push(
        `أخبار صعودية (${newsAnalysis.averageSentiment.toFixed(0)}%)`
      );
      confidence += 12;
    } else if (newsAnalysis.averageSentiment < 40) {
      reasons.push(
        `أخبار هبوطية (${newsAnalysis.averageSentiment.toFixed(0)}%)`
      );
      confidence += 12;
    }

    if (Math.abs(newsAnalysis.totalImpact) > 10) {
      confidence += 15;
    }
  }

  // 2. تأثير التوصية (25% weight) - محسن
  if (recommendation) {
    const recommendationDirection = recommendation.action.includes('BUY')
      ? 1
      : recommendation.action.includes('SELL')
      ? -1
      : 0;

    const targetPriceDiff = recommendation.targetPrice - currentPrice;
    const recommendationPriceChange =
      targetPriceDiff *
      (recommendation.confidence / 100) *
      (timeHorizon / 240); // normalize to 4h
    predictedPrice += recommendationPriceChange * WEIGHTS.recommendation;

    if (recommendation.action.includes('STRONG')) {
      reasons.push(`توصية قوية: ${recommendation.action}`);
      confidence += recommendation.confidence * 0.18;
    } else if (recommendation.action !== 'HOLD') {
      reasons.push(`توصية: ${recommendation.action}`);
      confidence += recommendation.confidence * 0.12;
    }
  }

  // 3. تأثير المؤشرات الفنية (25% weight) - محسن
  if (technicalIndicators) {
    const technicalMomentum =
      technicalIndicators.trend === 'bullish'
        ? 0.5
        : technicalIndicators.trend === 'bearish'
        ? -0.5
        : 0;

    if (technicalIndicators.sma?.sma20) {
      const sma20Diff = technicalIndicators.sma.sma20 - currentPrice;
      const technicalPriceChange =
        technicalMomentum * sma20Diff * (timeHorizon / 60);
      predictedPrice += technicalPriceChange * WEIGHTS.technical;

      if (technicalIndicators.trend !== 'neutral') {
        reasons.push(
          `الاتجاه الفني: ${
            technicalIndicators.trend === 'bullish' ? 'صعودي' : 'هبوطي'
          }`
        );
        confidence += 12;
      }
    }

    // استخدام RSI و MACD إذا كان متاحاً
    if (technicalIndicators.rsi) {
      if (technicalIndicators.rsi < 30) {
        // Oversold - bullish signal
        predictedPrice += currentPrice * 0.005 * WEIGHTS.technical;
        confidence += 5;
        reasons.push('RSI يشير إلى شراء (مفرط البيع)');
      } else if (technicalIndicators.rsi > 70) {
        // Overbought - bearish signal
        predictedPrice -= currentPrice * 0.005 * WEIGHTS.technical;
        confidence += 5;
        reasons.push('RSI يشير إلى بيع (مفرط الشراء)');
      }
    }
  }

  // 4. تأثير الاتجاه العام (15% weight) - محسن
  if (technicalIndicators?.sma?.sma20 && technicalIndicators?.sma?.sma50) {
    const trendDirection =
      technicalIndicators.sma.sma20 > technicalIndicators.sma.sma50 ? 1 : -1;
    const trendStrength = Math.abs(
      technicalIndicators.sma.sma20 - technicalIndicators.sma.sma50
    ) / currentPrice; // Normalize by price
    const trendPriceChange =
      trendDirection * trendStrength * currentPrice * (timeHorizon / 240);
    predictedPrice += trendPriceChange * WEIGHTS.trend;
    
    if (trendStrength > 0.01) {
      reasons.push(`اتجاه قوي: ${trendDirection > 0 ? 'صعودي' : 'هبوطي'}`);
      confidence += 8;
    }
  }

  // 5. عوامل السوق الجديدة
  if (marketData) {
    // تقليل الثقة عند التقلب العالي
    if (marketData.volatility !== undefined) {
      if (marketData.volatility > 0.03) {
        confidence *= 0.85; // تقليل الثقة بنسبة 15%
        reasons.push('تقلبات عالية - تقليل الثقة');
      } else if (marketData.volatility < 0.01) {
        confidence *= 1.05; // زيادة الثقة بنسبة 5%
      }
    }

    // ترجيح الاتجاه بناءً على الحجم
    if (marketData.volume !== undefined) {
      // إذا كان الحجم أعلى من المتوسط، زيادة الثقة
      const volumeFactor = Math.min(1.1, 1 + (marketData.volume / 1000000) * 0.1);
      confidence *= volumeFactor;
    }

    // الارتباط مع الدولار
    if (marketData.usdCorrelation !== undefined) {
      // إذا كان الدولار قوي (correlation سالب)، الذهب يضعف
      const usdImpact = -marketData.usdCorrelation * currentPrice * 0.01 * 0.1;
      predictedPrice += usdImpact;
      if (Math.abs(marketData.usdCorrelation) > 0.7) {
        reasons.push(
          `ارتباط قوي مع الدولار (${(marketData.usdCorrelation * 100).toFixed(0)}%)`
        );
      }
    }
  }

  // ضمان أن السعر المتوقع منطقي (لا يتجاوز ±20% من السعر الحالي)
  const maxChange = currentPrice * 0.2;
  predictedPrice = Math.max(
    currentPrice - maxChange,
    Math.min(currentPrice + maxChange, predictedPrice)
  );

  // تحديد الاتجاه
  const direction: 'up' | 'down' | 'neutral' =
    predictedPrice > currentPrice * 1.001
      ? 'up'
      : predictedPrice < currentPrice * 0.999
      ? 'down'
      : 'neutral';

  // ضمان أن الثقة بين 0 و 100
  confidence = Math.max(0, Math.min(100, confidence));

  return {
    price: Math.round(predictedPrice * 100) / 100,
    confidence: Math.round(confidence),
    direction,
    timeHorizon,
    reasons: reasons.length > 0 ? reasons : ['تحليل محايد'],
  };
}

/**
 * توليد نقاط التنبؤ للعرض في التشارت
 * يولد خط ديناميكي يظهر الارتفاعات والانخفاضات المتوقعة
 */
export function generatePredictionPoints(
  currentPrice: number,
  prediction: AIPredictionResult,
  numberOfPoints: number = 30
): Array<{ time: number; price: number; confidence: number }> {
  const points: Array<{ time: number; price: number; confidence: number }> = [];

  if (prediction.predictions.length === 0) {
    return points;
  }

  const now = Date.now();
  
  // الحد الأقصى للتنبؤ: أسبوع (10080 دقيقة)
  const maxTimeHorizon = Math.min(
    10080, // أسبوع كحد أقصى
    Math.max(...prediction.predictions.map((p) => p.timeHorizon), 1440) // على الأقل يوم
  );

  // حساب الاتجاه العام والتقلبات
  const overallTrend = prediction.overallDirection === 'up' ? 1 : prediction.overallDirection === 'down' ? -1 : 0;
  const volatilityFactor = 0.003; // 0.3% تقلب أساسي
  
  // توليد نقاط مع تذبذب طبيعي
  for (let i = 0; i <= numberOfPoints; i++) {
    const progress = i / numberOfPoints;
    const timeOffset = maxTimeHorizon * progress * 60 * 1000; // convert to ms
    const time = now + timeOffset;

    // حساب السعر الأساسي المتوقع بناءً على الاتجاه
    let basePredictedPrice = currentPrice;
    let avgConfidence = prediction.overallConfidence;

    // دمج التنبؤات المختلفة
    prediction.predictions.forEach((pred) => {
      const predTimeMs = pred.timeHorizon * 60 * 1000;
      const timeDiff = Math.abs(timeOffset - predTimeMs);
      const maxDiff = Math.max(predTimeMs, maxTimeHorizon * 60 * 1000);
      
      // وزن يعتمد على قرب الوقت من نقطة التنبؤ
      const weight = Math.max(0, 1 - timeDiff / maxDiff);
      
      if (weight > 0) {
        const priceDiff = pred.price - currentPrice;
        basePredictedPrice += priceDiff * weight * 0.5;
        avgConfidence = avgConfidence * 0.7 + pred.confidence * 0.3 * weight;
      }
    });

    // إضافة تذبذب واقعي (موجات صعود وهبوط)
    // استخدام دالة sin مع ترددات مختلفة لخلق نمط طبيعي
    const wave1 = Math.sin(progress * Math.PI * 4) * volatilityFactor * currentPrice * 0.5;
    const wave2 = Math.sin(progress * Math.PI * 8 + 1) * volatilityFactor * currentPrice * 0.3;
    const wave3 = Math.sin(progress * Math.PI * 2) * volatilityFactor * currentPrice * 0.7;
    
    // إضافة اتجاه تصاعدي/تنازلي تدريجي
    const trendComponent = overallTrend * progress * currentPrice * 0.008; // 0.8% تغير على كامل الفترة
    
    // دمج كل المكونات
    const dynamicPrice = basePredictedPrice + wave1 + wave2 + wave3 + trendComponent;
    
    // تقليل الثقة تدريجياً مع الوقت
    const confidenceDecay = 1 - (progress * 0.4); // تقليل 40% بنهاية الفترة
    const adjustedConfidence = avgConfidence * confidenceDecay;

    points.push({
      time,
      price: Math.round(dynamicPrice * 100) / 100,
      confidence: Math.max(20, Math.min(100, Math.round(adjustedConfidence))),
    });
  }

  return points;
}

