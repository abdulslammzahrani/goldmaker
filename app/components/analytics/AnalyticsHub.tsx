import { motion, AnimatePresence } from 'motion/react';
import { BarChart3, TrendingUp, GitCompareArrows, Flame, Shield, X } from 'lucide-react';
import { useState } from 'react';
import { PerformanceDashboard } from './PerformanceDashboard';
import { BacktestingSystem } from './BacktestingSystem';
import { CorrelationMatrix } from './CorrelationMatrix';
import { MarketHeatmap } from './MarketHeatmap';
import { RiskScoreSystem } from './RiskScoreSystem';

type AnalyticsFeature = 'performance' | 'backtest' | 'correlation' | 'heatmap' | 'risk' | null;

export function AnalyticsHub() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeFeature, setActiveFeature] = useState<AnalyticsFeature>(null);

  const analyticsFeatures = [
    {
      id: 'performance' as const,
      icon: BarChart3,
      label: 'لوحة الأداء',
      description: 'إحصائيات شاملة للأداء',
      color: '#F5C518',
    },
    {
      id: 'backtest' as const,
      icon: TrendingUp,
      label: 'اختبار الاستراتيجيات',
      description: 'اختبار على بيانات تاريخية',
      color: '#7C4DFF',
    },
    {
      id: 'correlation' as const,
      icon: GitCompareArrows,
      label: 'مصفوفة الارتباطات',
      description: 'علاقات الأصول المالية',
      color: '#00E676',
    },
    {
      id: 'heatmap' as const,
      icon: Flame,
      label: 'خريطة السوق',
      description: 'حرارة تحركات الأصول',
      color: '#FF1744',
    },
    {
      id: 'risk' as const,
      icon: Shield,
      label: 'تقييم المخاطر',
      description: 'نظام شامل للمخاطر',
      color: '#00E676',
    },
  ];

  const renderFeatureContent = () => {
    switch (activeFeature) {
      case 'performance':
        return <PerformanceDashboard />;
      case 'backtest':
        return <BacktestingSystem />;
      case 'correlation':
        return <CorrelationMatrix />;
      case 'heatmap':
        return <MarketHeatmap />;
      case 'risk':
        return <RiskScoreSystem />;
      default:
        return null;
    }
  };

  return (
    <>
      {/* Analytics Hub Floating Button */}
      <motion.button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-24 right-4 z-50 w-14 h-14 bg-gradient-to-br from-[#F5C518] to-[#F5C518]/60 rounded-full shadow-lg shadow-[#F5C518]/50 flex items-center justify-center"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        animate={{
          boxShadow: [
            '0 0 20px rgba(245, 197, 24, 0.5)',
            '0 0 30px rgba(245, 197, 24, 0.8)',
            '0 0 20px rgba(245, 197, 24, 0.5)',
          ],
        }}
        transition={{
          boxShadow: {
            duration: 2,
            repeat: Infinity,
          },
        }}
      >
        <BarChart3 className="w-6 h-6 text-zinc-950" />
      </motion.button>

      {/* Analytics Hub Modal */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                setIsOpen(false);
                setActiveFeature(null);
              }}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50"
            />

            {/* Modal Content */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="fixed inset-4 z-50 bg-zinc-900/95 backdrop-blur-xl border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col"
            >
              {/* Header */}
              <div className="px-6 py-4 border-b border-zinc-800 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-[#F5C518] to-[#F5C518]/60 rounded-lg flex items-center justify-center">
                    <BarChart3 className="w-5 h-5 text-zinc-950" />
                  </div>
                  <div>
                    <h2 className="font-bold text-lg">مركز التحليلات المتقدمة</h2>
                    <p className="text-xs text-zinc-500 font-mono">Analytics Hub</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setIsOpen(false);
                    setActiveFeature(null);
                  }}
                  className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-zinc-800 transition-colors"
                >
                  <X className="w-5 h-5 text-zinc-400" />
                </button>
              </div>

              {/* Content */}
              <div className="flex-1 overflow-y-auto">
                {!activeFeature ? (
                  /* Feature Grid */
                  <div className="p-6">
                    <div className="grid grid-cols-2 gap-3 mb-4">
                      {analyticsFeatures.slice(0, 4).map((feature, idx) => (
                        <motion.button
                          key={feature.id}
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: idx * 0.1 }}
                          onClick={() => setActiveFeature(feature.id)}
                          className="bg-zinc-800/50 backdrop-blur-md border border-zinc-700 rounded-xl p-4 text-right hover:border-zinc-600 transition-all aspect-square flex flex-col justify-between"
                        >
                          <div
                            className="w-12 h-12 rounded-lg flex items-center justify-center"
                            style={{ backgroundColor: `${feature.color}15` }}
                          >
                            <feature.icon className="w-6 h-6" style={{ color: feature.color }} />
                          </div>
                          <div>
                            <h3 className="font-bold text-white mb-1">{feature.label}</h3>
                            <p className="text-xs text-zinc-500">{feature.description}</p>
                          </div>
                        </motion.button>
                      ))}
                    </div>

                    {/* Risk Score - Full Width */}
                    <motion.button
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.4 }}
                      onClick={() => setActiveFeature('risk')}
                      className="w-full bg-zinc-800/50 backdrop-blur-md border border-zinc-700 rounded-xl p-4 text-right hover:border-zinc-600 transition-all"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className="w-12 h-12 rounded-lg flex items-center justify-center"
                          style={{ backgroundColor: `${analyticsFeatures[4].color}15` }}
                        >
                          <Shield className="w-6 h-6" style={{ color: analyticsFeatures[4].color }} />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-bold text-white mb-1">{analyticsFeatures[4].label}</h3>
                          <p className="text-xs text-zinc-500">{analyticsFeatures[4].description}</p>
                        </div>
                      </div>
                    </motion.button>
                  </div>
                ) : (
                  /* Feature Detail */
                  <div className="p-6">
                    <button
                      onClick={() => setActiveFeature(null)}
                      className="mb-4 text-sm text-zinc-400 hover:text-white transition-colors flex items-center gap-2"
                    >
                      ← العودة إلى القائمة
                    </button>
                    {renderFeatureContent()}
                  </div>
                )}
              </div>

              {/* Scanline Effect */}
              <div
                className="absolute inset-0 pointer-events-none opacity-5"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.03) 2px, rgba(255,255,255,0.03) 4px)',
                }}
              />
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
