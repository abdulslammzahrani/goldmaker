/**
 * Model Trainer
 * مدرب النماذج
 * 
 * يدرب جميع النماذج على البيانات التاريخية
 */

import { getDecisionDatabase } from './DecisionDatabase';
import { getFeatureExtractor } from './FeatureExtractor';
import { getSequenceBuilder } from './SequenceBuilder';
import { EnsembleModel } from './EnsembleModel';
import { DecisionRecord, TrainingData, ModelMetrics } from './types';
import { CandleData } from '../DataIntegrationService';

export class ModelTrainer {
  private decisionDB = getDecisionDatabase();
  private featureExtractor = getFeatureExtractor();
  private sequenceBuilder = getSequenceBuilder(60);
  private ensembleModel: EnsembleModel;

  constructor() {
    this.ensembleModel = new EnsembleModel(60);
  }

  /**
   * تحضير بيانات التدريب
   */
  private prepareTrainingData(
    records: DecisionRecord[],
    historicalData?: CandleData[]
  ): {
    features: number[][];
    sequences: number[][][];
    targets: number[];
    directions: number[];
  } {
    const features: number[][] = [];
    const sequences: number[][][] = [];
    const targets: number[] = [];
    const directions: number[] = [];

    for (const record of records) {
      if (!record.actualOutcome) continue;

      // Extract features
      const featureArray = this.featureExtractor.featureVectorToArray(record.features);
      const normalized = this.featureExtractor.normalizeFeatures(featureArray);
      features.push(normalized);

      // Build sequence for LSTM
      if (record.timeSequence && record.timeSequence.length > 0) {
        const sequence = this.sequenceBuilder.timeSeriesToArray(record.timeSequence);
        const padded = this.sequenceBuilder.padSequence(sequence, 60);
        sequences.push(padded);
      } else if (historicalData) {
        // Try to build sequence from historical data
        const sequence = this.sequenceBuilder.buildTimeSeriesSequence(
          historicalData,
          historicalData.length - 1
        );
        const seqArray = this.sequenceBuilder.timeSeriesToArray(sequence);
        const padded = this.sequenceBuilder.padSequence(seqArray, 60);
        sequences.push(padded);
      }

      // Target: price change percentage
      const priceChange = record.actualOutcome.priceChange;
      targets.push(priceChange);

      // Direction: 0 = down, 1 = neutral, 2 = up
      let direction = 1;
      if (record.actualOutcome.direction === 'up') direction = 2;
      else if (record.actualOutcome.direction === 'down') direction = 0;
      directions.push(direction);
    }

    return { features, sequences, targets, directions };
  }

  /**
   * تقسيم البيانات
   */
  private splitData<T>(
    data: T[],
    trainRatio: number = 0.8,
    valRatio: number = 0.15
  ): {
    train: T[];
    validation: T[];
    test: T[];
  } {
    const trainEnd = Math.floor(data.length * trainRatio);
    const valEnd = trainEnd + Math.floor(data.length * valRatio);

    return {
      train: data.slice(0, trainEnd),
      validation: data.slice(trainEnd, valEnd),
      test: data.slice(valEnd),
    };
  }

  /**
   * تدريب النماذج
   */
  async train(
    minRecords: number = 100,
    historicalData?: CandleData[]
  ): Promise<{
    success: boolean;
    metrics: Record<string, ModelMetrics>;
    recordsUsed: number;
    error?: string;
  }> {
    try {
      // Get training data
      const records = await this.decisionDB.getTrainingData(minRecords);
      
      if (records.length < minRecords) {
        return {
          success: false,
          metrics: {},
          recordsUsed: records.length,
          error: `Not enough records: ${records.length} < ${minRecords}`,
        };
      }

      console.log(`Training with ${records.length} records...`);

      // Prepare training data
      const { features, sequences, targets } = this.prepareTrainingData(records, historicalData);

      if (features.length === 0 || sequences.length === 0) {
        return {
          success: false,
          metrics: {},
          recordsUsed: records.length,
          error: 'Failed to prepare training data',
        };
      }

      // Split data
      const { train: trainFeatures, validation: valFeatures } = this.splitData(features);
      const { train: trainSequences, validation: valSequences } = this.splitData(sequences);
      const { train: trainTargets, validation: valTargets } = this.splitData(targets);

      // Train ensemble model
      await this.ensembleModel.train(
        trainFeatures,
        trainSequences,
        trainTargets,
        {
          linear: { epochs: 100, learningRate: 0.01 },
          gradientBoosting: {},
          neuralNetwork: { epochs: 50, batchSize: 32, validationSplit: 0.2 },
          deepLearning: { epochs: 100, batchSize: 16, validationSplit: 0.15 },
        }
      );

      // Get metrics
      const metrics = this.ensembleModel.getMetrics();

      return {
        success: true,
        metrics,
        recordsUsed: records.length,
      };
    } catch (error) {
      console.error('Training failed:', error);
      return {
        success: false,
        metrics: {},
        recordsUsed: 0,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * الحصول على Ensemble Model
   */
  getEnsembleModel(): EnsembleModel {
    return this.ensembleModel;
  }

  /**
   * حفظ النماذج المدربة
   */
  async saveModels(): Promise<void> {
    try {
      const modelsData = await this.ensembleModel.save();
      
      // Save to IndexedDB
      await this.decisionDB['initialize']();
      const db = (this.decisionDB as any).db;
      
      if (db) {
        const transaction = db.transaction(['metrics'], 'readwrite');
        const store = transaction.objectStore('metrics');
        
        await new Promise<void>((resolve, reject) => {
          const request = store.put({
            id: 'ensemble_models',
            modelName: 'ensemble',
            timestamp: new Date(),
            data: modelsData,
          });
          
          request.onsuccess = () => resolve();
          request.onerror = () => reject(new Error('Failed to save models'));
        });
      }
    } catch (error) {
      console.error('Failed to save models:', error);
      throw error;
    }
  }

  /**
   * تحميل النماذج المدربة
   */
  async loadModels(featureCount: number, sequenceLength: number): Promise<boolean> {
    try {
      await this.decisionDB['initialize']();
      const db = (this.decisionDB as any).db;
      
      if (!db) return false;

      const transaction = db.transaction(['metrics'], 'readonly');
      const store = transaction.objectStore('metrics');
      
      const data = await new Promise<any>((resolve, reject) => {
        const request = store.get('ensemble_models');
        request.onsuccess = () => resolve(request.result?.data);
        request.onerror = () => reject(new Error('Failed to load models'));
      });

      if (data) {
        await this.ensembleModel.load(data, featureCount, sequenceLength);
        return true;
      }

      return false;
    } catch (error) {
      console.error('Failed to load models:', error);
      return false;
    }
  }
}

// Singleton instance
let modelTrainerInstance: ModelTrainer | null = null;

export function getModelTrainer(): ModelTrainer {
  if (!modelTrainerInstance) {
    modelTrainerInstance = new ModelTrainer();
  }
  return modelTrainerInstance;
}








