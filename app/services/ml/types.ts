/**
 * Machine Learning Types
 * أنواع البيانات لنظام Machine Learning
 */

import { Decision } from '../DecisionEngine';

/**
 * Feature Vector - الميزات المستخدمة للتنبؤ
 */
export interface FeatureVector {
  // Technical Features
  technical: {
    rsi: number;
    macd: number;
    macdSignal: number;
    sma20: number;
    sma50: number;
    ema12: number;
    ema26: number;
    bollingerUpper: number;
    bollingerLower: number;
    bollingerMiddle: number;
    volume: number;
    volatility: number;
    trend: number; // -1 to 1
    momentum: number;
  };
  
  // News Features
  news: {
    sentiment: number; // 0-100
    impact: number;
    newsCount: number;
    highImpactNewsCount: number;
    bullishCount: number;
    bearishCount: number;
    neutralCount: number;
  };
  
  // Market Features
  market: {
    pricePosition: number; // 0-1 (position in day's range)
    timeOfDay: number; // 0-1 (hour / 24)
    dayOfWeek: number; // 0-6
    marketVolatility: number;
    correlation: number;
  };
}

/**
 * Time Series Data Point
 */
export interface TimeSeriesData {
  timestamp: Date;
  price: number;
  volume: number;
  rsi?: number;
  macd?: number;
  sentiment?: number;
  impact?: number;
}

/**
 * Decision Record - سجل القرار في قاعدة البيانات
 */
export interface DecisionRecord {
  id: string;
  decision: Decision;
  features: FeatureVector;
  timeSequence: TimeSeriesData[]; // Last 60 candles for LSTM
  actualOutcome?: {
    priceChange: number;
    direction: 'up' | 'down' | 'neutral';
    timeToImpact: number; // minutes
    actualPrice: number;
  };
  accuracy?: {
    priceAccuracy: number; // percentage
    directionAccuracy: boolean;
    confidenceAccuracy: number; // how close was confidence to actual
    priceError: number; // absolute error
  };
  createdAt: Date;
  verifiedAt?: Date;
}

/**
 * Model Prediction Result
 */
export interface ModelPrediction {
  modelName: string;
  priceChange: number;
  direction: 'up' | 'down' | 'neutral';
  confidence: number; // 0-100
  features?: FeatureVector;
}

/**
 * Ensemble Prediction Result
 */
export interface EnsemblePrediction {
  predictions: ModelPrediction[];
  finalPriceChange: number;
  finalDirection: 'up' | 'down' | 'neutral';
  finalConfidence: number;
  weights: Record<string, number>; // Model weights
  timestamp: Date;
}

/**
 * Training Data
 */
export interface TrainingData {
  features: FeatureVector[];
  sequences: number[][][]; // [samples, timesteps, features] for LSTM
  targets: {
    priceChange: number[];
    direction: number[]; // 0: down, 1: neutral, 2: up
  };
}

/**
 * Model Metrics
 */
export interface ModelMetrics {
  modelName: string;
  mae: number; // Mean Absolute Error
  rmse: number; // Root Mean Squared Error
  mape: number; // Mean Absolute Percentage Error
  directionAccuracy: number; // 0-1
  precision: number;
  recall: number;
  f1Score: number;
  trainingTime: number; // milliseconds
}

/**
 * Model Configuration
 */
export interface ModelConfig {
  sequenceLength: number; // For LSTM
  featureCount: number;
  learningRate?: number;
  epochs?: number;
  batchSize?: number;
  validationSplit?: number;
}








