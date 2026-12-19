/**
 * Smart Speculation Chart
 * التشارت الذكي المتكامل للمضاربة
 * 
 * يدمج جميع الطبقات والخدمات:
 * - مناطق الدعم والمقاومة
 * - Smart Money Concepts
 * - Fibonacci
 * - Volume Profile
 * - نقاط الدخول والخروج
 * - التنبيهات الذكية
 * - تفسير AI للحركة
 */

import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  ComposedChart,
  Line,
  Bar,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  ReferenceArea,
} from 'recharts';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Brain, 
  TrendingUp, 
  TrendingDown, 
  Activity,
  Zap,
  Target,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  ZoomIn,
  ZoomOut,
  RotateCcw
} from 'lucide-react';

// Services
import { analyzeSupportsResistances, SRAnalysisResult, CandleData } from '../../services/ml/SmartSRService';
import { analyzeSMC, SMCAnalysisResult } from '../../services/ml/SmartMoneyService';
import { analyzeFibonacci, FibonacciAnalysisResult } from '../../services/ml/FibonacciService';
import { analyzeVolumeProfile, VolumeAnalysisResult } from '../../services/ml/VolumeProfileService';
import { analyzeMarketNarrative, NarrativeAnalysisResult, MarketContext } from '../../services/ai/AIMarketNarrative';
import { getAlertManager, alertSRApproach, alertOrderBlock, alertFibonacci } from '../../services/SmartAlertsSystem';
import { generateChartPrediction, ChartPredictionResult, getPredictionColor } from '../../services/ml/ChartPredictionService';
import { checkAndTriggerTradingAlertsThrottled, TradingAlertsInput } from '../../services/TradingAlertsEngine';
import { calculateAllIndicators, generateTechnicalSignals } from '../../services/TechnicalAnalysisService';
import { getPredictionTrackingService } from '../../services/ml/PredictionTrackingService';

// Components
import { SmartZonesLayer, ZonesSummary } from './SmartZonesLayer';
import { SMCLayer, SMCSummary } from './SMCLayer';
import { FibonacciLayer, FibonacciSummary } from './FibonacciLayer';
import { VolumeProfileLayer, VolumeProfileSummary } from './VolumeProfileLayer';
import { EntryExitMarkersLayer, TradeSetupPanel, TradeSetup } from './EntryExitMarkers';
import { ChartControlPanel, useChartLayers, TradingMode } from './ChartControlPanel';
import { AlertsOverlay, AlertsBell, AlertsPanel } from './AlertsOverlay';
import { 
  PredictionLineLayer, 
  PredictionDirection, 
  PredictionTargetsPanel, 
  ScenarioSelector,
  PredictionTimeline,
  PredictionBadge,
} from './PredictionLayer';
import { PredictionSummary, CompactPredictionWidget, PredictionConfidenceMeter } from './PredictionSummary';
import { PredictionAccuracyPanel } from './PredictionAccuracyPanel';

// ============================================================================
// Types
// ============================================================================

interface SmartSpeculationChartProps {
  candleData: CandleData[];
  currentPrice: number;
  previousClose?: number;
  dayHigh?: number;
  dayLow?: number;
  priceChange?: number;
  priceChangePercent?: number;
  volume?: number;
  avgVolume?: number;
  lang?: 'en' | 'ar';
  height?: number;
  showControlPanel?: boolean;
  showAIPanel?: boolean;
  showAlerts?: boolean;
  onTimeframeChange?: (timeframe: string) => void;
}

// ============================================================================
// Custom Candlestick Component
// ============================================================================

const CustomCandlestick = (props: any) => {
  const { x, y, width, height, payload } = props;
  
  if (!payload || width <= 0 || height <= 0) return null;

  const isGreen = payload.close >= payload.open;
  const color = isGreen ? '#00E676' : '#FF1744';
  
  const bodyTop = isGreen ? payload.close : payload.open;
  const bodyBottom = isGreen ? payload.open : payload.close;
  const bodyHeight = Math.abs(payload.close - payload.open);
  
  const range = payload.high - payload.low;
  if (range === 0) return null;
  
  const scale = height / range;
  const wickX = x + width / 2;
  const bodyY = y + (payload.high - bodyTop) * scale;
  const actualBodyHeight = bodyHeight * scale;
  
  return (
    <g>
      {/* Wick */}
      <line
        x1={wickX}
        y1={y}
        x2={wickX}
        y2={y + height}
        stroke={color}
        strokeWidth={1.5}
        opacity={0.8}
      />
      {/* Body */}
      <rect
        x={x + 1}
        y={bodyY}
        width={Math.max(width - 2, 1)}
        height={Math.max(actualBodyHeight, 2)}
        fill={color}
        opacity={0.9}
        rx={1}
      />
    </g>
  );
};

// ============================================================================
// Main Component
// ============================================================================

export function SmartSpeculationChart({
  candleData,
  currentPrice: rawCurrentPrice,
  previousClose: rawPreviousClose,
  dayHigh,
  dayLow,
  priceChange = 0,
  priceChangePercent = 0,
  volume = 0,
  avgVolume = 0,
  lang = 'ar',
  height = 400,
  showControlPanel = true,
  showAIPanel = true,
  showAlerts = true,
}: SmartSpeculationChartProps) {
  // Ensure currentPrice is always a valid number
  const currentPrice = typeof rawCurrentPrice === 'number' && !isNaN(rawCurrentPrice) ? rawCurrentPrice : 2650;
  const previousClose = typeof rawPreviousClose === 'number' && !isNaN(rawPreviousClose) ? rawPreviousClose : currentPrice;

  // State
  const [tradingMode, setTradingMode] = useState<TradingMode>('day_trading');
  const [isAIPanelOpen, setIsAIPanelOpen] = useState(false);
  const [isAccuracyPanelOpen, setIsAccuracyPanelOpen] = useState(false);
  const [isAlertsPanelOpen, setIsAlertsPanelOpen] = useState(false);
  const [selectedTradeSetup, setSelectedTradeSetup] = useState<TradeSetup | null>(null);
  const [predictionPeriod, setPredictionPeriod] = useState<'day' | 'week'>('day'); // يوم أو أسبوع
  
  // Chart layers
  const { layers, toggleLayer, isLayerEnabled, applyModePreset } = useChartLayers();
  
  // Refs for alert throttling
  const lastAlertRef = useRef<Record<string, number>>({});
  
  // Ref لتتبع آخر تنبؤ تم حفظه (تجنب الحفظ المكرر)
  const lastTrackedPredictionRef = useRef<string | null>(null);
  
  // Analysis results
  const [srAnalysis, setSRAnalysis] = useState<SRAnalysisResult | null>(null);
  const [smcAnalysis, setSMCAnalysis] = useState<SMCAnalysisResult | null>(null);
  const [fibAnalysis, setFibAnalysis] = useState<FibonacciAnalysisResult | null>(null);
  const [volumeAnalysis, setVolumeAnalysis] = useState<VolumeAnalysisResult | null>(null);
  const [narrativeAnalysis, setNarrativeAnalysis] = useState<NarrativeAnalysisResult | null>(null);
  const [predictionResult, setPredictionResult] = useState<ChartPredictionResult | null>(null);
  const [activeScenario, setActiveScenario] = useState<ChartPredictionResult['activeScenario'] | null>(null);

  // Market context
  const marketContext: MarketContext = useMemo(() => ({
    currentPrice,
    previousClose,
    dayHigh: dayHigh || currentPrice,
    dayLow: dayLow || currentPrice,
    priceChange,
    priceChangePercent,
    volume,
    avgVolume,
  }), [currentPrice, previousClose, dayHigh, dayLow, priceChange, priceChangePercent, volume, avgVolume]);

  // Run analyses when data changes
  useEffect(() => {
    console.log('📊 SmartSpeculationChart: candleData.length =', candleData.length);
    
    if (candleData.length < 10) {
      console.log('⚠️ Not enough candles for analysis (need 10, got', candleData.length, ')');
      return;
    }
    
    console.log('🔍 Running analysis on', candleData.length, 'candles...');
    
    // Support/Resistance analysis
    const sr = analyzeSupportsResistances(candleData, currentPrice);
    console.log('✅ S/R Analysis:', sr?.zones?.length || 0, 'zones found');
    setSRAnalysis(sr);
    
    // Smart Money Concepts analysis
    const smc = analyzeSMC(candleData);
    console.log('✅ SMC Analysis:', smc?.orderBlocks?.length || 0, 'order blocks,', smc?.fairValueGaps?.length || 0, 'FVGs');
    setSMCAnalysis(smc);
    
    // Fibonacci analysis
    const fib = analyzeFibonacci(candleData, currentPrice);
    console.log('✅ Fibonacci Analysis:', fib?.primarySetup ? 'Setup found' : 'No setup');
    setFibAnalysis(fib);
    
    // Volume Profile analysis
    const vol = analyzeVolumeProfile(candleData, currentPrice);
    console.log('✅ Volume Profile:', vol?.profile ? 'Profile found' : 'No profile');
    setVolumeAnalysis(vol);
    
  }, [candleData, currentPrice]);

  // Generate narrative analysis
  useEffect(() => {
    if (!srAnalysis && !smcAnalysis && !fibAnalysis && !volumeAnalysis) return;
    
    const narrative = analyzeMarketNarrative(
      marketContext,
      srAnalysis || undefined,
      smcAnalysis || undefined,
      fibAnalysis || undefined,
      volumeAnalysis || undefined
    );
    setNarrativeAnalysis(narrative);
    
  }, [srAnalysis, smcAnalysis, fibAnalysis, volumeAnalysis, marketContext]);

  // Generate prediction
  useEffect(() => {
    if (candleData.length < 10) return; // Minimum 10 candles for prediction
    
    // تحديد timeframes حسب فترة التنبؤ
    // يوم: [15, 60, 240, 1440] = 15د، 1س، 4س، 1يوم
    // أسبوع: [60, 240, 1440, 10080] = 1س، 4س، 1يوم، 7أيام
    const timeframes = predictionPeriod === 'week' 
      ? [60, 240, 1440, 10080] // 1h, 4h, 1d, 7d
      : [15, 60, 240, 1440];   // 15m, 1h, 4h, 1d
    
    const prediction = generateChartPrediction({
      currentPrice,
      historicalPrices: candleData.map(c => c.close),
      srAnalysis: srAnalysis || undefined,
      fibSetup: fibAnalysis?.primarySetup ?? undefined,
      smcAnalysis: smcAnalysis || undefined,
      newsAnalysis: undefined, // Can be connected to NewsContext
      technicalIndicators: narrativeAnalysis ? {
        trend: narrativeAnalysis.overallSentiment === 'bullish' ? 'bullish' : 
               narrativeAnalysis.overallSentiment === 'bearish' ? 'bearish' : 'neutral',
      } : undefined,
      timeframes, // استخدام timeframes المخصصة
    });
    
    setPredictionResult(prediction);
    setActiveScenario(prediction.activeScenario);
    
    // حفظ التنبؤ للتتبع (فقط عند إنشاء تنبؤ جديد، وليس في كل render)
    // استخدام hash لتحديد التنبؤ الجديد
    const predictionHash = `${prediction.timestamp.getTime()}-${currentPrice.toFixed(2)}-${predictionPeriod}-${prediction.overallDirection}-${prediction.overallConfidence}`;
    
    // التحقق من أن هذا تنبؤ جديد قبل الحفظ
    if (lastTrackedPredictionRef.current !== predictionHash) {
      const trackingService = getPredictionTrackingService();
      trackingService.trackPrediction(prediction, predictionPeriod, currentPrice)
        .then(id => {
          lastTrackedPredictionRef.current = predictionHash;
          console.log(`✅ تم حفظ التنبؤ للتتبع: ${id} (hash: ${predictionHash.substring(0, 20)}...)`);
        })
        .catch(err => {
          console.error('❌ فشل حفظ التنبؤ:', err);
        });
    } else {
      console.log('⏭️ تم تخطي حفظ التنبؤ (مكرر)');
    }
    
  }, [candleData, currentPrice, srAnalysis, fibAnalysis, smcAnalysis, narrativeAnalysis, predictionPeriod]);

  // Alert triggers (throttled)
  useEffect(() => {
    const now = Date.now();
    const throttleMs = 60000; // 1 minute throttle
    const manager = getAlertManager();
    
    // S/R approach alerts
    if (srAnalysis?.nearestSupport && srAnalysis.nearestSupport.distancePercent < 0.3) {
      const key = `sr-support-${srAnalysis.nearestSupport.zone.id}`;
      if (!lastAlertRef.current[key] || now - lastAlertRef.current[key] > throttleMs) {
        manager.trigger(alertSRApproach(
          'support',
          srAnalysis.nearestSupport.zone.priceLevel,
          currentPrice,
          srAnalysis.nearestSupport.distancePercent
        ));
        lastAlertRef.current[key] = now;
      }
    }
    
    if (srAnalysis?.nearestResistance && srAnalysis.nearestResistance.distancePercent < 0.3) {
      const key = `sr-resistance-${srAnalysis.nearestResistance.zone.id}`;
      if (!lastAlertRef.current[key] || now - lastAlertRef.current[key] > throttleMs) {
        manager.trigger(alertSRApproach(
          'resistance',
          srAnalysis.nearestResistance.zone.priceLevel,
          currentPrice,
          srAnalysis.nearestResistance.distancePercent
        ));
        lastAlertRef.current[key] = now;
      }
    }
    
    // Order Block alerts
    if (smcAnalysis?.activeOrderBlocks) {
      for (const ob of smcAnalysis.activeOrderBlocks) {
        const isNear = Math.abs(currentPrice - ob.midPrice) / currentPrice < 0.003;
        if (isNear) {
          const key = `ob-${ob.id}`;
          if (!lastAlertRef.current[key] || now - lastAlertRef.current[key] > throttleMs) {
            manager.trigger(alertOrderBlock(ob.type, ob.midPrice, currentPrice));
            lastAlertRef.current[key] = now;
          }
        }
      }
    }
    
    // Fibonacci alerts
    if (fibAnalysis?.primarySetup?.priceInGoldenZone) {
      const key = 'fib-golden';
      if (!lastAlertRef.current[key] || now - lastAlertRef.current[key] > throttleMs) {
        manager.trigger(alertFibonacci(
          '50-61.8%',
          currentPrice,
          currentPrice,
          true
        ));
        lastAlertRef.current[key] = now;
      }
    }
    
    // Trading Signals - إشارات التداول الذكية
    if (candleData.length >= 20) {
      // تحويل بيانات الشموع إلى التنسيق المطلوب
      const priceData = candleData.map(c => ({
        timestamp: new Date(c.time),
        open: c.open,
        high: c.high,
        low: c.low,
        close: c.close,
        volume: c.volume || 0,
      }));
      
      // حساب المؤشرات الفنية
      const technicalIndicators = calculateAllIndicators(priceData);
      const technicalSignals = generateTechnicalSignals(technicalIndicators, currentPrice);
      
      // فحص وإرسال إشعارات التداول
      const tradingInput: TradingAlertsInput = {
        currentPrice,
        technicalIndicators,
        technicalSignals,
        prediction: predictionResult || undefined,
        srAnalysis: srAnalysis || undefined,
        smcAnalysis: smcAnalysis || undefined,
        fibAnalysis: fibAnalysis || undefined,
      };
      
      checkAndTriggerTradingAlertsThrottled(tradingInput);
    }
    
  }, [srAnalysis, smcAnalysis, fibAnalysis, currentPrice, candleData, predictionResult]);

  // Handle mode change
  const handleModeChange = useCallback((mode: TradingMode) => {
    setTradingMode(mode);
    applyModePreset(mode);
  }, [applyModePreset]);

  // Prepare chart data with prediction points
  const chartData = useMemo(() => {
    // Historical candle data
    const historical = candleData.map((candle, index) => ({
      ...candle,
      index,
      time: typeof candle.time === 'number' 
        ? new Date(candle.time).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })
        : candle.time,
      // Add last candle's close as prediction start point
      prediction: index === candleData.length - 1 ? candle.close : undefined,
      predictionHigh: index === candleData.length - 1 ? candle.close : undefined,
      predictionLow: index === candleData.length - 1 ? candle.close : undefined,
      isPrediction: false,
    }));
    
    // Future prediction data points
    const future = predictionResult?.mainPrediction
      .filter((_, idx) => idx > 0) // Skip first point (current)
      .map((point, idx) => ({
        index: candleData.length + idx,
        time: point.timeLabel, // Use timeLabel like "15د", "1س", etc.
        open: undefined,
        high: undefined,
        low: undefined,
        close: undefined,
        volume: undefined,
        prediction: point.price,
        predictionHigh: point.priceHigh,
        predictionLow: point.priceLow,
        confidence: point.confidence,
        isPrediction: true,
      })) || [];
    
    return [...historical, ...future];
  }, [candleData, predictionResult]);

  // Calculate Y-axis domain based on actual candle data only (not prediction bands)
  const yDomain = useMemo(() => {
    if (candleData.length === 0) return [2600, 2700] as [number, number];
    
    // Get price range from actual candles
    const lows = candleData.map(c => c.low).filter(v => v !== undefined && !isNaN(v));
    const highs = candleData.map(c => c.high).filter(v => v !== undefined && !isNaN(v));
    
    // Include prediction prices if available (but not the wide bands)
    if (predictionResult?.mainPrediction) {
      const predictionPrices = predictionResult.mainPrediction.map(p => p.price);
      lows.push(...predictionPrices);
      highs.push(...predictionPrices);
    }
    
    const minPrice = Math.min(...lows);
    const maxPrice = Math.max(...highs);
    
    // Add some padding (about 1% of the range or $10 minimum)
    const range = maxPrice - minPrice;
    const padding = Math.max(range * 0.1, 10);
    
    return [minPrice - padding, maxPrice + padding] as [number, number];
  }, [candleData, predictionResult]);

  // Custom Tooltip
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      
      // Check if this is a prediction point (not a real candle)
      if (data.isPrediction) {
        const predPrice = data.prediction ?? currentPrice;
        const predHigh = data.predictionHigh ?? predPrice;
        const predLow = data.predictionLow ?? predPrice;
        const confidence = data.confidence ?? 0;
        
        return (
          <div 
            className="bg-zinc-900/95 backdrop-blur-xl border border-zinc-700 rounded-lg p-3 shadow-2xl"
            style={{ boxShadow: `0 0 30px #F5C51840` }}
          >
            <div className="space-y-2 min-w-[140px]">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-zinc-500 font-mono">
                  {lang === 'ar' ? 'التنبؤ' : 'Prediction'}
                </span>
                <span className="text-base font-mono text-white font-bold">
                  ${predPrice.toFixed(2)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-zinc-500 font-mono">
                  {lang === 'ar' ? 'النطاق الأعلى' : 'High Range'}
                </span>
                <span className="text-base font-mono text-zinc-300">
                  ${predHigh.toFixed(2)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-zinc-500 font-mono">
                  {lang === 'ar' ? 'النطاق الأدنى' : 'Low Range'}
                </span>
                <span className="text-base font-mono text-zinc-300">
                  ${predLow.toFixed(2)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-zinc-500 font-mono">
                  {lang === 'ar' ? 'الثقة' : 'Confidence'}
                </span>
                <span className="text-base font-mono text-[#F5C518]">
                  {confidence.toFixed(0)}%
                </span>
              </div>
            </div>
          </div>
        );
      }
      
      // Real candle data
      const open = data.open ?? currentPrice;
      const close = data.close ?? currentPrice;
      const high = data.high ?? currentPrice;
      const low = data.low ?? currentPrice;
      const isGreen = close >= open;
      const change = close - open;
      const changePercent = open !== 0 ? ((change / open) * 100).toFixed(2) : '0.00';
      
      return (
        <div 
          className="bg-zinc-900/95 backdrop-blur-xl border border-zinc-700 rounded-lg p-3 shadow-2xl"
          style={{ boxShadow: `0 0 30px ${isGreen ? '#00E676' : '#FF1744'}40` }}
        >
          <div className="space-y-2 min-w-[140px]">
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm text-zinc-500 font-mono">
                {lang === 'ar' ? 'الافتتاح' : 'Open'}
              </span>
              <span className="text-base font-mono text-white font-bold">
                ${open.toFixed(2)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm text-zinc-500 font-mono">
                {lang === 'ar' ? 'الإغلاق' : 'Close'}
              </span>
              <span 
                className="text-base font-mono font-bold"
                style={{ color: isGreen ? '#00E676' : '#FF1744' }}
              >
                ${close.toFixed(2)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm text-zinc-500 font-mono">
                {lang === 'ar' ? 'الأعلى' : 'High'}
              </span>
              <span className="text-base font-mono text-zinc-300">
                ${high.toFixed(2)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm text-zinc-500 font-mono">
                {lang === 'ar' ? 'الأدنى' : 'Low'}
              </span>
              <span className="text-base font-mono text-zinc-300">
                ${low.toFixed(2)}
              </span>
            </div>
            <div className="pt-2 border-t border-zinc-800 flex items-center justify-between gap-3">
              <span className="text-sm text-zinc-500 font-mono">
                {lang === 'ar' ? 'التغيير' : 'Change'}
              </span>
              <span 
                className="text-base font-mono font-bold"
                style={{ color: isGreen ? '#00E676' : '#FF1744' }}
              >
                {change >= 0 ? '+' : ''}{changePercent}%
              </span>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="relative">
      {/* Control Panel */}
      {showControlPanel && (
        <div className="mb-3">
          <ChartControlPanel
            layers={layers}
            onLayerToggle={toggleLayer}
            tradingMode={tradingMode}
            onModeChange={handleModeChange}
            showAIPanel={isAIPanelOpen}
            onAIPanelToggle={() => setIsAIPanelOpen(!isAIPanelOpen)}
            predictionPeriod={predictionPeriod}
            onPredictionPeriodChange={setPredictionPeriod}
            onShowAccuracy={() => setIsAccuracyPanelOpen(true)}
            lang={lang}
          />
        </div>
      )}

      {/* Main Chart Area */}
      <div className="flex gap-4">
        {/* Chart */}
        <div className="flex-1 bg-zinc-900/50 backdrop-blur-md rounded-xl border border-zinc-800/50 overflow-hidden">
          {/* Price Header */}
          <div className="flex items-center justify-between p-4 border-b border-zinc-800/50">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-zinc-500 font-mono">XAU/USD</span>
                <div className="flex items-center gap-1">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#00E676] animate-pulse" />
                  <span className="text-sm text-[#00E676] font-mono">LIVE</span>
                </div>
              </div>
              <div className="text-3xl font-mono font-bold text-white mt-1">
                ${currentPrice.toFixed(2)}
              </div>
              <div 
                className={`text-sm font-mono ${priceChange >= 0 ? 'text-[#00E676]' : 'text-[#FF1744]'}`}
              >
                {priceChange >= 0 ? '▲' : '▼'} {Math.abs(priceChange).toFixed(2)} ({priceChangePercent >= 0 ? '+' : ''}{priceChangePercent.toFixed(2)}%)
              </div>
            </div>
            
            {/* Alerts Bell */}
            {showAlerts && (
              <AlertsBell 
                onClick={() => setIsAlertsPanelOpen(true)} 
                lang={lang}
              />
            )}
          </div>

          {/* Chart */}
          <div style={{ height }}>
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={chartData}
                margin={{ top: 10, right: 10, left: 10, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="goldGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#F5C518" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="#F5C518" stopOpacity={0} />
                  </linearGradient>
                  {/* Prediction confidence band gradient */}
                  <linearGradient id="predictionGradientUp" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#00E676" stopOpacity={0.3} />
                    <stop offset="50%" stopColor="#00E676" stopOpacity={0.1} />
                    <stop offset="100%" stopColor="#00E676" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="predictionGradientDown" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#FF1744" stopOpacity={0} />
                    <stop offset="50%" stopColor="#FF1744" stopOpacity={0.1} />
                    <stop offset="100%" stopColor="#FF1744" stopOpacity={0.3} />
                  </linearGradient>
                  <linearGradient id="predictionGradientNeutral" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#F5C518" stopOpacity={0.25} />
                    <stop offset="50%" stopColor="#F5C518" stopOpacity={0.1} />
                    <stop offset="100%" stopColor="#F5C518" stopOpacity={0.25} />
                  </linearGradient>
                </defs>
                
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" opacity={0.3} />
                
                <XAxis 
                  dataKey="time"
                  stroke="#52525b"
                  tick={{ fill: '#71717a', fontSize: 10 }}
                  tickLine={false}
                  interval={4}
                />
                
                <YAxis 
                  yAxisId="right"
                  orientation="right"
                  domain={yDomain}
                  stroke="#52525b"
                  tick={{ fill: '#71717a', fontSize: 10 }}
                  tickLine={false}
                  tickFormatter={(value) => `$${value.toFixed(0)}`}
                />

                <Tooltip content={<CustomTooltip />} />

                {/* Candlesticks */}
                <Bar
                  yAxisId="right"
                  dataKey="close"
                  shape={<CustomCandlestick />}
                  animationDuration={300}
                />

                {/* ═══════════════════════════════════════════════════════════════
                    PREDICTION CURVE - Extends into the future
                ═══════════════════════════════════════════════════════════════ */}
                
                {/* Prediction Confidence Band - Upper */}
                {isLayerEnabled('prediction') && predictionResult && (
                  <Area
                    yAxisId="right"
                    dataKey="predictionHigh"
                    type="monotone"
                    stroke="none"
                    fill={
                      predictionResult.overallDirection === 'up' 
                        ? 'url(#predictionGradientUp)' 
                        : predictionResult.overallDirection === 'down'
                        ? 'url(#predictionGradientDown)'
                        : 'url(#predictionGradientNeutral)'
                    }
                    fillOpacity={0.3}
                    connectNulls
                    isAnimationActive={false}
                  />
                )}

                {/* Prediction Confidence Band - Lower */}
                {isLayerEnabled('prediction') && predictionResult && (
                  <Area
                    yAxisId="right"
                    dataKey="predictionLow"
                    type="monotone"
                    stroke="none"
                    fill={
                      predictionResult.overallDirection === 'up' 
                        ? 'url(#predictionGradientUp)' 
                        : predictionResult.overallDirection === 'down'
                        ? 'url(#predictionGradientDown)'
                        : 'url(#predictionGradientNeutral)'
                    }
                    fillOpacity={0.3}
                    connectNulls
                    isAnimationActive={false}
                  />
                )}

                {/* Prediction Main Line - The predicted price path */}
                {isLayerEnabled('prediction') && predictionResult && (
                  <Line
                    yAxisId="right"
                    dataKey="prediction"
                    type="monotone"
                    stroke={
                      predictionResult.overallDirection === 'up' 
                        ? '#00E676' 
                        : predictionResult.overallDirection === 'down'
                        ? '#FF1744'
                        : '#F5C518'
                    }
                    strokeWidth={2.5}
                    strokeDasharray="8 4"
                    dot={(props: any) => {
                      const { cx, cy, payload } = props;
                      if (!payload.isPrediction || !cx || !cy) return <g key={`pred-dot-empty-${props.index}`} />;
                      return (
                        <circle
                          cx={cx}
                          cy={cy}
                          r={4}
                          fill={
                            predictionResult.overallDirection === 'up' 
                              ? '#00E676' 
                              : predictionResult.overallDirection === 'down'
                              ? '#FF1744'
                              : '#F5C518'
                          }
                          stroke="#18181b"
                          strokeWidth={2}
                        />
                      );
                    }}
                    connectNulls
                    isAnimationActive={true}
                    animationDuration={500}
                  />
                )}

                {/* S/R Zones - Rendered Directly */}
                {isLayerEnabled('sr_zones') && srAnalysis && srAnalysis.zones
                  .filter(zone => zone.isActive)
                  .sort((a, b) => b.strength - a.strength)
                  .slice(0, 6)
                  .map((zone) => (
                    <ReferenceArea
                      key={zone.id}
                      yAxisId="right"
                      y1={zone.priceLow}
                      y2={zone.priceHigh}
                      fill={zone.type === 'support' ? 'rgba(0, 230, 118, 0.15)' : 'rgba(255, 23, 68, 0.15)'}
                      stroke={zone.type === 'support' ? '#00E676' : '#FF1744'}
                      strokeWidth={1}
                      strokeOpacity={0.6}
                      fillOpacity={0.3}
                    />
                  ))
                }

                {/* S/R Zone Center Lines */}
                {isLayerEnabled('sr_zones') && srAnalysis && srAnalysis.zones
                  .filter(zone => zone.isActive)
                  .slice(0, 6)
                  .map((zone) => (
                    <ReferenceLine
                      key={`${zone.id}-line`}
                      yAxisId="right"
                      y={zone.priceLevel}
                      stroke={zone.type === 'support' ? '#00E676' : '#FF1744'}
                      strokeWidth={1}
                      strokeDasharray="4 4"
                      strokeOpacity={0.7}
                      label={{
                        value: `${zone.type === 'support' ? 'S' : 'R'} $${zone.priceLevel.toFixed(0)}`,
                        position: 'left',
                        fill: zone.type === 'support' ? '#00E676' : '#FF1744',
                        fontSize: 9,
                      }}
                    />
                  ))
                }

                {/* Order Blocks */}
                {isLayerEnabled('order_blocks') && smcAnalysis && smcAnalysis.orderBlocks
                  .filter(ob => !ob.isMitigated)
                  .slice(0, 5)
                  .map((block) => (
                    <ReferenceArea
                      key={block.id}
                      yAxisId="right"
                      y1={block.low}
                      y2={block.high}
                      fill={block.type === 'bullish' ? 'rgba(0, 230, 118, 0.2)' : 'rgba(255, 23, 68, 0.2)'}
                      stroke={block.type === 'bullish' ? '#00E676' : '#FF1744'}
                      strokeWidth={1}
                      strokeOpacity={0.8}
                      fillOpacity={0.25}
                    />
                  ))
                }

                {/* FVG (Fair Value Gaps) */}
                {isLayerEnabled('fvg') && smcAnalysis && smcAnalysis.fairValueGaps
                  .filter(fvg => !fvg.isFilled)
                  .slice(-5)
                  .map((fvg) => (
                    <ReferenceArea
                      key={fvg.id}
                      yAxisId="right"
                      y1={fvg.low}
                      y2={fvg.high}
                      fill={fvg.type === 'bullish' ? 'rgba(0, 188, 212, 0.15)' : 'rgba(156, 39, 176, 0.15)'}
                      stroke={fvg.type === 'bullish' ? '#00BCD4' : '#9C27B0'}
                      strokeWidth={1}
                      strokeDasharray="4 4"
                      strokeOpacity={0.6}
                      fillOpacity={0.2}
                    />
                  ))
                }

                {/* Fibonacci Golden Zone */}
                {isLayerEnabled('fibonacci') && fibAnalysis?.primarySetup && (
                  <ReferenceArea
                    yAxisId="right"
                    y1={fibAnalysis.primarySetup.goldenZone.low}
                    y2={fibAnalysis.primarySetup.goldenZone.high}
                    fill="rgba(245, 197, 24, 0.15)"
                    stroke="#F5C518"
                    strokeWidth={1}
                    strokeDasharray="4 4"
                    strokeOpacity={0.5}
                    fillOpacity={0.2}
                  />
                )}

                {/* Fibonacci Levels */}
                {isLayerEnabled('fibonacci') && fibAnalysis?.primarySetup && fibAnalysis.primarySetup.levels
                  .filter(l => l.isKey)
                  .map((level) => (
                    <ReferenceLine
                      key={`fib-${level.ratio}`}
                      yAxisId="right"
                      y={level.price}
                      stroke={level.type === 'retracement' ? '#F5C518' : '#7C4DFF'}
                      strokeWidth={level.ratio === 0.618 ? 2 : 1}
                      strokeDasharray={level.type === 'extension' ? '8 4' : '4 4'}
                      strokeOpacity={0.7}
                      label={{
                        value: `${level.label} $${level.price.toFixed(0)}`,
                        position: 'left',
                        fill: level.type === 'retracement' ? '#F5C518' : '#7C4DFF',
                        fontSize: 9,
                      }}
                    />
                  ))
                }

                {/* Volume Profile POC */}
                {isLayerEnabled('volume_profile') && volumeAnalysis?.profile && (
                  <ReferenceLine
                    yAxisId="right"
                    y={volumeAnalysis.profile.poc.priceLevel}
                    stroke="#FF9800"
                    strokeWidth={2}
                    strokeDasharray="8 4"
                    label={{
                      value: `POC $${volumeAnalysis.profile.poc.priceLevel.toFixed(0)}`,
                      position: 'right',
                      fill: '#FF9800',
                      fontSize: 10,
                      fontWeight: 'bold',
                    }}
                  />
                )}

                {/* Volume Profile Value Area */}
                {isLayerEnabled('volume_profile') && volumeAnalysis?.profile && (
                  <ReferenceArea
                    yAxisId="right"
                    y1={volumeAnalysis.profile.valueAreaLow}
                    y2={volumeAnalysis.profile.valueAreaHigh}
                    fill="rgba(255, 152, 0, 0.1)"
                    stroke="#FF9800"
                    strokeWidth={1}
                    strokeDasharray="4 4"
                    strokeOpacity={0.4}
                    fillOpacity={0.15}
                  />
                )}

                {/* Entry/Exit - Entry Line */}
                {isLayerEnabled('entry_exit') && selectedTradeSetup?.isActive && (
                  <ReferenceLine
                    yAxisId="right"
                    y={selectedTradeSetup.entryPrice}
                    stroke="#00BCD4"
                    strokeWidth={2}
                    label={{
                      value: `Entry $${selectedTradeSetup.entryPrice.toFixed(0)}`,
                      position: 'left',
                      fill: '#00BCD4',
                      fontSize: 10,
                    }}
                  />
                )}

                {/* Entry/Exit - Stop Loss */}
                {isLayerEnabled('entry_exit') && selectedTradeSetup?.isActive && (
                  <ReferenceLine
                    yAxisId="right"
                    y={selectedTradeSetup.stopLoss}
                    stroke="#FF1744"
                    strokeWidth={2}
                    strokeDasharray="8 4"
                    label={{
                      value: `SL $${selectedTradeSetup.stopLoss.toFixed(0)}`,
                      position: 'left',
                      fill: '#FF1744',
                      fontSize: 10,
                    }}
                  />
                )}

                {/* Entry/Exit - Take Profit 1 */}
                {isLayerEnabled('entry_exit') && selectedTradeSetup?.isActive && (
                  <ReferenceLine
                    yAxisId="right"
                    y={selectedTradeSetup.takeProfit1}
                    stroke="#00E676"
                    strokeWidth={1.5}
                    strokeDasharray="4 4"
                    label={{
                      value: `TP1 $${selectedTradeSetup.takeProfit1.toFixed(0)}`,
                      position: 'left',
                      fill: '#00E676',
                      fontSize: 9,
                    }}
                  />
                )}

                {/* Prediction Targets */}
                {isLayerEnabled('prediction') && predictionResult && predictionResult.targets.map((target) => (
                  <ReferenceLine
                    key={target.id}
                    yAxisId="right"
                    y={target.price}
                    stroke={target.color}
                    strokeWidth={target.type === 'sl' ? 2 : 1.5}
                    strokeDasharray={target.type === 'sl' ? '8 4' : '4 4'}
                    strokeOpacity={0.8}
                    label={{
                      value: `${target.label} $${target.price.toFixed(0)} (${target.probability}%)`,
                      position: 'right',
                      fill: target.color,
                      fontSize: 9,
                    }}
                  />
                ))}

                {/* Current Price Line */}
                <ReferenceLine
                  yAxisId="right"
                  y={currentPrice}
                  stroke="#F5C518"
                  strokeWidth={1}
                  strokeDasharray="4 4"
                  label={{
                    value: `$${currentPrice.toFixed(2)}`,
                    position: 'left',
                    fill: '#F5C518',
                    fontSize: 10,
                  }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Side Panel (AI Narrative & Summaries) */}
        <AnimatePresence>
          {isAIPanelOpen && (
            <motion.div
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: 280 }}
              exit={{ opacity: 0, width: 0 }}
              className="flex-shrink-0 space-y-3 overflow-hidden"
            >
              {/* AI Narrative */}
              {narrativeAnalysis && (
                <div className="bg-zinc-900/80 backdrop-blur-xl rounded-xl p-3 border border-zinc-800/50">
                  <div className="flex items-center gap-2 mb-3">
                    <Brain className="w-4 h-4 text-[#F5C518]" />
                    <span className="text-xs font-medium text-zinc-300">
                      {lang === 'ar' ? 'تحليل AI' : 'AI Analysis'}
                    </span>
                    <div 
                      className="ml-auto text-[10px] font-mono px-2 py-0.5 rounded"
                      style={{ 
                        backgroundColor: narrativeAnalysis.overallSentiment === 'bullish' 
                          ? 'rgba(0, 230, 118, 0.2)' 
                          : narrativeAnalysis.overallSentiment === 'bearish'
                          ? 'rgba(255, 23, 68, 0.2)'
                          : 'rgba(255, 193, 7, 0.2)',
                        color: narrativeAnalysis.overallSentiment === 'bullish' 
                          ? '#00E676' 
                          : narrativeAnalysis.overallSentiment === 'bearish'
                          ? '#FF1744'
                          : '#FFC107',
                      }}
                    >
                      {narrativeAnalysis.overallSentiment === 'bullish' 
                        ? (lang === 'ar' ? 'صاعد' : 'Bullish')
                        : narrativeAnalysis.overallSentiment === 'bearish'
                        ? (lang === 'ar' ? 'هابط' : 'Bearish')
                        : (lang === 'ar' ? 'محايد' : 'Neutral')}
                    </div>
                  </div>
                  
                  <p className="text-xs text-zinc-400 leading-relaxed mb-3">
                    {lang === 'ar' ? narrativeAnalysis.marketSummaryAr : narrativeAnalysis.marketSummary}
                  </p>
                  
                  {/* Primary Narrative */}
                  {narrativeAnalysis.primaryNarrative && (
                    <div 
                      className="rounded-lg p-2 mb-3"
                      style={{ 
                        backgroundColor: `${narrativeAnalysis.primaryNarrative.color}15`,
                        borderLeft: `3px solid ${narrativeAnalysis.primaryNarrative.color}`,
                      }}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-lg">{narrativeAnalysis.primaryNarrative.icon}</span>
                        <span 
                          className="text-xs font-medium"
                          style={{ color: narrativeAnalysis.primaryNarrative.color }}
                        >
                          {lang === 'ar' 
                            ? narrativeAnalysis.primaryNarrative.titleAr 
                            : narrativeAnalysis.primaryNarrative.title}
                        </span>
                      </div>
                      <p className="text-[10px] text-zinc-500">
                        {lang === 'ar' 
                          ? narrativeAnalysis.primaryNarrative.descriptionAr 
                          : narrativeAnalysis.primaryNarrative.description}
                      </p>
                    </div>
                  )}
                  
                  {/* Key Levels */}
                  {narrativeAnalysis.keyLevels.length > 0 && (
                    <div>
                      <div className="text-[10px] text-zinc-500 mb-1.5">
                        {lang === 'ar' ? 'المستويات الرئيسية' : 'Key Levels'}
                      </div>
                      <div className="space-y-1">
                        {narrativeAnalysis.keyLevels.map((level, idx) => (
                          <div 
                            key={idx}
                            className="flex items-center justify-between bg-zinc-800/40 rounded px-2 py-1"
                          >
                            <span className="text-[10px] text-zinc-400">{level.label}</span>
                            <span 
                              className="font-mono text-[10px] font-bold"
                              style={{ 
                                color: level.type === 'support' ? '#00E676' : 
                                       level.type === 'resistance' ? '#FF1744' : '#F5C518'
                              }}
                            >
                              ${level.price.toFixed(0)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {/* Suggested Action */}
                  <div className="mt-3 pt-3 border-t border-zinc-800">
                    <div 
                      className="text-center py-2 rounded-lg font-medium text-sm"
                      style={{ 
                        backgroundColor: narrativeAnalysis.suggestedAction.action === 'buy' 
                          ? 'rgba(0, 230, 118, 0.2)' 
                          : narrativeAnalysis.suggestedAction.action === 'sell'
                          ? 'rgba(255, 23, 68, 0.2)'
                          : 'rgba(255, 193, 7, 0.2)',
                        color: narrativeAnalysis.suggestedAction.action === 'buy' 
                          ? '#00E676' 
                          : narrativeAnalysis.suggestedAction.action === 'sell'
                          ? '#FF1744'
                          : '#FFC107',
                      }}
                    >
                      {narrativeAnalysis.suggestedAction.action === 'buy' 
                        ? (lang === 'ar' ? '🟢 شراء' : '🟢 BUY')
                        : narrativeAnalysis.suggestedAction.action === 'sell'
                        ? (lang === 'ar' ? '🔴 بيع' : '🔴 SELL')
                        : (lang === 'ar' ? '⏳ انتظار' : '⏳ WAIT')}
                      <span className="text-[10px] opacity-70 ml-2">
                        ({narrativeAnalysis.suggestedAction.confidence}%)
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Prediction Panel */}
              {isLayerEnabled('prediction') && predictionResult && (
                <div className="space-y-2">
                  {/* Prediction Direction */}
                  <PredictionDirection
                    direction={predictionResult.overallDirection}
                    confidence={predictionResult.overallConfidence}
                    targetPrice={predictionResult.targets[0]?.price || currentPrice}
                    currentPrice={currentPrice}
                    lang={lang}
                  />
                  
                  {/* Prediction Timeline */}
                  <PredictionTimeline
                    predictions={predictionResult.mainPrediction}
                    currentPrice={currentPrice}
                    lang={lang}
                  />
                  
                  {/* Scenario Selector */}
                  <ScenarioSelector
                    scenarios={predictionResult.scenarios}
                    activeScenario={activeScenario || predictionResult.activeScenario}
                    onScenarioChange={(scenario) => setActiveScenario(scenario)}
                    lang={lang}
                  />
                  
                  {/* Prediction Targets */}
                  <PredictionTargetsPanel
                    targets={predictionResult.targets}
                    currentPrice={currentPrice}
                    direction={predictionResult.overallDirection}
                    lang={lang}
                  />
                </div>
              )}

              {/* S/R Summary */}
              {isLayerEnabled('sr_zones') && srAnalysis && (
                <ZonesSummary
                  zones={srAnalysis.zones}
                  currentPrice={currentPrice}
                  lang={lang}
                />
              )}

              {/* SMC Summary */}
              {(isLayerEnabled('order_blocks') || isLayerEnabled('fvg')) && smcAnalysis && (
                <SMCSummary
                  orderBlocks={smcAnalysis.orderBlocks}
                  fvgs={smcAnalysis.fairValueGaps}
                  breaks={smcAnalysis.structureBreaks}
                  currentTrend={smcAnalysis.currentTrend}
                  lang={lang}
                />
              )}

              {/* Fibonacci Summary */}
              {isLayerEnabled('fibonacci') && fibAnalysis && (
                <FibonacciSummary
                  setup={fibAnalysis.primarySetup}
                  currentPrice={currentPrice}
                  nearestLevel={fibAnalysis.nearestLevel}
                  potentialTargets={fibAnalysis.potentialTargets}
                  lang={lang}
                />
              )}

              {/* Volume Profile Summary */}
              {isLayerEnabled('volume_profile') && volumeAnalysis && (
                <VolumeProfileSummary
                  profile={volumeAnalysis.profile}
                  currentPriceZone={volumeAnalysis.currentPriceZone}
                  volumeBias={volumeAnalysis.volumeBias}
                  lang={lang}
                />
              )}

              {/* Trade Setup Panel */}
              {isLayerEnabled('entry_exit') && (
                <TradeSetupPanel
                  setup={selectedTradeSetup}
                  currentPrice={currentPrice}
                  lang={lang}
                  onActivate={() => {
                    // Generate a trade setup based on analysis
                    if (narrativeAnalysis?.suggestedAction.action !== 'wait') {
                      const isLong = narrativeAnalysis?.suggestedAction.action === 'buy';
                      setSelectedTradeSetup({
                        id: `trade-${Date.now()}`,
                        type: isLong ? 'long' : 'short',
                        entryPrice: currentPrice,
                        stopLoss: isLong ? currentPrice * 0.99 : currentPrice * 1.01,
                        takeProfit1: isLong ? currentPrice * 1.01 : currentPrice * 0.99,
                        takeProfit2: isLong ? currentPrice * 1.015 : currentPrice * 0.985,
                        takeProfit3: isLong ? currentPrice * 1.02 : currentPrice * 0.98,
                        riskRewardRatio: 2,
                        confidence: narrativeAnalysis?.suggestedAction.confidence || 60,
                        isActive: true,
                      });
                    }
                  }}
                  onDeactivate={() => setSelectedTradeSetup(null)}
                />
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Alerts Overlay */}
      {showAlerts && <AlertsOverlay lang={lang} />}

      {/* Alerts Panel */}
      {showAlerts && (
        <AlertsPanel
          isOpen={isAlertsPanelOpen}
          onClose={() => setIsAlertsPanelOpen(false)}
          lang={lang}
        />
      )}

      {/* Accuracy Panel */}
      <AnimatePresence>
        {isAccuracyPanelOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
            onClick={() => setIsAccuracyPanelOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-4xl max-h-[90vh] overflow-y-auto"
            >
              <PredictionAccuracyPanel
                lang={lang}
                onClose={() => setIsAccuracyPanelOpen(false)}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default SmartSpeculationChart;

