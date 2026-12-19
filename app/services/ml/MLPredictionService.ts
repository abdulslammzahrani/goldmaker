/**
 * ML Prediction Service
 * خدمة التنبؤ بالتعلم الآلي
 * 
 * يوحد جميع النماذج للتنبؤ بالأسعار
 */

import { getModelTrainer } from './ModelTrainer';
import { getFeatureExtractor } from './FeatureExtractor';
import { getSequenceBuilder } from './SequenceBuilder';
import { getDecisionDatabase } from './DecisionDatabase';
import { EnsemblePrediction, FeatureVector } from './types';
import { TechnicalIndicators } from '../TechnicalAnalysisService';
import { NewsAnalysisResult, NewsItem } from '../NewsAnalysisService';
import { CandleData } from '../DataIntegrationService';
import { DecisionInput } from '../DecisionEngine';

export class MLPredictionService {
  private modelTrainer = getModelTrainer();
  private featureExtractor = getFeatureExtractor();
  private sequenceBuilder = getSequenceBuilder(60);
  private decisionDB = getDecisionDatabase();

  /**
   * التنبؤ باستخدام ML
   */
  async predict(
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
  ): Promise<EnsemblePrediction | null> {
    try {
      const ensembleModel = this.modelTrainer.getEnsembleModel();

      // Extract features
      const features = this.featureExtractor.extractFeatures(
        currentPrice,
        technicalIndicators,
        newsAnalysis,
        marketData,
        historicalData
      );

      // Convert to array
      const featureArray = this.featureExtractor.featureVectorToArray(features);
      const normalizedFeatures = this.featureExtractor.normalizeFeatures(featureArray);

      // Build sequence for LSTM
      let sequence: number[][] | undefined;
      if (historicalData && historicalData.length >= 60) {
        const timeSequence = this.sequenceBuilder.buildTimeSeriesSequence(
          historicalData,
          historicalData.length - 1
        );
        sequence = this.sequenceBuilder.timeSeriesToArray(timeSequence);
        sequence = this.sequenceBuilder.padSequence(sequence, 60);
      }

      // Predict using ensemble
      const prediction = ensembleModel.predict(normalizedFeatures, sequence);

      return prediction;
    } catch (error) {
      console.error('ML Prediction failed:', error);
      return null;
    }
  }

  /**
   * حفظ قرار للتدريب لاحقاً
   */
  async saveDecisionForTraining(
    decision: any, // Decision type
    features: FeatureVector,
    timeSequence: any[], // TimeSeriesData[]
    historicalData?: CandleData[]
  ): Promise<void> {
    try {
      // Build time sequence if not provided
      let sequence = timeSequence;
      if (!sequence && historicalData) {
        sequence = this.sequenceBuilder.buildTimeSeriesSequence(
          historicalData,
          historicalData.length - 1
        );
      }

      await this.decisionDB.saveDecision(decision, features, sequence);
    } catch (error) {
      console.error('Failed to save decision for training:', error);
    }
  }

  /**
   * تحديث قرار بالنتيجة الفعلية
   */
  async updateDecisionOutcome(
    decisionId: string,
    actualPrice: number,
    predictedPrice: number,
    timeToImpact: number
  ): Promise<void> {
    try {
      const priceChange = (actualPrice - predictedPrice) / predictedPrice;
      
      let direction: 'up' | 'down' | 'neutral' = 'neutral';
      if (priceChange > 0.001) direction = 'up';
      else if (priceChange < -0.001) direction = 'down';

      const actualOutcome = {
        priceChange,
        direction,
        timeToImpact,
        actualPrice,
      };

      // Calculate accuracy
      const priceError = Math.abs(priceChange);
      const priceAccuracy = Math.max(0, 100 - (priceError * 10000));
      const directionAccuracy = direction !== 'neutral';
      const confidenceAccuracy = 50; // Placeholder

      const accuracy = {
        priceAccuracy,
        directionAccuracy: directionAccuracy,
        confidenceAccuracy,
        priceError,
      };

      await this.decisionDB.updateDecisionOutcome(decisionId, actualOutcome, accuracy);
    } catch (error) {
      console.error('Failed to update decision outcome:', error);
    }
  }

  /**
   * تدريب النماذج
   */
  async trainModels(
    minRecords: number = 100,
    historicalData?: CandleData[]
  ): Promise<{
    success: boolean;
    metrics: any;
    recordsUsed: number;
    error?: string;
  }> {
    return await this.modelTrainer.train(minRecords, historicalData);
  }

  /**
   * الحصول على إحصائيات قاعدة البيانات
   */
  async getDatabaseStats(): Promise<{
    total: number;
    withOutcomes: number;
  }> {
    return await this.decisionDB.getDecisionCount();
  }

  /**
   * التحقق من جاهزية النماذج
   */
  async isReady(): Promise<boolean> {
    try {
      const stats = await this.getDatabaseStats();
      return stats.withOutcomes >= 100; // Need at least 100 records with outcomes
    } catch {
      return false;
    }
  }
}

// Singleton instance
let mlPredictionServiceInstance: MLPredictionService | null = null;

export function getMLPredictionService(): MLPredictionService {
  if (!mlPredictionServiceInstance) {
    mlPredictionServiceInstance = new MLPredictionService();
  }
  return mlPredictionServiceInstance;
}








