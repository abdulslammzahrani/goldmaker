/**
 * Linear Regression Model
 * نموذج الانحدار الخطي
 * 
 * نموذج بسيط وسريع للتنبؤ بالاتجاهات الأساسية
 */

import { ModelPrediction, ModelConfig } from './types';

export class LinearRegressionModel {
  private weights: number[] = [];
  private bias: number = 0;
  private featureCount: number = 0;
  private isTrained: boolean = false;

  /**
   * تدريب النموذج
   */
  train(
    features: number[][],
    targets: number[],
    config?: ModelConfig
  ): void {
    if (features.length === 0 || features.length !== targets.length) {
      throw new Error('Invalid training data');
    }

    this.featureCount = features[0].length;

    // Initialize weights
    this.weights = new Array(this.featureCount).fill(0);
    this.bias = 0;

    // Simple gradient descent
    const learningRate = config?.learningRate || 0.01;
    const epochs = config?.epochs || 100;

    for (let epoch = 0; epoch < epochs; epoch++) {
      let totalError = 0;

      for (let i = 0; i < features.length; i++) {
        const prediction = this.predictSingle(features[i]);
        const error = targets[i] - prediction;
        totalError += error * error;

        // Update weights
        for (let j = 0; j < this.featureCount; j++) {
          this.weights[j] += learningRate * error * features[i][j];
        }
        this.bias += learningRate * error;
      }

      // Early stopping if error is small
      const mse = totalError / features.length;
      if (mse < 0.0001) break;
    }

    this.isTrained = true;
  }

  /**
   * التنبؤ بقيمة واحدة
   */
  private predictSingle(features: number[]): number {
    let prediction = this.bias;
    for (let i = 0; i < Math.min(features.length, this.weights.length); i++) {
      prediction += this.weights[i] * features[i];
    }
    return prediction;
  }

  /**
   * التنبؤ
   */
  predict(features: number[]): ModelPrediction {
    if (!this.isTrained) {
      throw new Error('Model not trained');
    }

    const priceChange = this.predictSingle(features);

    // Determine direction
    let direction: 'up' | 'down' | 'neutral' = 'neutral';
    if (priceChange > 0.001) {
      direction = 'up';
    } else if (priceChange < -0.001) {
      direction = 'down';
    }

    // Calculate confidence (based on magnitude)
    const confidence = Math.min(100, Math.abs(priceChange) * 10000);

    return {
      modelName: 'LinearRegression',
      priceChange,
      direction,
      confidence,
    };
  }

  /**
   * تقييم النموذج
   */
  evaluate(features: number[][], targets: number[]): {
    mae: number;
    rmse: number;
    mape: number;
  } {
    if (!this.isTrained) {
      throw new Error('Model not trained');
    }

    let mae = 0;
    let mse = 0;
    let mape = 0;

    for (let i = 0; i < features.length; i++) {
      const prediction = this.predictSingle(features[i]);
      const error = Math.abs(targets[i] - prediction);
      mae += error;
      mse += error * error;

      if (targets[i] !== 0) {
        mape += Math.abs((targets[i] - prediction) / targets[i]);
      }
    }

    return {
      mae: mae / features.length,
      rmse: Math.sqrt(mse / features.length),
      mape: (mape / features.length) * 100,
    };
  }

  /**
   * حفظ النموذج
   */
  save(): { weights: number[]; bias: number; featureCount: number } {
    return {
      weights: [...this.weights],
      bias: this.bias,
      featureCount: this.featureCount,
    };
  }

  /**
   * تحميل النموذج
   */
  load(data: { weights: number[]; bias: number; featureCount: number }): void {
    this.weights = [...data.weights];
    this.bias = data.bias;
    this.featureCount = data.featureCount;
    this.isTrained = true;
  }
}








