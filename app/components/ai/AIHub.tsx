import { motion, AnimatePresence } from 'motion/react';
import { Brain, Sparkles, TrendingUp, Bell, X, Activity } from 'lucide-react';
import { useState, useEffect } from 'react';
import { PatternRecognition } from './PatternRecognition';
import { SentimentAnalysis } from './SentimentAnalysis';
import { PricePrediction } from './PricePrediction';
import { SmartAlerts } from './SmartAlerts';
import { NewsImpactAnalysis } from './NewsImpactAnalysis';
import { AdvancedRecommendationDisplay } from './AdvancedRecommendation';
import { useNews } from '../../contexts/NewsContext';
import { useDataIntegration } from '../../contexts/DataIntegrationContext';
import { calculateAllIndicators, generateTechnicalSignals, PriceData } from '../../services/TechnicalAnalysisService';
import { createDefaultAgents, updateAgentDecision, calculateConsensus } from '../../services/AgentOrchestrator';
import { generateRecommendation, RecommendationInput } from '../../services/RecommendationEngine';

type AIFeature = 'patterns' | 'sentiment' | 'prediction' | 'alerts' | 'news-impact' | 'recommendation' | null;

export function AIHub() {
  const { newsAnalysis } = useNews();
  const { goldPrice, historicalData } = useDataIntegration();
  const [isOpen, setIsOpen] = useState(false);
  const [activeFeature, setActiveFeature] = useState<AIFeature>(null);
  const [currentRecommendation, setCurrentRecommendation] = useState<any>(null);

  const aiFeatures = [
    {
      id: 'patterns' as const,
      icon: TrendingUp,
      label: 'كشف الأنماط',
      description: 'التعرف على أنماط الشموع',
      color: '#00E676',
    },
    {
      id: 'sentiment' as const,
      icon: Brain,
      label: 'تحليل المشاعر',
      description: 'تحليل معنويات السوق',
      color: '#7C4DFF',
    },
    {
      id: 'prediction' as const,
      icon: Sparkles,
      label: 'التنبؤ بالأسعار',
      description: 'نماذج التنبؤ بالذكاء الاصطناعي',
      color: '#F5C518',
    },
    {
      id: 'alerts' as const,
      icon: Bell,
      label: 'التنبيهات الذكية',
      description: 'إشعارات مخصصة بالـ AI',
      color: '#FF1744',
    },
    {
      id: 'news-impact' as const,
      icon: Activity,
      label: 'تأثير الأخبار',
      description: 'تحليل تأثير الأخبار على السعر',
      color: '#F5C518',
    },
    {
      id: 'recommendation' as const,
      icon: Sparkles,
      label: 'توصية متقدمة',
      description: 'توصية ذكية بناءً على جميع البيانات',
      color: '#7C4DFF',
    },
  ];

  // Generate recommendation when recommendation tab is active - only with real data
  useEffect(() => {
    if (activeFeature === 'recommendation') {
      const generateRec = () => {
        const currentPrice = goldPrice?.price;
        
        // Only proceed if we have real price and historical data
        if (!currentPrice || !historicalData || historicalData.length === 0) {
          setCurrentRecommendation(null);
          return;
        }
        
        // Use real historical data only - no mock fallback
        const priceData: PriceData[] = historicalData.map(d => ({
          timestamp: d.timestamp,
          open: d.open,
          high: d.high,
          low: d.low,
          close: d.close,
          volume: d.volume,
        }));

        const technicalIndicators = calculateAllIndicators(priceData);
        const technicalSignals = generateTechnicalSignals(technicalIndicators, currentPrice);
        const agents = createDefaultAgents();
        
        const updatedAgents = agents.map(agent => {
          return updateAgentDecision(agent, {
            sentiment: newsAnalysis?.averageSentiment,
            newsImpact: newsAnalysis?.totalImpact,
            technicalSignals,
            riskLevel: newsAnalysis && newsAnalysis.highImpactNews.length > 2 ? 'high' : 'medium',
            marketTrend: technicalIndicators.trend,
          });
        });

        const consensus = calculateConsensus(updatedAgents);

        // Calculate real volatility from price data
        const returns = priceData.slice(-20).map((d, i) => {
          if (i === 0) return 0;
          return (d.close - priceData[priceData.length - 20 + i - 1].close) / priceData[priceData.length - 20 + i - 1].close;
        });
        const volatility = returns.length > 0 
          ? Math.sqrt(returns.reduce((sum, r) => sum + r * r, 0) / returns.length)
          : 0.02;

        const recommendationInput: RecommendationInput = {
          currentPrice,
          newsAnalysis: newsAnalysis ? {
            averageSentiment: newsAnalysis.averageSentiment,
            totalImpact: newsAnalysis.totalImpact,
            highImpactNews: newsAnalysis.highImpactNews,
          } : undefined,
          technicalIndicators,
          technicalSignals,
          consensus,
          marketData: {
            volume: priceData[priceData.length - 1].volume,
            volatility,
            trend: technicalIndicators.trend,
          },
        };

        const recommendation = generateRecommendation(recommendationInput);
        setCurrentRecommendation(recommendation);
      };

      generateRec();
      const interval = setInterval(generateRec, 10000); // Update every 10 seconds
      return () => clearInterval(interval);
    } else {
      setCurrentRecommendation(null);
    }
  }, [activeFeature, newsAnalysis, goldPrice, historicalData]);

  const renderFeatureContent = () => {
    switch (activeFeature) {
      case 'patterns':
        return <PatternRecognition />;
      case 'sentiment':
        return <SentimentAnalysis />;
      case 'prediction':
        return <PricePrediction />;
      case 'alerts':
        return <SmartAlerts />;
      case 'news-impact':
        return <NewsImpactAnalysis />;
      case 'recommendation':
        if (!goldPrice?.price || !historicalData || historicalData.length === 0) {
          return (
            <div className="text-center py-12 text-zinc-600">
              <Sparkles className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p className="text-sm">لا توجد بيانات متاحة لتوليد التوصية</p>
              <p className="text-xs text-zinc-500 mt-2">يرجى التأكد من توفر بيانات الأسعار والبيانات التاريخية</p>
            </div>
          );
        }
        return currentRecommendation ? (
          <AdvancedRecommendationDisplay recommendation={currentRecommendation} />
        ) : (
          <div className="text-center py-12 text-zinc-600">
            <Sparkles className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p className="text-sm">جاري توليد التوصية...</p>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <>
      {/* AI Hub Floating Button */}
      <motion.button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-24 left-4 z-50 w-14 h-14 bg-gradient-to-br from-[#7C4DFF] to-[#7C4DFF]/60 rounded-full shadow-lg shadow-[#7C4DFF]/50 flex items-center justify-center"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        animate={{
          boxShadow: [
            '0 0 20px rgba(124, 77, 255, 0.5)',
            '0 0 30px rgba(124, 77, 255, 0.8)',
            '0 0 20px rgba(124, 77, 255, 0.5)',
          ],
        }}
        transition={{
          boxShadow: {
            duration: 2,
            repeat: Infinity,
          },
        }}
      >
        <Brain className="w-6 h-6 text-white" />
      </motion.button>

      {/* AI Hub Modal */}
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
                  <div className="w-10 h-10 bg-gradient-to-br from-[#7C4DFF] to-[#7C4DFF]/60 rounded-lg flex items-center justify-center">
                    <Brain className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h2 className="font-bold text-lg">مركز الذكاء الاصطناعي</h2>
                    <p className="text-xs text-zinc-500 font-mono">AI Hub</p>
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
                  <div className="p-6 grid grid-cols-2 gap-3">
                    {aiFeatures.map((feature, idx) => (
                      <motion.button
                        key={feature.id}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: idx * 0.1 }}
                        onClick={() => setActiveFeature(feature.id)}
                        className="bg-zinc-800/50 backdrop-blur-md border border-zinc-700 rounded-xl p-4 text-right hover:border-zinc-600 transition-all"
                      >
                        <div
                          className="w-12 h-12 rounded-lg mb-3 flex items-center justify-center"
                          style={{ backgroundColor: `${feature.color}15` }}
                        >
                          <feature.icon className="w-6 h-6" style={{ color: feature.color }} />
                        </div>
                        <h3 className="font-bold text-white mb-1">{feature.label}</h3>
                        <p className="text-xs text-zinc-500">{feature.description}</p>
                      </motion.button>
                    ))}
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
