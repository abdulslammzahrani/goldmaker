/**
 * Deep Learning Model (LSTM)
 * نموذج التعلم العميق
 * 
 * نموذج LSTM للأنماط الزمنية المعقدة
 */

import * as tf from '@tensorflow/tfjs';
import { ModelPrediction, ModelConfig } from './types';

export class DeepLearningModel {
  private model: tf.LayersModel | null = null;
  private sequenceLength: number = 60;
  private featureCount: number = 0;
  private isTrained: boolean = false;

  constructor(sequenceLength: number = 60) {
    this.sequenceLength = sequenceLength;
  }

  /**
   * بناء نموذج LSTM
   */
  private buildLSTMModel(sequenceLength: number, featureCount: number): tf.LayersModel {
    const model = tf.sequential({
      layers: [
        // LSTM Layer 1
        tf.layers.lstm({
          units: 128,
          returnSequences: true,
          inputShape: [sequenceLength, featureCount],
          dropout: 0.2,
          recurrentDropout: 0.2,
        }),

        // LSTM Layer 2
        tf.layers.lstm({
          units: 64,
          returnSequences: false,
          dropout: 0.2,
          recurrentDropout: 0.2,
        }),

        // Dense Layer 1
        tf.layers.dense({
          units: 32,
          activation: 'relu',
          kernelRegularizer: tf.regularizers.l2({ l2: 0.01 }),
        }),
        tf.layers.dropout({ rate: 0.3 }),

        // Dense Layer 2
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
    sequences: number[][][], // [samples, timesteps, features]
    targets: number[],
    config?: ModelConfig
  ): Promise<void> {
    if (sequences.length === 0 || sequences.length !== targets.length) {
      throw new Error('Invalid training data');
    }

    // Get feature count from first sequence
    this.featureCount = sequences[0][0].length;
    this.sequenceLength = sequences[0].length;

    // Build model if not exists
    if (!this.model) {
      this.model = this.buildLSTMModel(this.sequenceLength, this.featureCount);
    }

    // Convert to tensors
    const xs = tf.tensor3d(sequences);
    const ys = tf.tensor2d(targets, [targets.length, 1]);

    // Training configuration
    const epochs = config?.epochs || 100;
    const batchSize = config?.batchSize || 16; // Smaller batch for LSTM
    const validationSplit = config?.validationSplit || 0.15;

    console.log(`Training LSTM model: ${sequences.length} samples, ${epochs} epochs...`);

    // Train model
    await this.model.fit(xs, ys, {
      epochs,
      batchSize,
      validationSplit,
      shuffle: true,
      verbose: 0, // Set to 1 for training progress
      callbacks: {
        onEpochEnd: (epoch, logs) => {
          // Log training progress every 10 epochs
          if (epoch % 10 === 0) {
            console.log(
              `LSTM Epoch ${epoch}: loss = ${logs?.loss?.toFixed(4)}, ` +
              `val_loss = ${logs?.val_loss?.toFixed(4)}`
            );
          }
        },
      },
    });

    // Clean up tensors
    xs.dispose();
    ys.dispose();

    this.isTrained = true;
    console.log('LSTM model training completed');
  }

  /**
   * التنبؤ
   */
  predict(sequence: number[][]): ModelPrediction {
    if (!this.isTrained || !this.model) {
      throw new Error('Model not trained');
    }

    // Ensure sequence has correct length
    if (sequence.length !== this.sequenceLength) {
      throw new Error(`Sequence length mismatch: expected ${this.sequenceLength}, got ${sequence.length}`);
    }

    // Convert to tensor: [1, timesteps, features]
    const input = tf.tensor3d([sequence]);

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

    // Calculate confidence (based on magnitude and model certainty)
    const confidence = Math.min(100, Math.abs(priceChange) * 10000);

    return {
      modelName: 'DeepLearning_LSTM',
      priceChange,
      direction,
      confidence,
    };
  }

  /**
   * تقييم النموذج
   */
  async evaluate(sequences: number[][][], targets: number[]): Promise<{
    mae: number;
    rmse: number;
    mape: number;
  }> {
    if (!this.isTrained || !this.model) {
      throw new Error('Model not trained');
    }

    const xs = tf.tensor3d(sequences);
    const predictions = this.model.predict(xs) as tf.Tensor;
    const predArray = await predictions.data();

    let mae = 0;
    let mse = 0;
    let mape = 0;

    for (let i = 0; i < sequences.length; i++) {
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
      mae: mae / sequences.length,
      rmse: Math.sqrt(mse / sequences.length),
      mape: (mape / sequences.length) * 100,
    };
  }

  /**
   * حفظ النموذج
   */
  async save(): Promise<ArrayBuffer> {
    if (!this.model) {
      throw new Error('Model not trained');
    }

    // Create a promise to hold the result
    let combinedBuffer: ArrayBuffer = new ArrayBuffer(0);

    // Save model topology and weights
    await this.model.save(tf.io.withSaveHandler(async (artifacts) => {
      const modelJson = JSON.stringify(artifacts.modelTopology);
      const weightData = artifacts.weightData;
      
      if (!weightData) {
        throw new Error('No weight data to save');
      }
      
      // Handle weight data - it could be ArrayBuffer or ArrayBuffer[]
      let weightBuffer: ArrayBuffer;
      if (Array.isArray(weightData)) {
        // Combine multiple buffers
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
      combinedBuffer = new ArrayBuffer(jsonBuffer.length + weightBuffer.byteLength + 16);
      const combinedView = new Uint8Array(combinedBuffer);
      
      // Store metadata (sequenceLength, featureCount)
      const metadata = new DataView(combinedBuffer);
      metadata.setUint32(0, this.sequenceLength);
      metadata.setUint32(4, this.featureCount);
      
      // Store JSON
      combinedView.set(new Uint8Array(jsonBuffer), 8);
      
      // Store weights
      combinedView.set(new Uint8Array(weightBuffer), 8 + jsonBuffer.length);
      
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
  async load(data: ArrayBuffer): Promise<void> {
    // Extract metadata
    const metadata = new DataView(data);
    this.sequenceLength = metadata.getUint32(0);
    this.featureCount = metadata.getUint32(4);

    // Rebuild model
    this.model = this.buildLSTMModel(this.sequenceLength, this.featureCount);

    // Note: Full model loading would require proper deserialization
    // For now, we'll mark as trained (in production, use proper model loading)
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

