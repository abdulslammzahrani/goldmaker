/**
 * Prediction Tracking Service
 * خدمة تتبع التنبؤات
 * 
 * - حفظ التنبؤات مع timestamp
 * - ربط التنبؤات بالأسعار الفعلية
 * - تتبع دقة التنبؤات
 */

import { ChartPredictionResult, PredictionPoint } from './ChartPredictionService';

// ============================================================================
// Types
// ============================================================================

export interface TrackedPrediction {
  id: string;
  predictionId: string; // ID للتنبؤ الأصلي
  
  // معلومات التنبؤ
  prediction: ChartPredictionResult;
  predictionPoints: PredictionPoint[];
  
  // معلومات الوقت
  createdAt: Date;
  timeframe: 'day' | 'week'; // فترة التنبؤ
  expiresAt: Date; // وقت انتهاء التنبؤ
  
  // السعر عند التنبؤ
  currentPriceAtPrediction: number;
  
  // الحالة
  status: 'pending' | 'validating' | 'completed' | 'expired';
  
  // النتيجة الفعلية (يتم ملؤها لاحقاً)
  actualResults?: {
    prices: Array<{
      time: number;
      price: number;
      timestamp: Date;
    }>;
    finalPrice?: number;
    validatedAt?: Date;
  };
  
  // دقة التنبؤ (يتم حسابها لاحقاً)
  accuracy?: PredictionAccuracy;
}

export interface PredictionAccuracy {
  // دقة السعر
  priceAccuracy: {
    mae: number; // Mean Absolute Error
    rmse: number; // Root Mean Square Error
    mape: number; // Mean Absolute Percentage Error
    averageError: number;
    maxError: number;
    minError: number;
  };
  
  // دقة الاتجاه
  directionAccuracy: {
    correct: number;
    incorrect: number;
    total: number;
    percentage: number;
  };
  
  // دقة نطاق الثقة
  confidenceAccuracy: {
    withinBand: number; // كم مرة كان السعر الفعلي داخل نطاق الثقة
    outsideBand: number;
    total: number;
    percentage: number;
  };
  
  // دقة الهدف
  targetAccuracy?: {
    tp1Hit: boolean;
    tp2Hit: boolean;
    tp3Hit: boolean;
    slHit: boolean;
    targetsHit: number;
    totalTargets: number;
  };
  
  // النتيجة الإجمالية
  overallScore: number; // 0-100
  grade: 'A+' | 'A' | 'B+' | 'B' | 'C+' | 'C' | 'D' | 'F';
}

// ============================================================================
// Storage (IndexedDB)
// ============================================================================

class PredictionTrackingDB {
  private dbName = 'GoldMakerPredictions';
  private dbVersion = 1;
  private db: IDBDatabase | null = null;

  async initialize(): Promise<void> {
    try {
      return new Promise((resolve, reject) => {
        const request = indexedDB.open(this.dbName, this.dbVersion);

        request.onerror = (event) => {
          const error = (event.target as IDBOpenDBRequest).error;
          console.error('❌ فشل فتح IndexedDB:', error);
          reject(new Error(`Failed to open IndexedDB: ${error?.message || 'Unknown error'}`));
        };

        request.onsuccess = () => {
          this.db = request.result;
          console.log('✅ تم تهيئة IndexedDB بنجاح');
          resolve();
        };

        request.onupgradeneeded = (event) => {
          try {
            const db = (event.target as IDBOpenDBRequest).result;

            // Store للتنبؤات
            if (!db.objectStoreNames.contains('predictions')) {
              const predictionsStore = db.createObjectStore('predictions', {
                keyPath: 'id',
              });
              predictionsStore.createIndex('createdAt', 'createdAt', { unique: false });
              predictionsStore.createIndex('status', 'status', { unique: false });
              predictionsStore.createIndex('expiresAt', 'expiresAt', { unique: false });
              console.log('✅ تم إنشاء predictions store');
            }

            // Store للنتائج الفعلية
            if (!db.objectStoreNames.contains('actualPrices')) {
              const pricesStore = db.createObjectStore('actualPrices', {
                keyPath: 'id',
              });
              pricesStore.createIndex('timestamp', 'timestamp', { unique: false });
              pricesStore.createIndex('predictionId', 'predictionId', { unique: false });
              console.log('✅ تم إنشاء actualPrices store');
            }
          } catch (error) {
            console.error('❌ خطأ في upgrade IndexedDB:', error);
            reject(error);
          }
        };
      });
    } catch (error) {
      console.error('❌ خطأ في تهيئة IndexedDB:', error);
      throw error;
    }
  }

  async savePrediction(prediction: TrackedPrediction): Promise<void> {
    try {
      await this.initialize();
      if (!this.db) {
        throw new Error('Database not initialized');
      }

      return new Promise((resolve, reject) => {
        const transaction = this.db!.transaction(['predictions'], 'readwrite');
        const store = transaction.objectStore('predictions');
        const request = store.put(prediction);

        request.onsuccess = () => {
          console.log(`✅ تم حفظ التنبؤ في IndexedDB: ${prediction.id}`);
          resolve();
        };

        request.onerror = (event) => {
          const error = (event.target as IDBRequest).error;
          console.error('❌ فشل حفظ التنبؤ:', error);
          reject(new Error(`Failed to save prediction: ${error?.message || 'Unknown error'}`));
        };
      });
    } catch (error) {
      console.error('❌ خطأ في savePrediction:', error);
      throw error;
    }
  }

  async getPrediction(id: string): Promise<TrackedPrediction | null> {
    try {
      await this.initialize();
      if (!this.db) {
        throw new Error('Database not initialized');
      }

      return new Promise((resolve, reject) => {
        const transaction = this.db!.transaction(['predictions'], 'readonly');
        const store = transaction.objectStore('predictions');
        const request = store.get(id);

        request.onsuccess = () => {
          const result = request.result || null;
          if (result) {
            console.log(`✅ تم جلب التنبؤ: ${id}`);
          }
          resolve(result);
        };

        request.onerror = (event) => {
          const error = (event.target as IDBRequest).error;
          console.error(`❌ فشل جلب التنبؤ ${id}:`, error);
          reject(new Error(`Failed to get prediction: ${error?.message || 'Unknown error'}`));
        };
      });
    } catch (error) {
      console.error('❌ خطأ في getPrediction:', error);
      throw error;
    }
  }

  async getAllPredictions(
    status?: TrackedPrediction['status']
  ): Promise<TrackedPrediction[]> {
    try {
      await this.initialize();
      if (!this.db) {
        throw new Error('Database not initialized');
      }

      return new Promise((resolve, reject) => {
        const transaction = this.db!.transaction(['predictions'], 'readonly');
        const store = transaction.objectStore('predictions');
        const request = status
          ? store.index('status').getAll(status)
          : store.getAll();

        request.onsuccess = () => {
          const results = request.result || [];
          console.log(`✅ تم جلب ${results.length} تنبؤ${status ? ` (status: ${status})` : ''}`);
          resolve(results);
        };

        request.onerror = (event) => {
          const error = (event.target as IDBRequest).error;
          console.error('❌ فشل جلب التنبؤات:', error);
          reject(new Error(`Failed to get predictions: ${error?.message || 'Unknown error'}`));
        };
      });
    } catch (error) {
      console.error('❌ خطأ في getAllPredictions:', error);
      throw error;
    }
  }

  async getPendingPredictions(): Promise<TrackedPrediction[]> {
    return this.getAllPredictions('pending');
  }

  async getCompletedPredictions(): Promise<TrackedPrediction[]> {
    return this.getAllPredictions('completed');
  }

  async updatePrediction(
    id: string,
    updates: Partial<TrackedPrediction>
  ): Promise<void> {
    await this.initialize();
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['predictions'], 'readwrite');
      const store = transaction.objectStore('predictions');
      const getRequest = store.get(id);

      getRequest.onsuccess = () => {
        const prediction = getRequest.result;
        if (!prediction) {
          reject(new Error('Prediction not found'));
          return;
        }

        const updated = { ...prediction, ...updates };
        const putRequest = store.put(updated);

        putRequest.onsuccess = () => resolve();
        putRequest.onerror = () => reject(new Error('Failed to update prediction'));
      };

      getRequest.onerror = () => reject(new Error('Failed to get prediction'));
    });
  }

  async saveActualPrice(
    predictionId: string,
    time: number,
    price: number,
    timestamp: Date
  ): Promise<void> {
    await this.initialize();
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['actualPrices'], 'readwrite');
      const store = transaction.objectStore('actualPrices');
      const request = store.put({
        id: `${predictionId}-${time}`,
        predictionId,
        time,
        price,
        timestamp,
      });

      request.onsuccess = () => resolve();
      request.onerror = () => reject(new Error('Failed to save actual price'));
    });
  }

  async getActualPrices(predictionId: string): Promise<
    Array<{
      time: number;
      price: number;
      timestamp: Date;
    }>
  > {
    await this.initialize();
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['actualPrices'], 'readonly');
      const store = transaction.objectStore('actualPrices');
      const index = store.index('predictionId');
      const request = index.getAll(predictionId);

      request.onsuccess = () => {
        const results = request.result || [];
        resolve(
          results.map((r: any) => ({
            time: r.time,
            price: r.price,
            timestamp: r.timestamp,
          }))
        );
      };
      request.onerror = () => reject(new Error('Failed to get actual prices'));
    });
  }

  async getStats(): Promise<{
    total: number;
    pending: number;
    completed: number;
    expired: number;
    averageAccuracy: number;
  }> {
    const all = await this.getAllPredictions();
    const completed = all.filter((p) => p.status === 'completed' && p.accuracy);

    return {
      total: all.length,
      pending: all.filter((p) => p.status === 'pending').length,
      completed: completed.length,
      expired: all.filter((p) => p.status === 'expired').length,
      averageAccuracy:
        completed.length > 0
          ? completed.reduce((sum, p) => sum + (p.accuracy?.overallScore || 0), 0) /
            completed.length
          : 0,
    };
  }
}

// ============================================================================
// Service
// ============================================================================

class PredictionTrackingService {
  private db = new PredictionTrackingDB();

  /**
   * حفظ تنبؤ جديد
   */
  async trackPrediction(
    prediction: ChartPredictionResult,
    timeframe: 'day' | 'week',
    currentPrice: number
  ): Promise<string> {
    try {
      const id = `pred-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      const now = new Date();
      const expiresAt = new Date(now);
      
      // حساب وقت انتهاء التنبؤ
      if (timeframe === 'day') {
        expiresAt.setHours(expiresAt.getHours() + 24);
      } else {
        expiresAt.setDate(expiresAt.getDate() + 7);
      }

      const tracked: TrackedPrediction = {
        id,
        predictionId: id,
        prediction,
        predictionPoints: prediction.mainPrediction,
        createdAt: now,
        timeframe,
        expiresAt,
        currentPriceAtPrediction: currentPrice,
        status: 'pending',
      };

      await this.db.savePrediction(tracked);
      console.log(`✅ تم حفظ التنبؤ: ${id} (${timeframe}) - ينتهي في ${expiresAt.toLocaleString('ar-SA')}`);

      return id;
    } catch (error) {
      console.error('❌ فشل حفظ التنبؤ في trackPrediction:', error);
      throw error;
    }
  }

  /**
   * الحصول على تنبؤ
   */
  async getPrediction(id: string): Promise<TrackedPrediction | null> {
    return this.db.getPrediction(id);
  }

  /**
   * الحصول على جميع التنبؤات
   */
  async getAllPredictions(
    status?: TrackedPrediction['status']
  ): Promise<TrackedPrediction[]> {
    return this.db.getAllPredictions(status);
  }

  /**
   * حفظ سعر فعلي
   */
  async recordActualPrice(
    predictionId: string,
    time: number,
    price: number
  ): Promise<void> {
    await this.db.saveActualPrice(predictionId, time, price, new Date());
  }

  /**
   * تحديث تنبؤ بالنتائج الفعلية
   */
  async updatePredictionWithActuals(
    id: string,
    actualPrices: Array<{ time: number; price: number; timestamp: Date }>
  ): Promise<void> {
    await this.db.updatePrediction(id, {
      status: 'validating',
      actualResults: {
        prices: actualPrices,
        finalPrice: actualPrices[actualPrices.length - 1]?.price,
        validatedAt: new Date(),
      },
    });
  }

  /**
   * تحديث حقول تنبؤ
   */
  async updatePrediction(
    id: string,
    updates: Partial<TrackedPrediction>
  ): Promise<void> {
    await this.db.updatePrediction(id, updates);
  }

  /**
   * تحديث دقة التنبؤ
   */
  async updatePredictionAccuracy(
    id: string,
    accuracy: PredictionAccuracy
  ): Promise<void> {
    await this.db.updatePrediction(id, {
      status: 'completed',
      accuracy,
    });
  }

  /**
   * الحصول على إحصائيات
   */
  async getStats() {
    return this.db.getStats();
  }

  /**
   * التحقق من التنبؤات المنتهية
   */
  async checkExpiredPredictions(): Promise<TrackedPrediction[]> {
    const pending = await this.db.getPendingPredictions();
    const now = new Date();
    const expired: TrackedPrediction[] = [];

    for (const pred of pending) {
      if (pred.expiresAt < now) {
        await this.db.updatePrediction(pred.id, { status: 'expired' });
        expired.push({ ...pred, status: 'expired' });
      }
    }

    return expired;
  }
}

// Singleton
let instance: PredictionTrackingService | null = null;

export function getPredictionTrackingService(): PredictionTrackingService {
  if (!instance) {
    instance = new PredictionTrackingService();
  }
  return instance;
}


