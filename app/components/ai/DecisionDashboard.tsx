/**
 * Decision Dashboard
 * لوحة عرض القرارات الذكية
 */

import { motion, AnimatePresence } from 'motion/react';
import {
  Brain,
  TrendingUp,
  TrendingDown,
  AlertCircle,
  Target,
  Clock,
  BarChart3,
  Activity,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Zap,
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { Decision } from '../../services/DecisionEngine';
import { getSmartAlertsService, SmartAlert } from '../../services/SmartAlertsService';
import { useDataIntegration } from '../../contexts/DataIntegrationContext';

interface DecisionDashboardProps {
  decision: Decision | null;
  isLoading?: boolean;
}

export function DecisionDashboard({ decision, isLoading }: DecisionDashboardProps) {
  const { goldPrice } = useDataIntegration();
  const [alerts, setAlerts] = useState<SmartAlert[]>([]);
  const [selectedTab, setSelectedTab] = useState<'decision' | 'alerts' | 'details'>('decision');

  useEffect(() => {
    const alertsService = getSmartAlertsService();
    const updateAlerts = () => {
      setAlerts(alertsService.getActiveAlerts());
    };

    // Initial load
    updateAlerts();

    // Subscribe to new alerts
    const unsubscribe = alertsService.addListener((alert) => {
      updateAlerts();
    });

    // Update every 5 seconds
    const interval = setInterval(updateAlerts, 5000);

    return () => {
      unsubscribe();
      clearInterval(interval);
    };
  }, []);

  if (isLoading) {
    return (
      <div className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-6">
        <div className="flex items-center justify-center gap-3">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          >
            <Activity className="w-5 h-5 text-[#7C4DFF]" />
          </motion.div>
          <span className="text-sm text-zinc-400">جاري تحليل البيانات...</span>
        </div>
      </div>
    );
  }

  if (!decision) {
    return (
      <div className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-6">
        <div className="text-center py-8">
          <Brain className="w-12 h-12 mx-auto mb-3 text-zinc-600" />
          <p className="text-sm text-zinc-500">لا توجد قرارات متاحة حالياً</p>
        </div>
      </div>
    );
  }

  const getActionColor = (action: Decision['action']) => {
    switch (action) {
      case 'STRONG_BUY':
        return '#00E676';
      case 'BUY':
        return '#7C4DFF';
      case 'SELL':
        return '#FF1744';
      case 'STRONG_SELL':
        return '#F44336';
      default:
        return '#F5C518';
    }
  };

  const getActionLabel = (action: Decision['action']) => {
    switch (action) {
      case 'STRONG_BUY':
        return 'شراء قوي';
      case 'BUY':
        return 'شراء';
      case 'SELL':
        return 'بيع';
      case 'STRONG_SELL':
        return 'بيع قوي';
      default:
        return 'انتظار';
    }
  };

  const getUrgencyLabel = (urgency: Decision['urgency']) => {
    switch (urgency) {
      case 'immediate':
        return 'فوري';
      case 'soon':
        return 'قريباً';
      default:
        return 'عند الاستعداد';
    }
  };

  const actionColor = getActionColor(decision.action);
  const criticalAlerts = alerts.filter((a) => a.priority === 'critical').length;
  const highAlerts = alerts.filter((a) => a.priority === 'high').length;

  return (
    <div className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-zinc-800">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Brain className="w-5 h-5 text-[#7C4DFF]" />
            <h3 className="text-lg font-bold">لوحة القرارات</h3>
          </div>
          <div className="flex items-center gap-2">
            {criticalAlerts > 0 && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="flex items-center gap-1 px-2 py-1 bg-red-500/20 text-red-400 rounded text-xs font-mono"
              >
                <AlertCircle className="w-3 h-3" />
                {criticalAlerts}
              </motion.div>
            )}
            {highAlerts > 0 && (
              <div className="flex items-center gap-1 px-2 py-1 bg-yellow-500/20 text-yellow-400 rounded text-xs font-mono">
                {highAlerts}
              </div>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2">
          {(['decision', 'alerts', 'details'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setSelectedTab(tab)}
              className={`px-3 py-1.5 rounded text-xs font-mono transition-all ${
                selectedTab === tab
                  ? 'bg-[#7C4DFF] text-white'
                  : 'bg-zinc-800/50 text-zinc-400 hover:bg-zinc-800'
              }`}
            >
              {tab === 'decision' ? 'القرار' : tab === 'alerts' ? `التنبيهات (${alerts.length})` : 'التفاصيل'}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <AnimatePresence mode="wait">
          {selectedTab === 'decision' && (
            <motion.div
              key="decision"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              {/* Main Decision Card */}
              <div
                className="p-4 rounded-lg border-2"
                style={{
                  borderColor: actionColor,
                  backgroundColor: `${actionColor}10`,
                }}
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      {decision.action.includes('BUY') ? (
                        <TrendingUp className="w-5 h-5" style={{ color: actionColor }} />
                      ) : decision.action.includes('SELL') ? (
                        <TrendingDown className="w-5 h-5" style={{ color: actionColor }} />
                      ) : (
                        <Activity className="w-5 h-5" style={{ color: actionColor }} />
                      )}
                      <span className="text-2xl font-bold" style={{ color: actionColor }}>
                        {getActionLabel(decision.action)}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-400 font-mono">{decision.action}</p>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold" style={{ color: actionColor }}>
                      {decision.confidence}%
                    </div>
                    <div className="text-xs text-zinc-500">الثقة</div>
                  </div>
                </div>

                <div className="mb-3">
                  <p className="text-sm text-zinc-300 mb-1">{decision.primaryReasonAr}</p>
                  <p className="text-xs text-zinc-500">{decision.primaryReason}</p>
                </div>

                <div className="flex items-center gap-2 text-xs">
                  <div className="flex items-center gap-1 text-zinc-500">
                    <Clock className="w-3 h-3" />
                    {getUrgencyLabel(decision.urgency)}
                  </div>
                  <div className="flex items-center gap-1 text-zinc-500">
                    <Target className="w-3 h-3" />
                    صالح لـ {decision.validFor} دقيقة
                  </div>
                </div>
              </div>

              {/* Trade Levels */}
              <div className="grid grid-cols-3 gap-2">
                <div className="bg-zinc-800/50 rounded-lg p-3">
                  <div className="text-xs text-zinc-500 mb-1">سعر الدخول</div>
                  <div className="text-lg font-bold font-mono">${decision.entryPrice.toFixed(2)}</div>
                </div>
                <div className="bg-zinc-800/50 rounded-lg p-3">
                  <div className="text-xs text-zinc-500 mb-1">الهدف</div>
                  <div className="text-lg font-bold font-mono text-[#00E676]">
                    ${decision.targetPrice.toFixed(2)}
                  </div>
                </div>
                <div className="bg-zinc-800/50 rounded-lg p-3">
                  <div className="text-xs text-zinc-500 mb-1">وقف الخسارة</div>
                  <div className="text-lg font-bold font-mono text-[#FF1744]">
                    ${decision.stopLoss.toFixed(2)}
                  </div>
                </div>
              </div>

              {/* Risk/Reward */}
              <div className="bg-zinc-800/50 rounded-lg p-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-zinc-500">نسبة المخاطرة/المكسب</span>
                  <span className="text-sm font-bold font-mono">{decision.riskRewardRatio.toFixed(2)}:1</span>
                </div>
              </div>
            </motion.div>
          )}

          {selectedTab === 'alerts' && (
            <motion.div
              key="alerts"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-2"
            >
              {alerts.length === 0 ? (
                <div className="text-center py-8 text-zinc-500 text-sm">لا توجد تنبيهات نشطة</div>
              ) : (
                alerts.map((alert) => (
                  <motion.div
                    key={alert.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="bg-zinc-800/50 rounded-lg p-3 border border-zinc-700"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span
                            className={`text-xs px-2 py-0.5 rounded font-mono ${
                              alert.priority === 'critical'
                                ? 'bg-red-500/20 text-red-400'
                                : alert.priority === 'high'
                                ? 'bg-yellow-500/20 text-yellow-400'
                                : 'bg-blue-500/20 text-blue-400'
                            }`}
                          >
                            {alert.priority === 'critical' ? 'حرج' : alert.priority === 'high' ? 'عالي' : 'متوسط'}
                          </span>
                          <span className="text-xs text-zinc-500">{alert.type}</span>
                        </div>
                        <h4 className="font-bold text-sm mb-1">{alert.titleAr}</h4>
                        <p className="text-xs text-zinc-400">{alert.descriptionAr}</p>
                      </div>
                    </div>
                    <div className="text-xs text-zinc-600">
                      {new Date(alert.createdAt).toLocaleTimeString('ar-SA')}
                    </div>
                  </motion.div>
                ))
              )}
            </motion.div>
          )}

          {selectedTab === 'details' && (
            <motion.div
              key="details"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              {/* Confidence Breakdown */}
              <div>
                <h4 className="text-sm font-bold mb-3">تفصيل الثقة</h4>
                <div className="space-y-2">
                  {[
                    { label: 'الأخبار', value: decision.newsConfidence, color: '#00E676' },
                    { label: 'الفني', value: decision.technicalConfidence, color: '#7C4DFF' },
                    { label: 'الأنماط', value: decision.patternConfidence, color: '#F5C518' },
                    { label: 'AI', value: decision.aiConfidence, color: '#FF1744' },
                  ].map((item) => (
                    <div key={item.label} className="flex items-center gap-3">
                      <div className="w-20 text-xs text-zinc-500">{item.label}</div>
                      <div className="flex-1 bg-zinc-800 rounded-full h-2">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${item.value}%` }}
                          transition={{ duration: 0.5 }}
                          className="h-2 rounded-full"
                          style={{ backgroundColor: item.color }}
                        />
                      </div>
                      <div className="w-12 text-xs font-mono text-right">{item.value}%</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Supporting Factors */}
              {decision.supportingFactorsAr.length > 0 && (
                <div>
                  <h4 className="text-sm font-bold mb-3">العوامل الداعمة</h4>
                  <ul className="space-y-1">
                    {decision.supportingFactorsAr.map((factor, idx) => (
                      <li key={idx} className="text-xs text-zinc-400 flex items-start gap-2">
                        <CheckCircle2 className="w-3 h-3 text-[#00E676] mt-0.5 flex-shrink-0" />
                        {factor}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Risks */}
              {decision.risksAr.length > 0 && (
                <div>
                  <h4 className="text-sm font-bold mb-3">المخاطر</h4>
                  <ul className="space-y-1">
                    {decision.risksAr.map((risk, idx) => (
                      <li key={idx} className="text-xs text-zinc-400 flex items-start gap-2">
                        <AlertTriangle className="w-3 h-3 text-[#FF1744] mt-0.5 flex-shrink-0" />
                        {risk}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Related News */}
              {decision.relatedNews.length > 0 && (
                <div>
                  <h4 className="text-sm font-bold mb-3">الأخبار ذات الصلة ({decision.relatedNews.length})</h4>
                  <div className="space-y-2">
                    {decision.relatedNews.slice(0, 3).map((news) => (
                      <div key={news.id} className="bg-zinc-800/50 rounded p-2 text-xs">
                        <div className="font-medium mb-1">{news.titleAr}</div>
                        <div className="text-zinc-500">{news.source}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}





