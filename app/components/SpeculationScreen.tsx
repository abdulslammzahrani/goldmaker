import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Activity, 
  RefreshCw, 
  TrendingUp, 
  TrendingDown,
  Zap, 
  Target, 
  Clock,
  Shield,
  AlertTriangle,
  ChevronDown,
  Gauge,
  DollarSign,
  Timer,
  CheckCircle,
  Crosshair,
  Calculator,
  Plus,
  Minus,
  Coins,
  BarChart3
} from 'lucide-react';
import { useDataIntegration } from '../contexts/DataIntegrationContext';
import { SHOW_DEMO_WIDGETS } from '../config/launch';
import {
  generateSpeculationSnapshot,
  SpeculationSnapshot,
  getSignalColor,
  formatTimeRemaining,
  TrendDirection,
  MarketSpeed,
} from '../services/SpeculationService';

// Radar Screen Components
import { SniperScope } from './radar/SniperScope';
import { LiveTicker } from './radar/LiveTicker';
import { SignalCard } from './radar/SignalCard';
import { GoldNarrativeChart } from './radar/GoldNarrativeChart';
import { TechnicalIndicators } from './TechnicalIndicators';
import { TimeframeSelector } from './TimeframeSelector';
import { PatternRecognition } from './ai/PatternRecognition';
import { PricePrediction } from './ai/PricePrediction';
import { SmartAlerts } from './ai/SmartAlerts';

// Smart Speculation Chart
import { SmartSpeculationChart } from './speculation/SmartSpeculationChart';
import { CandleData } from '../services/ml/SmartSRService';

// Trend configuration
const trendConfig: Record<TrendDirection, { 
  arrow: string; 
  label: string;
  color: string; 
  bgColor: string;
}> = {
  strong_bullish: { arrow: '⬆️', label: 'صاعد قوي', color: '#00E676', bgColor: 'rgba(0, 230, 118, 0.15)' },
  bullish: { arrow: '↗️', label: 'صاعد معتدل', color: '#69F0AE', bgColor: 'rgba(105, 240, 174, 0.15)' },
  neutral: { arrow: '➡️', label: 'محايد', color: '#FFC107', bgColor: 'rgba(255, 193, 7, 0.15)' },
  bearish: { arrow: '↘️', label: 'هابط معتدل', color: '#FF5252', bgColor: 'rgba(255, 82, 82, 0.15)' },
  strong_bearish: { arrow: '⬇️', label: 'هابط قوي', color: '#FF1744', bgColor: 'rgba(255, 23, 68, 0.15)' },
};

// Speed configuration
const speedConfig: Record<MarketSpeed, {
  icon: string;
  label: string;
  color: string;
}> = {
  slow: { icon: '🐢', label: 'بطيء', color: '#00E676' },
  moderate: { icon: '🚶', label: 'متوسط', color: '#FFC107' },
  fast: { icon: '🏃', label: 'سريع', color: '#FF9800' },
  volatile: { icon: '⚡', label: 'متقلب جداً', color: '#FF1744' },
};

export function SpeculationScreen() {
  const { goldPrice, historicalData, candleData, isLoading, isWebSocketConnected } = useDataIntegration();
  
  // Debug: Log data availability
  console.log('📈 SpeculationScreen Data:', {
    candleDataLength: candleData.length,
    historicalDataLength: historicalData.length,
    goldPrice: goldPrice?.price,
    isLoading,
  });
  const [snapshot, setSnapshot] = useState<SpeculationSnapshot | null>(null);
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());
  const [secondsAgo, setSecondsAgo] = useState(0);
  const [showTechnicalDetails, setShowTechnicalDetails] = useState(false);
  
  // Calculator state
  const [ounceAmount, setOunceAmount] = useState(1);
  
  // Sniper Scope state (from RadarScreen)
  const [decision, setDecision] = useState<'STRONG BUY' | 'STRONG SELL'>('STRONG BUY');
  const [confidence, setConfidence] = useState(94);

  // Generate snapshot when data changes
  useEffect(() => {
    if (goldPrice || historicalData.length > 0) {
      const newSnapshot = generateSpeculationSnapshot(goldPrice, historicalData);
      setSnapshot(newSnapshot);
      setLastRefresh(new Date());
    }
  }, [goldPrice, historicalData]);

  // Auto-refresh every 5 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      if (goldPrice || historicalData.length > 0) {
        const newSnapshot = generateSpeculationSnapshot(goldPrice, historicalData);
        setSnapshot(newSnapshot);
        setLastRefresh(new Date());
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [goldPrice, historicalData]);

  // Update seconds counter
  useEffect(() => {
    const interval = setInterval(() => {
      setSecondsAgo(Math.floor((Date.now() - lastRefresh.getTime()) / 1000));
    }, 1000);
    return () => clearInterval(interval);
  }, [lastRefresh]);

  // Decision toggle (from RadarScreen)
  useEffect(() => {
    const interval = setInterval(() => {
      setDecision(prev => {
        const newDecision = prev === 'STRONG BUY' ? 'STRONG SELL' : 'STRONG BUY';
        setConfidence(newDecision === 'STRONG BUY' ? 94 : 89);
        return newDecision;
      });
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  // ═══════════════════════════════════════════════════════════════════════════
  // UNIFIED CANDLE DATA - مصدر موحد للبيانات (بدون mock data)
  // ═══════════════════════════════════════════════════════════════════════════
  
  // Price Stabilization - منع القفزات المفاجئة
  const stablePriceRef = useRef<number | null>(null);
  const priceHistoryRef = useRef<number[]>([]);
  const MAX_PRICE_CHANGE_PERCENT = 5; // أقصى تغيير مسموح: 5%
  const MAX_HISTORY = 10; // آخر 10 أسعار للـ moving average

  // Smooth price function - يحسب متوسط متحرك ويمنع القفزات
  const stabilizePrice = useCallback((newPrice: number): number => {
    if (!stablePriceRef.current) {
      stablePriceRef.current = newPrice;
      priceHistoryRef.current = [newPrice];
      return newPrice;
    }

    const oldPrice = stablePriceRef.current;
    const changePercent = Math.abs((newPrice - oldPrice) / oldPrice) * 100;

    // إذا كان التغيير كبير جداً (>5%)، استخدم smoothing
    if (changePercent > MAX_PRICE_CHANGE_PERCENT) {
      console.warn(`⚠️ تغيير كبير في السعر: ${changePercent.toFixed(2)}% - تطبيق smoothing`);
      // استخدام 80% من السعر القديم + 20% من الجديد (smoothing قوي)
      const smoothedPrice = oldPrice * 0.8 + newPrice * 0.2;
      stablePriceRef.current = smoothedPrice;
      priceHistoryRef.current.push(smoothedPrice);
      if (priceHistoryRef.current.length > MAX_HISTORY) {
        priceHistoryRef.current.shift();
      }
    } else {
      // تغيير طبيعي - إضافة للسجل وحساب moving average
      priceHistoryRef.current.push(newPrice);
      if (priceHistoryRef.current.length > MAX_HISTORY) {
        priceHistoryRef.current.shift();
      }
      
      // Moving average (60% من السعر الجديد + 40% من المتوسط)
      const average = priceHistoryRef.current.reduce((sum, p) => sum + p, 0) / priceHistoryRef.current.length;
      const smoothedPrice = average * 0.4 + newPrice * 0.6;
      stablePriceRef.current = smoothedPrice;
    }

    return stablePriceRef.current;
  }, []);

  // توحيد مصدر البيانات - الأولوية: candleData > historicalData
  // لا نستخدم mock data أبداً (يسبب قفزات)
  const unifiedCandleData = useMemo(() => {
    // الأولوية 1: candleData من WebSocket (أحدث وأدق)
    if (candleData.length > 0) {
      return candleData.map(c => ({
        time: c.fullDate || (typeof c.time === 'number' ? c.time : new Date(c.time).getTime()),
        open: c.open,
        high: c.high,
        low: c.low,
        close: c.close,
        volume: c.volume || 0,
      } as CandleData));
    }
    
    // الأولوية 2: historicalData من REST API
    if (historicalData.length > 0) {
      return historicalData.map((item, idx) => ({
        time: item.timestamp ? new Date(item.timestamp).getTime() : Date.now() - (historicalData.length - idx) * 60000,
        open: item.open,
        high: item.high,
        low: item.low,
        close: item.close,
        volume: item.volume || 1000,
      } as CandleData));
    }
    
    // لا بيانات متوفرة - إرجاع مصفوفة فارغة (بدون mock)
    return [];
  }, [candleData, historicalData]);

  // Effective current price - من آخر شمعة فقط (مصدر موحد)
  const effectiveCurrentPrice = useMemo(() => {
    if (unifiedCandleData.length > 0) {
      const lastClose = unifiedCandleData[unifiedCandleData.length - 1]?.close;
      if (typeof lastClose === 'number' && !isNaN(lastClose) && lastClose > 0) {
        // تطبيق stabilization على السعر
        return stabilizePrice(lastClose);
      }
    }
    
    // إذا لم يكن هناك بيانات، استخدم السعر من goldPrice (fallback فقط)
    if (goldPrice?.price && typeof goldPrice.price === 'number' && !isNaN(goldPrice.price)) {
      return stabilizePrice(goldPrice.price);
    }
    
    // آخر fallback - استخدام آخر سعر مستقر
    return stablePriceRef.current || 0;
  }, [unifiedCandleData, goldPrice?.price, stabilizePrice]);

  // Determine if bullish based on trend
  const isBullish = useMemo(() => {
    if (!snapshot) return true;
    return snapshot.trend.direction === 'strong_bullish' || snapshot.trend.direction === 'bullish';
  }, [snapshot]);

  // Get signal color
  const signalColor = useMemo(() => {
    if (!snapshot?.activeSignal) return '#FFC107';
    return getSignalColor(snapshot.activeSignal.type);
  }, [snapshot]);

  // Calculator calculations
  const calculatorData = useMemo(() => {
    if (!snapshot) return null;
    
    const currentPrice = effectiveCurrentPrice;
    const expectedProfitPercent = snapshot.activeSignal?.expectedProfit || 0.5;
    
    const purchaseValue = ounceAmount * currentPrice;
    const expectedProfit = purchaseValue * (expectedProfitPercent / 100);
    const finalValue = purchaseValue + expectedProfit;
    
    return {
      currentPrice,
      purchaseValue,
      expectedProfitPercent,
      expectedProfit,
      finalValue,
    };
  }, [snapshot, ounceAmount]);

  // Handle ounce increment/decrement
  const handleOunceChange = (delta: number) => {
    const newValue = Math.max(0.1, Math.round((ounceAmount + delta) * 10) / 10);
    setOunceAmount(newValue);
  };

  if (isLoading && !snapshot) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
        >
          <RefreshCw className="w-10 h-10 text-[#00BCD4]" />
        </motion.div>
      </div>
    );
  }

  const trendInfo = snapshot ? trendConfig[snapshot.trend.direction] : trendConfig.neutral;
  const speedInfo = snapshot ? speedConfig[snapshot.marketSpeed.speed] : speedConfig.moderate;

  // Never show a placeholder price as if it were live: wait for a real quote.
  if (!(effectiveCurrentPrice > 0)) {
    return (
      <div className="pb-24 min-h-[60vh] flex items-center justify-center px-6" dir="rtl">
        <div className="max-w-sm w-full rounded-xl border border-zinc-800 bg-zinc-900/60 p-6 text-center">
          <Activity className="w-8 h-8 mx-auto mb-3 text-[#F5C518] animate-pulse" />
          <div className="text-sm font-medium text-white mb-1">جارٍ الاتصال بمصدر السعر المباشر…</div>
          <div className="text-xs text-zinc-500 leading-relaxed">
            لن نعرض أي سعر أو تحليل قبل وصول سعر حقيقي. إذا طال الانتظار، تحقق من اتصالك بالإنترنت.
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pb-24 min-h-screen">
      {/* ═══════════════════════════════════════════════════════════════════
          LIVE TICKER - Full Width (from Radar)
      ═══════════════════════════════════════════════════════════════════ */}
      <LiveTicker />

      {/* ═══════════════════════════════════════════════════════════════════
          SMART SPECULATION CHART - Full Width (New Integrated Chart)
      ═══════════════════════════════════════════════════════════════════ */}
      <div className="px-4 pt-6 pb-4">
        <SmartSpeculationChart
          candleData={unifiedCandleData}
          currentPrice={effectiveCurrentPrice}
          previousClose={unifiedCandleData.length > 1 
            ? unifiedCandleData[unifiedCandleData.length - 2]?.close || effectiveCurrentPrice
            : effectiveCurrentPrice - (snapshot?.livePrice.change24h || 0)
          }
          dayHigh={goldPrice?.dayHigh || snapshot?.livePrice.dayHigh}
          dayLow={goldPrice?.dayLow || snapshot?.livePrice.dayLow}
          priceChange={goldPrice?.change24h || snapshot?.livePrice.change24h || 0}
          priceChangePercent={goldPrice?.changePercent24h || snapshot?.livePrice.changePercent24h || 0}
          volume={goldPrice?.volume || 0}
          avgVolume={goldPrice?.avgVolume || 0}
          lang="ar"
          height={450}
          showControlPanel={true}
          showAIPanel={true}
          showAlerts={true}
        />
      </div>

      {/* Centered Container */}
      <div className="max-w-6xl mx-auto px-4 py-4">
        
        {/* ═══════════════════════════════════════════════════════════════════
            HEADER - Title & Status
        ═══════════════════════════════════════════════════════════════════ */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-6"
        >
          <div className="flex items-center justify-center gap-3 mb-2">
            <motion.div 
              className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#00BCD4] to-[#00BCD4]/50 flex items-center justify-center shadow-lg shadow-[#00BCD4]/30"
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 3, repeat: Infinity }}
            >
              <Zap className="w-6 h-6 text-white" />
            </motion.div>
            <div>
              <h1 className="text-2xl font-bold text-white">المضاربة الذكية</h1>
              <p className="text-xs text-zinc-500">النظام الكامل المتطور</p>
            </div>
          </div>
          
          {/* Live Status */}
          <div className="flex items-center justify-center gap-3 mt-3">
            <motion.div
              animate={{ scale: [1, 1.3, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="w-2 h-2 rounded-full bg-[#00E676]"
            />
            <span className="text-sm text-zinc-400">بيانات مباشرة • منذ {secondsAgo} ثانية</span>
          </div>
        </motion.div>

        {/* ═══════════════════════════════════════════════════════════════════
            AUTO LAYOUT WRAP - Flex Wrap Grid
        ═══════════════════════════════════════════════════════════════════ */}
        <div className="flex flex-wrap gap-4 justify-center">

          {/* ═══════════════════════════════════════════════════════════════════
              SNIPER SCOPE - قرار الشراء/البيع (from Radar)
          ═══════════════════════════════════════════════════════════════════ */}
          <div className="w-full md:w-[calc(50%-0.5rem)] lg:w-[calc(33.333%-0.75rem)] min-w-[300px] max-w-[400px]">
            <SniperScope decision={decision} confidence={confidence} />
          </div>

          {/* ═══════════════════════════════════════════════════════════════════
              LIVE PRICE CARD - السعر الحالي
          ═══════════════════════════════════════════════════════════════════ */}
          {snapshot && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="w-full md:w-[calc(50%-0.5rem)] lg:w-[calc(33.333%-0.75rem)] min-w-[300px] max-w-[400px]"
            >
              <div className="bg-zinc-900/80 backdrop-blur-xl border border-zinc-800/50 rounded-3xl p-6 relative overflow-hidden h-full">
                {/* Glow Effect */}
                <div 
                  className="absolute inset-0 opacity-25"
                  style={{
                    background: `radial-gradient(circle at 50% 0%, ${isBullish ? '#00E676' : '#FF1744'}50, transparent 60%)`,
                  }}
                />

                <div className="relative">
                  {/* Section Title */}
                  <div className="flex items-center justify-center gap-2 mb-4">
                    <DollarSign className="w-5 h-5 text-[#F5C518]" />
                    <span className="text-sm font-medium text-zinc-400">السعر الحالي</span>
                    {/* Connection Status Indicator */}
                    <div className="flex items-center gap-1.5 ml-auto">
                      <motion.div
                        animate={{ scale: [1, 1.2, 1] }}
                        transition={{ duration: 2, repeat: Infinity }}
                        className={`w-2 h-2 rounded-full ${
                          isWebSocketConnected ? 'bg-[#00E676]' : 'bg-[#FFC107]'
                        }`}
                      />
                      <span className="text-[9px] text-zinc-500 font-mono">
                        {isWebSocketConnected ? 'WS' : 'REST'}
                      </span>
                    </div>
                  </div>
                  
                  {/* Source and Last Update */}
                  {goldPrice && (() => {
                    const timeSinceUpdate = Date.now() - new Date(goldPrice.timestamp).getTime();
                    const isStale = timeSinceUpdate > 30000; // أكثر من 30 ثانية
                    
                    return (
                      <div className={`flex items-center justify-between mb-3 px-2 py-1 rounded-lg ${
                        isStale ? 'bg-[#FFC107]/10 border border-[#FFC107]/30' : 'bg-zinc-800/30'
                      }`}>
                        <div className="flex items-center gap-1.5">
                          <span className="text-[9px] text-zinc-500">المصدر:</span>
                          <span className="text-[9px] text-zinc-400 font-mono">{goldPrice.source}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          {isStale && (
                            <span className="text-[9px] text-[#FFC107] font-medium">⚠️ قديم</span>
                          )}
                          <span className="text-[9px] text-zinc-500">آخر تحديث:</span>
                          <span className={`text-[9px] font-mono ${
                            isStale ? 'text-[#FFC107]' : 'text-zinc-400'
                          }`}>
                            {new Date(goldPrice.timestamp).toLocaleTimeString('ar-SA', { 
                              hour: '2-digit', 
                              minute: '2-digit',
                              second: '2-digit'
                            })}
                          </span>
                        </div>
                      </div>
                    );
                  })()}

                  {/* Big Price Display */}
                  <div className="text-center mb-5">
                    <div className="text-xs text-zinc-500 mb-2">XAU/USD</div>
                    <motion.div
                      key={effectiveCurrentPrice}
                      initial={{ scale: 1.02, opacity: 0.8 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="text-4xl md:text-5xl font-bold font-mono text-white tracking-tight"
                    >
                      ${effectiveCurrentPrice.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </motion.div>
                    
                    {/* Price Change */}
                    <motion.div 
                      className={`inline-flex items-center gap-2 mt-4 px-4 py-2 rounded-full font-mono font-bold text-base ${
                        (snapshot.livePrice?.changePercent24h ?? 0) >= 0 
                          ? 'bg-[#00E67620] text-[#00E676]' 
                          : 'bg-[#FF174420] text-[#FF1744]'
                      }`}
                      initial={{ y: 10, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                    >
                      {(snapshot.livePrice?.changePercent24h ?? 0) >= 0 ? (
                        <TrendingUp className="w-4 h-4" />
                      ) : (
                        <TrendingDown className="w-4 h-4" />
                      )}
                      <span>
                        {(snapshot.livePrice?.changePercent24h ?? 0) >= 0 ? '+' : ''}
                        ${(snapshot.livePrice?.change24h ?? 0).toFixed(2)}
                      </span>
                      <span className="text-xs opacity-80">
                        ({(snapshot.livePrice?.changePercent24h ?? 0) >= 0 ? '+' : ''}{(snapshot.livePrice?.changePercent24h ?? 0).toFixed(2)}%)
                      </span>
                    </motion.div>
                  </div>

                  {/* Stats Grid */}
                  <div className="grid grid-cols-2 gap-2 pt-4 border-t border-zinc-800/50">
                    <div className="bg-zinc-800/40 rounded-xl p-2.5 text-center">
                      <div className="text-[10px] text-zinc-500 mb-1">أعلى اليوم</div>
                      <div className="font-mono text-sm font-bold text-[#00E676]">
                        ${(snapshot.livePrice?.dayHigh ?? effectiveCurrentPrice).toFixed(2)}
                      </div>
                    </div>
                    <div className="bg-zinc-800/40 rounded-xl p-2.5 text-center">
                      <div className="text-[10px] text-zinc-500 mb-1">أقل اليوم</div>
                      <div className="font-mono text-sm font-bold text-[#FF5252]">
                        ${(snapshot.livePrice?.dayLow ?? effectiveCurrentPrice).toFixed(2)}
                      </div>
                    </div>
                    <div className="bg-zinc-800/40 rounded-xl p-2.5 text-center">
                      <div className="text-[10px] text-zinc-500 mb-1">سرعة الحركة</div>
                      <div className="flex items-center justify-center gap-1">
                        <span className="text-lg">{speedInfo.icon}</span>
                        <span className="text-xs font-bold" style={{ color: speedInfo.color }}>{speedInfo.label}</span>
                      </div>
                    </div>
                    <div className="bg-zinc-800/40 rounded-xl p-2.5 text-center">
                      <div className="text-[10px] text-zinc-500 mb-1">التقلب</div>
                      <div className="font-mono text-sm font-bold" style={{ color: speedInfo.color }}>
                        {(snapshot.marketSpeed?.volatilityPercent ?? 0).toFixed(2)}%
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* ═══════════════════════════════════════════════════════════════════
              TREND INDICATOR - مؤشر الاتجاه العام
          ═══════════════════════════════════════════════════════════════════ */}
          {snapshot && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="w-full md:w-[calc(50%-0.5rem)] lg:w-[calc(33.333%-0.75rem)] min-w-[300px] max-w-[400px]"
            >
              <div 
                className="bg-zinc-900/80 backdrop-blur-xl border-2 rounded-3xl p-6 relative overflow-hidden h-full"
                style={{ borderColor: `${trendInfo.color}40` }}
              >
                <div 
                  className="absolute inset-0 opacity-20"
                  style={{
                    background: `radial-gradient(circle at 50% 50%, ${trendInfo.color}40, transparent 70%)`,
                  }}
                />

                <div className="relative">
                  <div className="flex items-center justify-center gap-2 mb-5">
                    <Gauge className="w-5 h-5" style={{ color: trendInfo.color }} />
                    <span className="text-sm font-medium text-zinc-400">مؤشر الاتجاه العام</span>
                  </div>

                  <div className="text-center mb-6">
                    <motion.div
                      animate={{
                        y: snapshot.trend.direction.includes('bullish') ? [-5, 5, -5] : 
                           snapshot.trend.direction.includes('bearish') ? [5, -5, 5] : [0, 0, 0],
                      }}
                      transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                      className="text-7xl mb-4"
                    >
                      {trendInfo.arrow}
                    </motion.div>
                    
                    <div className="text-xl font-bold mb-2" style={{ color: trendInfo.color }}>
                      {trendInfo.label}
                    </div>
                    
                    <p className="text-xs text-zinc-400 max-w-xs mx-auto">
                      {snapshot.trend.descriptionAr}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-zinc-500">قوة الاتجاه</span>
                      <span className="font-mono font-bold" style={{ color: trendInfo.color }}>
                        {snapshot.trend.strength}%
                      </span>
                    </div>
                    
                    <div className="h-2.5 bg-zinc-800 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${snapshot.trend.strength}%` }}
                        transition={{ duration: 1, ease: 'easeOut' }}
                        className="h-full rounded-full relative"
                        style={{ 
                          backgroundColor: trendInfo.color,
                          boxShadow: `0 0 20px ${trendInfo.color}80`,
                        }}
                      />
                    </div>
                    
                    <div className="flex items-center justify-between text-[10px] text-zinc-600">
                      <span>ضعيف</span>
                      <span>متوسط</span>
                      <span>قوي جداً</span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* ═══════════════════════════════════════════════════════════════════
              SPECULATION CALCULATOR - حاسب المضاربة
          ═══════════════════════════════════════════════════════════════════ */}
          {snapshot && calculatorData && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="w-full md:w-[calc(50%-0.5rem)] lg:w-[calc(33.333%-0.75rem)] min-w-[300px] max-w-[400px]"
            >
              <div className="bg-zinc-900/80 backdrop-blur-xl border-2 border-[#F5C51850] rounded-3xl p-6 relative overflow-hidden h-full">
                <div 
                  className="absolute inset-0 opacity-20"
                  style={{ background: `radial-gradient(circle at 50% 0%, #F5C51850, transparent 60%)` }}
                />

                <div className="relative">
                  <div className="flex items-center justify-center gap-2 mb-5">
                    <Calculator className="w-5 h-5 text-[#F5C518]" />
                    <span className="text-sm font-medium text-zinc-400">حاسب المضاربة</span>
                  </div>

                  <div className="mb-5">
                    <div className="text-xs text-zinc-500 mb-2 text-center">كمية الشراء (أونصة)</div>
                    <div className="flex items-center justify-center gap-3">
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => handleOunceChange(-0.1)}
                        className="w-10 h-10 rounded-xl bg-zinc-800 hover:bg-zinc-700 flex items-center justify-center text-white transition-colors"
                      >
                        <Minus className="w-4 h-4" />
                      </motion.button>
                      
                      <div className="bg-zinc-800/80 rounded-2xl px-6 py-3 min-w-[100px] text-center">
                        <motion.div
                          key={ounceAmount}
                          initial={{ scale: 0.8, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          className="text-3xl font-mono font-bold text-[#F5C518]"
                        >
                          {ounceAmount.toFixed(1)}
                        </motion.div>
                        <div className="text-[10px] text-zinc-500 flex items-center justify-center gap-1">
                          <Coins className="w-3 h-3" />
                          أونصة ذهب
                        </div>
                      </div>
                      
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => handleOunceChange(0.1)}
                        className="w-10 h-10 rounded-xl bg-zinc-800 hover:bg-zinc-700 flex items-center justify-center text-white transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                      </motion.button>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="bg-zinc-800/50 rounded-xl p-3 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <DollarSign className="w-4 h-4 text-zinc-500" />
                        <span className="text-xs text-zinc-400">سعر الشراء اليوم</span>
                      </div>
                      <motion.div
                        key={calculatorData.purchaseValue}
                        initial={{ opacity: 0.5 }}
                        animate={{ opacity: 1 }}
                        className="text-lg font-mono font-bold text-white"
                      >
                        ${calculatorData.purchaseValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </motion.div>
                    </div>

                    <div className="bg-[#00E67615] border border-[#00E67630] rounded-xl p-3 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-[#00E676]" />
                        <span className="text-xs text-zinc-400">
                          الربح المتوقع ({calculatorData.expectedProfitPercent.toFixed(1)}%)
                        </span>
                      </div>
                      <motion.div
                        key={calculatorData.expectedProfit}
                        initial={{ opacity: 0.5 }}
                        animate={{ opacity: 1 }}
                        className="text-lg font-mono font-bold text-[#00E676]"
                      >
                        +${calculatorData.expectedProfit.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </motion.div>
                    </div>

                    <div className="bg-gradient-to-r from-[#F5C51820] to-[#00E67620] border border-[#F5C51840] rounded-xl p-4">
                      <div className="text-xs text-zinc-400 mb-1 text-center">القيمة النهائية المتوقعة</div>
                      <motion.div
                        key={calculatorData.finalValue}
                        initial={{ scale: 0.95 }}
                        animate={{ scale: 1 }}
                        className="text-2xl font-mono font-bold text-center"
                        style={{ 
                          background: 'linear-gradient(135deg, #F5C518, #00E676)',
                          WebkitBackgroundClip: 'text',
                          WebkitTextFillColor: 'transparent',
                        }}
                      >
                        ${calculatorData.finalValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </motion.div>
                    </div>
                  </div>

                  <div className="flex gap-2 mt-4">
                    {[0.5, 1, 2, 5].map((preset) => (
                      <motion.button
                        key={preset}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setOunceAmount(preset)}
                        className={`flex-1 py-2 rounded-lg text-xs font-medium transition-colors ${
                          ounceAmount === preset
                            ? 'bg-[#F5C518] text-black'
                            : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'
                        }`}
                      >
                        {preset} oz
                      </motion.button>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* ═══════════════════════════════════════════════════════════════════
              MARKET PULSE - نبض السوق (from Radar)
          ═══════════════════════════════════════════════════════════════════ */}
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

          {/* ═══════════════════════════════════════════════════════════════════
              ACTIVE SIGNAL - الإشارة الحالية
          ═══════════════════════════════════════════════════════════════════ */}
          {snapshot && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="w-full md:w-[calc(50%-0.5rem)] lg:w-[calc(50%-0.5rem)] min-w-[300px] max-w-[500px]"
            >
              {snapshot.activeSignal ? (
                <div 
                  className="bg-zinc-900/80 backdrop-blur-xl border-2 rounded-3xl p-6 relative overflow-hidden h-full"
                  style={{ borderColor: `${signalColor}50` }}
                >
                  <motion.div 
                    className="absolute inset-0 opacity-30"
                    style={{ background: `radial-gradient(circle at 50% 30%, ${signalColor}40, transparent 60%)` }}
                    animate={{ opacity: [0.2, 0.4, 0.2] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  />

                  <div className="relative">
                    <div className="flex items-center justify-center gap-2 mb-5">
                      <Target className="w-5 h-5" style={{ color: signalColor }} />
                      <span className="text-sm font-medium text-zinc-400">الإشارة الحالية</span>
                      <motion.div
                        animate={{ scale: [1, 1.2, 1] }}
                        transition={{ duration: 1, repeat: Infinity }}
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: signalColor }}
                      />
                    </div>

                    <div className="text-center mb-6">
                      <motion.div
                        animate={{ scale: [1, 1.1, 1] }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                        className="inline-flex items-center gap-3 mb-3"
                      >
                        <span className="text-4xl">
                          {snapshot.activeSignal.type.includes('buy') ? '🟢' : '🔴'}
                        </span>
                        <span className="text-2xl font-bold" style={{ color: signalColor }}>
                          {snapshot.activeSignal.type === 'strong_buy' && 'إشارة شراء قوية'}
                          {snapshot.activeSignal.type === 'buy' && 'إشارة شراء'}
                          {snapshot.activeSignal.type === 'strong_sell' && 'إشارة بيع قوية'}
                          {snapshot.activeSignal.type === 'sell' && 'إشارة بيع'}
                        </span>
                      </motion.div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 mb-5">
                      <div className="rounded-2xl p-3 text-center" style={{ backgroundColor: `${signalColor}15` }}>
                        <div className="flex items-center justify-center gap-1 text-[10px] text-zinc-400 mb-1">
                          <Activity className="w-3 h-3" />
                          <span>قوة الإشارة</span>
                        </div>
                        <div className="text-2xl font-mono font-bold" style={{ color: signalColor }}>
                          {snapshot.activeSignal.strength}%
                        </div>
                      </div>

                      <div className="bg-zinc-800/50 rounded-2xl p-3 text-center">
                        <div className="flex items-center justify-center gap-1 text-[10px] text-zinc-400 mb-1">
                          <Timer className="w-3 h-3" />
                          <span>صالحة لمدة</span>
                        </div>
                        <div className="text-lg font-bold text-white">
                          {formatTimeRemaining(snapshot.activeSignal.validUntil)}
                        </div>
                      </div>

                      <div className="bg-[#00E67615] rounded-2xl p-3 text-center">
                        <div className="flex items-center justify-center gap-1 text-[10px] text-zinc-400 mb-1">
                          <TrendingUp className="w-3 h-3" />
                          <span>الربح المتوقع</span>
                        </div>
                        <div className="text-xl font-mono font-bold text-[#00E676]">
                          +{(snapshot.activeSignal?.expectedProfit ?? 0).toFixed(1)}%
                        </div>
                      </div>

                      <div className="bg-[#00BCD415] rounded-2xl p-3 text-center">
                        <div className="flex items-center justify-center gap-1 text-[10px] text-zinc-400 mb-1">
                          <Target className="w-3 h-3" />
                          <span>الهدف السعري</span>
                        </div>
                        <div className="text-xl font-mono font-bold text-[#00BCD4]">
                          ${(snapshot.activeSignal?.targetPrice ?? effectiveCurrentPrice * 1.02).toFixed(0)}
                        </div>
                      </div>
                    </div>

                    <div className="bg-[#FF174415] border border-[#FF174440] rounded-2xl p-3 flex items-center justify-between mb-5">
                      <div className="flex items-center gap-2">
                        <Shield className="w-5 h-5 text-[#FF1744]" />
                        <div>
                          <div className="text-xs font-medium text-[#FF1744]">وقف الخسارة</div>
                          <div className="text-[10px] text-zinc-500">حماية رأس المال</div>
                        </div>
                      </div>
                      <div className="text-xl font-mono font-bold text-[#FF1744]">
                        ${(snapshot.activeSignal?.stopLoss ?? effectiveCurrentPrice * 0.98).toFixed(0)}
                      </div>
                    </div>

                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="w-full py-4 font-bold tracking-wide transition-all rounded-2xl text-lg flex items-center justify-center gap-3 relative overflow-hidden"
                      style={{
                        background: `linear-gradient(135deg, ${signalColor}, ${signalColor}90)`,
                        color: '#000',
                        boxShadow: `0 10px 40px ${signalColor}40`,
                      }}
                    >
                      <motion.div
                        className="absolute inset-0"
                        style={{ background: `linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)` }}
                        animate={{ x: ['-100%', '100%'] }}
                        transition={{ duration: 2, repeat: Infinity, repeatDelay: 1 }}
                      />
                      <Zap className="w-5 h-5 relative" />
                      <span className="relative">{snapshot.activeSignal.recommendationAr}</span>
                    </motion.button>
                  </div>
                </div>
              ) : (
                <div className="bg-zinc-900/80 backdrop-blur-xl border border-zinc-800/50 rounded-3xl p-8 text-center h-full flex flex-col justify-center">
                  <motion.div 
                    className="w-20 h-20 mx-auto mb-5 rounded-2xl bg-zinc-800/50 flex items-center justify-center"
                    animate={{ scale: [1, 1.05, 1] }}
                    transition={{ duration: 3, repeat: Infinity }}
                  >
                    <Clock className="w-10 h-10 text-zinc-600" />
                  </motion.div>
                  <h3 className="text-xl font-bold text-zinc-300 mb-2">لا توجد إشارة نشطة</h3>
                  <p className="text-sm text-zinc-500 max-w-xs mx-auto">جارِ تحليل السوق... انتظر ظهور إشارة جديدة</p>
                  <div className="mt-6 flex justify-center gap-2">
                    {[1, 2, 3].map((i) => (
                      <motion.div
                        key={i}
                        className="w-2 h-2 rounded-full bg-zinc-700"
                        animate={{ opacity: [0.3, 1, 0.3] }}
                        transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.2 }}
                      />
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {/* ═══════════════════════════════════════════════════════════════════
              ENTRY/EXIT POINTS - نقاط الدخول والخروج
          ═══════════════════════════════════════════════════════════════════ */}
          {snapshot && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="w-full md:w-[calc(50%-0.5rem)] lg:w-[calc(50%-0.5rem)] min-w-[300px] max-w-[500px]"
            >
              <div className="bg-zinc-900/80 backdrop-blur-xl border border-zinc-800/50 rounded-3xl p-6 h-full">
                <div className="flex items-center justify-center gap-2 mb-5">
                  <Crosshair className="w-5 h-5 text-[#7C4DFF]" />
                  <span className="text-sm font-medium text-zinc-400">نقاط الدخول والخروج</span>
                </div>

                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div className="bg-zinc-800/50 rounded-2xl p-3 text-center">
                    <div className="text-[10px] text-zinc-500 mb-1">السعر الحالي</div>
                    <div className="text-xl font-mono font-bold text-white">
                      ${(snapshot.entryExit?.currentPrice ?? effectiveCurrentPrice).toFixed(2)}
                    </div>
                  </div>

                  <div 
                    className="rounded-2xl p-3 text-center"
                    style={{ 
                      backgroundColor: Math.abs(snapshot.entryExit?.entryDeviation ?? 0) < 0.3 
                        ? 'rgba(0, 230, 118, 0.15)' 
                        : 'rgba(255, 193, 7, 0.15)' 
                    }}
                  >
                    <div className="text-[10px] text-zinc-500 mb-1">الدخول المثالي</div>
                    <div 
                      className="text-xl font-mono font-bold"
                      style={{ 
                        color: Math.abs(snapshot.entryExit?.entryDeviation ?? 0) < 0.3 ? '#00E676' : '#FFC107' 
                      }}
                    >
                      ${(snapshot.entryExit?.idealEntry ?? effectiveCurrentPrice).toFixed(2)}
                    </div>
                  </div>
                </div>

                <div 
                  className="flex items-center justify-center gap-2 py-2.5 rounded-xl mb-4"
                  style={{ 
                    backgroundColor: Math.abs(snapshot.entryExit?.entryDeviation ?? 0) < 0.3 
                      ? 'rgba(0, 230, 118, 0.1)' 
                      : 'rgba(255, 193, 7, 0.1)' 
                  }}
                >
                  {Math.abs(snapshot.entryExit?.entryDeviation ?? 0) < 0.3 ? (
                    <>
                      <CheckCircle className="w-4 h-4 text-[#00E676]" />
                      <span className="text-sm font-medium text-[#00E676]">نقطة دخول مثالية!</span>
                    </>
                  ) : (snapshot.entryExit?.entryDeviation ?? 0) > 0 ? (
                    <>
                      <AlertTriangle className="w-4 h-4 text-[#FFC107]" />
                      <span className="text-sm font-medium text-[#FFC107]">انتظر للدخول ({(snapshot.entryExit?.entryDeviation ?? 0).toFixed(2)}% أعلى)</span>
                    </>
                  ) : (
                    <>
                      <Zap className="w-4 h-4 text-[#00E676]" />
                      <span className="text-sm font-medium text-[#00E676]">فرصة! ({Math.abs(snapshot.entryExit?.entryDeviation ?? 0).toFixed(2)}% أقل)</span>
                    </>
                  )}
                </div>

                <div className="mb-4">
                  <div className="text-[10px] text-zinc-500 mb-2 text-center">أهداف الربح</div>
                  <div className="flex gap-2">
                    {[
                      { label: 'TP1', value: snapshot.entryExit?.takeProfit1 ?? effectiveCurrentPrice * 1.01 },
                      { label: 'TP2', value: snapshot.entryExit?.takeProfit2 ?? effectiveCurrentPrice * 1.02 },
                      { label: 'TP3', value: snapshot.entryExit?.takeProfit3 ?? effectiveCurrentPrice * 1.03 },
                    ].map((tp, idx) => (
                      <motion.div
                        key={tp.label}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: idx * 0.1 }}
                        className="flex-1 bg-[#00E67610] border border-[#00E67630] rounded-xl p-2.5 text-center"
                      >
                        <div className="text-[9px] text-zinc-500 mb-0.5">{tp.label}</div>
                        <div className="text-sm font-mono font-bold text-[#00E676]">
                          ${tp.value.toFixed(0)}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-zinc-800/40 rounded-xl p-2.5 text-center">
                    <div className="text-[10px] text-zinc-500 mb-0.5">المخاطرة/المكافأة</div>
                    <div 
                      className="text-base font-mono font-bold"
                      style={{ 
                        color: (snapshot.entryExit?.riskRewardRatio ?? 1.5) >= 2 ? '#00E676' : 
                               (snapshot.entryExit?.riskRewardRatio ?? 1.5) >= 1.5 ? '#FFC107' : '#FF9800' 
                      }}
                    >
                      1:{(snapshot.entryExit?.riskRewardRatio ?? 1.5).toFixed(1)}
                    </div>
                  </div>

                  <div className="bg-zinc-800/40 rounded-xl p-2.5 text-center">
                    <div className="text-[10px] text-zinc-500 mb-0.5">حجم المركز المقترح</div>
                    <div className="text-base font-mono font-bold text-[#00BCD4]">
                      {(snapshot.entryExit?.suggestedPositionSize ?? 2).toFixed(1)}%
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* ═══════════════════════════════════════════════════════════════════
              ACTIVE SIGNAL & EVENTS (from Radar)
          ═══════════════════════════════════════════════════════════════════ */}
          <div className="w-full md:w-[calc(50%-0.5rem)] lg:w-[calc(50%-0.5rem)] min-w-[300px] max-w-[500px]">
            <div className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-4">
              <div className="mb-4">
                <div className="flex items-center gap-2 mb-3">
                  <div className="flex-1 h-px bg-zinc-800" />
                  <span className="text-xs font-mono text-white tracking-wider">الإشارات الجيوسياسية</span>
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

              <div className="pt-4 border-t border-zinc-800">
                <div className="flex items-center gap-2 mb-3">
                  <div className="flex-1 h-px bg-zinc-800" />
                  <span className="text-xs font-mono text-zinc-500 tracking-wider">تدفق الأحداث</span>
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
                      <div className="font-mono text-[10px] text-zinc-600">{item.time}</div>
                      <div className="flex-1">
                        <div className="text-xs text-zinc-300">{item.event}</div>
                      </div>
                      <div
                        className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded"
                        style={{ backgroundColor: `${item.color}15`, color: item.color }}
                      >
                        {item.impact}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* ═══════════════════════════════════════════════════════════════════
              TECHNICAL INDICATORS (from Radar)
          ═══════════════════════════════════════════════════════════════════ */}
          {SHOW_DEMO_WIDGETS && (
          <div className="w-full md:w-[calc(50%-0.5rem)] lg:w-[calc(50%-0.5rem)] min-w-[300px] max-w-[500px]">
            <div className="flex items-center gap-2 mb-3">
              <div className="flex-1 h-px bg-zinc-800" />
              <div className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-[#7C4DFF]" />
                <span className="text-xs font-mono text-zinc-500 tracking-wider">المؤشرات التقنية</span>
              </div>
              <div className="flex-1 h-px bg-zinc-800" />
            </div>

            <div className="mb-3">
              <TimeframeSelector />
            </div>

            <TechnicalIndicators />
          </div>
          )}

          {/* ═══════════════════════════════════════════════════════════════════
              AI ANALYSIS (from Radar)
          ═══════════════════════════════════════════════════════════════════ */}
          <div className="w-full md:w-[calc(50%-0.5rem)] lg:w-[calc(50%-0.5rem)] min-w-[300px] max-w-[500px]">
            <div className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#7C4DFF] to-[#7C4DFF]/50 flex items-center justify-center">
                  <BarChart3 className="w-4 h-4 text-white" />
                </div>
                <span className="text-xs font-mono text-white tracking-wider">تحليل الذكاء الاصطناعي</span>
              </div>
              
              <div className="space-y-4">
                {SHOW_DEMO_WIDGETS && (
                <div className="pb-4 border-b border-zinc-800">
                  <PatternRecognition />
                </div>
                )}
                <div>
                  <PricePrediction />
                </div>
              </div>
            </div>
          </div>

          {/* ═══════════════════════════════════════════════════════════════════
              SMART ALERTS (from Radar)
          ═══════════════════════════════════════════════════════════════════ */}
          <div className="w-full md:w-[calc(50%-0.5rem)] lg:w-[calc(50%-0.5rem)] min-w-[300px] max-w-[500px]">
            <SmartAlerts />
          </div>

        </div>

        {/* ═══════════════════════════════════════════════════════════════════
            TECHNICAL DETAILS - التفاصيل الفنية (Collapsible)
        ═══════════════════════════════════════════════════════════════════ */}
        {snapshot && snapshot.technicalSignals.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mt-4 max-w-3xl mx-auto"
          >
            <div className="bg-zinc-900/80 backdrop-blur-xl border border-zinc-800/50 rounded-3xl overflow-hidden">
              <button
                onClick={() => setShowTechnicalDetails(!showTechnicalDetails)}
                className="w-full p-5 flex items-center justify-between hover:bg-zinc-800/30 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <Activity className="w-5 h-5 text-[#7C4DFF]" />
                  <span className="font-medium text-zinc-300">الإشارات الفنية</span>
                  <span className="text-xs bg-[#7C4DFF30] text-[#7C4DFF] px-2 py-0.5 rounded-full">
                    {snapshot.technicalSignals.length}
                  </span>
                </div>
                <ChevronDown 
                  className={`w-5 h-5 text-zinc-500 transition-transform ${showTechnicalDetails ? 'rotate-180' : ''}`} 
                />
              </button>
              
              <AnimatePresence>
                {showTechnicalDetails && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="border-t border-zinc-800"
                  >
                    <div className="p-5 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                      {snapshot.technicalSignals.slice(0, 8).map((signal, idx) => (
                        <motion.div 
                          key={idx}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.05 }}
                          className="p-3 bg-zinc-800/30 rounded-xl flex items-center gap-2"
                        >
                          <div 
                            className={`w-2.5 h-2.5 rounded-full ${
                              signal.type === 'buy' ? 'bg-[#00E676]' : 
                              signal.type === 'sell' ? 'bg-[#FF1744]' : 'bg-[#FFC107]'
                            }`}
                          />
                          <div className="flex-1 min-w-0">
                            <div className="text-xs text-white truncate">{signal.indicator}</div>
                            <div className="text-[10px] text-zinc-500 truncate">
                              {signal.type === 'buy' ? 'شراء' : signal.type === 'sell' ? 'بيع' : 'انتظار'}
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
