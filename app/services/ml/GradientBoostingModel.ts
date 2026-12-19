/**
 * Gradient Boosting Model
 * نموذج Gradient Boosting
 * 
 * نموذج قوي للبيانات المنظمة
 */

import { ModelPrediction, ModelConfig } from './types';

interface DecisionTree {
  featureIndex: number;
  threshold: number;
  left?: DecisionTree;
  right?: DecisionTree;
  value?: number; // Leaf value
}

export class GradientBoostingModel {
  private trees: DecisionTree[] = [];
  private featureCount: number = 0;
  private learningRate: number = 0.1;
  private nEstimators: number = 20;
  private maxDepth: number = 5;
  private isTrained: boolean = false;

  constructor(config?: { learningRate?: number; nEstimators?: number; maxDepth?: number }) {
    this.learningRate = config?.learningRate || 0.1;
    this.nEstimators = config?.nEstimators || 20;
    this.maxDepth = config?.maxDepth || 5;
  }

  /**
   * تدريب النموذج
   */
  train(features: number[][], targets: number[]): void {
    if (features.length === 0 || features.length !== targets.length) {
      throw new Error('Invalid training data');
    }

    this.featureCount = features[0].length;
    this.trees = [];

    // Initialize with mean
    const initialPrediction = targets.reduce((a, b) => a + b, 0) / targets.length;
    let residuals = targets.map(t => t - initialPrediction);

    // Build trees
    for (let i = 0; i < this.nEstimators; i++) {
      const tree = this.buildTree(features, residuals, 0);
      this.trees.push(tree);

      // Update residuals
      for (let j = 0; j < features.length; j++) {
        const prediction = this.predictTree(tree, features[j]);
        residuals[j] -= this.learningRate * prediction;
      }
    }

    this.isTrained = true;
  }

  /**
   * بناء شجرة قرار
   */
  private buildTree(
    features: number[][],
    targets: number[],
    depth: number
  ): DecisionTree {
    // Base case: leaf node
    if (depth >= this.maxDepth || targets.length < 5) {
      const value = targets.reduce((a, b) => a + b, 0) / targets.length;
      return { featureIndex: -1, threshold: 0, value };
    }

    // Find best split
    let bestFeature = 0;
    let bestThreshold = 0;
    let bestLoss = Infinity;

    for (let featureIndex = 0; featureIndex < this.featureCount; featureIndex++) {
      const values = features.map(f => f[featureIndex]).sort((a, b) => a - b);
      
      for (let i = 1; i < values.length; i++) {
        const threshold = (values[i - 1] + values[i]) / 2;
        const loss = this.calculateSplitLoss(features, targets, featureIndex, threshold);
        
        if (loss < bestLoss) {
          bestLoss = loss;
          bestFeature = featureIndex;
          bestThreshold = threshold;
        }
      }
    }

    // Split data
    const leftIndices: number[] = [];
    const rightIndices: number[] = [];

    for (let i = 0; i < features.length; i++) {
      if (features[i][bestFeature] < bestThreshold) {
        leftIndices.push(i);
      } else {
        rightIndices.push(i);
      }
    }

    // Build subtrees
    const leftFeatures = leftIndices.map(i => features[i]);
    const leftTargets = leftIndices.map(i => targets[i]);
    const rightFeatures = rightIndices.map(i => features[i]);
    const rightTargets = rightIndices.map(i => targets[i]);

    return {
      featureIndex: bestFeature,
      threshold: bestThreshold,
      left: leftFeatures.length > 0 ? this.buildTree(leftFeatures, leftTargets, depth + 1) : undefined,
      right: rightFeatures.length > 0 ? this.buildTree(rightFeatures, rightTargets, depth + 1) : undefined,
    };
  }

  /**
   * حساب خسارة الانقسام
   */
  private calculateSplitLoss(
    features: number[][],
    targets: number[],
    featureIndex: number,
    threshold: number
  ): number {
    let leftSum = 0;
    let leftCount = 0;
    let rightSum = 0;
    let rightCount = 0;

    for (let i = 0; i < features.length; i++) {
      if (features[i][featureIndex] < threshold) {
        leftSum += targets[i];
        leftCount++;
      } else {
        rightSum += targets[i];
        rightCount++;
      }
    }

    const leftMean = leftCount > 0 ? leftSum / leftCount : 0;
    const rightMean = rightCount > 0 ? rightSum / rightCount : 0;

    let loss = 0;
    for (let i = 0; i < features.length; i++) {
      const mean = features[i][featureIndex] < threshold ? leftMean : rightMean;
      loss += (targets[i] - mean) ** 2;
    }

    return loss;
  }

  /**
   * التنبؤ باستخدام شجرة
   */
  private predictTree(tree: DecisionTree, features: number[]): number {
    if (tree.value !== undefined) {
      return tree.value;
    }

    if (features[tree.featureIndex] < tree.threshold) {
      return tree.left ? this.predictTree(tree.left, features) : 0;
    } else {
      return tree.right ? this.predictTree(tree.right, features) : 0;
    }
  }

  /**
   * التنبؤ
   */
  predict(features: number[]): ModelPrediction {
    if (!this.isTrained) {
      throw new Error('Model not trained');
    }

    // Initial prediction (mean)
    let prediction = 0;

    // Add predictions from all trees
    for (const tree of this.trees) {
      prediction += this.learningRate * this.predictTree(tree, features);
    }

    // Determine direction
    let direction: 'up' | 'down' | 'neutral' = 'neutral';
    if (prediction > 0.001) {
      direction = 'up';
    } else if (prediction < -0.001) {
      direction = 'down';
    }

    // Calculate confidence
    const confidence = Math.min(100, Math.abs(prediction) * 10000);

    return {
      modelName: 'GradientBoosting',
      priceChange: prediction,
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
      const prediction = this.predict(features[i]).priceChange;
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
  save(): any {
    return {
      trees: this.trees,
      featureCount: this.featureCount,
      learningRate: this.learningRate,
      nEstimators: this.nEstimators,
      maxDepth: this.maxDepth,
    };
  }

  /**
   * تحميل النموذج
   */
  load(data: any): void {
    this.trees = data.trees;
    this.featureCount = data.featureCount;
    this.learningRate = data.learningRate;
    this.nEstimators = data.nEstimators;
    this.maxDepth = data.maxDepth;
    this.isTrained = true;
  }
}








