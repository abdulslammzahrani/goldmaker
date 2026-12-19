/**
 * Ensemble Model
 * النموذج التجميعي
 * 
 * يجمع بين عدة نماذج لتحسين الدقة
 */

import { LinearRegressionModel } from './LinearRegressionModel';
import { GradientBoostingModel } from './GradientBoostingModel';
import { NeuralNetworkModel } from './NeuralNetworkModel';
import { DeepLearningModel } from './DeepLearningModel';
import { ModelPrediction, EnsemblePrediction, ModelMetrics } from './types';

export class EnsembleModel {
  private linearModel: LinearRegressionModel;
  private gradientBoostingModel: GradientBoostingModel;
  private neuralNetworkModel: NeuralNetworkModel;
  private deepLearningModel: DeepLearningModel;

  // Model weights (dynamic, based on performance)
  private weights: Record<string, number> = {
    LinearRegression: 0.1,
    GradientBoosting: 0.2,
    NeuralNetwork: 0.3,
    DeepLearning_LSTM: 0.4, // Highest weight for time series
  };

  // Model metrics (for weight adjustment)
  private metrics: Record<string, ModelMetrics> = {};

  constructor(sequenceLength: number = 60) {
    this.linearModel = new LinearRegressionModel();
    this.gradientBoostingModel = new GradientBoostingModel();
    this.neuralNetworkModel = new NeuralNetworkModel();
    this.deepLearningModel = new DeepLearningModel(sequenceLength);
  }

  /**
   * تدريب جميع النماذج
   */
  async train(
    features: number[][],
    sequences: number[][][],
    targets: number[],
    config?: {
      linear?: any;
      gradientBoosting?: any;
      neuralNetwork?: any;
      deepLearning?: any;
    }
  ): Promise<void> {
    console.log('Training ensemble models...');

    // Train Linear Regression
    try {
      console.log('Training Linear Regression...');
      this.linearModel.train(features, targets, config?.linear);
      const linearMetrics = this.linearModel.evaluate(features, targets);
      this.metrics.LinearRegression = {
        modelName: 'LinearRegression',
        ...linearMetrics,
        directionAccuracy: 0,
        precision: 0,
        recall: 0,
        f1Score: 0,
        trainingTime: 0,
      };
      console.log('Linear Regression trained');
    } catch (error) {
      console.error('Linear Regression training failed:', error);
    }

    // Train Gradient Boosting
    try {
      console.log('Training Gradient Boosting...');
      this.gradientBoostingModel.train(features, targets);
      const gbMetrics = this.gradientBoostingModel.evaluate(features, targets);
      this.metrics.GradientBoosting = {
        modelName: 'GradientBoosting',
        ...gbMetrics,
        directionAccuracy: 0,
        precision: 0,
        recall: 0,
        f1Score: 0,
        trainingTime: 0,
      };
      console.log('Gradient Boosting trained');
    } catch (error) {
      console.error('Gradient Boosting training failed:', error);
    }

    // Train Neural Network
    try {
      console.log('Training Neural Network...');
      const startTime = Date.now();
      await this.neuralNetworkModel.train(features, targets, config?.neuralNetwork);
      const trainingTime = Date.now() - startTime;
      const nnMetrics = await this.neuralNetworkModel.evaluate(features, targets);
      this.metrics.NeuralNetwork = {
        modelName: 'NeuralNetwork',
        ...nnMetrics,
        directionAccuracy: 0,
        precision: 0,
        recall: 0,
        f1Score: 0,
        trainingTime,
      };
      console.log('Neural Network trained');
    } catch (error) {
      console.error('Neural Network training failed:', error);
    }

    // Train Deep Learning (LSTM)
    try {
      console.log('Training Deep Learning (LSTM)...');
      const startTime = Date.now();
      await this.deepLearningModel.train(sequences, targets, config?.deepLearning);
      const trainingTime = Date.now() - startTime;
      const dlMetrics = await this.deepLearningModel.evaluate(sequences, targets);
      this.metrics.DeepLearning_LSTM = {
        modelName: 'DeepLearning_LSTM',
        ...dlMetrics,
        directionAccuracy: 0,
        precision: 0,
        recall: 0,
        f1Score: 0,
        trainingTime,
      };
      console.log('Deep Learning (LSTM) trained');
    } catch (error) {
      console.error('Deep Learning training failed:', error);
    }

    // Update weights based on performance
    this.updateWeights();
  }

  /**
   * تحديث الأوزان بناءً على الأداء
   */
  private updateWeights(): void {
    const modelNames = Object.keys(this.metrics);
    if (modelNames.length === 0) return;

    // Calculate inverse RMSE as performance metric (lower RMSE = better)
    const performances: Record<string, number> = {};
    let totalInverseRMSE = 0;

    for (const name of modelNames) {
      const rmse = this.metrics[name].rmse;
      if (rmse > 0) {
        const inverseRMSE = 1 / rmse;
        performances[name] = inverseRMSE;
        totalInverseRMSE += inverseRMSE;
      }
    }

    // Normalize weights
    if (totalInverseRMSE > 0) {
      for (const name of modelNames) {
        if (performances[name]) {
          this.weights[name] = performances[name] / totalInverseRMSE;
        }
      }
    }

    console.log('Updated model weights:', this.weights);
  }

  /**
   * التنبؤ باستخدام Ensemble
   */
  predict(features: number[], sequence?: number[][]): EnsemblePrediction {
    const predictions: ModelPrediction[] = [];

    // Get predictions from all models
    try {
      const linearPred = this.linearModel.predict(features);
      predictions.push(linearPred);
    } catch (error) {
      console.warn('Linear Regression prediction failed:', error);
    }

    try {
      const gbPred = this.gradientBoostingModel.predict(features);
      predictions.push(gbPred);
    } catch (error) {
      console.warn('Gradient Boosting prediction failed:', error);
    }

    try {
      const nnPred = this.neuralNetworkModel.predict(features);
      predictions.push(nnPred);
    } catch (error) {
      console.warn('Neural Network prediction failed:', error);
    }

    if (sequence) {
      try {
        const dlPred = this.deepLearningModel.predict(sequence);
        predictions.push(dlPred);
      } catch (error) {
        console.warn('Deep Learning prediction failed:', error);
      }
    }

    if (predictions.length === 0) {
      throw new Error('All models failed to predict');
    }

    // Weighted average
    let weightedPriceChange = 0;
    let totalWeight = 0;
    const directionVotes: Record<'up' | 'down' | 'neutral', number> = {
      up: 0,
      down: 0,
      neutral: 0,
    };

    for (const pred of predictions) {
      const weight = this.weights[pred.modelName] || 0.1;
      weightedPriceChange += pred.priceChange * weight;
      totalWeight += weight;
      directionVotes[pred.direction] += weight * (pred.confidence / 100);
    }

    // Normalize
    const finalPriceChange = totalWeight > 0 ? weightedPriceChange / totalWeight : 0;

    // Determine final direction
    let finalDirection: 'up' | 'down' | 'neutral' = 'neutral';
    if (directionVotes.up > directionVotes.down && directionVotes.up > directionVotes.neutral) {
      finalDirection = 'up';
    } else if (directionVotes.down > directionVotes.up && directionVotes.down > directionVotes.neutral) {
      finalDirection = 'down';
    }

    // Calculate final confidence (weighted average)
    let weightedConfidence = 0;
    for (const pred of predictions) {
      const weight = this.weights[pred.modelName] || 0.1;
      weightedConfidence += pred.confidence * weight;
    }
    const finalConfidence = totalWeight > 0 ? weightedConfidence / totalWeight : 50;

    return {
      predictions,
      finalPriceChange: finalPriceChange,
      finalDirection,
      finalConfidence: Math.min(100, Math.max(0, finalConfidence)),
      weights: { ...this.weights },
      timestamp: new Date(),
    };
  }

  /**
   * الحصول على مقاييس النماذج
   */
  getMetrics(): Record<string, ModelMetrics> {
    return { ...this.metrics };
  }

  /**
   * الحصول على الأوزان
   */
  getWeights(): Record<string, number> {
    return { ...this.weights };
  }

  /**
   * حفظ جميع النماذج
   */
  async save(): Promise<{
    linear: any;
    gradientBoosting: any;
    neuralNetwork: ArrayBuffer;
    deepLearning: ArrayBuffer;
    weights: Record<string, number>;
    metrics: Record<string, ModelMetrics>;
  }> {
    return {
      linear: this.linearModel.save(),
      gradientBoosting: this.gradientBoostingModel.save(),
      neuralNetwork: await this.neuralNetworkModel.save(),
      deepLearning: await this.deepLearningModel.save(),
      weights: { ...this.weights },
      metrics: { ...this.metrics },
    };
  }

  /**
   * تحميل جميع النماذج
   */
  async load(
    data: {
      linear: any;
      gradientBoosting: any;
      neuralNetwork: ArrayBuffer;
      deepLearning: ArrayBuffer;
      weights?: Record<string, number>;
      metrics?: Record<string, ModelMetrics>;
    },
    featureCount: number,
    sequenceLength: number
  ): Promise<void> {
    this.linearModel.load(data.linear);
    this.gradientBoostingModel.load(data.gradientBoosting);
    await this.neuralNetworkModel.load(data.neuralNetwork, featureCount);
    await this.deepLearningModel.load(data.deepLearning);

    if (data.weights) {
      this.weights = { ...data.weights };
    }
    if (data.metrics) {
      this.metrics = { ...data.metrics };
    }
  }

  /**
   * تحرير الموارد
   */
  dispose(): void {
    this.neuralNetworkModel.dispose();
    this.deepLearningModel.dispose();
  }
}








