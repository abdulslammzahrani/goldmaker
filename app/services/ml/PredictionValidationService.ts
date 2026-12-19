/**
 * Prediction Validation Service
 * خدمة التحقق من دقة التنبؤات
 * 
 * - مقارنة التنبؤات بالأسعار الفعلية
 * - حساب مقاييس الدقة (MAE, RMSE, MAPE, Direction Accuracy)
 * - تقييم دقة نطاق الثقة
 */

import {
  getPredictionTrackingService,
  TrackedPrediction,
  PredictionAccuracy,
} from './PredictionTrackingService';
import { PredictionPoint } from './ChartPredictionService';

// ============================================================================
// Validation Logic
// ============================================================================

class PredictionValidationService {
  private trackingService = getPredictionTrackingService();

  /**
   * التحقق من تنبؤ واحد
   */
  async validatePrediction(
    predictionId: string,
    actualPrices: Array<{ time: number; price: number; timestamp: Date }>
  ): Promise<PredictionAccuracy> {
    try {
      console.log(`🔍 بدء التحقق من التنبؤ: ${predictionId} مع ${actualPrices.length} سعر فعلي`);
      
      const prediction = await this.trackingService.getPrediction(predictionId);
      
      if (!prediction) {
        throw new Error(`Prediction not found: ${predictionId}`);
      }

      if (actualPrices.length === 0) {
        throw new Error(`No actual prices provided for prediction: ${predictionId}`);
      }

      // تحديث التنبؤ بالأسعار الفعلية
      await this.trackingService.updatePredictionWithActuals(
        predictionId,
        actualPrices
      );

      // حساب الدقة
      const accuracy = this.calculateAccuracy(
        prediction.predictionPoints,
        actualPrices,
        prediction.prediction.targets
      );

      // حفظ الدقة
      await this.trackingService.updatePredictionAccuracy(predictionId, accuracy);

      console.log(
        `✅ تم التحقق من التنبؤ ${predictionId}: ` +
        `MAE: $${accuracy.priceAccuracy.mae.toFixed(2)}, ` +
        `MAPE: ${accuracy.priceAccuracy.mape.toFixed(2)}%, ` +
        `Direction: ${accuracy.directionAccuracy.percentage.toFixed(1)}%, ` +
        `Overall: ${accuracy.overallScore.toFixed(2)}% (${accuracy.grade})`
      );

      return accuracy;
    } catch (error) {
      console.error(`❌ خطأ في validatePrediction للتنبؤ ${predictionId}:`, error);
      throw error;
    }
  }

  /**
   * حساب دقة التنبؤ
   */
  private calculateAccuracy(
    predictedPoints: PredictionPoint[],
    actualPrices: Array<{ time: number; price: number; timestamp: Date }>,
    targets?: Array<{ price: number; type: string; isHit?: boolean }>
  ): PredictionAccuracy {
    // 1. دقة السعر (Price Accuracy)
    const priceErrors: number[] = [];
    const percentageErrors: number[] = [];

    for (const predicted of predictedPoints) {
      // البحث عن السعر الفعلي الأقرب في الوقت
      const actual = actualPrices.find(
        (a) => Math.abs(a.time - predicted.time) < 60000 // ضمن دقيقة
      );

      if (actual) {
        const error = Math.abs(actual.price - predicted.price);
        const percentageError = (error / predicted.price) * 100;

        priceErrors.push(error);
        percentageErrors.push(percentageError);
      }
    }

    const mae =
      priceErrors.length > 0
        ? priceErrors.reduce((sum, e) => sum + e, 0) / priceErrors.length
        : 0;

    const rmse =
      priceErrors.length > 0
        ? Math.sqrt(
            priceErrors.reduce((sum, e) => sum + e * e, 0) / priceErrors.length
          )
        : 0;

    const mape =
      percentageErrors.length > 0
        ? percentageErrors.reduce((sum, e) => sum + e, 0) /
          percentageErrors.length
        : 0;

    const averageError = mae;
    const maxError = priceErrors.length > 0 ? Math.max(...priceErrors) : 0;
    const minError = priceErrors.length > 0 ? Math.min(...priceErrors) : 0;

    // 2. دقة الاتجاه (Direction Accuracy)
    let correctDirection = 0;
    let incorrectDirection = 0;

    for (let i = 1; i < predictedPoints.length; i++) {
      const prevPredicted = predictedPoints[i - 1];
      const currPredicted = predictedPoints[i];

      const prevActual = actualPrices.find(
        (a) => Math.abs(a.time - prevPredicted.time) < 60000
      );
      const currActual = actualPrices.find(
        (a) => Math.abs(a.time - currPredicted.time) < 60000
      );

      if (prevActual && currActual) {
        const predictedDirection =
          currPredicted.price > prevPredicted.price ? 'up' : 'down';
        const actualDirection =
          currActual.price > prevActual.price ? 'up' : 'down';

        if (predictedDirection === actualDirection) {
          correctDirection++;
        } else {
          incorrectDirection++;
        }
      }
    }

    const totalDirectionChecks = correctDirection + incorrectDirection;
    const directionAccuracyPercentage =
      totalDirectionChecks > 0
        ? (correctDirection / totalDirectionChecks) * 100
        : 0;

    // 3. دقة نطاق الثقة (Confidence Band Accuracy)
    let withinBand = 0;
    let outsideBand = 0;

    for (const predicted of predictedPoints) {
      const actual = actualPrices.find(
        (a) => Math.abs(a.time - predicted.time) < 60000
      );

      if (actual) {
        if (
          actual.price >= predicted.priceLow &&
          actual.price <= predicted.priceHigh
        ) {
          withinBand++;
        } else {
          outsideBand++;
        }
      }
    }

    const totalBandChecks = withinBand + outsideBand;
    const confidenceBandPercentage =
      totalBandChecks > 0 ? (withinBand / totalBandChecks) * 100 : 0;

    // 4. دقة الأهداف (Target Accuracy)
    let targetAccuracy;
    if (targets && targets.length > 0) {
      let tp1Hit = false;
      let tp2Hit = false;
      let tp3Hit = false;
      let slHit = false;

      const finalPrice =
        actualPrices.length > 0
          ? actualPrices[actualPrices.length - 1].price
          : null;

      if (finalPrice) {
        for (const target of targets) {
          if (target.type === 'tp1') {
            tp1Hit = Math.abs(finalPrice - target.price) < 5; // ضمن 5 دولار
          } else if (target.type === 'tp2') {
            tp2Hit = Math.abs(finalPrice - target.price) < 5;
          } else if (target.type === 'tp3') {
            tp3Hit = Math.abs(finalPrice - target.price) < 5;
          } else if (target.type === 'sl') {
            slHit = Math.abs(finalPrice - target.price) < 5;
          }
        }
      }

      const targetsHit = [tp1Hit, tp2Hit, tp3Hit].filter(Boolean).length;
      const totalTargets = targets.filter((t) =>
        ['tp1', 'tp2', 'tp3'].includes(t.type)
      ).length;

      targetAccuracy = {
        tp1Hit,
        tp2Hit,
        tp3Hit,
        slHit,
        targetsHit,
        totalTargets,
      };
    }

    // 5. النتيجة الإجمالية (Overall Score)
    // وزن كل مقياس:
    // - دقة السعر: 40%
    // - دقة الاتجاه: 30%
    // - دقة نطاق الثقة: 20%
    // - دقة الأهداف: 10%

    const priceScore = Math.max(0, 100 - mape * 2); // كل 1% خطأ = -2 نقطة
    const directionScore = directionAccuracyPercentage;
    const confidenceScore = confidenceBandPercentage;
    const targetScore = targetAccuracy
      ? (targetAccuracy.targetsHit / targetAccuracy.totalTargets) * 100
      : 50; // افتراضي 50% إذا لم تكن هناك أهداف

    const overallScore =
      priceScore * 0.4 +
      directionScore * 0.3 +
      confidenceScore * 0.2 +
      targetScore * 0.1;

    // 6. التقييم (Grade)
    const grade = this.calculateGrade(overallScore);

    return {
      priceAccuracy: {
        mae,
        rmse,
        mape,
        averageError: averageError,
        maxError,
        minError,
      },
      directionAccuracy: {
        correct: correctDirection,
        incorrect: incorrectDirection,
        total: totalDirectionChecks,
        percentage: directionAccuracyPercentage,
      },
      confidenceAccuracy: {
        withinBand,
        outsideBand,
        total: totalBandChecks,
        percentage: confidenceBandPercentage,
      },
      targetAccuracy,
      overallScore: Math.round(overallScore * 100) / 100,
      grade,
    };
  }

  /**
   * حساب التقييم (Grade)
   */
  private calculateGrade(score: number): PredictionAccuracy['grade'] {
    if (score >= 95) return 'A+';
    if (score >= 90) return 'A';
    if (score >= 85) return 'B+';
    if (score >= 80) return 'B';
    if (score >= 75) return 'C+';
    if (score >= 70) return 'C';
    if (score >= 60) return 'D';
    return 'F';
  }

  /**
   * التحقق التلقائي من التنبؤات المنتهية
   */
  async autoValidateExpiredPredictions(
    getActualPriceAtTime: (time: number) => Promise<number | null>
  ): Promise<void> {
    try {
      const expired = await this.trackingService.checkExpiredPredictions();
      
      if (expired.length === 0) {
        console.log('ℹ️ لا توجد تنبؤات منتهية للتحقق منها');
        return;
      }

      console.log(`🔍 بدء التحقق من ${expired.length} تنبؤ منتهي...`);

      for (const prediction of expired) {
        try {
          console.log(`📊 التحقق من التنبؤ: ${prediction.id} (${prediction.timeframe})`);
          
          // جمع الأسعار الفعلية لكل نقطة تنبؤ
          const actualPrices: Array<{
            time: number;
            price: number;
            timestamp: Date;
          }> = [];

          let foundPrices = 0;
          let missingPrices = 0;

          for (const point of prediction.predictionPoints) {
            try {
              const actualPrice = await getActualPriceAtTime(point.time);
              if (actualPrice !== null && !isNaN(actualPrice)) {
                actualPrices.push({
                  time: point.time,
                  price: actualPrice,
                  timestamp: new Date(point.time),
                });
                foundPrices++;
              } else {
                missingPrices++;
              }
            } catch (error) {
              console.warn(`⚠️ فشل جلب السعر للوقت ${new Date(point.time).toISOString()}:`, error);
              missingPrices++;
            }
          }

          console.log(`📈 تم العثور على ${foundPrices} سعر فعلي من ${prediction.predictionPoints.length} نقطة`);

          if (actualPrices.length > 0) {
            const accuracy = await this.validatePrediction(prediction.id, actualPrices);
            console.log(
              `✅ تم التحقق من التنبؤ: ${prediction.id} - الدقة: ${accuracy.overallScore.toFixed(2)}% (${accuracy.grade})`
            );
          } else {
            console.warn(`⚠️ لم يتم العثور على أسعار فعلية للتنبؤ: ${prediction.id}`);
            // تحديث الحالة إلى expired إذا لم نجد أسعار
            await this.trackingService.updatePrediction(prediction.id, {
              status: 'expired',
            });
          }
        } catch (error) {
          console.error(
            `❌ فشل التحقق من التنبؤ ${prediction.id}:`,
            error instanceof Error ? error.message : error
          );
          // تحديث الحالة إلى expired في حالة الخطأ
          try {
            await this.trackingService.updatePrediction(prediction.id, {
              status: 'expired',
            });
          } catch (updateError) {
            console.error(`❌ فشل تحديث حالة التنبؤ ${prediction.id}:`, updateError);
          }
        }
      }

      console.log(`✅ انتهى التحقق من جميع التنبؤات المنتهية`);
    } catch (error) {
      console.error('❌ خطأ في autoValidateExpiredPredictions:', error);
      throw error;
    }
  }

  /**
   * الحصول على إحصائيات الدقة
   */
  async getAccuracyStats(): Promise<{
    totalPredictions: number;
    averageAccuracy: number;
    averageMAE: number;
    averageRMSE: number;
    averageMAPE: number;
    averageDirectionAccuracy: number;
    averageConfidenceAccuracy: number;
    gradeDistribution: Record<string, number>;
  }> {
    try {
      const completed = await this.trackingService.getAllPredictions('completed');
      const withAccuracy = completed.filter((p) => p.accuracy);

      if (withAccuracy.length === 0) {
        console.log('ℹ️ لا توجد تنبؤات مكتملة مع دقة للعرض');
        return {
          totalPredictions: 0,
          averageAccuracy: 0,
          averageMAE: 0,
          averageRMSE: 0,
          averageMAPE: 0,
          averageDirectionAccuracy: 0,
          averageConfidenceAccuracy: 0,
          gradeDistribution: {},
        };
      }

      const totalAccuracy = withAccuracy.reduce(
        (sum, p) => sum + (p.accuracy?.overallScore || 0),
        0
      );
      const totalMAE = withAccuracy.reduce(
        (sum, p) => sum + (p.accuracy?.priceAccuracy.mae || 0),
        0
      );
      const totalRMSE = withAccuracy.reduce(
        (sum, p) => sum + (p.accuracy?.priceAccuracy.rmse || 0),
        0
      );
      const totalMAPE = withAccuracy.reduce(
        (sum, p) => sum + (p.accuracy?.priceAccuracy.mape || 0),
        0
      );
      const totalDirection = withAccuracy.reduce(
        (sum, p) => sum + (p.accuracy?.directionAccuracy.percentage || 0),
        0
      );
      const totalConfidence = withAccuracy.reduce(
        (sum, p) => sum + (p.accuracy?.confidenceAccuracy.percentage || 0),
        0
      );

      const gradeDistribution: Record<string, number> = {};
      for (const pred of withAccuracy) {
        const grade = pred.accuracy?.grade || 'F';
        gradeDistribution[grade] = (gradeDistribution[grade] || 0) + 1;
      }

      const stats = {
        totalPredictions: withAccuracy.length,
        averageAccuracy: totalAccuracy / withAccuracy.length,
        averageMAE: totalMAE / withAccuracy.length,
        averageRMSE: totalRMSE / withAccuracy.length,
        averageMAPE: totalMAPE / withAccuracy.length,
        averageDirectionAccuracy: totalDirection / withAccuracy.length,
        averageConfidenceAccuracy: totalConfidence / withAccuracy.length,
        gradeDistribution,
      };

      console.log(`📊 إحصائيات الدقة: ${stats.totalPredictions} تنبؤ - متوسط الدقة: ${stats.averageAccuracy.toFixed(2)}%`);

      return stats;
    } catch (error) {
      console.error('❌ خطأ في getAccuracyStats:', error);
      throw error;
    }
  }
}

// Singleton
let instance: PredictionValidationService | null = null;

export function getPredictionValidationService(): PredictionValidationService {
  if (!instance) {
    instance = new PredictionValidationService();
  }
  return instance;
}

