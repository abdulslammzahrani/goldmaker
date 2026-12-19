/**
 * Feature Extractor
 * مستخرج الميزات للتعلم الآلي
 * 
 * استخراج الميزات من البيانات الحالية للاستخدام في النماذج
 */

import { TechnicalIndicators } from '../TechnicalAnalysisService';
import { NewsAnalysisResult, NewsItem } from '../NewsAnalysisService';
import { DecisionInput } from '../DecisionEngine';
import { FeatureVector, TimeSeriesData } from './types';
import { CandleData } from '../DataIntegrationService';

export class FeatureExtractor {
  /**
   * استخراج الميزات من البيانات الحالية
   */
  extractFeatures(
    currentPrice: number,
    technicalIndicators?: TechnicalIndicators,
    newsAnalysis?: {
      averageSentiment: number;
      totalImpact: number;
      highImpactNews: NewsItem[];
      analysisResults?: Map<string, NewsAnalysisResult>;
    },
    marketData?: {
      volatility?: number;
      volume?: number;
      trend?: 'bullish' | 'bearish' | 'neutral';
    },
    historicalData?: CandleData[]
  ): FeatureVector {
    // Technical Features
    const technical = this.extractTechnicalFeatures(
      currentPrice,
      technicalIndicators,
      marketData
    );

    // News Features
    const news = this.extractNewsFeatures(newsAnalysis);

    // Market Features
    const market = this.extractMarketFeatures(
      currentPrice,
      historicalData,
      marketData
    );

    return {
      technical,
      news,
      market,
    };
  }

  /**
   * استخراج الميزات الفنية
   */
  private extractTechnicalFeatures(
    currentPrice: number,
    technicalIndicators?: TechnicalIndicators,
    marketData?: {
      volatility?: number;
      volume?: number;
      trend?: 'bullish' | 'bearish' | 'neutral';
    }
  ): FeatureVector['technical'] {
    const defaultValues = {
      rsi: 50,
      macd: 0,
      macdSignal: 0,
      sma20: currentPrice,
      sma50: currentPrice,
      ema12: currentPrice,
      ema26: currentPrice,
      bollingerUpper: currentPrice * 1.02,
      bollingerLower: currentPrice * 0.98,
      bollingerMiddle: currentPrice,
      volume: 0,
      volatility: 0.02,
      trend: 0,
      momentum: 0,
    };

    if (!technicalIndicators) {
      return defaultValues;
    }

    // RSI - can be number or object with value
    const rsiValue = technicalIndicators.rsi;
    const rsi = typeof rsiValue === 'number' ? rsiValue : (rsiValue as { value?: number })?.value || 50;

    // MACD
    const macd = technicalIndicators.macd?.macd || 0;
    const macdSignal = technicalIndicators.macd?.signal || 0;

    // Moving Averages
    const sma20 = technicalIndicators.sma?.sma20 || currentPrice;
    const sma50 = technicalIndicators.sma?.sma50 || currentPrice;
    const ema12 = technicalIndicators.ema?.ema12 || currentPrice;
    const ema26 = technicalIndicators.ema?.ema26 || currentPrice;

    // Bollinger Bands
    const bollinger = technicalIndicators.bollingerBands;
    const bollingerUpper = bollinger?.upper || currentPrice * 1.02;
    const bollingerLower = bollinger?.lower || currentPrice * 0.98;
    const bollingerMiddle = bollinger?.middle || currentPrice;

    // Volume
    const volume = marketData?.volume || 0;

    // Volatility
    const volatility = marketData?.volatility || (technicalIndicators as unknown as Record<string, number>)?.volatility || 0.02;

    // Trend (-1 to 1)
    let trend = 0;
    if (technicalIndicators.trend === 'bullish') {
      trend = 0.5;
    } else if (technicalIndicators.trend === 'bearish') {
      trend = -0.5;
    }
    // Adjust based on price vs moving averages
    if (currentPrice > sma20) trend += 0.2;
    if (currentPrice > sma50) trend += 0.3;
    trend = Math.max(-1, Math.min(1, trend));

    // Momentum (price change rate)
    const momentum = (technicalIndicators as unknown as Record<string, number>)?.momentum || 0;

    return {
      rsi,
      macd,
      macdSignal,
      sma20,
      sma50,
      ema12,
      ema26,
      bollingerUpper,
      bollingerLower,
      bollingerMiddle,
      volume,
      volatility,
      trend,
      momentum,
    };
  }

  /**
   * استخراج ميزات الأخبار
   */
  private extractNewsFeatures(
    newsAnalysis?: {
      averageSentiment: number;
      totalImpact: number;
      highImpactNews: NewsItem[];
      analysisResults?: Map<string, NewsAnalysisResult>;
    }
  ): FeatureVector['news'] {
    if (!newsAnalysis) {
      return {
        sentiment: 50,
        impact: 0,
        newsCount: 0,
        highImpactNewsCount: 0,
        bullishCount: 0,
        bearishCount: 0,
        neutralCount: 0,
      };
    }

    const sentiment = newsAnalysis.averageSentiment;
    const impact = newsAnalysis.totalImpact;
    const highImpactNewsCount = newsAnalysis.highImpactNews.length;

    // Count sentiment breakdown
    let bullishCount = 0;
    let bearishCount = 0;
    let neutralCount = 0;

    if (newsAnalysis.analysisResults) {
      newsAnalysis.analysisResults.forEach((result) => {
        // Use sentimentScore to determine sentiment category
        if (result.sentimentScore > 60) bullishCount++;
        else if (result.sentimentScore < 40) bearishCount++;
        else neutralCount++;
      });
    } else {
      // Estimate from average sentiment
      if (sentiment > 60) bullishCount = highImpactNewsCount;
      else if (sentiment < 40) bearishCount = highImpactNewsCount;
      else neutralCount = highImpactNewsCount;
    }

    const newsCount = bullishCount + bearishCount + neutralCount;

    return {
      sentiment,
      impact,
      newsCount,
      highImpactNewsCount,
      bullishCount,
      bearishCount,
      neutralCount,
    };
  }

  /**
   * استخراج ميزات السوق
   */
  private extractMarketFeatures(
    currentPrice: number,
    historicalData?: CandleData[],
    marketData?: {
      volatility?: number;
      volume?: number;
      trend?: 'bullish' | 'bearish' | 'neutral';
    }
  ): FeatureVector['market'] {
    // Price position in day's range (0-1)
    let pricePosition = 0.5;
    if (historicalData && historicalData.length > 0) {
      const todayData = historicalData.slice(-24); // Last 24 hours
      if (todayData.length > 0) {
        const highs = todayData.map(d => d.high);
        const lows = todayData.map(d => d.low);
        const dayHigh = Math.max(...highs);
        const dayLow = Math.min(...lows);
        if (dayHigh !== dayLow) {
          pricePosition = (currentPrice - dayLow) / (dayHigh - dayLow);
        }
      }
    }

    // Time of day (0-1)
    const now = new Date();
    const timeOfDay = now.getHours() / 24;

    // Day of week (0-6)
    const dayOfWeek = now.getDay();

    // Market volatility
    const marketVolatility = marketData?.volatility || 0.02;

    // Correlation (placeholder - would need more data)
    const correlation = 0;

    return {
      pricePosition,
      timeOfDay,
      dayOfWeek,
      marketVolatility,
      correlation,
    };
  }

  /**
   * تحويل FeatureVector إلى مصفوفة للاستخدام في النماذج
   */
  featureVectorToArray(features: FeatureVector): number[] {
    const {
      technical,
      news,
      market,
    } = features;

    return [
      // Technical (14 features)
      technical.rsi / 100, // Normalize to 0-1
      technical.macd,
      technical.macdSignal,
      technical.sma20,
      technical.sma50,
      technical.ema12,
      technical.ema26,
      technical.bollingerUpper,
      technical.bollingerLower,
      technical.bollingerMiddle,
      Math.log(technical.volume + 1) / 20, // Log normalize volume
      technical.volatility,
      technical.trend,
      technical.momentum,
      // News (7 features)
      news.sentiment / 100,
      news.impact / 100, // Normalize impact
      news.newsCount / 20, // Normalize count
      news.highImpactNewsCount / 10,
      news.bullishCount / 20,
      news.bearishCount / 20,
      news.neutralCount / 20,
      // Market (5 features)
      market.pricePosition,
      market.timeOfDay,
      market.dayOfWeek / 6,
      market.marketVolatility,
      market.correlation,
    ];
  }

  /**
   * Normalize features array
   */
  normalizeFeatures(features: number[]): number[] {
    // Simple min-max normalization (assuming features are already in reasonable ranges)
    // In production, use saved min/max values from training data
    return features.map(f => {
      // Clamp to [-1, 1] range
      return Math.max(-1, Math.min(1, f));
    });
  }
}

// Singleton instance
let featureExtractorInstance: FeatureExtractor | null = null;

export function getFeatureExtractor(): FeatureExtractor {
  if (!featureExtractorInstance) {
    featureExtractorInstance = new FeatureExtractor();
  }
  return featureExtractorInstance;
}

