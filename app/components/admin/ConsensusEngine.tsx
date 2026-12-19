import { motion, AnimatePresence } from 'motion/react';
import { Zap, Brain, TrendingUp, TrendingDown, AlertCircle, ArrowRight } from 'lucide-react';
import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { useNews } from '../../contexts/NewsContext';
import { useDataIntegration } from '../../contexts/DataIntegrationContext';
import { createDefaultAgents, updateAgentDecision, calculateConsensus, Agent } from '../../services/AgentOrchestrator';
import { calculateAllIndicators, generateTechnicalSignals, PriceData } from '../../services/TechnicalAnalysisService';
import { generateRecommendation, RecommendationInput } from '../../services/RecommendationEngine';

interface ConsensusEngineProps {
  isLive?: boolean;
}

export function ConsensusEngine({ isLive = true }: ConsensusEngineProps) {
  const { news, newsAnalysis } = useNews();
  const { goldPrice, historicalData } = useDataIntegration();
  const [currentNews, setCurrentNews] = useState('');
  const [judgeState, setJudgeState] = useState<'thinking' | 'decided'>('thinking');
  const [finalDecision, setFinalDecision] = useState<'BUY' | 'SELL' | 'HOLD' | 'STRONG_BUY' | 'STRONG_SELL'>('HOLD');
  const [reason, setReason] = useState('');
  const [agents, setAgents] = useState<Agent[]>(createDefaultAgents());
  
  // Use real price only - no fallback to mock
  const currentPrice = goldPrice?.price || null;

  // Use real news only - no fallback to mock
  const newsStream = news.length > 0
    ? news.slice(0, 5).map(item => item.titleAr)
    : [];

  // Use real historical data only - no mock fallback
  const getPriceData = (): PriceData[] | null => {
    if (historicalData.length > 0) {
      return historicalData.map(d => ({
        timestamp: d.timestamp,
        open: d.open,
        high: d.high,
        low: d.low,
        close: d.close,
        volume: d.volume,
      }));
    }
    
    // Return null if no real data available
    return null;
  };

  // Simulate news feed - only if real news available
  useEffect(() => {
    if (!isLive || newsStream.length === 0) {
      setCurrentNews('');
      return;
    }

    let currentIndex = 0;
    const interval = setInterval(() => {
      if (newsStream.length > 0) {
        setCurrentNews(newsStream[currentIndex]);
        currentIndex = (currentIndex + 1) % newsStream.length;
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [isLive, newsStream]);

  // Update agents and calculate consensus - only with real data
  useEffect(() => {
    if (!isLive || !currentPrice) return;

    const priceData = getPriceData();
    if (!priceData || priceData.length === 0) return;

    const updateInterval = setInterval(() => {
      setJudgeState('thinking');

      const technicalIndicators = calculateAllIndicators(priceData);
      const technicalSignals = generateTechnicalSignals(technicalIndicators, currentPrice);

      // Update all agents
      const updatedAgents = agents.map(agent => {
        return updateAgentDecision(agent, {
          sentiment: newsAnalysis?.averageSentiment,
          newsImpact: newsAnalysis?.totalImpact,
          technicalSignals,
          riskLevel: newsAnalysis && newsAnalysis.highImpactNews.length > 2 ? 'high' : 'medium',
          marketTrend: technicalIndicators.trend,
        });
      });

      setAgents(updatedAgents);

      // Calculate consensus
      const consensus = calculateConsensus(updatedAgents);

      // Calculate real volatility from price data
      const returns = priceData.slice(-20).map((d, i) => {
        if (i === 0) return 0;
        return (d.close - priceData[priceData.length - 20 + i - 1].close) / priceData[priceData.length - 20 + i - 1].close;
      });
      const volatility = returns.length > 0 
        ? Math.sqrt(returns.reduce((sum, r) => sum + r * r, 0) / returns.length)
        : 0.02;

      // Generate recommendation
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

      setTimeout(() => {
        setJudgeState('decided');
        setFinalDecision(recommendation.action);
        setReason(recommendation.reasonsAr.join(' | '));
      }, 2000);
    }, 8000);

    return () => clearInterval(updateInterval);
  }, [isLive, newsAnalysis, currentPrice, historicalData]);

  const getDecisionColor = (decision: string) => {
    switch (decision) {
      case 'STRONG_BUY':
        return '#00E676';
      case 'BUY':
        return '#10B981';
      case 'SELL':
        return '#EF4444';
      case 'STRONG_SELL':
        return '#FF1744';
      default:
        return '#6B7280';
    }
  };

  const getDecisionIcon = (decision: string) => {
    switch (decision) {
      case 'STRONG_BUY':
      case 'BUY':
        return TrendingUp;
      case 'STRONG_SELL':
      case 'SELL':
        return TrendingDown;
      default:
        return AlertCircle;
    }
  };

  return (
    <div className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-6">
      <div className="flex items-center gap-2 mb-6">
        <Brain className="w-5 h-5 text-[#7C4DFF]" />
        <h3 className="text-lg font-bold">محرك الإجماع</h3>
        <div className="mr-auto flex items-center gap-2">
          {isLive ? (
            <>
              <motion.div
                className="w-2 h-2 rounded-full bg-[#10B981]"
                animate={{
                  scale: [1, 1.3, 1],
                  opacity: [0.6, 1, 0.6],
                }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                }}
              />
              <span className="text-xs font-mono text-[#10B981]">LIVE</span>
            </>
          ) : (
            <>
              <div className="w-2 h-2 rounded-full bg-zinc-600" />
              <span className="text-xs font-mono text-zinc-600">FROZEN</span>
            </>
          )}
        </div>
      </div>

      {/* Two Column Layout - Process + Decision */}
      <div className="grid grid-cols-2 gap-6">
        {/* Right Column: Process Flow */}
        <div className="space-y-4">
          {/* 1. Input Node */}
          <div className="bg-zinc-950 border border-zinc-800 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-3">
              <Zap className="w-4 h-4 text-[#F59E0B]" />
              <span className="text-sm font-bold">تغذية مباشرة</span>
            </div>
            <div className="h-12 overflow-hidden">
              {currentNews ? (
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentNews}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.5 }}
                    className="text-xs text-zinc-400 font-mono leading-relaxed"
                  >
                    {currentNews}
                  </motion.div>
                </AnimatePresence>
              ) : (
                <div className="text-xs text-zinc-500 font-mono leading-relaxed flex items-center h-full">
                  لا توجد أخبار متاحة
                </div>
              )}
            </div>

            {/* Animated data stream */}
            {isLive && (
              <div className="mt-2 flex gap-1">
                {[...Array(10)].map((_, i) => (
                  <motion.div
                    key={i}
                    className="flex-1 bg-[#F59E0B]/30 rounded-full"
                    animate={{
                      height: ['6px', '12px', '6px'],
                    }}
                    transition={{
                      duration: 0.8,
                      repeat: Infinity,
                      delay: i * 0.1,
                    }}
                  />
                ))}
              </div>
            )}
          </div>

          {/* 2. The Agents */}
          <div className="space-y-3">
            {agents.map((agent, index) => {
              const DecisionIcon = getDecisionIcon(agent.decision);

              return (
                <motion.div
                  key={agent.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.2 }}
                  className="relative"
                >
                  <div
                    className="bg-zinc-950 border-2 rounded-lg p-3 relative"
                    style={{ borderColor: agent.color }}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold">{agent.name}</span>
                      <span className="text-[10px] font-mono text-zinc-500">
                        {agent.confidence}%
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <DecisionIcon
                        className="w-4 h-4"
                        style={{ color: agent.color }}
                      />
                      <span
                        className="text-sm font-mono font-bold"
                        style={{ color: agent.color }}
                      >
                        {agent.decision}
                      </span>
                    </div>

                    {/* Pulsing indicator */}
                    {isLive && (
                      <motion.div
                        className="absolute -top-1 -right-1 w-2 h-2 rounded-full"
                        style={{ backgroundColor: agent.color }}
                        animate={{
                          scale: [1, 1.3, 1],
                          opacity: [0.6, 1, 0.6],
                        }}
                        transition={{
                          duration: 1.5,
                          repeat: Infinity,
                        }}
                      />
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Left Column: Final Decision */}
        <div className="space-y-4">
          {/* Main Decision Card */}
          <div className="bg-zinc-950 border-2 border-[#7C4DFF] rounded-lg p-6 relative overflow-hidden">
            {/* Background animation */}
            <motion.div
              className="absolute inset-0 bg-gradient-to-br from-[#7C4DFF]/10 to-transparent"
              animate={{
                opacity: judgeState === 'thinking' ? [0.3, 0.6, 0.3] : 0.3,
              }}
              transition={{
                duration: 1.5,
                repeat: judgeState === 'thinking' ? Infinity : 0,
              }}
            />

            <div className="relative">
              <div className="flex items-center gap-2 mb-4">
                <Brain className="w-5 h-5 text-[#7C4DFF]" />
                <span className="text-sm font-bold">الحكم النهائي</span>
              </div>

              <AnimatePresence mode="wait">
                {judgeState === 'thinking' ? (
                  <motion.div
                    key="thinking"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="text-center py-8"
                  >
                    <div className="flex items-center justify-center gap-2 mb-2">
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                      >
                        <Brain className="w-10 h-10 text-[#7C4DFF]" />
                      </motion.div>
                    </div>
                    <span className="text-xs font-mono text-zinc-500">
                      جاري التحليل...
                    </span>
                  </motion.div>
                ) : (
                  <motion.div
                    key="decided"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    className="space-y-4"
                  >
                    {/* Decision Icon + Text */}
                    <div className="text-center py-4">
                      <div className="mb-3">
                        {(() => {
                          const Icon = getDecisionIcon(finalDecision);
                          return (
                            <Icon
                              className="w-12 h-12 mx-auto"
                              style={{ color: getDecisionColor(finalDecision) }}
                            />
                          );
                        })()}
                      </div>
                      <div
                        className="text-3xl font-mono font-bold mb-2"
                        style={{ color: getDecisionColor(finalDecision) }}
                      >
                        {finalDecision}
                      </div>
                      <div className="text-sm font-mono text-[#7C4DFF] mb-1">
                        91.5%
                      </div>
                    </div>

                    {/* Reason */}
                    <div className="bg-zinc-900/50 rounded-lg p-3">
                      <div className="text-[10px] text-zinc-500 mb-1">السبب:</div>
                      <div className="text-xs text-zinc-300 font-mono leading-relaxed">
                        {reason}
                      </div>
                    </div>

                    {/* Quick Stats */}
                    <div className="grid grid-cols-2 gap-2">
                      <div className="bg-zinc-900/50 rounded p-2">
                        <div className="text-[9px] text-zinc-500 mb-1">الاتجاه</div>
                        <div className="text-xs font-mono">محايد</div>
                      </div>
                      <div className="bg-zinc-900/50 rounded p-2">
                        <div className="text-[9px] text-zinc-500 mb-1">الوقت</div>
                        <div className="text-xs font-mono">14:23</div>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="grid grid-cols-2 gap-2 pt-2">
                      <button
                        className="bg-[#10B981] hover:bg-[#10B981]/80 text-white px-3 py-2 rounded-lg text-xs font-bold transition-colors"
                        onClick={() => toast.success('تم تنفيذ القرار يدوياً')}
                      >
                        تنفيذ يدوي
                      </button>
                      <button
                        className="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 px-3 py-2 rounded-lg text-xs font-bold transition-colors"
                        onClick={() => toast.info('تم تجاهل الإشارة')}
                      >
                        تجاهل
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}