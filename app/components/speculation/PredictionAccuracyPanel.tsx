/**
 * Prediction Accuracy Panel
 * لوحة عرض دقة التنبؤات
 * 
 * - عرض دقة التنبؤات السابقة
 * - مقارنة التنبؤات بالأسعار الفعلية
 * - إحصائيات شاملة
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  TrendingUp,
  TrendingDown,
  Target,
  BarChart3,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Award,
  Activity,
  Clock,
  Zap,
} from 'lucide-react';
import {
  getPredictionTrackingService,
  TrackedPrediction,
} from '../../services/ml/PredictionTrackingService';
import {
  getPredictionValidationService,
} from '../../services/ml/PredictionValidationService';
import { useDataIntegration } from '../../contexts/DataIntegrationContext';

// ============================================================================
// Types
// ============================================================================

interface PredictionAccuracyPanelProps {
  lang?: 'en' | 'ar';
  onClose?: () => void;
}

// ============================================================================
// Component
// ============================================================================

export function PredictionAccuracyPanel({
  lang = 'ar',
  onClose,
}: PredictionAccuracyPanelProps) {
  const [predictions, setPredictions] = useState<TrackedPrediction[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedPrediction, setSelectedPrediction] = useState<string | null>(null);
  const { historicalData } = useDataIntegration();

  useEffect(() => {
    loadData();
    
    // تحديث كل 30 ثانية
    const interval = setInterval(loadData, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const trackingService = getPredictionTrackingService();
      const validationService = getPredictionValidationService();

      // جلب جميع التنبؤات
      const all = await trackingService.getAllPredictions();
      setPredictions(all.sort((a, b) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      ));

      // جلب الإحصائيات
      const accuracyStats = await validationService.getAccuracyStats();
      setStats(accuracyStats);

      // التحقق التلقائي من التنبؤات المنتهية (في الخلفية، لا ننتظرها)
      if (historicalData && historicalData.length > 0) {
        validationService.autoValidateExpiredPredictions(async (time: number) => {
          // البحث عن السعر في historicalData
          const candle = historicalData.find(
            (c) => Math.abs(c.timestamp.getTime() - time) < 60000
          );
          return candle?.close || null;
        }).catch(err => {
          console.error('خطأ في التحقق التلقائي:', err);
          // لا نعرض الخطأ للمستخدم لأنه عملية في الخلفية
        });
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'حدث خطأ غير متوقع';
      console.error('فشل تحميل بيانات الدقة:', error);
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: TrackedPrediction['status']) => {
    switch (status) {
      case 'completed':
        return 'text-green-500';
      case 'pending':
        return 'text-yellow-500';
      case 'expired':
        return 'text-red-500';
      case 'validating':
        return 'text-blue-500';
      default:
        return 'text-zinc-500';
    }
  };

  const getStatusIcon = (status: TrackedPrediction['status']) => {
    switch (status) {
      case 'completed':
        return CheckCircle2;
      case 'pending':
        return Clock;
      case 'expired':
        return XCircle;
      case 'validating':
        return Activity;
      default:
        return AlertCircle;
    }
  };

  const getGradeColor = (grade: string) => {
    if (grade.startsWith('A')) return 'text-green-500';
    if (grade.startsWith('B')) return 'text-blue-500';
    if (grade.startsWith('C')) return 'text-yellow-500';
    if (grade.startsWith('D')) return 'text-orange-500';
    return 'text-red-500';
  };

  if (loading) {
    return (
      <div className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-xl p-6">
        <div className="flex items-center justify-center py-8">
          <Activity className="w-6 h-6 text-zinc-500 animate-spin" />
          <span className="ml-2 text-zinc-400">
            {lang === 'ar' ? 'جاري التحميل...' : 'Loading...'}
          </span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Target className="w-5 h-5 text-[#F5C518]" />
            <h3 className="text-lg font-bold text-zinc-100">
              {lang === 'ar' ? 'دقة التنبؤات' : 'Prediction Accuracy'}
            </h3>
          </div>
          {onClose && (
            <button
              onClick={onClose}
              className="text-zinc-500 hover:text-zinc-300 transition-colors"
            >
              ✕
            </button>
          )}
        </div>
        <div className="bg-red-900/20 border border-red-800/50 rounded-lg p-4">
          <div className="flex items-center gap-2 text-red-400 mb-2">
            <AlertCircle className="w-5 h-5" />
            <span className="font-semibold">
              {lang === 'ar' ? 'خطأ في التحميل' : 'Loading Error'}
            </span>
          </div>
          <p className="text-red-300 text-sm">{error}</p>
          <button
            onClick={loadData}
            className="mt-4 px-4 py-2 bg-red-800/50 hover:bg-red-800/70 rounded-lg text-red-200 text-sm transition-colors"
          >
            {lang === 'ar' ? 'إعادة المحاولة' : 'Retry'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-xl p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Target className="w-5 h-5 text-[#F5C518]" />
          <h3 className="text-lg font-bold text-zinc-100">
            {lang === 'ar' ? 'دقة التنبؤات' : 'Prediction Accuracy'}
          </h3>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="text-zinc-500 hover:text-zinc-300 transition-colors"
          >
            ✕
          </button>
        )}
      </div>

      {/* Overall Stats */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-zinc-800/50 rounded-lg p-4 border border-zinc-700/50"
          >
            <div className="flex items-center gap-2 mb-2">
              <BarChart3 className="w-4 h-4 text-zinc-400" />
              <span className="text-xs text-zinc-500">
                {lang === 'ar' ? 'إجمالي التنبؤات' : 'Total'}
              </span>
            </div>
            <div className="text-2xl font-bold text-zinc-100">
              {stats.totalPredictions}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-zinc-800/50 rounded-lg p-4 border border-zinc-700/50"
          >
            <div className="flex items-center gap-2 mb-2">
              <Award className="w-4 h-4 text-[#F5C518]" />
              <span className="text-xs text-zinc-500">
                {lang === 'ar' ? 'متوسط الدقة' : 'Avg Accuracy'}
              </span>
            </div>
            <div className="text-2xl font-bold text-[#F5C518]">
              {stats.averageAccuracy.toFixed(1)}%
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-zinc-800/50 rounded-lg p-4 border border-zinc-700/50"
          >
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-4 h-4 text-green-500" />
              <span className="text-xs text-zinc-500">
                {lang === 'ar' ? 'دقة الاتجاه' : 'Direction'}
              </span>
            </div>
            <div className="text-2xl font-bold text-green-500">
              {stats.averageDirectionAccuracy.toFixed(1)}%
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-zinc-800/50 rounded-lg p-4 border border-zinc-700/50"
          >
            <div className="flex items-center gap-2 mb-2">
              <Zap className="w-4 h-4 text-blue-500" />
              <span className="text-xs text-zinc-500">
                {lang === 'ar' ? 'MAPE' : 'MAPE'}
              </span>
            </div>
            <div className="text-2xl font-bold text-blue-500">
              {stats.averageMAPE.toFixed(2)}%
            </div>
          </motion.div>
        </div>
      )}

      {/* Predictions List */}
      <div className="space-y-3 max-h-[500px] overflow-y-auto">
        <h4 className="text-sm font-semibold text-zinc-400 mb-3">
          {lang === 'ar' ? 'التنبؤات السابقة' : 'Previous Predictions'}
        </h4>

        {predictions.length === 0 ? (
          <div className="text-center py-8 text-zinc-500">
            {lang === 'ar' 
              ? 'لا توجد تنبؤات حتى الآن' 
              : 'No predictions yet'}
          </div>
        ) : (
          predictions.map((pred) => {
            const StatusIcon = getStatusIcon(pred.status);
            const isSelected = selectedPrediction === pred.id;

            return (
              <motion.div
                key={pred.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className={`bg-zinc-800/30 rounded-lg p-4 border cursor-pointer transition-all ${
                  isSelected
                    ? 'border-[#F5C518] bg-zinc-800/50'
                    : 'border-zinc-700/50 hover:border-zinc-600'
                }`}
                onClick={() => setSelectedPrediction(isSelected ? null : pred.id)}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <StatusIcon className={`w-4 h-4 ${getStatusColor(pred.status)}`} />
                    <span className="text-sm font-mono text-zinc-400">
                      {new Date(pred.createdAt).toLocaleDateString(lang === 'ar' ? 'ar-SA' : 'en-US')}
                    </span>
                    <span className="text-xs text-zinc-600">
                      {pred.timeframe === 'day' 
                        ? (lang === 'ar' ? 'يوم' : 'Day')
                        : (lang === 'ar' ? 'أسبوع' : 'Week')}
                    </span>
                  </div>
                  {pred.accuracy && (
                    <div className="flex items-center gap-2">
                      <span className={`text-lg font-bold ${getGradeColor(pred.accuracy.grade)}`}>
                        {pred.accuracy.grade}
                      </span>
                      <span className="text-sm text-zinc-400">
                        {pred.accuracy.overallScore.toFixed(1)}%
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-4 text-xs text-zinc-500">
                  <span>
                    {lang === 'ar' ? 'السعر:' : 'Price:'} ${pred.currentPriceAtPrediction.toFixed(2)}
                  </span>
                  <span>
                    {lang === 'ar' ? 'الاتجاه:' : 'Direction:'}{' '}
                    {pred.prediction.overallDirection === 'up' ? (
                      <span className="text-green-500">↑</span>
                    ) : pred.prediction.overallDirection === 'down' ? (
                      <span className="text-red-500">↓</span>
                    ) : (
                      <span className="text-yellow-500">→</span>
                    )}
                  </span>
                  <span>
                    {lang === 'ar' ? 'الثقة:' : 'Confidence:'}{' '}
                    {pred.prediction.overallConfidence}%
                  </span>
                </div>

                {/* Expanded Details */}
                <AnimatePresence>
                  {isSelected && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="mt-4 pt-4 border-t border-zinc-700/50 space-y-3"
                    >
                      {pred.accuracy ? (
                        <>
                          <div className="grid grid-cols-2 gap-4 text-xs">
                            <div>
                              <span className="text-zinc-500">
                                {lang === 'ar' ? 'MAE:' : 'MAE:'}
                              </span>
                              <span className="ml-2 text-zinc-300 font-mono">
                                ${pred.accuracy.priceAccuracy.mae.toFixed(2)}
                              </span>
                            </div>
                            <div>
                              <span className="text-zinc-500">
                                {lang === 'ar' ? 'RMSE:' : 'RMSE:'}
                              </span>
                              <span className="ml-2 text-zinc-300 font-mono">
                                ${pred.accuracy.priceAccuracy.rmse.toFixed(2)}
                              </span>
                            </div>
                            <div>
                              <span className="text-zinc-500">
                                {lang === 'ar' ? 'MAPE:' : 'MAPE:'}
                              </span>
                              <span className="ml-2 text-zinc-300 font-mono">
                                {pred.accuracy.priceAccuracy.mape.toFixed(2)}%
                              </span>
                            </div>
                            <div>
                              <span className="text-zinc-500">
                                {lang === 'ar' ? 'دقة الاتجاه:' : 'Direction:'}
                              </span>
                              <span className="ml-2 text-zinc-300 font-mono">
                                {pred.accuracy.directionAccuracy.percentage.toFixed(1)}%
                              </span>
                            </div>
                            <div>
                              <span className="text-zinc-500">
                                {lang === 'ar' ? 'نطاق الثقة:' : 'Confidence Band:'}
                              </span>
                              <span className="ml-2 text-zinc-300 font-mono">
                                {pred.accuracy.confidenceAccuracy.percentage.toFixed(1)}%
                              </span>
                            </div>
                            {pred.accuracy.targetAccuracy && (
                              <div>
                                <span className="text-zinc-500">
                                  {lang === 'ar' ? 'الأهداف:' : 'Targets:'}
                                </span>
                                <span className="ml-2 text-zinc-300 font-mono">
                                  {pred.accuracy.targetAccuracy.targetsHit}/{pred.accuracy.targetAccuracy.totalTargets}
                                </span>
                              </div>
                            )}
                          </div>
                          {pred.actualResults && (
                            <div className="text-xs text-zinc-500 pt-2 border-t border-zinc-700/30">
                              <span>
                                {lang === 'ar' ? 'السعر النهائي:' : 'Final Price:'}
                              </span>
                              <span className="ml-2 text-zinc-300 font-mono">
                                ${pred.actualResults.finalPrice?.toFixed(2) || 'N/A'}
                              </span>
                              {pred.actualResults.validatedAt && (
                                <span className="ml-4 text-zinc-600">
                                  ({new Date(pred.actualResults.validatedAt).toLocaleDateString(lang === 'ar' ? 'ar-SA' : 'en-US')})
                                </span>
                              )}
                            </div>
                          )}
                        </>
                      ) : (
                        <div className="text-center py-4 text-zinc-500 text-sm">
                          {pred.status === 'pending' ? (
                            lang === 'ar' 
                              ? '⏳ في انتظار التحقق...' 
                              : '⏳ Pending validation...'
                          ) : pred.status === 'expired' ? (
                            lang === 'ar'
                              ? '❌ انتهت صلاحية التنبؤ'
                              : '❌ Prediction expired'
                          ) : (
                            lang === 'ar'
                              ? '🔄 جاري التحقق...'
                              : '🔄 Validating...'
                          )}
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
}

