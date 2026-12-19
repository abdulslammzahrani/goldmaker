/**
 * Sequence Builder
 * بناء Sequences للـ LSTM/Deep Learning
 * 
 * تحويل البيانات الزمنية إلى sequences للتدريب على LSTM
 */

import { TimeSeriesData, FeatureVector } from './types';
import { CandleData } from '../DataIntegrationService';
import { TechnicalIndicators } from '../TechnicalAnalysisService';
import { getFeatureExtractor } from './FeatureExtractor';

export class SequenceBuilder {
  private sequenceLength: number = 60; // 60 timesteps (candles)

  constructor(sequenceLength: number = 60) {
    this.sequenceLength = sequenceLength;
  }

  /**
   * بناء time series sequence من البيانات التاريخية
   */
  buildTimeSeriesSequence(
    historicalData: CandleData[],
    currentIndex: number
  ): TimeSeriesData[] {
    const sequence: TimeSeriesData[] = [];
    const startIndex = Math.max(0, currentIndex - this.sequenceLength);
    const endIndex = currentIndex;

    for (let i = startIndex; i < endIndex; i++) {
      if (i < historicalData.length) {
        const candle = historicalData[i];
        sequence.push({
          timestamp: new Date(candle.time),
          price: candle.close,
          volume: candle.volume,
        });
      }
    }

    // Pad with last value if sequence is too short
    while (sequence.length < this.sequenceLength && sequence.length > 0) {
      sequence.unshift(sequence[0]);
    }

    return sequence;
  }

  /**
   * بناء feature sequence للـ LSTM
   * Returns: [samples, timesteps, features]
   */
  buildFeatureSequence(
    historicalData: CandleData[],
    currentIndex: number,
    technicalIndicatorsHistory?: TechnicalIndicators[],
    newsHistory?: Array<{
      sentiment: number;
      impact: number;
    }>
  ): number[][][] {
    const sequence: number[][] = [];
    const startIndex = Math.max(0, currentIndex - this.sequenceLength);
    const endIndex = currentIndex;

    const featureExtractor = getFeatureExtractor();

    for (let i = startIndex; i < endIndex; i++) {
      if (i < historicalData.length) {
        const candle = historicalData[i];
        const technical = technicalIndicatorsHistory?.[i - startIndex];
        const news = newsHistory?.[i - startIndex];

        // Build feature vector for this timestep
        const technicalAny = technical as unknown as Record<string, any>;
        const rsiValue = technicalAny?.rsi;
        const features: FeatureVector = {
          technical: {
            rsi: typeof rsiValue === 'number' ? rsiValue : rsiValue?.value || 50,
            macd: technical?.macd?.macd || 0,
            macdSignal: technical?.macd?.signal || 0,
            sma20: technical?.sma?.sma20 || candle.close,
            sma50: technical?.sma?.sma50 || candle.close,
            ema12: technical?.ema?.ema12 || candle.close,
            ema26: technical?.ema?.ema26 || candle.close,
            bollingerUpper: technical?.bollingerBands?.upper || candle.close * 1.02,
            bollingerLower: technical?.bollingerBands?.lower || candle.close * 0.98,
            bollingerMiddle: technical?.bollingerBands?.middle || candle.close,
            volume: candle.volume,
            volatility: technicalAny?.volatility || 0.02,
            trend: technical?.trend === 'bullish' ? 0.5 : technical?.trend === 'bearish' ? -0.5 : 0,
            momentum: technicalAny?.momentum || 0,
          },
          news: {
            sentiment: news?.sentiment || 50,
            impact: news?.impact || 0,
            newsCount: 0,
            highImpactNewsCount: 0,
            bullishCount: 0,
            bearishCount: 0,
            neutralCount: 0,
          },
          market: {
            pricePosition: 0.5,
            timeOfDay: new Date(candle.time).getHours() / 24,
            dayOfWeek: new Date(candle.time).getDay() / 6,
            marketVolatility: technicalAny?.volatility || 0.02,
            correlation: 0,
          },
        };

        // Convert to array and normalize
        const featureArray = featureExtractor.featureVectorToArray(features);
        const normalized = featureExtractor.normalizeFeatures(featureArray);
        sequence.push(normalized);
      }
    }

    // Pad sequence if too short
    if (sequence.length > 0 && sequence.length < this.sequenceLength) {
      const lastFeatures = sequence[sequence.length - 1];
      while (sequence.length < this.sequenceLength) {
        sequence.unshift([...lastFeatures]);
      }
    }

    // Return as 3D array: [1, timesteps, features]
    return [sequence];
  }

  /**
   * بناء sequences متعددة للتدريب
   */
  buildTrainingSequences(
    historicalData: CandleData[],
    windowSize: number = this.sequenceLength
  ): {
    sequences: number[][][];
    targets: {
      priceChange: number[];
      direction: number[];
    };
  } {
    const sequences: number[][][] = [];
    const priceChanges: number[] = [];
    const directions: number[] = [];

    // Slide window through historical data
    for (let i = windowSize; i < historicalData.length; i++) {
      const sequence = this.buildFeatureSequence(historicalData, i);
      if (sequence[0].length === windowSize) {
        sequences.push(sequence[0].map(s => [...s])); // Deep copy

        // Calculate target (price change in next period)
        const currentPrice = historicalData[i].close;
        const futurePrice = i + 1 < historicalData.length
          ? historicalData[i + 1].close
          : currentPrice;

        const priceChange = (futurePrice - currentPrice) / currentPrice;
        priceChanges.push(priceChange);

        // Direction: 0 = down, 1 = neutral, 2 = up
        let direction = 1; // neutral
        if (priceChange > 0.001) direction = 2; // up
        else if (priceChange < -0.001) direction = 0; // down
        directions.push(direction);
      }
    }

    return {
      sequences: sequences, // Already has correct shape [samples, sequenceLength, features]
      targets: {
        priceChange: priceChanges,
        direction: directions,
      },
    };
  }

  /**
   * تحويل TimeSeriesData إلى مصفوفة للـ LSTM
   */
  timeSeriesToArray(sequence: TimeSeriesData[]): number[][] {
    return sequence.map(point => [
      point.price,
      Math.log(point.volume + 1) / 20, // Normalized volume
      (point.rsi || 50) / 100, // Normalized RSI
      (point.macd || 0) / 100, // Normalized MACD
      (point.sentiment || 50) / 100, // Normalized sentiment
      (point.impact || 0) / 100, // Normalized impact
    ]);
  }

  /**
   * Pad sequence to fixed length
   */
  padSequence(sequence: number[][], targetLength: number): number[][] {
    if (sequence.length >= targetLength) {
      return sequence.slice(-targetLength);
    }

    const padded = [...sequence];
    const lastValue = sequence.length > 0 ? sequence[sequence.length - 1] : new Array(sequence[0]?.length || 6).fill(0);

    while (padded.length < targetLength) {
      padded.unshift([...lastValue]);
    }

    return padded;
  }
}

// Singleton instance
let sequenceBuilderInstance: SequenceBuilder | null = null;

export function getSequenceBuilder(sequenceLength: number = 60): SequenceBuilder {
  if (!sequenceBuilderInstance || sequenceBuilderInstance['sequenceLength'] !== sequenceLength) {
    sequenceBuilderInstance = new SequenceBuilder(sequenceLength);
  }
  return sequenceBuilderInstance;
}

