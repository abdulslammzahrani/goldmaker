import { SniperScope } from './radar/SniperScope';
import { LiveTicker } from './radar/LiveTicker';
import { SignalCard } from './radar/SignalCard';
import { GoldNarrativeChart } from './radar/GoldNarrativeChart';
import { TechnicalIndicators } from './TechnicalIndicators';
import { TimeframeSelector } from './TimeframeSelector';
import { PatternRecognition } from './ai/PatternRecognition';
import { PricePrediction } from './ai/PricePrediction';
import { SmartAlerts } from './ai/SmartAlerts';
import { motion } from 'motion/react';
import { Activity, Zap, TrendingUp, BarChart3 } from 'lucide-react';
import { useState, useEffect } from 'react';

export function RadarScreen() {
  const [decision, setDecision] = useState<'STRONG BUY' | 'STRONG SELL'>('STRONG BUY');
  const [confidence, setConfidence] = useState(94);

  useEffect(() => {
    const interval = setInterval(() => {
      setDecision(prev => {
        const newDecision = prev === 'STRONG BUY' ? 'STRONG SELL' : 'STRONG BUY';
        // تغيير نسبة الثقة أيضاً
        setConfidence(newDecision === 'STRONG BUY' ? 94 : 89);
        return newDecision;
      });
    }, 60000); // كل دقيقة (60000ms)

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="pb-24">
      {/* Live Ticker - Full Width */}
      <LiveTicker />

      {/* Narrative Chart - Full width breakout */}
      <div className="-mx-4 pt-6 pb-4">
        <GoldNarrativeChart />
      </div>

      {/* Auto Layout Wrap Container */}
      <div className="max-w-6xl mx-auto px-4 py-4">
        <div className="flex flex-wrap gap-4 justify-center">
          
          {/* Hero Section - Sniper Scope */}
          <div className="w-full md:w-[calc(50%-0.5rem)] lg:w-[calc(33.333%-0.75rem)] min-w-[300px] max-w-[400px]">
            <SniperScope decision={decision} confidence={confidence} />
          </div>

          {/* Market Pulse - Merged Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full md:w-[calc(50%-0.5rem)] lg:w-[calc(33.333%-0.75rem)] min-w-[300px] max-w-[400px]"
          >
            <div className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-4 h-full">
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp className="w-4 h-4 text-zinc-400" />
                <span className="text-xs text-white font-mono">نبض السوق</span>
              </div>
              
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Activity className="w-3.5 h-3.5 text-[#00E676]" />
                    <span className="text-[10px] text-zinc-400 font-mono">التقلب</span>
                  </div>
                  <div className="font-mono text-xl font-bold text-[#00E676]">
                    عالي
                  </div>
                  <div className="text-[10px] text-zinc-500 mt-1">
                    عدم اليقين مرتفع
                  </div>
                </div>
                
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Zap className="w-3.5 h-3.5 text-[#F5C518]" />
                    <span className="text-[10px] text-zinc-400 font-mono">الزخم</span>
                  </div>
                  <div className="font-mono text-xl font-bold text-[#F5C518]">
                    +2.4%
                  </div>
                  <div className="text-[10px] text-zinc-500 mt-1">
                    اتجاه صعودي قوي
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Active Signal & Events - Merged */}
          <div className="w-full md:w-[calc(50%-0.5rem)] lg:w-[calc(50%-0.5rem)] min-w-[300px] max-w-[500px]">
            <div className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-4">
              {/* Active Signal Section */}
              <div className="mb-4">
                <div className="flex items-center gap-2 mb-3">
                  <div className="flex-1 h-px bg-zinc-800" />
                  <span className="text-xs font-mono text-white tracking-wider">
                    الإشارات النشطة
                  </span>
                  <div className="flex-1 h-px bg-zinc-800" />
                </div>
                <SignalCard
                  title="تصعيد جيوسياسي"
                  description="تم اكتشاف رحلة دبلوماسية رفيعة المستوى متجهة إلى منطقة الصراع في الشرق الأوسط. يظهر الارتباط التاريخي احتمالية 87% لارتفاع الذهب خلال 24-48 ساعة."
                  severity="critical"
                  timeRemaining={287}
                  isBullish={true}
                />
              </div>

              {/* Recent Events Timeline */}
              <div className="pt-4 border-t border-zinc-800">
                <div className="flex items-center gap-2 mb-3">
                  <div className="flex-1 h-px bg-zinc-800" />
                  <span className="text-xs font-mono text-zinc-500 tracking-wider">
                    تدفق الأحداث
                  </span>
                  <div className="flex-1 h-px bg-zinc-800" />
                </div>

                <div className="space-y-2">
                  {[
                    { time: '14:23', event: 'خطاب رئيس الفيدرالي', impact: 'عالي', color: '#F5C518' },
                    { time: '12:15', event: 'ارتفاع عوائد السندات', impact: 'متوسط', color: '#7C4DFF' },
                    { time: '09:47', event: 'صعود مؤشر الدولار', impact: 'عالي', color: '#FF1744' },
                  ].map((item, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      className="bg-zinc-900/30 backdrop-blur-sm border border-zinc-800/50 rounded-md p-2.5 flex items-center gap-2"
                    >
                      <div className="font-mono text-[10px] text-zinc-600">
                        {item.time}
                      </div>
                      <div className="flex-1">
                        <div className="text-xs text-zinc-300">
                          {item.event}
                        </div>
                      </div>
                      <div
                        className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded"
                        style={{
                          backgroundColor: `${item.color}15`,
                          color: item.color
                        }}
                      >
                        {item.impact}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Technical Indicators Section */}
          <div className="w-full md:w-[calc(50%-0.5rem)] lg:w-[calc(50%-0.5rem)] min-w-[300px] max-w-[500px]">
            <div className="flex items-center gap-2 mb-3">
              <div className="flex-1 h-px bg-zinc-800" />
              <div className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-[#7C4DFF]" />
                <span className="text-xs font-mono text-zinc-500 tracking-wider">
                  المؤشرات التقنية
                </span>
              </div>
              <div className="flex-1 h-px bg-zinc-800" />
            </div>

            <div className="mb-3">
              <TimeframeSelector />
            </div>

            <TechnicalIndicators />
          </div>

          {/* AI Analysis - Merged (Pattern Recognition & Price Prediction) */}
          <div className="w-full md:w-[calc(50%-0.5rem)] lg:w-[calc(50%-0.5rem)] min-w-[300px] max-w-[500px]">
            <div className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#7C4DFF] to-[#7C4DFF]/50 flex items-center justify-center">
                  <BarChart3 className="w-4 h-4 text-white" />
                </div>
                <span className="text-xs font-mono text-white tracking-wider">
                  تحليل الذكاء الاصطناعي
                </span>
              </div>
              
              <div className="space-y-4">
                <div>
                  <PatternRecognition />
                </div>
                <div className="pt-4 border-t border-zinc-800">
                  <PricePrediction />
                </div>
              </div>
            </div>
          </div>

          {/* Smart Alerts */}
          <div className="w-full md:w-[calc(50%-0.5rem)] lg:w-[calc(50%-0.5rem)] min-w-[300px] max-w-[500px]">
            <SmartAlerts />
          </div>

        </div>
      </div>
    </div>
  );
}