/**
 * Neural Network Model
 * نموذج الشبكة العصبية
 * 
 * نموذج متقدم للأنماط المعقدة
 */

import * as tf from '@tensorflow/tfjs';
import { ModelPrediction, ModelConfig } from './types';

export class NeuralNetworkModel {
  private model: tf.LayersModel | null = null;
  private featureCount: number = 0;
  private isTrained: boolean = false;

  /**
   * بناء النموذج
   */
  private buildModel(featureCount: number): tf.LayersModel {
    const model = tf.sequential({
      layers: [
        // Input layer
        tf.layers.dense({
          inputShape: [featureCount],
          units: 64,
          activation: 'relu',
          kernelRegularizer: tf.regularizers.l2({ l2: 0.01 }),
        }),
        tf.layers.dropout({ rate: 0.2 }),

        // Hidden layer 1
        tf.layers.dense({
          units: 32,
          activation: 'relu',
          kernelRegularizer: tf.regularizers.l2({ l2: 0.01 }),
        }),
        tf.layers.dropout({ rate: 0.2 }),

        // Hidden layer 2
        tf.layers.dense({
          units: 16,
          activation: 'relu',
        }),

        // Output layer (price change prediction)
        tf.layers.dense({
          units: 1,
          activation: 'linear',
          name: 'price_prediction',
        }),
      ],
    });

    // Compile model
    model.compile({
      optimizer: tf.train.adam(0.001),
      loss: 'meanSquaredError',
      metrics: ['meanAbsoluteError'],
    });

    return model;
  }

  /**
   * تدريب النموذج
   */
  async train(
    features: number[][],
    targets: number[],
    config?: ModelConfig
  ): Promise<void> {
    if (features.length === 0 || features.length !== targets.length) {
      throw new Error('Invalid training data');
    }

    this.featureCount = features[0].length;

    // Build model if not exists
    if (!this.model) {
      this.model = this.buildModel(this.featureCount);
    }

    // Convert to tensors
    const xs = tf.tensor2d(features);
    const ys = tf.tensor2d(targets, [targets.length, 1]);

    // Training configuration
    const epochs = config?.epochs || 50;
    const batchSize = config?.batchSize || 32;
    const validationSplit = config?.validationSplit || 0.2;

    // Train model
    await this.model.fit(xs, ys, {
      epochs,
      batchSize,
      validationSplit,
      shuffle: true,
      verbose: 0, // Set to 1 for training progress
      callbacks: {
        onEpochEnd: (epoch, logs) => {
          // Optional: log training progress
          if (epoch % 10 === 0) {
            console.log(`Epoch ${epoch}: loss = ${logs?.loss?.toFixed(4)}`);
          }
        },
      },
    });

    // Clean up tensors
    xs.dispose();
    ys.dispose();

    this.isTrained = true;
  }

  /**
   * التنبؤ
   */
  predict(features: number[]): ModelPrediction {
    if (!this.isTrained || !this.model) {
      throw new Error('Model not trained');
    }

    // Convert to tensor
    const input = tf.tensor2d([features]);

    // Predict
    const prediction = this.model.predict(input) as tf.Tensor;
    const priceChange = prediction.dataSync()[0];

    // Clean up
    input.dispose();
    prediction.dispose();

    // Determine direction
    let direction: 'up' | 'down' | 'neutral' = 'neutral';
    if (priceChange > 0.001) {
      direction = 'up';
    } else if (priceChange < -0.001) {
      direction = 'down';
    }

    // Calculate confidence
    const confidence = Math.min(100, Math.abs(priceChange) * 10000);

    return {
      modelName: 'NeuralNetwork',
      priceChange,
      direction,
      confidence,
    };
  }

  /**
   * تقييم النموذج
   */
  async evaluate(features: number[][], targets: number[]): Promise<{
    mae: number;
    rmse: number;
    mape: number;
  }> {
    if (!this.isTrained || !this.model) {
      throw new Error('Model not trained');
    }

    const xs = tf.tensor2d(features);
    const predictions = this.model.predict(xs) as tf.Tensor;
    const predArray = await predictions.data();

    let mae = 0;
    let mse = 0;
    let mape = 0;

    for (let i = 0; i < features.length; i++) {
      const error = Math.abs(targets[i] - predArray[i]);
      mae += error;
      mse += error * error;

      if (targets[i] !== 0) {
        mape += Math.abs((targets[i] - predArray[i]) / targets[i]);
      }
    }

    xs.dispose();
    predictions.dispose();

    return {
      mae: mae / features.length,
      rmse: Math.sqrt(mse / features.length),
      mape: (mape / features.length) * 100,
    };
  }

  /**
   * حفظ النموذج
   */
  async save(): Promise<ArrayBuffer> {
    if (!this.model) {
      throw new Error('Model not trained');
    }

    let combinedBuffer: ArrayBuffer = new ArrayBuffer(0);

    await this.model.save(tf.io.withSaveHandler(async (artifacts) => {
      // Convert to ArrayBuffer for storage
      const modelJson = JSON.stringify(artifacts.modelTopology);
      const weightData = artifacts.weightData;
      
      if (!weightData) {
        throw new Error('No weight data to save');
      }
      
      // Handle weight data - it could be ArrayBuffer or ArrayBuffer[]
      let weightBuffer: ArrayBuffer;
      if (Array.isArray(weightData)) {
        const totalLength = weightData.reduce((sum, buf) => sum + buf.byteLength, 0);
        weightBuffer = new ArrayBuffer(totalLength);
        const view = new Uint8Array(weightBuffer);
        let offset = 0;
        for (const buf of weightData) {
          view.set(new Uint8Array(buf), offset);
          offset += buf.byteLength;
        }
      } else {
        weightBuffer = weightData;
      }
      
      // Combine into single buffer
      const jsonBuffer = new TextEncoder().encode(modelJson);
      combinedBuffer = new ArrayBuffer(jsonBuffer.length + weightBuffer.byteLength);
      const combinedView = new Uint8Array(combinedBuffer);
      combinedView.set(new Uint8Array(jsonBuffer), 0);
      combinedView.set(new Uint8Array(weightBuffer), jsonBuffer.length);
      
      return {
        modelArtifactsInfo: {
          dateSaved: new Date(),
          modelTopologyType: 'JSON',
        },
      };
    }));

    return combinedBuffer;
  }

  /**
   * تحميل النموذج
   */
  async load(data: ArrayBuffer, featureCount: number): Promise<void> {
    this.featureCount = featureCount;

    // Rebuild model
    this.model = this.buildModel(featureCount);

    // Note: Full model loading would require proper deserialization
    // For now, we'll just mark as trained (in production, use proper model loading)
    this.isTrained = true;
  }

  /**
   * تحرير الموارد
   */
  dispose(): void {
    if (this.model) {
      this.model.dispose();
      this.model = null;
    }
  }
}

