/**
 * Pattern Database
 * قاعدة بيانات الأنماط للتعلم من التاريخ
 */

export interface PatternRecord {
  id: string;
  newsId: string;

  // بيانات الخبر
  category: string;
  sentiment: 'bullish' | 'bearish' | 'neutral';
  keywords: string[];
  title: string;
  source: string;

  // التأثير المتوقع (عند التحليل)
  predictedImpact: number;
  predictedDirection: 'up' | 'down' | 'neutral';
  predictedTimeToImpact: number; // minutes
  confidence: number;
  predictedPrice: number;
  currentPrice: number;

  // التأثير الفعلي (بعد الحدث)
  actualImpact?: number;
  actualDirection?: 'up' | 'down' | 'neutral';
  actualTimeToImpact?: number;
  actualPrice?: number;

  // دقة التنبؤ
  accuracy?: number; // 0-100
  priceAccuracy?: number; // percentage error
  timeAccuracy?: number; // percentage error

  // البيانات الوصفية
  createdAt: Date;
  updatedAt: Date;
  verifiedAt?: Date; // When actual impact was measured
}

export interface PatternStats {
  category: string;
  sentiment: string;
  avgAccuracy: number;
  avgPriceAccuracy: number;
  avgTimeAccuracy: number;
  avgImpact: number;
  avgTimeToImpact: number;
  sampleSize: number;
  successRate: number; // percentage of accurate predictions
}

/**
 * Pattern Database using IndexedDB
 */
export class PatternDatabase {
  private dbName: string = 'GoldPatternDB';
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
        reject(new Error('Failed to open IndexedDB'));
      };

      request.onsuccess = () => {
        this.db = request.result;
        this.isInitialized = true;
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;

        // Create object store for patterns
        if (!db.objectStoreNames.contains('patterns')) {
          const objectStore = db.createObjectStore('patterns', { keyPath: 'id' });
          objectStore.createIndex('newsId', 'newsId', { unique: false });
          objectStore.createIndex('category', 'category', { unique: false });
          objectStore.createIndex('sentiment', 'sentiment', { unique: false });
          objectStore.createIndex('createdAt', 'createdAt', { unique: false });
          objectStore.createIndex('verifiedAt', 'verifiedAt', { unique: false });
        }

        // Create object store for stats
        if (!db.objectStoreNames.contains('stats')) {
          const statsStore = db.createObjectStore('stats', { keyPath: 'id' });
          statsStore.createIndex('category', 'category', { unique: false });
          statsStore.createIndex('sentiment', 'sentiment', { unique: false });
        }
      };
    });
  }

  /**
   * حفظ نمط جديد
   */
  async savePattern(pattern: PatternRecord): Promise<void> {
    await this.initialize();

    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      const transaction = this.db.transaction(['patterns'], 'readwrite');
      const objectStore = transaction.objectStore('patterns');

      const request = objectStore.put({
        ...pattern,
        createdAt: pattern.createdAt.toISOString(),
        updatedAt: pattern.updatedAt.toISOString(),
        verifiedAt: pattern.verifiedAt?.toISOString(),
      });

      request.onsuccess = () => {
        resolve();
      };

      request.onerror = () => {
        reject(new Error('Failed to save pattern'));
      };
    });
  }

  /**
   * تحديث نمط بتأثير فعلي
   */
  async updatePatternWithActual(
    patternId: string,
    actualImpact: number,
    actualDirection: 'up' | 'down' | 'neutral',
    actualPrice: number,
    actualTimeToImpact?: number
  ): Promise<void> {
    await this.initialize();

    const pattern = await this.getPattern(patternId);
    if (!pattern) {
      throw new Error('Pattern not found');
    }

    // Calculate accuracy
    const priceError = Math.abs(actualPrice - pattern.predictedPrice);
    const priceAccuracy = 100 - (priceError / pattern.predictedPrice) * 100;

    const directionAccuracy = actualDirection === pattern.predictedDirection ? 100 : 0;

    const impactError = Math.abs(actualImpact - pattern.predictedImpact);
    const impactAccuracy = 100 - (impactError / Math.max(Math.abs(actualImpact), 1)) * 100;

    const overallAccuracy = (priceAccuracy * 0.4 + directionAccuracy * 0.4 + impactAccuracy * 0.2);

    // Update pattern
    pattern.actualImpact = actualImpact;
    pattern.actualDirection = actualDirection;
    pattern.actualPrice = actualPrice;
    pattern.actualTimeToImpact = actualTimeToImpact;
    pattern.accuracy = Math.max(0, Math.min(100, overallAccuracy));
    pattern.priceAccuracy = Math.max(0, Math.min(100, priceAccuracy));
    pattern.timeAccuracy = actualTimeToImpact
      ? Math.max(0, Math.min(100, 100 - (Math.abs(actualTimeToImpact - pattern.predictedTimeToImpact) / pattern.predictedTimeToImpact) * 100))
      : undefined;
    pattern.verifiedAt = new Date();
    pattern.updatedAt = new Date();

    await this.savePattern(pattern);
  }

  /**
   * الحصول على نمط
   */
  async getPattern(patternId: string): Promise<PatternRecord | null> {
    await this.initialize();

    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      const transaction = this.db.transaction(['patterns'], 'readonly');
      const objectStore = transaction.objectStore('patterns');
      const request = objectStore.get(patternId);

      request.onsuccess = () => {
        const result = request.result;
        if (result) {
          resolve({
            ...result,
            createdAt: new Date(result.createdAt),
            updatedAt: new Date(result.updatedAt),
            verifiedAt: result.verifiedAt ? new Date(result.verifiedAt) : undefined,
          });
        } else {
          resolve(null);
        }
      };

      request.onerror = () => {
        reject(new Error('Failed to get pattern'));
      };
    });
  }

  /**
   * البحث عن أنماط مشابهة
   */
  async findSimilarPatterns(
    category: string,
    sentiment: 'bullish' | 'bearish' | 'neutral',
    keywords: string[],
    limit: number = 10
  ): Promise<PatternRecord[]> {
    await this.initialize();

    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      const transaction = this.db.transaction(['patterns'], 'readonly');
      const objectStore = transaction.objectStore('patterns');
      const categoryIndex = objectStore.index('category');
      const sentimentIndex = objectStore.index('sentiment');

      // Get patterns by category and sentiment
      const categoryRequest = categoryIndex.getAll(category);
      const sentimentRequest = sentimentIndex.getAll(sentiment);

      Promise.all([
        new Promise<PatternRecord[]>((res) => {
          categoryRequest.onsuccess = () => {
            res(
              categoryRequest.result.map((p: any) => ({
                ...p,
                createdAt: new Date(p.createdAt),
                updatedAt: new Date(p.updatedAt),
                verifiedAt: p.verifiedAt ? new Date(p.verifiedAt) : undefined,
              }))
            );
          };
          categoryRequest.onerror = () => res([]);
        }),
        new Promise<PatternRecord[]>((res) => {
          sentimentRequest.onsuccess = () => {
            res(
              sentimentRequest.result.map((p: any) => ({
                ...p,
                createdAt: new Date(p.createdAt),
                updatedAt: new Date(p.updatedAt),
                verifiedAt: p.verifiedAt ? new Date(p.verifiedAt) : undefined,
              }))
            );
          };
          sentimentRequest.onerror = () => res([]);
        }),
      ]).then(([categoryPatterns, sentimentPatterns]) => {
        // Combine and filter
        const allPatterns = [...categoryPatterns, ...sentimentPatterns];
        const uniquePatterns = Array.from(
          new Map(allPatterns.map((p) => [p.id, p])).values()
        );

        // Filter by keywords similarity
        const scoredPatterns = uniquePatterns.map((pattern) => {
          const commonKeywords = keywords.filter((kw) => pattern.keywords.includes(kw));
          const score = commonKeywords.length / Math.max(keywords.length, pattern.keywords.length);
          return { pattern, score };
        });

        // Sort by score and accuracy
        scoredPatterns.sort((a, b) => {
          const aAccuracy = a.pattern.accuracy || 50;
          const bAccuracy = b.pattern.accuracy || 50;
          return b.score * 0.5 + bAccuracy * 0.5 - (a.score * 0.5 + aAccuracy * 0.5);
        });

        resolve(scoredPatterns.slice(0, limit).map((sp) => sp.pattern));
      });
    });
  }

  /**
   * الحصول على إحصائيات الأنماط
   */
  async getPatternStats(
    category?: string,
    sentiment?: 'bullish' | 'bearish' | 'neutral'
  ): Promise<PatternStats[]> {
    await this.initialize();

    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      const transaction = this.db.transaction(['patterns'], 'readonly');
      const objectStore = transaction.objectStore('patterns');
      const request = objectStore.getAll();

      request.onsuccess = () => {
        let patterns: PatternRecord[] = request.result.map((p: any) => ({
          ...p,
          createdAt: new Date(p.createdAt),
          updatedAt: new Date(p.updatedAt),
          verifiedAt: p.verifiedAt ? new Date(p.verifiedAt) : undefined,
        }));

        // Filter if needed
        if (category) {
          patterns = patterns.filter((p) => p.category === category);
        }
        if (sentiment) {
          patterns = patterns.filter((p) => p.sentiment === sentiment);
        }

        // Only verified patterns
        const verifiedPatterns = patterns.filter((p) => p.verifiedAt && p.accuracy !== undefined);

        // Group by category and sentiment
        const statsMap = new Map<string, PatternStats>();

        verifiedPatterns.forEach((pattern) => {
          const key = `${pattern.category}-${pattern.sentiment}`;
          if (!statsMap.has(key)) {
            statsMap.set(key, {
              category: pattern.category,
              sentiment: pattern.sentiment,
              avgAccuracy: 0,
              avgPriceAccuracy: 0,
              avgTimeAccuracy: 0,
              avgImpact: 0,
              avgTimeToImpact: 0,
              sampleSize: 0,
              successRate: 0,
            });
          }

          const stats = statsMap.get(key)!;
          stats.sampleSize++;
          stats.avgAccuracy += pattern.accuracy || 0;
          stats.avgPriceAccuracy += pattern.priceAccuracy || 0;
          stats.avgTimeAccuracy += pattern.timeAccuracy || 0;
          stats.avgImpact += pattern.actualImpact || 0;
          stats.avgTimeToImpact += pattern.actualTimeToImpact || 0;

          // Count successful predictions (accuracy > 70%)
          if ((pattern.accuracy || 0) > 70) {
            stats.successRate += 1;
          }
        });

        // Calculate averages
        const stats: PatternStats[] = Array.from(statsMap.values()).map((stat) => ({
          ...stat,
          avgAccuracy: stat.sampleSize > 0 ? stat.avgAccuracy / stat.sampleSize : 0,
          avgPriceAccuracy: stat.sampleSize > 0 ? stat.avgPriceAccuracy / stat.sampleSize : 0,
          avgTimeAccuracy: stat.sampleSize > 0 ? stat.avgTimeAccuracy / stat.sampleSize : 0,
          avgImpact: stat.sampleSize > 0 ? stat.avgImpact / stat.sampleSize : 0,
          avgTimeToImpact: stat.sampleSize > 0 ? stat.avgTimeToImpact / stat.sampleSize : 0,
          successRate: stat.sampleSize > 0 ? (stat.successRate / stat.sampleSize) * 100 : 0,
        }));

        resolve(stats);
      };

      request.onerror = () => {
        reject(new Error('Failed to get pattern stats'));
      };
    });
  }

  /**
   * الحصول على الأنماط غير الم verified
   */
  async getUnverifiedPatterns(limit: number = 50): Promise<PatternRecord[]> {
    await this.initialize();

    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      const transaction = this.db.transaction(['patterns'], 'readonly');
      const objectStore = transaction.objectStore('patterns');
      const request = objectStore.getAll();

      request.onsuccess = () => {
        const patterns: PatternRecord[] = request.result
          .map((p: any) => ({
            ...p,
            createdAt: new Date(p.createdAt),
            updatedAt: new Date(p.updatedAt),
            verifiedAt: p.verifiedAt ? new Date(p.verifiedAt) : undefined,
          }))
          .filter((p: PatternRecord) => !p.verifiedAt)
          .sort((a: PatternRecord, b: PatternRecord) => b.createdAt.getTime() - a.createdAt.getTime())
          .slice(0, limit);

        resolve(patterns);
      };

      request.onerror = () => {
        reject(new Error('Failed to get unverified patterns'));
      };
    });
  }

  /**
   * حذف أنماط قديمة
   */
  async deleteOldPatterns(daysOld: number = 90): Promise<number> {
    await this.initialize();

    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      const transaction = this.db.transaction(['patterns'], 'readwrite');
      const objectStore = transaction.objectStore('patterns');
      const request = objectStore.getAll();

      request.onsuccess = () => {
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - daysOld);

        const patterns: PatternRecord[] = request.result.map((p: any) => ({
          ...p,
          createdAt: new Date(p.createdAt),
          updatedAt: new Date(p.updatedAt),
          verifiedAt: p.verifiedAt ? new Date(p.verifiedAt) : undefined,
        }));

        const oldPatterns = patterns.filter((p) => p.createdAt < cutoffDate);
        let deletedCount = 0;

        oldPatterns.forEach((pattern) => {
          const deleteRequest = objectStore.delete(pattern.id);
          deleteRequest.onsuccess = () => {
            deletedCount++;
            if (deletedCount === oldPatterns.length) {
              resolve(deletedCount);
            }
          };
        });

        if (oldPatterns.length === 0) {
          resolve(0);
        }
      };

      request.onerror = () => {
        reject(new Error('Failed to delete old patterns'));
      };
    });
  }

  /**
   * الحصول على إحصائيات عامة
   */
  async getOverallStats(): Promise<{
    totalPatterns: number;
    verifiedPatterns: number;
    avgAccuracy: number;
    totalCategories: number;
  }> {
    await this.initialize();

    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      const transaction = this.db.transaction(['patterns'], 'readonly');
      const objectStore = transaction.objectStore('patterns');
      const request = objectStore.getAll();

      request.onsuccess = () => {
        const patterns: PatternRecord[] = request.result.map((p: any) => ({
          ...p,
          createdAt: new Date(p.createdAt),
          updatedAt: new Date(p.updatedAt),
          verifiedAt: p.verifiedAt ? new Date(p.verifiedAt) : undefined,
        }));

        const verifiedPatterns = patterns.filter((p) => p.verifiedAt && p.accuracy !== undefined);
        const avgAccuracy =
          verifiedPatterns.length > 0
            ? verifiedPatterns.reduce((sum, p) => sum + (p.accuracy || 0), 0) / verifiedPatterns.length
            : 0;

        const categories = new Set(patterns.map((p) => p.category));

        resolve({
          totalPatterns: patterns.length,
          verifiedPatterns: verifiedPatterns.length,
          avgAccuracy: Math.round(avgAccuracy * 100) / 100,
          totalCategories: categories.size,
        });
      };

      request.onerror = () => {
        reject(new Error('Failed to get overall stats'));
      };
    });
  }
}

// Singleton instance
let patternDBInstance: PatternDatabase | null = null;

/**
 * الحصول على instance قاعدة البيانات
 */
export function getPatternDatabase(): PatternDatabase {
  if (!patternDBInstance) {
    patternDBInstance = new PatternDatabase();
  }
  return patternDBInstance;
}





