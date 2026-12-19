# 🧠 Golden Sight AI - v3.0 - Hedge Fund Edition

<div align="center">

![Golden Sight AI](https://img.shields.io/badge/Golden_Sight-AI_v3.0-F5C518?style=for-the-badge)
![Edition](https://img.shields.io/badge/Edition-Hedge_Fund-7C4DFF?style=for-the-badge)
![Status](https://img.shields.io/badge/Status-Production-00E676?style=for-the-badge)

**الخوارزمية الذهبية للتنبؤ بأسعار الذهب**  
**The Golden Algorithm for Gold Price Prediction**

_Institutional-Grade Trading Intelligence System_

</div>

---

## 📖 فهرس المحتويات | Table of Contents

- [1. نظرة عامة | Overview](#1-نظرة-عامة--overview)
- [2. الهيكل الانسيابي | Sequential Flow](#2-الهيكل-الانسيابي--sequential-flow)
  - [المرحلة 0: طبقة التطبيع](#المرحلة-0-طبقة-التطبيع--normalization-layer)
  - [المرحلة 1: محرك نظام السوق](#المرحلة-1-محرك-نظام-السوق--macro-regime-filter)
  - [المرحلة 2: الذكاء اللغوي المالي](#المرحلة-2-الذكاء-اللغوي-المالي--finbert-sentiment)
  - [المرحلة 3: القناص الكمي](#المرحلة-3-القناص-الكمي--quantitative-trigger)
  - [المرحلة 4: صمام الأمان](#المرحلة-4-صمام-الأمان--correlation-kill-switch)
- [3. منطق الأوزان المتكيف | Adaptive Regimes](#3-منطق-الأوزان-المتكيف--adaptive-regimes)
- [4. البنية التحتية | Tech Stack](#4-البنية-التحتية--tech-stack)
- [5. مصفوفة القرار | Alpha Matrix](#5-مصفوفة-القرار--alpha-matrix-v30)
- [6. التكامل مع الخدمات | Integration](#6-التكامل-مع-الخدمات--integration)
- [7. أمثلة التنفيذ | Implementation](#7-أمثلة-التنفيذ--implementation)

---

## 1. نظرة عامة | Overview

### ما هي Golden Sight AI؟

**Golden Sight AI v3.0** هي خوارزمية تنبؤ متقدمة مصممة على مستوى صناديق التحوط المؤسسية. تجمع بين:

- **التحليل الكمي** (Quantitative Analysis)
- **الذكاء الاصطناعي للغة الطبيعية** (NLP/FinBERT)
- **البيانات الاقتصادية الكلية** (Macro Data)
- **إدارة المخاطر الديناميكية** (Dynamic Risk Management)

### الفرق عن الأنظمة التقليدية

| الميزة | الأنظمة التقليدية | Golden Sight AI v3.0 |
|--------|-------------------|----------------------|
| تطبيع البيانات | لا يوجد | Z-Score موحد |
| تحليل السيولة | لا يوجد | Net Liquidity + FSI |
| تحليل الأخبار | كلمات مفتاحية | FinBERT + فلتر الضجيج |
| مناطق السيولة | يدوي | Order Blocks آلي |
| إدارة المخاطر | ثابتة | Volatility Targeting |
| حماية الأزمات | لا يوجد | Correlation Kill Switch |

### مخطط المراحل الخمس

```mermaid
flowchart TD
    subgraph Phase0 [Phase 0: Normalization Layer]
        Input[Raw Data: Prices, Indicators, Volumes] --> ZScore[Z-Score Conversion]
        ZScore --> NormalizedData[Normalized Data Stream]
    end
    
    subgraph Phase1 [Phase 1: Macro-Regime Filter]
        NormalizedData --> NetLiq[Net Liquidity Calculator]
        NormalizedData --> ERP[Equity Risk Premium]
        NormalizedData --> FSI[Financial Stress Index]
        NetLiq --> RegimeClassifier[Regime Classifier]
        ERP --> RegimeClassifier
        FSI --> RegimeClassifier
        RegimeClassifier --> MarketRegime{Market Regime?}
    end
    
    subgraph Phase2 [Phase 2: FinBERT Sentiment]
        MarketRegime --> FinBERT[FinBERT NLP Model]
        FinBERT --> NoiseFilter[Signal-to-Noise Filter]
        NoiseFilter --> Velocity[News Velocity Tracker]
        Velocity --> SentimentScore[Sentiment Score]
    end
    
    subgraph Phase3 [Phase 3: Quantitative Trigger]
        SentimentScore --> OrderBlocks[Auto Order Blocks]
        SentimentScore --> VWAP[VWAP Bands]
        SentimentScore --> LVN[Low Volume Nodes]
        OrderBlocks --> TechnicalScore[Technical Score]
        VWAP --> TechnicalScore
        LVN --> TechnicalScore
    end
    
    subgraph Phase4 [Phase 4: Correlation Kill Switch]
        TechnicalScore --> RollingCorr[Rolling Correlation Monitor]
        RollingCorr --> KillSwitch{Correlation > 0.9?}
    end
    
    KillSwitch -->|Yes - Liquidity Crisis| Liquidate[LIQUIDATE ALL POSITIONS]
    KillSwitch -->|No - Normal| AlphaMatrix[Alpha Matrix v3.0]
    AlphaMatrix --> FinalDecision[Trade Signal + Position Size]
```

---

## 2. الهيكل الانسيابي | Sequential Flow

### المرحلة 0: طبقة التطبيع | Normalization Layer

> **الهدف**: توحيد لغة البيانات قبل المعالجة

#### المفهوم

تحويل جميع البيانات المدخلة (أسعار، مؤشرات، أحجام) إلى **Z-Scores** (انحرافات معيارية) لضمان مقارنة عادلة بين المتغيرات المختلفة.

#### المعادلة

```
Z-Score = (X - μ) / σ

حيث:
  X = القيمة الحالية
  μ = المتوسط (Mean)
  σ = الانحراف المعياري (Standard Deviation)
```

#### التنفيذ

```typescript
interface NormalizedData {
  price: number;        // Z-Score للسعر
  volume: number;       // Z-Score للحجم
  volatility: number;   // Z-Score للتقلب
  indicators: {
    rsi: number;        // Z-Score لـ RSI
    macd: number;       // Z-Score لـ MACD
    atr: number;        // Z-Score لـ ATR
  };
  timestamp: Date;
}

function calculateZScore(
  value: number,
  mean: number,
  stdDev: number
): number {
  if (stdDev === 0) return 0;
  return (value - mean) / stdDev;
}

function normalizeDataStream(
  rawData: RawMarketData,
  historicalStats: HistoricalStatistics
): NormalizedData {
  return {
    price: calculateZScore(
      rawData.price,
      historicalStats.priceMean,
      historicalStats.priceStdDev
    ),
    volume: calculateZScore(
      rawData.volume,
      historicalStats.volumeMean,
      historicalStats.volumeStdDev
    ),
    volatility: calculateZScore(
      rawData.atr,
      historicalStats.atrMean,
      historicalStats.atrStdDev
    ),
    indicators: {
      rsi: calculateZScore(rawData.rsi, 50, 20), // RSI centered at 50
      macd: calculateZScore(
        rawData.macd,
        historicalStats.macdMean,
        historicalStats.macdStdDev
      ),
      atr: calculateZScore(
        rawData.atr,
        historicalStats.atrMean,
        historicalStats.atrStdDev
      ),
    },
    timestamp: new Date(),
  };
}
```

#### تفسير Z-Score

| قيمة Z-Score | التفسير | الإجراء |
|--------------|---------|---------|
| > +2.0 | انحراف قوي للأعلى | إشارة شراء قوية |
| +0.5 to +2.0 | انحراف معتدل للأعلى | إشارة شراء |
| -0.5 to +0.5 | طبيعي/محايد | انتظار |
| -2.0 to -0.5 | انحراف معتدل للأسفل | إشارة بيع |
| < -2.0 | انحراف قوي للأسفل | إشارة بيع قوية |

---

### المرحلة 1: محرك نظام السوق | Macro-Regime Filter

> **الهدف**: تحديد البيئة الاقتصادية الحالية (تضخم / ركود / نمو)

#### المكونات الثلاثة

##### 1. سيولة الدولار الصافية (Net Liquidity)

```
Net Liquidity = Fed Balance Sheet + TGA - Reverse Repo

حيث:
  Fed Balance Sheet = ميزانية الاحتياطي الفيدرالي
  TGA = Treasury General Account (حساب الخزانة)
  Reverse Repo = عمليات إعادة الشراء العكسية
```

```typescript
interface NetLiquidityData {
  fedBalanceSheet: number;  // بالتريليون دولار
  tga: number;              // بالمليار دولار
  reverseRepo: number;      // بالمليار دولار
}

function calculateNetLiquidity(data: NetLiquidityData): number {
  // تحويل إلى وحدة موحدة (تريليون)
  const tgaInTrillions = data.tga / 1000;
  const rrpInTrillions = data.reverseRepo / 1000;
  
  return data.fedBalanceSheet + tgaInTrillions - rrpInTrillions;
}

// تفسير السيولة
function interpretLiquidity(netLiquidity: number, baseline: number): string {
  const change = ((netLiquidity - baseline) / baseline) * 100;
  
  if (change > 5) return 'EXPANDING';      // توسع - صعودي للذهب
  if (change < -5) return 'CONTRACTING';   // انكماش - هبوطي للذهب
  return 'STABLE';                          // مستقر
}
```

##### 2. علاوة مخاطر الأسهم (Equity Risk Premium)

```
ERP = Earnings Yield - Bond Yield
    = (E/P) - 10Y Treasury Yield

حيث:
  E/P = عائد الأرباح (معكوس P/E)
  10Y Treasury = عائد سندات الخزانة 10 سنوات
```

```typescript
interface ERPInput {
  spxPE: number;           // نسبة P/E لـ S&P 500
  treasury10Y: number;     // عائد سندات 10 سنوات (%)
}

function calculateERP(input: ERPInput): number {
  const earningsYield = (1 / input.spxPE) * 100; // تحويل إلى نسبة مئوية
  return earningsYield - input.treasury10Y;
}

// تفسير ERP
function interpretERP(erp: number): {
  riskAppetite: 'HIGH' | 'NEUTRAL' | 'LOW';
  goldBias: 'BULLISH' | 'NEUTRAL' | 'BEARISH';
} {
  if (erp > 4) {
    // علاوة مخاطر عالية = المستثمرون يطلبون تعويض عالي
    // = بيئة مخاطر = صعودي للذهب
    return { riskAppetite: 'LOW', goldBias: 'BULLISH' };
  }
  if (erp < 1) {
    // علاوة مخاطر منخفضة = الأسهم مفضلة
    // = بيئة نمو = هبوطي للذهب
    return { riskAppetite: 'HIGH', goldBias: 'BEARISH' };
  }
  return { riskAppetite: 'NEUTRAL', goldBias: 'NEUTRAL' };
}
```

##### 3. مؤشر الضغط المالي (Financial Stress Index - FSI)

```typescript
interface FSIComponents {
  creditSpreads: number;      // فروقات الائتمان
  vix: number;                // مؤشر التقلب
  tedSpread: number;          // TED Spread
  yieldCurveSlope: number;    // ميل منحنى العائد
}

function calculateFSI(components: FSIComponents): number {
  // وزن كل مكون
  const weights = {
    creditSpreads: 0.30,
    vix: 0.30,
    tedSpread: 0.20,
    yieldCurveSlope: 0.20,
  };
  
  // تطبيع كل مكون (0-100)
  const normalizedVIX = Math.min(100, (components.vix / 40) * 100);
  const normalizedTED = Math.min(100, (components.tedSpread / 2) * 100);
  const normalizedCredit = Math.min(100, (components.creditSpreads / 5) * 100);
  const normalizedYield = components.yieldCurveSlope < 0 
    ? Math.min(100, Math.abs(components.yieldCurveSlope) * 50)
    : 0;
  
  return (
    normalizedCredit * weights.creditSpreads +
    normalizedVIX * weights.vix +
    normalizedTED * weights.tedSpread +
    normalizedYield * weights.yieldCurveSlope
  );
}

// تحديد نظام السوق
type MarketRegime = 'EXPANSION' | 'INFLATION' | 'RECESSION' | 'DEFLATION';

function determineMarketRegime(
  netLiquidity: number,
  erp: number,
  fsi: number
): MarketRegime {
  if (fsi > 70) {
    // ضغط مالي عالي
    return erp > 3 ? 'RECESSION' : 'DEFLATION';
  }
  
  if (netLiquidity > 0 && erp < 2) {
    return 'EXPANSION';  // نمو
  }
  
  if (netLiquidity > 0 && erp >= 2) {
    return 'INFLATION';  // تضخم
  }
  
  return 'RECESSION';    // ركود
}
```

#### جدول أنظمة السوق وتأثيرها على الذهب

| النظام | Net Liquidity | ERP | FSI | تأثير الذهب |
|--------|---------------|-----|-----|-------------|
| **توسع (Expansion)** | ↑ | ↓ | ↓ | محايد/سلبي |
| **تضخم (Inflation)** | ↑ | ↑ | ↔ | صعودي قوي |
| **ركود (Recession)** | ↓ | ↑↑ | ↑ | صعودي (ملاذ آمن) |
| **انكماش (Deflation)** | ↓↓ | ↑ | ↑↑ | محايد/إيجابي |

---

### المرحلة 2: الذكاء اللغوي المالي | FinBERT Sentiment

> **الهدف**: تحليل الأخبار المالية بذكاء اصطناعي متخصص

#### المكونات الثلاثة

##### 1. نموذج FinBERT

```typescript
interface FinBERTAnalysis {
  sentiment: 'positive' | 'negative' | 'neutral';
  confidence: number;        // 0-1
  priceImpact: number;       // تأثير متوقع بالدولار
  category: string;          // fed | inflation | geopolitics | etc.
}

// محاكاة تحليل FinBERT (في الإنتاج: استدعاء API Python)
async function analyzeWithFinBERT(
  headline: string,
  content: string
): Promise<FinBERTAnalysis> {
  // الكلمات المفتاحية للذهب
  const bullishKeywords = [
    'inflation', 'uncertainty', 'crisis', 'safe haven',
    'rate cut', 'dovish', 'recession', 'geopolitical',
    'central bank buying', 'demand surge'
  ];
  
  const bearishKeywords = [
    'rate hike', 'hawkish', 'strong dollar', 'risk on',
    'stock rally', 'growth', 'optimism', 'recovery'
  ];
  
  const text = (headline + ' ' + content).toLowerCase();
  
  let bullishScore = 0;
  let bearishScore = 0;
  
  bullishKeywords.forEach(kw => {
    if (text.includes(kw)) bullishScore++;
  });
  
  bearishKeywords.forEach(kw => {
    if (text.includes(kw)) bearishScore++;
  });
  
  const netScore = bullishScore - bearishScore;
  
  return {
    sentiment: netScore > 0 ? 'positive' : netScore < 0 ? 'negative' : 'neutral',
    confidence: Math.min(1, Math.abs(netScore) / 5),
    priceImpact: netScore * 5, // تقدير أولي
    category: detectCategory(text),
  };
}
```

##### 2. فلتر الضجيج (Signal-to-Noise Filter)

```typescript
type NewsType = 'STRUCTURAL' | 'OPINION';

interface NewsClassification {
  type: NewsType;
  weight: number;        // 0-1، وزن في التحليل
  reasoning: string;
}

function classifyNewsSignal(
  headline: string,
  source: string,
  content: string
): NewsClassification {
  // مصادر موثوقة للأخبار الهيكلية
  const structuralSources = [
    'reuters', 'bloomberg', 'fed', 'ecb', 'boj',
    'world gold council', 'cftc', 'imf'
  ];
  
  // كلمات تدل على أخبار هيكلية
  const structuralIndicators = [
    'announces', 'decision', 'report', 'data',
    'purchases', 'reserves', 'policy', 'rate'
  ];
  
  // كلمات تدل على آراء
  const opinionIndicators = [
    'expects', 'believes', 'could', 'might',
    'analyst says', 'forecast', 'prediction'
  ];
  
  const sourceLower = source.toLowerCase();
  const textLower = (headline + ' ' + content).toLowerCase();
  
  // التحقق من المصدر
  const isStructuralSource = structuralSources.some(s => 
    sourceLower.includes(s)
  );
  
  // عد المؤشرات
  let structuralCount = 0;
  let opinionCount = 0;
  
  structuralIndicators.forEach(ind => {
    if (textLower.includes(ind)) structuralCount++;
  });
  
  opinionIndicators.forEach(ind => {
    if (textLower.includes(ind)) opinionCount++;
  });
  
  // تحديد النوع
  const isStructural = isStructuralSource || structuralCount > opinionCount;
  
  return {
    type: isStructural ? 'STRUCTURAL' : 'OPINION',
    weight: isStructural ? 1.0 : 0.3,
    reasoning: isStructural 
      ? 'خبر هيكلي من مصدر موثوق'
      : 'رأي أو توقع - وزن منخفض',
  };
}
```

##### 3. سرعة الخبر (News Velocity)

```typescript
interface NewsVelocity {
  mentionCount: number;      // عدد الذكر في 5 دقائق
  spreadRate: number;        // معدل الانتشار (ذكر/دقيقة)
  sourceCount: number;       // عدد المصادر
  isViral: boolean;
}

class NewsVelocityTracker {
  private newsBuffer: Map<string, { timestamp: number; sources: Set<string> }>;
  private readonly WINDOW_MS = 5 * 60 * 1000; // 5 دقائق
  
  constructor() {
    this.newsBuffer = new Map();
  }
  
  trackNews(newsId: string, source: string): void {
    const now = Date.now();
    
    if (!this.newsBuffer.has(newsId)) {
      this.newsBuffer.set(newsId, {
        timestamp: now,
        sources: new Set([source]),
      });
    } else {
      this.newsBuffer.get(newsId)!.sources.add(source);
    }
    
    // تنظيف الأخبار القديمة
    this.cleanOldNews();
  }
  
  getVelocity(newsId: string): NewsVelocity {
    const entry = this.newsBuffer.get(newsId);
    
    if (!entry) {
      return {
        mentionCount: 0,
        spreadRate: 0,
        sourceCount: 0,
        isViral: false,
      };
    }
    
    const elapsedMinutes = (Date.now() - entry.timestamp) / 60000;
    const sourceCount = entry.sources.size;
    const spreadRate = elapsedMinutes > 0 ? sourceCount / elapsedMinutes : sourceCount;
    
    return {
      mentionCount: sourceCount,
      spreadRate,
      sourceCount,
      isViral: spreadRate > 2 || sourceCount >= 5, // أكثر من 2 مصدر/دقيقة أو 5 مصادر
    };
  }
  
  private cleanOldNews(): void {
    const cutoff = Date.now() - this.WINDOW_MS;
    
    for (const [id, entry] of this.newsBuffer) {
      if (entry.timestamp < cutoff) {
        this.newsBuffer.delete(id);
      }
    }
  }
}
```

---

### المرحلة 3: القناص الكمي | Quantitative Trigger

> **الهدف**: تحديد نقاط الدخول المثالية بناءً على السيولة والسعر

#### المكونات الثلاثة

##### 1. مناطق السيولة الآلية (Auto Order Blocks)

```typescript
interface Candle {
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  timestamp: Date;
}

interface OrderBlock {
  type: 'BULLISH' | 'BEARISH';
  priceHigh: number;
  priceLow: number;
  strength: number;      // 0-100
  timestamp: Date;
  isValid: boolean;
}

function detectOrderBlocks(
  candles: Candle[],
  volumeThreshold: number = 1.5 // 150% من المتوسط
): OrderBlock[] {
  const orderBlocks: OrderBlock[] = [];
  const avgVolume = candles.reduce((sum, c) => sum + c.volume, 0) / candles.length;
  
  for (let i = 1; i < candles.length - 1; i++) {
    const prev = candles[i - 1];
    const curr = candles[i];
    const next = candles[i + 1];
    
    // شروط Order Block صعودي (Bullish Engulfing + High Volume)
    const isBullishEngulfing = 
      prev.close < prev.open &&                    // شمعة هبوطية سابقة
      curr.close > curr.open &&                    // شمعة صعودية حالية
      curr.close > prev.open &&                    // إغلاق فوق افتتاح السابقة
      curr.open < prev.close &&                    // افتتاح تحت إغلاق السابقة
      curr.volume > avgVolume * volumeThreshold;   // حجم عالي
    
    // شروط Order Block هبوطي (Bearish Engulfing + High Volume)
    const isBearishEngulfing = 
      prev.close > prev.open &&                    // شمعة صعودية سابقة
      curr.close < curr.open &&                    // شمعة هبوطية حالية
      curr.close < prev.open &&                    // إغلاق تحت افتتاح السابقة
      curr.open > prev.close &&                    // افتتاح فوق إغلاق السابقة
      curr.volume > avgVolume * volumeThreshold;   // حجم عالي
    
    if (isBullishEngulfing) {
      orderBlocks.push({
        type: 'BULLISH',
        priceHigh: Math.max(prev.high, curr.high),
        priceLow: Math.min(prev.low, curr.low),
        strength: Math.min(100, (curr.volume / avgVolume) * 50),
        timestamp: curr.timestamp,
        isValid: true,
      });
    }
    
    if (isBearishEngulfing) {
      orderBlocks.push({
        type: 'BEARISH',
        priceHigh: Math.max(prev.high, curr.high),
        priceLow: Math.min(prev.low, curr.low),
        strength: Math.min(100, (curr.volume / avgVolume) * 50),
        timestamp: curr.timestamp,
        isValid: true,
      });
    }
  }
  
  return orderBlocks;
}
```

##### 2. نطاقات القيمة (VWAP Bands)

```typescript
interface VWAPData {
  vwap: number;
  upperBand1: number;    // +1 SD
  upperBand2: number;    // +2 SD
  lowerBand1: number;    // -1 SD
  lowerBand2: number;    // -2 SD
  deviation: number;
}

function calculateVWAP(candles: Candle[]): VWAPData {
  let cumulativeTPV = 0;  // Typical Price × Volume
  let cumulativeVolume = 0;
  const tpvArray: number[] = [];
  
  candles.forEach(candle => {
    const typicalPrice = (candle.high + candle.low + candle.close) / 3;
    cumulativeTPV += typicalPrice * candle.volume;
    cumulativeVolume += candle.volume;
    tpvArray.push(typicalPrice);
  });
  
  const vwap = cumulativeTPV / cumulativeVolume;
  
  // حساب الانحراف المعياري
  const squaredDiffs = tpvArray.map(tp => Math.pow(tp - vwap, 2));
  const variance = squaredDiffs.reduce((sum, sq) => sum + sq, 0) / tpvArray.length;
  const stdDev = Math.sqrt(variance);
  
  return {
    vwap,
    upperBand1: vwap + stdDev,
    upperBand2: vwap + (2 * stdDev),
    lowerBand1: vwap - stdDev,
    lowerBand2: vwap - (2 * stdDev),
    deviation: stdDev,
  };
}

// إشارة Mean Reversion
function getVWAPSignal(
  currentPrice: number,
  vwapData: VWAPData
): { signal: 'BUY' | 'SELL' | 'HOLD'; strength: number } {
  if (currentPrice <= vwapData.lowerBand2) {
    // سعر منخفض جداً - فرصة شراء قوية
    return { signal: 'BUY', strength: 90 };
  }
  
  if (currentPrice <= vwapData.lowerBand1) {
    // سعر منخفض - فرصة شراء
    return { signal: 'BUY', strength: 70 };
  }
  
  if (currentPrice >= vwapData.upperBand2) {
    // سعر مرتفع جداً - فرصة بيع قوية
    return { signal: 'SELL', strength: 90 };
  }
  
  if (currentPrice >= vwapData.upperBand1) {
    // سعر مرتفع - فرصة بيع
    return { signal: 'SELL', strength: 70 };
  }
  
  return { signal: 'HOLD', strength: 0 };
}
```

##### 3. عقد الحجم المنخفض (Low Volume Nodes - LVN)

```typescript
interface VolumeNode {
  priceLevel: number;
  volume: number;
  type: 'HVN' | 'LVN';    // High/Low Volume Node
}

interface VolumeProfile {
  nodes: VolumeNode[];
  poc: number;            // Point of Control (أعلى حجم)
  valueAreaHigh: number;
  valueAreaLow: number;
}

function calculateVolumeProfile(
  candles: Candle[],
  priceBuckets: number = 50
): VolumeProfile {
  // تحديد نطاق السعر
  const minPrice = Math.min(...candles.map(c => c.low));
  const maxPrice = Math.max(...candles.map(c => c.high));
  const bucketSize = (maxPrice - minPrice) / priceBuckets;
  
  // إنشاء البروفايل
  const profile: Map<number, number> = new Map();
  
  for (let i = 0; i < priceBuckets; i++) {
    profile.set(minPrice + (i * bucketSize), 0);
  }
  
  // توزيع الحجم على البروفايل
  candles.forEach(candle => {
    const avgPrice = (candle.high + candle.low) / 2;
    const bucket = Math.floor((avgPrice - minPrice) / bucketSize) * bucketSize + minPrice;
    
    if (profile.has(bucket)) {
      profile.set(bucket, profile.get(bucket)! + candle.volume);
    }
  });
  
  // تحويل إلى nodes
  const volumes = Array.from(profile.values());
  const avgVolume = volumes.reduce((a, b) => a + b, 0) / volumes.length;
  
  const nodes: VolumeNode[] = Array.from(profile.entries()).map(([price, volume]) => ({
    priceLevel: price,
    volume,
    type: volume < avgVolume * 0.5 ? 'LVN' : 'HVN',
  }));
  
  // POC - أعلى نقطة حجم
  const poc = nodes.reduce((max, node) => 
    node.volume > max.volume ? node : max
  ).priceLevel;
  
  // Value Area (70% من الحجم)
  const sortedByVolume = [...nodes].sort((a, b) => b.volume - a.volume);
  const totalVolume = nodes.reduce((sum, n) => sum + n.volume, 0);
  let vaVolume = 0;
  const vaNodes: VolumeNode[] = [];
  
  for (const node of sortedByVolume) {
    vaNodes.push(node);
    vaVolume += node.volume;
    if (vaVolume >= totalVolume * 0.7) break;
  }
  
  const vaPrices = vaNodes.map(n => n.priceLevel);
  
  return {
    nodes,
    poc,
    valueAreaHigh: Math.max(...vaPrices),
    valueAreaLow: Math.min(...vaPrices),
  };
}

// تحديد مناطق التسارع السعري
function findAccelerationZones(
  currentPrice: number,
  volumeProfile: VolumeProfile
): { nearestLVN: number; expectedAcceleration: 'UP' | 'DOWN' | 'NONE' } {
  const lvnNodes = volumeProfile.nodes.filter(n => n.type === 'LVN');
  
  // أقرب LVN للسعر الحالي
  const nearestLVN = lvnNodes.reduce((nearest, node) => {
    const currentDist = Math.abs(node.priceLevel - currentPrice);
    const nearestDist = Math.abs(nearest.priceLevel - currentPrice);
    return currentDist < nearestDist ? node : nearest;
  }, lvnNodes[0]);
  
  if (!nearestLVN) {
    return { nearestLVN: currentPrice, expectedAcceleration: 'NONE' };
  }
  
  // إذا السعر يقترب من LVN، توقع تسارع
  const distance = Math.abs(nearestLVN.priceLevel - currentPrice);
  const threshold = (volumeProfile.valueAreaHigh - volumeProfile.valueAreaLow) * 0.05;
  
  if (distance < threshold) {
    // قريب من LVN - توقع تسارع
    return {
      nearestLVN: nearestLVN.priceLevel,
      expectedAcceleration: nearestLVN.priceLevel > currentPrice ? 'UP' : 'DOWN',
    };
  }
  
  return { nearestLVN: nearestLVN.priceLevel, expectedAcceleration: 'NONE' };
}
```

---

### المرحلة 4: صمام الأمان | Correlation Kill Switch

> **الهدف**: الحماية من أزمات السيولة الشاملة

#### المفهوم

مراقبة الارتباط اللحظي بين الأصول الرئيسية. عندما يقترب الارتباط من **+0.9** لجميع الأصول، هذا دليل على **أزمة سيولة** حيث يتم بيع كل شيء.

#### التنفيذ

```typescript
interface AssetReturns {
  crypto: number[];      // عوائد BTC
  stocks: number[];      // عوائد S&P 500
  gold: number[];        // عوائد XAU
  bonds: number[];       // عوائد سندات
}

interface CorrelationMatrix {
  cryptoStocks: number;
  cryptoGold: number;
  cryptoBonds: number;
  stocksGold: number;
  stocksBonds: number;
  goldBonds: number;
  averageCorrelation: number;
  isLiquidityCrisis: boolean;
}

function calculateRollingCorrelation(
  returns: AssetReturns,
  windowSize: number = 20
): CorrelationMatrix {
  // حساب الارتباط بين كل زوج
  const cryptoStocks = pearsonCorrelation(
    returns.crypto.slice(-windowSize),
    returns.stocks.slice(-windowSize)
  );
  
  const cryptoGold = pearsonCorrelation(
    returns.crypto.slice(-windowSize),
    returns.gold.slice(-windowSize)
  );
  
  const cryptoBonds = pearsonCorrelation(
    returns.crypto.slice(-windowSize),
    returns.bonds.slice(-windowSize)
  );
  
  const stocksGold = pearsonCorrelation(
    returns.stocks.slice(-windowSize),
    returns.gold.slice(-windowSize)
  );
  
  const stocksBonds = pearsonCorrelation(
    returns.stocks.slice(-windowSize),
    returns.bonds.slice(-windowSize)
  );
  
  const goldBonds = pearsonCorrelation(
    returns.gold.slice(-windowSize),
    returns.bonds.slice(-windowSize)
  );
  
  // متوسط الارتباط
  const correlations = [
    cryptoStocks, cryptoGold, cryptoBonds,
    stocksGold, stocksBonds, goldBonds
  ];
  
  const averageCorrelation = correlations.reduce((a, b) => a + b, 0) / correlations.length;
  
  // شرط الأزمة: الارتباط > 0.9 للأصول الخطرة
  const isLiquidityCrisis = 
    cryptoStocks > 0.9 && 
    stocksGold > 0.8 && 
    averageCorrelation > 0.7;
  
  return {
    cryptoStocks,
    cryptoGold,
    cryptoBonds,
    stocksGold,
    stocksBonds,
    goldBonds,
    averageCorrelation,
    isLiquidityCrisis,
  };
}

// حساب معامل ارتباط بيرسون
function pearsonCorrelation(x: number[], y: number[]): number {
  const n = Math.min(x.length, y.length);
  if (n < 2) return 0;
  
  const meanX = x.reduce((a, b) => a + b, 0) / n;
  const meanY = y.reduce((a, b) => a + b, 0) / n;
  
  let numerator = 0;
  let sumSqX = 0;
  let sumSqY = 0;
  
  for (let i = 0; i < n; i++) {
    const dx = x[i] - meanX;
    const dy = y[i] - meanY;
    numerator += dx * dy;
    sumSqX += dx * dx;
    sumSqY += dy * dy;
  }
  
  const denominator = Math.sqrt(sumSqX * sumSqY);
  if (denominator === 0) return 0;
  
  return numerator / denominator;
}

// مراقب الارتباط
class CorrelationMonitor {
  private readonly CRISIS_THRESHOLD = 0.9;
  private readonly WARNING_THRESHOLD = 0.75;
  
  checkKillSwitch(matrix: CorrelationMatrix): {
    action: 'LIQUIDATE' | 'WARNING' | 'NORMAL';
    message: string;
    messageAr: string;
  } {
    if (matrix.isLiquidityCrisis) {
      return {
        action: 'LIQUIDATE',
        message: '⚠️ LIQUIDITY CRISIS DETECTED - LIQUIDATE ALL POSITIONS',
        messageAr: '⚠️ تم اكتشاف أزمة سيولة - إغلاق جميع المراكز فوراً',
      };
    }
    
    if (matrix.averageCorrelation > this.WARNING_THRESHOLD) {
      return {
        action: 'WARNING',
        message: '⚡ High correlation detected - Reduce position sizes',
        messageAr: '⚡ ارتباط عالي - تقليل حجم المراكز',
      };
    }
    
    return {
      action: 'NORMAL',
      message: '✅ Normal market conditions',
      messageAr: '✅ ظروف السوق طبيعية',
    };
  }
}
```

---

## 3. منطق الأوزان المتكيف | Adaptive Regimes

### تحديد حجم الصفقة (Position Sizing) - Volatility Targeting

> **المبدأ**: بدلاً من الدخول بنسبة ثابتة، نستخدم استهداف التقلب

```typescript
interface VolatilityTargetingConfig {
  targetVolatility: number;     // التقلب المستهدف (مثلاً 15%)
  maxPositionSize: number;      // أقصى حجم (مثلاً 100%)
  minPositionSize: number;      // أدنى حجم (مثلاً 10%)
  lookbackPeriod: number;       // فترة ATR (مثلاً 14)
}

function calculatePositionSize(
  accountEquity: number,
  currentATR: number,
  averageATR: number,
  config: VolatilityTargetingConfig
): {
  positionSize: number;
  positionPercent: number;
  reasoning: string;
} {
  // نسبة التقلب الحالي للمتوسط
  const volatilityRatio = currentATR / averageATR;
  
  // حجم الصفقة المعدل
  // تقلب منخفض = حجم أكبر | تقلب مرتفع = حجم أصغر
  let adjustedPercent = config.targetVolatility / volatilityRatio;
  
  // تطبيق الحدود
  adjustedPercent = Math.max(
    config.minPositionSize,
    Math.min(config.maxPositionSize, adjustedPercent)
  );
  
  const positionSize = accountEquity * (adjustedPercent / 100);
  
  let reasoning = '';
  if (volatilityRatio < 0.8) {
    reasoning = 'تقلب منخفض - زيادة حجم الصفقة';
  } else if (volatilityRatio > 1.2) {
    reasoning = 'تقلب مرتفع - تقليل حجم الصفقة';
  } else {
    reasoning = 'تقلب طبيعي - حجم قياسي';
  }
  
  return {
    positionSize,
    positionPercent: adjustedPercent,
    reasoning,
  };
}
```

### أوضاع السوق (Market Regimes)

```typescript
type MarketMode = 'TRENDING' | 'MEAN_REVERSION' | 'PANIC';

interface RegimeWeights {
  macro: number;
  technical: number;
}

interface RegimeConfig {
  mode: MarketMode;
  weights: RegimeWeights;
  strategy: string;
  strategyAr: string;
}

function determineMarketMode(
  vix: number,
  trendStrength: number,  // ADX أو مقياس اتجاه آخر
  correlationMatrix: CorrelationMatrix
): RegimeConfig {
  // 1. وضع الذعر (Panic Mode)
  if (vix > 30 && correlationMatrix.averageCorrelation > 0.7) {
    return {
      mode: 'PANIC',
      weights: { macro: 0, technical: 0 },
      strategy: 'CASH IS KING - Exit all positions',
      strategyAr: 'الكاش هو الملك - الخروج من جميع المراكز',
    };
  }
  
  // 2. وضع الاتجاه (Trending Mode)
  if (trendStrength > 25) {  // ADX > 25 يعني اتجاه قوي
    return {
      mode: 'TRENDING',
      weights: { macro: 60, technical: 40 },
      strategy: 'Follow the trend with breakouts',
      strategyAr: 'اتباع الاتجاه مع الاختراقات',
    };
  }
  
  // 3. وضع التذبذب (Mean Reversion Mode)
  return {
    mode: 'MEAN_REVERSION',
    weights: { macro: 20, technical: 80 },
    strategy: 'Buy dips, sell rallies at VWAP bands',
    strategyAr: 'شراء القيعان وبيع القمم عند نطاقات VWAP',
  };
}
```

### جدول أوضاع السوق

| الوضع | شرط التفعيل | وزن الاقتصاد الكلي | وزن الفني | الاستراتيجية |
|-------|-------------|-------------------|-----------|--------------|
| **Trending** | ADX > 25 | 60% | 40% | الشراء مع الاختراقات |
| **Mean Reversion** | ADX < 25 | 20% | 80% | بيع القمم وشراء القيعان |
| **Panic** | VIX > 30 + ارتباط عالي | 0% | 0% | الكاش فقط |

---

## 4. البنية التحتية | Tech Stack

### الهندسة المعمارية (Microservices Architecture)

```
┌─────────────────────────────────────────────────────────────────┐
│                        GOLDEN SIGHT AI                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────┐    ┌─────────────┐    ┌─────────────┐         │
│  │   Python    │    │   Node.js   │    │   Redis     │         │
│  │  Core Logic │◄──►│  Execution  │◄──►│   Cache     │         │
│  │  + PyTorch  │    │  + TypeScript│    │             │         │
│  └─────────────┘    └─────────────┘    └─────────────┘         │
│        │                  │                  │                  │
│        │                  │                  │                  │
│        ▼                  ▼                  ▼                  │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                    TimescaleDB                           │   │
│  │              (OHLCV + Historical Data)                   │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
├─────────────────────────────────────────────────────────────────┤
│                      DATA FEEDS                                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌────────────┐  ┌────────────┐  ┌────────────┐  ┌──────────┐ │
│  │ Polygon.io │  │  FRED API  │  │  NewsAPI   │  │ FinBERT  │ │
│  │  (Prices)  │  │  (Macro)   │  │  (News)    │  │  (NLP)   │ │
│  │ WebSocket  │  │   REST     │  │   REST     │  │  Local   │ │
│  └────────────┘  └────────────┘  └────────────┘  └──────────┘ │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### التفاصيل التقنية

| المكون | التقنية | الوظيفة |
|--------|---------|---------|
| **Core Logic** | Python + Pandas + PyTorch | معالجة البيانات + NLP |
| **Execution Engine** | Node.js + TypeScript + WebSockets | التنفيذ السريع غير المتزامن |
| **Primary Database** | TimescaleDB | تخزين الشموع والبيانات التاريخية |
| **Cache Layer** | Redis | التخزين المؤقت للأسعار الحية (μs latency) |
| **Price Data** | Polygon.io WebSocket | بيانات الأسعار والحجم الحية |
| **Macro Data** | FRED API | بيانات البنك الفيدرالي (Z-Score) |
| **News Data** | NewsAPI + Twitter Firehose | الأخبار المفلترة |
| **NLP Engine** | FinBERT (Local) | تحليل المشاعر المالية |

### مخطط تدفق البيانات

```mermaid
sequenceDiagram
    participant PG as Polygon.io
    participant RD as Redis Cache
    participant TS as TimescaleDB
    participant PY as Python Core
    participant ND as Node.js
    participant UI as Frontend
    
    PG->>RD: Price WebSocket (live)
    RD->>PY: Price Update
    PY->>PY: Normalization (Z-Score)
    PY->>PY: Macro Regime Analysis
    PY->>PY: FinBERT Sentiment
    PY->>PY: Quantitative Triggers
    PY->>PY: Kill Switch Check
    PY->>TS: Store Analysis
    PY->>ND: Trade Signal
    ND->>UI: Update Dashboard
    ND->>ND: Execute Trade (if applicable)
```

---

## 5. مصفوفة القرار | Alpha Matrix v3.0

### جدول التصنيفات والإجراءات

| التصنيف | النتيجة (Score) | السياق الاقتصادي | إدارة الأموال | الإجراء |
|---------|-----------------|------------------|---------------|---------|
| **شراء مؤسسي (Strong Buy)** | > +2.0 Z-Score | توسع / نمو | Aggressive (Target high Vol) | دخول مع الزخم (Trend Following) |
| **شراء تقني (Dip Buy)** | +0.5 to +2.0 | محايد / تذبذب | Conservative (Target low Vol) | دخول عند دعم VWAP |
| **تسييل (Liquidation)** | ارتباط > 0.9 | أزمة سيولة | 0% (Cash) | إغلاق كافة المراكز فوراً |
| **بيع تقني (Rally Sell)** | -0.5 to -2.0 | محايد / تذبذب | Conservative | بيع عند مقاومة Order Block |
| **بيع مكشوف (Big Short)** | < -2.0 Z-Score | ركود / انكماش | Aggressive | بيع مع كسر القاع |

### التنفيذ

```typescript
type AlphaDecision = 
  | 'STRONG_BUY' 
  | 'DIP_BUY' 
  | 'LIQUIDATE' 
  | 'RALLY_SELL' 
  | 'BIG_SHORT'
  | 'HOLD';

interface AlphaMatrixInput {
  compositeZScore: number;
  correlationLevel: number;
  marketRegime: MarketRegime;
  vwapSignal: { signal: string; strength: number };
  orderBlocks: OrderBlock[];
}

interface AlphaMatrixOutput {
  decision: AlphaDecision;
  confidence: number;
  positionSizing: 'AGGRESSIVE' | 'CONSERVATIVE' | 'ZERO';
  action: string;
  actionAr: string;
}

function executeAlphaMatrix(input: AlphaMatrixInput): AlphaMatrixOutput {
  const { compositeZScore, correlationLevel, marketRegime, vwapSignal, orderBlocks } = input;
  
  // 1. فحص Kill Switch أولاً
  if (correlationLevel > 0.9) {
    return {
      decision: 'LIQUIDATE',
      confidence: 100,
      positionSizing: 'ZERO',
      action: 'Close all positions immediately - Liquidity Crisis',
      actionAr: 'إغلاق جميع المراكز فوراً - أزمة سيولة',
    };
  }
  
  // 2. شراء مؤسسي قوي
  if (compositeZScore > 2.0 && (marketRegime === 'EXPANSION' || marketRegime === 'INFLATION')) {
    return {
      decision: 'STRONG_BUY',
      confidence: Math.min(95, 70 + compositeZScore * 10),
      positionSizing: 'AGGRESSIVE',
      action: 'Enter with momentum - Trend Following',
      actionAr: 'دخول مع الزخم - اتباع الاتجاه',
    };
  }
  
  // 3. شراء تقني (Dip)
  if (compositeZScore >= 0.5 && compositeZScore <= 2.0) {
    const nearBullishOB = orderBlocks.find(ob => ob.type === 'BULLISH' && ob.isValid);
    
    return {
      decision: 'DIP_BUY',
      confidence: Math.min(85, 60 + compositeZScore * 10),
      positionSizing: 'CONSERVATIVE',
      action: 'Enter at VWAP support' + (nearBullishOB ? ' near Order Block' : ''),
      actionAr: 'دخول عند دعم VWAP' + (nearBullishOB ? ' قرب منطقة سيولة' : ''),
    };
  }
  
  // 4. بيع تقني (Rally)
  if (compositeZScore >= -2.0 && compositeZScore <= -0.5) {
    const nearBearishOB = orderBlocks.find(ob => ob.type === 'BEARISH' && ob.isValid);
    
    return {
      decision: 'RALLY_SELL',
      confidence: Math.min(85, 60 + Math.abs(compositeZScore) * 10),
      positionSizing: 'CONSERVATIVE',
      action: 'Sell at Order Block resistance',
      actionAr: 'بيع عند مقاومة منطقة السيولة',
    };
  }
  
  // 5. بيع مكشوف قوي
  if (compositeZScore < -2.0 && (marketRegime === 'RECESSION' || marketRegime === 'DEFLATION')) {
    return {
      decision: 'BIG_SHORT',
      confidence: Math.min(95, 70 + Math.abs(compositeZScore) * 10),
      positionSizing: 'AGGRESSIVE',
      action: 'Enter short with breakdown',
      actionAr: 'دخول بيع مع كسر القاع',
    };
  }
  
  // 6. الاحتفاظ
  return {
    decision: 'HOLD',
    confidence: 50,
    positionSizing: 'CONSERVATIVE',
    action: 'Wait for clearer signal',
    actionAr: 'انتظار إشارة أوضح',
  };
}
```

---

## 6. التكامل مع الخدمات | Integration

### الربط مع الخدمات الموجودة

يتكامل Golden Sight AI مع الخدمات الحالية في المشروع:

#### 1. DecisionEngine.ts

```typescript
// app/services/DecisionEngine.ts

import { executeAlphaMatrix, AlphaMatrixOutput } from './GoldenSightAI';

// إضافة Golden Sight AI كمصدر قرار
export class DecisionEngine {
  private goldenSightEnabled: boolean = true;
  
  async generateDecision(input: DecisionInput): Promise<Decision> {
    // ... الكود الحالي ...
    
    // إضافة تحليل Golden Sight AI
    if (this.goldenSightEnabled) {
      const gsaiOutput = await this.runGoldenSightAI(input);
      
      // دمج نتيجة GSAI مع القرار
      if (gsaiOutput.decision === 'LIQUIDATE') {
        // Kill Switch - تجاهل كل شيء آخر
        return this.createLiquidationDecision(gsaiOutput);
      }
      
      // تعديل الثقة بناءً على GSAI
      overallConfidence = (overallConfidence + gsaiOutput.confidence) / 2;
    }
    
    // ... باقي الكود ...
  }
}
```

#### 2. PricePredictionService.ts

```typescript
// app/services/PricePredictionService.ts

import { calculateCompositeZScore, getMarketRegime } from './GoldenSightAI';

export async function calculateAIPrediction(
  input: PredictionInput
): Promise<AIPredictionResult> {
  // ... الكود الحالي ...
  
  // إضافة Z-Score من Golden Sight AI
  const zScore = calculateCompositeZScore({
    price: input.currentPrice,
    volume: input.marketData?.volume,
    indicators: input.technicalIndicators,
  });
  
  // تعديل التنبؤ بناءً على Z-Score
  if (Math.abs(zScore) > 2) {
    // إشارة قوية - زيادة الثقة
    confidence = Math.min(95, confidence + 15);
  }
  
  // ... باقي الكود ...
}
```

#### 3. RecommendationEngine.ts

```typescript
// app/services/RecommendationEngine.ts

import { 
  executeAlphaMatrix, 
  calculatePositionSize,
  determineMarketMode 
} from './GoldenSightAI';

export function generateRecommendation(
  input: RecommendationInput
): AdvancedRecommendation {
  // ... الكود الحالي ...
  
  // استخدام Position Sizing من Golden Sight AI
  const positionInfo = calculatePositionSize(
    accountEquity,
    currentATR,
    averageATR,
    volatilityConfig
  );
  
  // تطبيق حجم الصفقة المحسوب
  recommendation.suggestedLotSize = positionInfo.positionSize;
  recommendation.positionReasoning = positionInfo.reasoning;
  
  // ... باقي الكود ...
}
```

---

## 7. أمثلة التنفيذ | Implementation

### مثال كامل: تشغيل Golden Sight AI

```typescript
// app/services/GoldenSightAI.ts

import { NewsVelocityTracker } from './NewsVelocity';
import { CorrelationMonitor } from './CorrelationMonitor';

export class GoldenSightAI {
  private newsVelocity: NewsVelocityTracker;
  private correlationMonitor: CorrelationMonitor;
  
  constructor() {
    this.newsVelocity = new NewsVelocityTracker();
    this.correlationMonitor = new CorrelationMonitor();
  }
  
  /**
   * تشغيل الخوارزمية الكاملة
   */
  async analyze(input: GoldenSightInput): Promise<GoldenSightOutput> {
    // المرحلة 0: التطبيع
    const normalizedData = this.normalizeData(input.rawData, input.historicalStats);
    
    // المرحلة 1: نظام السوق
    const regime = this.analyzeRegime(
      input.macroData.netLiquidity,
      input.macroData.erp,
      input.macroData.fsi
    );
    
    // المرحلة 2: تحليل الأخبار
    const sentimentScore = await this.analyzeSentiment(
      input.news,
      input.currentPrice
    );
    
    // المرحلة 3: المحفزات الكمية
    const technicalTriggers = this.analyzeQuantitative(
      input.candles,
      input.currentPrice
    );
    
    // المرحلة 4: فحص Kill Switch
    const correlationCheck = this.correlationMonitor.checkKillSwitch(
      input.assetReturns
    );
    
    if (correlationCheck.action === 'LIQUIDATE') {
      return {
        decision: 'LIQUIDATE',
        confidence: 100,
        urgency: 'IMMEDIATE',
        message: correlationCheck.message,
        messageAr: correlationCheck.messageAr,
      };
    }
    
    // حساب Z-Score المركب
    const compositeZScore = this.calculateCompositeZScore(
      normalizedData,
      sentimentScore,
      technicalTriggers
    );
    
    // تنفيذ Alpha Matrix
    const alphaResult = executeAlphaMatrix({
      compositeZScore,
      correlationLevel: input.correlationMatrix.averageCorrelation,
      marketRegime: regime,
      vwapSignal: technicalTriggers.vwapSignal,
      orderBlocks: technicalTriggers.orderBlocks,
    });
    
    // تحديد حجم الصفقة
    const marketMode = determineMarketMode(
      input.macroData.vix,
      input.trendStrength,
      input.correlationMatrix
    );
    
    const positionSize = calculatePositionSize(
      input.accountEquity,
      input.currentATR,
      input.averageATR,
      {
        targetVolatility: 15,
        maxPositionSize: 100,
        minPositionSize: 10,
        lookbackPeriod: 14,
      }
    );
    
    return {
      decision: alphaResult.decision,
      confidence: alphaResult.confidence,
      positionSize: positionSize.positionSize,
      positionPercent: positionSize.positionPercent,
      marketMode: marketMode.mode,
      weights: marketMode.weights,
      action: alphaResult.action,
      actionAr: alphaResult.actionAr,
      reasoning: {
        regime: regime,
        zScore: compositeZScore,
        sentiment: sentimentScore,
        technical: technicalTriggers,
      },
    };
  }
  
  // ... تنفيذ الدوال المساعدة ...
}
```

### مثال استخدام

```typescript
// استخدام في المكون
import { GoldenSightAI } from '@/services/GoldenSightAI';

async function runAnalysis() {
  const gsai = new GoldenSightAI();
  
  const result = await gsai.analyze({
    rawData: {
      price: 2687.45,
      volume: 125000,
      atr: 18.5,
      rsi: 62,
      macd: 3.2,
    },
    historicalStats: await fetchHistoricalStats(),
    macroData: {
      netLiquidity: 5.8,  // تريليون
      erp: 2.3,
      fsi: 35,
      vix: 18,
    },
    news: await fetchLatestNews(),
    candles: await fetchCandles('1H', 100),
    currentPrice: 2687.45,
    assetReturns: await fetchAssetReturns(),
    correlationMatrix: await calculateCorrelations(),
    accountEquity: 100000,
    currentATR: 18.5,
    averageATR: 15.2,
    trendStrength: 28,  // ADX
  });
  
  console.log('Golden Sight AI Result:', result);
  
  // التعامل مع النتيجة
  if (result.decision === 'LIQUIDATE') {
    await closeAllPositions();
  } else if (result.decision === 'STRONG_BUY') {
    await openPosition('BUY', result.positionSize);
  }
  // ... إلخ
}
```

---

## 📚 المراجع والموارد

### المصادر العلمية

1. **Z-Score Normalization**: Statistical Methods for Finance
2. **Net Liquidity Model**: Fed Balance Sheet Analysis
3. **FinBERT**: Financial Sentiment Analysis with BERT
4. **Order Blocks**: Institutional Trading Concepts
5. **VWAP Bands**: Volume-Weighted Technical Analysis
6. **Correlation Kill Switch**: Risk Management in Crises

### الأدوات المستخدمة

- [Polygon.io](https://polygon.io) - Market Data
- [FRED API](https://fred.stlouisfed.org) - Federal Reserve Data
- [FinBERT](https://github.com/ProsusAI/finBERT) - Financial NLP
- [TimescaleDB](https://www.timescale.com) - Time-series Database
- [Redis](https://redis.io) - In-memory Cache

---

<div align="center">

## 🏆 Golden Sight AI v3.0

**Institutional-Grade Trading Intelligence**

_Built for Hedge Fund Performance_

---

![Version](https://img.shields.io/badge/version-3.0.0-F5C518?style=flat-square)
![Status](https://img.shields.io/badge/status-production-00E676?style=flat-square)
![License](https://img.shields.io/badge/license-proprietary-7C4DFF?style=flat-square)

</div>
















