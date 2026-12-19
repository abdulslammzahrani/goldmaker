/**
 * Decision Database
 * قاعدة بيانات القرارات للتعلم الآلي
 * 
 * تخزين القرارات والنتائج الفعلية للتدريب على نماذج ML
 */

import { Decision } from '../DecisionEngine';
import { DecisionRecord, TimeSeriesData, FeatureVector } from './types';

export class DecisionDatabase {
  private dbName: string = 'GoldDecisionDB';
  private dbVersion: number = 1;
  private db: IDBDatabase | null = null;
  private isInitialized: boolean = false;

  /**
   * تهيئة قاعدة البيانات
   */
  async initialize(): Promise<void> {
    if (this.isInitialized && this.db) {
      return;
    }

    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.dbVersion);

      request.onerror = () => {
        reject(new Error('Failed to open DecisionDatabase'));
      };

      request.onsuccess = () => {
        this.db = request.result;
        this.isInitialized = true;
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;

        // Create object store for decisions
        if (!db.objectStoreNames.contains('decisions')) {
          const objectStore = db.createObjectStore('decisions', { keyPath: 'id' });
          objectStore.createIndex('createdAt', 'createdAt', { unique: false });
          objectStore.createIndex('verifiedAt', 'verifiedAt', { unique: false });
          objectStore.createIndex('decisionAction', 'decision.action', { unique: false });
          objectStore.createIndex('hasOutcome', 'actualOutcome', { unique: false });
        }

        // Create object store for model metrics
        if (!db.objectStoreNames.contains('metrics')) {
          const metricsStore = db.createObjectStore('metrics', { keyPath: 'id' });
          metricsStore.createIndex('modelName', 'modelName', { unique: false });
          metricsStore.createIndex('timestamp', 'timestamp', { unique: false });
        }
      };
    });
  }

  /**
   * حفظ قرار جديد
   */
  async saveDecision(
    decision: Decision,
    features: FeatureVector,
    timeSequence: TimeSeriesData[]
  ): Promise<string> {
    await this.initialize();

    const record: DecisionRecord = {
      id: decision.id || `decision-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      decision,
      features,
      timeSequence,
      createdAt: new Date(),
    };

    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      const transaction = this.db.transaction(['decisions'], 'readwrite');
      const store = transaction.objectStore('decisions');
      const request = store.put(record);

      request.onsuccess = () => {
        resolve(record.id);
      };

      request.onerror = () => {
        reject(new Error('Failed to save decision'));
      };
    });
  }

  /**
   * تحديث القرار بالنتيجة الفعلية
   */
  async updateDecisionOutcome(
    decisionId: string,
    actualOutcome: DecisionRecord['actualOutcome'],
    accuracy: DecisionRecord['accuracy']
  ): Promise<void> {
    await this.initialize();

    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      const transaction = this.db.transaction(['decisions'], 'readwrite');
      const store = transaction.objectStore('decisions');
      const request = store.get(decisionId);

      request.onsuccess = () => {
        const record = request.result as DecisionRecord;
        if (record) {
          record.actualOutcome = actualOutcome;
          record.accuracy = accuracy;
          record.verifiedAt = new Date();

          const updateRequest = store.put(record);
          updateRequest.onsuccess = () => resolve();
          updateRequest.onerror = () => reject(new Error('Failed to update decision'));
        } else {
          reject(new Error('Decision not found'));
        }
      };

      request.onerror = () => {
        reject(new Error('Failed to get decision'));
      };
    });
  }

  /**
   * الحصول على جميع القرارات مع النتائج
   */
  async getAllDecisionsWithOutcomes(): Promise<DecisionRecord[]> {
    await this.initialize();

    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      const transaction = this.db.transaction(['decisions'], 'readonly');
      const store = transaction.objectStore('decisions');
      const index = store.index('hasOutcome');
      const request = index.getAll();

      request.onsuccess = () => {
        const records = request.result as DecisionRecord[];
        // Filter only records with actual outcomes
        const withOutcomes = records.filter(r => r.actualOutcome !== undefined);
        resolve(withOutcomes);
      };

      request.onerror = () => {
        reject(new Error('Failed to get decisions'));
      };
    });
  }

  /**
   * الحصول على القرارات للتدريب
   */
  async getTrainingData(minRecords: number = 100): Promise<DecisionRecord[]> {
    await this.initialize();

    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      const transaction = this.db.transaction(['decisions'], 'readonly');
      const store = transaction.objectStore('decisions');
      const index = store.index('hasOutcome');
      const request = index.getAll();

      request.onsuccess = () => {
        const records = request.result as DecisionRecord[];
        const withOutcomes = records
          .filter(r => r.actualOutcome !== undefined && r.timeSequence.length > 0)
          .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()); // Newest first

        if (withOutcomes.length < minRecords) {
          console.warn(`Only ${withOutcomes.length} records available, need ${minRecords}`);
        }

        resolve(withOutcomes.slice(0, Math.max(minRecords, withOutcomes.length)));
      };

      request.onerror = () => {
        reject(new Error('Failed to get training data'));
      };
    });
  }

  /**
   * الحصول على عدد القرارات
   */
  async getDecisionCount(): Promise<{ total: number; withOutcomes: number }> {
    await this.initialize();

    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      const transaction = this.db.transaction(['decisions'], 'readonly');
      const store = transaction.objectStore('decisions');
      const countRequest = store.count();
      const index = store.index('hasOutcome');
      const outcomeRequest = index.count();

      let total = 0;
      let withOutcomes = 0;

      countRequest.onsuccess = () => {
        total = countRequest.result;
        outcomeRequest.onsuccess = () => {
          withOutcomes = outcomeRequest.result;
          resolve({ total, withOutcomes });
        };
        outcomeRequest.onerror = () => {
          resolve({ total, withOutcomes: 0 });
        };
      };

      countRequest.onerror = () => {
        reject(new Error('Failed to count decisions'));
      };
    });
  }

  /**
   * حذف القرارات القديمة
   */
  async deleteOldDecisions(olderThanDays: number = 90): Promise<number> {
    await this.initialize();

    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      const transaction = this.db.transaction(['decisions'], 'readwrite');
      const store = transaction.objectStore('decisions');
      const index = store.index('createdAt');
      const request = index.openCursor();
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - olderThanDays);

      let deletedCount = 0;

      request.onsuccess = (event) => {
        const cursor = (event.target as IDBRequest<IDBCursorWithValue>).result;
        if (cursor) {
          const record = cursor.value as DecisionRecord;
          if (record.createdAt < cutoffDate) {
            cursor.delete();
            deletedCount++;
          }
          cursor.continue();
        } else {
          resolve(deletedCount);
        }
      };

      request.onerror = () => {
        reject(new Error('Failed to delete old decisions'));
      };
    });
  }

  /**
   * مسح قاعدة البيانات
   */
  async clearDatabase(): Promise<void> {
    await this.initialize();

    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      const transaction = this.db.transaction(['decisions', 'metrics'], 'readwrite');
      const decisionsStore = transaction.objectStore('decisions');
      const metricsStore = transaction.objectStore('metrics');

      const decisionsRequest = decisionsStore.clear();
      const metricsRequest = metricsStore.clear();

      let decisionsDone = false;
      let metricsDone = false;

      const checkComplete = () => {
        if (decisionsDone && metricsDone) {
          resolve();
        }
      };

      decisionsRequest.onsuccess = () => {
        decisionsDone = true;
        checkComplete();
      };

      metricsRequest.onsuccess = () => {
        metricsDone = true;
        checkComplete();
      };

      decisionsRequest.onerror = () => reject(new Error('Failed to clear decisions'));
      metricsRequest.onerror = () => reject(new Error('Failed to clear metrics'));
    });
  }
}

// Singleton instance
let decisionDatabaseInstance: DecisionDatabase | null = null;

export function getDecisionDatabase(): DecisionDatabase {
  if (!decisionDatabaseInstance) {
    decisionDatabaseInstance = new DecisionDatabase();
  }
  return decisionDatabaseInstance;
}








