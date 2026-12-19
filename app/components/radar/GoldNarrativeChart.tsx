import { useState, useRef, useEffect, useMemo, useCallback } from 'react';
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
  Cell
} from 'recharts';
import { useDataIntegration } from '../../contexts/DataIntegrationContext';
import { useNews } from '../../contexts/NewsContext';
import { calculateSMA, calculateAllIndicators, generateTechnicalSignals } from '../../services/TechnicalAnalysisService';
import { generateRecommendation } from '../../services/RecommendationEngine';
import { calculateAIPrediction, generatePredictionPoints, AIPredictionResult } from '../../services/PricePredictionService';
import { getAIConfig } from '../../services/AIAnalysisService';
import { getContinuousAnalysisOrchestrator, AnalysisResult } from '../../services/ContinuousAnalysisOrchestrator';
import { Decision } from '../../services/DecisionEngine';
import { DecisionDashboard } from '../ai/DecisionDashboard';
import { 
  TrendingUp, 
  TrendingDown,
  Radar,
  Landmark,
  Activity,
  Scan,
  BrainCircuit,
  Zap,
  Radio,
  Target,
  X,
  Sparkles,
  Brain,
  ZoomIn,
  ZoomOut,
  Maximize2,
  ArrowUpCircle,
  ArrowDownCircle,
  RotateCcw,
  Clock,
  Satellite,
  Newspaper,
  Database,
  Globe,
  PlayCircle,
  Copy,
  LayoutDashboard
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Types
interface CandleData {
  time: string;
  fullDate?: number; // Added for year tracking
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  price: number;
  isRecent?: boolean; // To distinguish tactical data vs historical
}

interface NewsEvent {
  id: string;
  time: string;
  title: string;
  description: string;
  impact: 'HIGH' | 'MEDIUM' | 'LOW';
  type: 'FED' | 'GEOPOLITICAL' | 'ECONOMIC' | 'INSTITUTIONAL' | 'WHALE';
  signal: 'BUY' | 'SELL' | 'NEUTRAL';
  signalStrength: 'EXTREME' | 'STRONG' | 'MODERATE';
  priceImpact: string;
  percentageImpact: string;
  priceTarget: number;
  stopLoss: number;
  confidence: number;
  publishedAt: string;
  expiryTime: string;
  sources: Array<{ name: string; icon: any }>;
  icon: any;
  color: string;
}

interface AIInsight {
  id: string;
  time: string;
  type: 'SPIKE' | 'DROP' | 'REVERSAL';
  reason: string;
  confidence: number;
  sources: string[];
  analysis: string;
  color: string;
}

// Removed generateData() - using only real data from context

// Removed mock newsEvents - using only real news from context
const newsEvents: NewsEvent[] = [];

// Removed mock AI insights - using only real analysis from services
const aiInsights: AIInsight[] = [];

export function GoldNarrativeChart() {
  const { 
    candleData: realCandleData, 
    goldPrice, 
    refreshCandleData, 
    isCandleDataLoading,
    candleTimeframe,
    setCandleTimeframe,
    historicalData
  } = useDataIntegration();
  
  const { newsAnalysis } = useNews();
  
  // Use ONLY real data - no fallback to mock data
  // Memoize with immediate update when realCandleData changes
  const data = useMemo(() => {
    if (realCandleData && realCandleData.length > 0) {
      // Format real data for display - IMMEDIATE UPDATE
      return realCandleData.map((candle, index) => ({
        ...candle,
        time: candle.time ? new Date(candle.time).toLocaleTimeString('en-US', { 
          hour: '2-digit', 
          minute: '2-digit',
          hour12: false 
        }) : index.toString(),
      }));
    }
    // Return empty array if no real data - no mock fallback
    return [];
  }, [realCandleData]);

  // Load candle data on mount and when realCandleData is empty
  useEffect(() => {
    if (!realCandleData || realCandleData.length === 0) {
      console.log('📥 Loading candle data on mount...');
      refreshCandleData('15min');
    }
  }, []); // Only run on mount - refreshCandleData is stable

  const [selectedCandle, setSelectedCandle] = useState<CandleData | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<NewsEvent | null>(null);
  const [selectedInsight, setSelectedInsight] = useState<AIInsight | null>(null);
  
  // Use ONLY real candle data - no mock history generation
  // Memoize with immediate update when realCandleData changes
  const fullHistory = useMemo(() => {
    if (realCandleData && realCandleData.length > 0) {
      // Format real data for display - use real candle data as the main data - IMMEDIATE UPDATE
      return realCandleData.map((candle, index) => ({
        ...candle,
        time: candle.fullDate 
          ? new Date(candle.fullDate).toLocaleTimeString('en-US', { 
              hour: '2-digit', 
              minute: '2-digit',
              hour12: false 
            })
          : new Date(candle.time).toLocaleTimeString('en-US', { 
              hour: '2-digit', 
              minute: '2-digit',
              hour12: false 
            }),
        isRecent: candle.isRecent !== undefined ? candle.isRecent : true, // Use actual isRecent flag
      }));
    }
    // Return empty array if no real data - no mock fallback
    return [];
  }, [realCandleData]);
  
  const MAX_INDEX = fullHistory.length > 0 ? fullHistory.length - 1 : 0;

  // Zoom & Pan State
  // Initial view: Last 50 candles (Tactical Mode) or all if less than 50
  const [visibleRange, setVisibleRange] = useState(() => {
    const lastIndex = fullHistory.length > 0 ? fullHistory.length - 1 : 0;
    const startIndex = Math.max(0, lastIndex - Math.min(50, fullHistory.length));
    return { start: startIndex, end: lastIndex };
  });
  
  // تتبع تفاعل المستخدم ومتابعة السعر الحي - moved up before useEffect that uses it
  const userHasInteractedRef = useRef(false);
  const prevHistoryLengthRef = useRef(fullHistory.length);
  const [followLivePrice, setFollowLivePrice] = useState(true);

  // Update visible range when fullHistory changes - مع الحفاظ على موضع المستخدم
  useEffect(() => {
    const lastIndex = fullHistory.length > 0 ? fullHistory.length - 1 : 0;
    const prevLength = prevHistoryLengthRef.current;
    const newCandlesCount = fullHistory.length - prevLength;
    
    prevHistoryLengthRef.current = fullHistory.length;
    
    if (lastIndex < 0 || fullHistory.length === 0) return;
    
    // أول تحميل - ضبط النطاق الافتراضي
    if (prevLength === 0) {
      const startIndex = Math.max(0, lastIndex - Math.min(50, fullHistory.length));
      setVisibleRange({ start: startIndex, end: lastIndex });
      return;
    }
    
    // إذا المستخدم يتابع السعر الحي - زحزحة النطاق مع البيانات الجديدة
    if (followLivePrice && newCandlesCount > 0) {
      setVisibleRange(prev => {
        const currentRange = prev.end - prev.start;
        return {
          start: Math.max(0, lastIndex - currentRange),
          end: lastIndex
        };
      });
    }
  }, [fullHistory.length, followLivePrice]); 
  
  const [isBottomSheetOpen, setIsBottomSheetOpen] = useState(false);
  // استخدام refs بدلاً من state لتحسين الأداء (منع re-renders غير ضرورية)
  const isDraggingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const rafRef = useRef<number | null>(null); // للتحكم في requestAnimationFrame
  const [showMovingAverages, setShowMovingAverages] = useState(true);
  const [showAIPrediction, setShowAIPrediction] = useState(true);
  const [showDecisionDashboard, setShowDecisionDashboard] = useState(false);
  const [currentDecision, setCurrentDecision] = useState<Decision | null>(null);
  const [isAnalysisLoading, setIsAnalysisLoading] = useState(false);
  
  const [hoveredCandle, setHoveredCandle] = useState<CandleData | null>(null);
  const [tooltipPosition, setTooltipPosition] = useState({ x: 0, y: 0 });
  const chartRef = useRef<HTMLDivElement>(null);
  const lastDistanceRef = useRef<number>(0);
  const [aiPrediction, setAiPrediction] = useState<AIPredictionResult | null>(null);
  const orchestratorStartedRef = useRef(false);
  const orchestratorRef = useRef<ReturnType<typeof getContinuousAnalysisOrchestrator> | null>(null);
  
  // Filter data based on visible range
  const baseVisibleData = fullHistory.slice(Math.floor(visibleRange.start), Math.ceil(visibleRange.end) + 1);
  
  // Calculate moving averages for visible data
  const visibleData = useMemo(() => {
    if (baseVisibleData.length === 0) return [];
    
    // Get all closes up to each point for SMA calculation
    const closes = fullHistory.map(c => c.close);
    
    return baseVisibleData.map((candle, index) => {
      const globalIndex = Math.floor(visibleRange.start) + index;
      const closesUpToPoint = closes.slice(0, globalIndex + 1);
      
      // Calculate SMA 20 and SMA 50
      const sma20 = closesUpToPoint.length >= 20 
        ? calculateSMA(closesUpToPoint, 20)
        : null;
      const sma50 = closesUpToPoint.length >= 50
        ? calculateSMA(closesUpToPoint, 50)
        : null;
      
      return {
        ...candle,
        sma20,
        sma50,
        predictedPrice: null, // No prediction for historical candles
        isPrediction: false,
      };
    });
  }, [baseVisibleData, fullHistory, visibleRange]);
  
  // Calculate AI Prediction (async)
  useEffect(() => {
    // Convert historical data to PriceData format for technical analysis
    // Prefer fullHistory (from candleData) as historicalData might not be populated
    const priceData = fullHistory.length > 0
      ? fullHistory.map(c => ({
          timestamp: new Date(c.fullDate || c.time),
          open: c.open,
          high: c.high,
          low: c.low,
          close: c.close,
          volume: c.volume,
        }))
      : historicalData.length > 0
      ? historicalData.map(d => ({
          timestamp: d.timestamp,
          open: d.open,
          high: d.high,
          low: d.low,
          close: d.close,
          volume: d.volume,
        }))
      : [];
    
    if (priceData.length === 0) {
      setAiPrediction(null);
      return;
    }
    
    // Use goldPrice from context OR fallback to latest candle close price
    const currentPrice = goldPrice?.price || priceData[priceData.length - 1]?.close;
    
    if (!currentPrice) {
      setAiPrediction(null);
      return;
    }
    
    // Calculate technical indicators
    const technicalIndicators = calculateAllIndicators(priceData);
    const technicalSignals = generateTechnicalSignals(technicalIndicators, currentPrice);
    
    // Default news analysis values when no news is available
    const newsData = newsAnalysis ? {
      averageSentiment: newsAnalysis.averageSentiment,
      totalImpact: newsAnalysis.totalImpact,
      highImpactNews: newsAnalysis.highImpactNews || [],
    } : {
      averageSentiment: 50, // Neutral sentiment
      totalImpact: 0,
      highImpactNews: [],
    };
    
    // Generate recommendation
    const recommendation = generateRecommendation({
      currentPrice,
      newsAnalysis: newsData,
      technicalIndicators,
      technicalSignals,
      marketData: {
        volume: priceData[priceData.length - 1]?.volume || 0,
        volatility: 0,
        trend: technicalIndicators.trend,
      },
    });
    
    // Calculate volatility (simplified - based on recent price changes)
    const recentPrices = priceData.slice(-20).map(d => d.close);
    const priceChanges = recentPrices.slice(1).map((price, i) => Math.abs(price - recentPrices[i]) / recentPrices[i]);
    const volatility = priceChanges.length > 0 
      ? priceChanges.reduce((sum, change) => sum + change, 0) / priceChanges.length
      : 0;
    
    // Calculate AI prediction (async)
    calculateAIPrediction({
      currentPrice,
      newsAnalysis: newsData,
      recommendation,
      technicalIndicators,
      timeHorizons: [15, 60, 240, 1440, 4320, 10080], // 15m, 1h, 4h, 1d, 3d, 1w
      marketData: {
        volatility,
        volume: priceData[priceData.length - 1]?.volume || 0,
        usdCorrelation: -0.7, // Typical negative correlation with USD
      },
      useHistoricalPatterns: true,
      useAIAnalysis: getAIConfig().enabled && getAIConfig().provider !== 'local', // Use AI if enabled and configured
    }).then(prediction => {
      setAiPrediction(prediction);
    }).catch(error => {
      console.error('Error calculating AI prediction:', error);
      setAiPrediction(null);
    });
  }, [goldPrice, newsAnalysis, historicalData, fullHistory]);

  // Stable callbacks for orchestrator using refs
  const onDecisionRef = useRef((decision: Decision) => {
    console.log('📊 New decision received:', decision.action, decision.confidence);
    setCurrentDecision(decision);
    setIsAnalysisLoading(false);
  });
  
  const onAnalysisCompleteRef = useRef((result: AnalysisResult) => {
    console.log('📰 Analysis complete for:', result.news.title);
  });

  // Initialize Continuous Analysis Orchestrator - only once
  useEffect(() => {
    if (!goldPrice?.price) return;
    
    // Only start once
    if (orchestratorStartedRef.current) return;
    
    const orchestrator = getContinuousAnalysisOrchestrator({
      enableNewsStream: true,
      enableAIAnalysis: getAIConfig().enabled && getAIConfig().provider !== 'local',
      enablePatternLearning: true,
      enableDecisions: true,
      currentPrice: goldPrice.price,
      onDecision: (decision: Decision) => onDecisionRef.current(decision),
      onAnalysisComplete: (result: AnalysisResult) => onAnalysisCompleteRef.current(result),
    });
    
    orchestratorRef.current = orchestrator;
    orchestratorStartedRef.current = true;
    
    // Start the orchestrator
    orchestrator.start();
    
    return () => {
      // Only stop on unmount
      if (orchestratorRef.current) {
        orchestratorRef.current.stop();
        orchestratorStartedRef.current = false;
      }
    };
  }, [goldPrice?.price]);
  
  // Generate prediction points for chart and merge with visible data
  const chartDataWithPrediction = useMemo(() => {
    if (!aiPrediction || visibleData.length === 0) return visibleData;
    
    // Get the last real candle to connect prediction from
    const lastCandle = visibleData[visibleData.length - 1];
    
    // Use goldPrice or fallback to last candle close price
    const currentPrice = goldPrice?.price || lastCandle?.close;
    
    if (!currentPrice) return visibleData;
    
    const points = generatePredictionPoints(currentPrice, aiPrediction, 50); // 50 نقطة لتغطية أسبوع
    
    // Convert to chart data format
    const predictionData = points.map((point, index) => ({
      time: new Date(point.time).toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }),
      fullDate: point.time,
      price: point.price,
      predictedPrice: point.price,
      predictionConfidence: point.confidence,
      close: point.price, // For compatibility with chart
      open: point.price,
      high: point.price,
      low: point.price,
      volume: 0,
      isPrediction: true, // Flag to identify prediction points
      // NO SMA values for prediction points - this prevents SMA lines from extending
      sma20: null,
      sma50: null,
    }));
    
    // Add a transition point: last real candle with prediction value to connect the line
    const transitionPoint = {
      ...lastCandle,
      predictedPrice: aiPrediction.nextPrediction?.price || currentPrice,
      predictionConfidence: aiPrediction.overallConfidence,
      isPrediction: false, // Still a real candle, but has prediction value
    };
    
    // Merge: visible data (except last) + transition point + prediction points
    const dataWithoutLast = visibleData.slice(0, -1).map(d => ({
      ...d,
      predictedPrice: null, // Historical candles don't have predictions
    }));
    
    return [...dataWithoutLast, transitionPoint, ...predictionData];
  }, [visibleData, aiPrediction, goldPrice]);
  
  // Determine "Mode" based on range size
  const rangeSize = visibleRange.end - visibleRange.start;
  const isHistoricalMode = rangeSize > 200; // If showing more than 200 points, switch to Line/Area view

  // Custom candlestick
  const CustomCandlestick = (props: any) => {
    const { x, y, width, height, payload, index } = props;
    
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

  const handleChartClick = (e: any) => {
    if (e && e.activePayload && e.activePayload[0]) {
      const candleData = e.activePayload[0].payload;
      setSelectedCandle(candleData);
      setSelectedEvent(null);
      setSelectedInsight(null);
      setIsBottomSheetOpen(true);
    }
  };

  const handleEventClick = (event: NewsEvent) => {
    setSelectedEvent(event);
    setSelectedCandle(null);
    setSelectedInsight(null);
    setIsBottomSheetOpen(true);
  };

  const handleInsightClick = (insight: AIInsight) => {
    setSelectedInsight(insight);
    setSelectedCandle(null);
    setSelectedEvent(null);
    setIsBottomSheetOpen(true);
  };

  const closeBottomSheet = () => {
    setIsBottomSheetOpen(false);
    setTimeout(() => {
      setSelectedCandle(null);
      setSelectedEvent(null);
      setSelectedInsight(null);
    }, 300);
  };

  const getChangePercentage = () => {
    if (!selectedCandle) return '0.00%';
    const change = selectedCandle.close - selectedCandle.open;
    const percentage = (change / selectedCandle.open) * 100;
    return `${percentage >= 0 ? '+' : ''}${percentage.toFixed(2)}%`;
  };

  const isPositiveChange = selectedCandle ? selectedCandle.close >= selectedCandle.open : true;

  // Get high/low of the day - Calculate from last 24 hours of data
  // Memoize calculations for immediate updates when data changes
  // Prioritize goldPrice from context, fallback to candle data
  const { dayHigh, dayLow, currentPrice, priceChange, priceChangePercent, hasRealData } = useMemo(() => {
    // Priority 1: Use goldPrice from context if available
    if (goldPrice && goldPrice.price) {
      const hasCandleData = data.length > 0 || fullHistory.length > 0;
      
      // Calculate day high/low from candle data if available
      let dayHigh: number | null = null;
      let dayLow: number | null = null;
      
      if (hasCandleData) {
        const now = Date.now();
        const twentyFourHoursAgo = now - (24 * 60 * 60 * 1000);
        const last24HoursData = (fullHistory.length > 0 ? fullHistory : data).filter(candle => {
          const candleTime = candle.fullDate || new Date(candle.time).getTime();
          return candleTime >= twentyFourHoursAgo;
        });
        
        dayHigh = last24HoursData.length > 0 
          ? Math.max(...last24HoursData.map(d => d.high)) 
          : (data.length > 0 ? Math.max(...data.map(d => d.high)) : (fullHistory.length > 0 ? Math.max(...fullHistory.map(d => d.high)) : null));
        dayLow = last24HoursData.length > 0 
          ? Math.min(...last24HoursData.map(d => d.low)) 
          : (data.length > 0 ? Math.min(...data.map(d => d.low)) : (fullHistory.length > 0 ? Math.min(...fullHistory.map(d => d.low)) : null));
      }
      
      // Use price and change from context (primary source)
      return {
        dayHigh,
        dayLow,
        currentPrice: goldPrice.price,
        priceChange: goldPrice.change24h || null,
        priceChangePercent: goldPrice.changePercent24h || null,
        hasRealData: true,
      };
    }
    
    // Priority 2: Fallback to candle data if no goldPrice from context
    const hasRealData = data.length > 0 || fullHistory.length > 0;
    
    if (!hasRealData) {
      return {
        dayHigh: null,
        dayLow: null,
        currentPrice: null,
        priceChange: null,
        priceChangePercent: null,
        hasRealData: false,
      };
    }
    
    // Calculate 24 hours ago timestamp
    const now = Date.now();
    const twentyFourHoursAgo = now - (24 * 60 * 60 * 1000);
    
    // Filter data from last 24 hours
    const last24HoursData = (fullHistory.length > 0 ? fullHistory : data).filter(candle => {
      const candleTime = candle.fullDate || new Date(candle.time).getTime();
      return candleTime >= twentyFourHoursAgo;
    });
    
    // Calculate day high/low from last 24 hours
    const dayHigh = last24HoursData.length > 0 
      ? Math.max(...last24HoursData.map(d => d.high)) 
      : (data.length > 0 ? Math.max(...data.map(d => d.high)) : (fullHistory.length > 0 ? Math.max(...fullHistory.map(d => d.high)) : null));
    const dayLow = last24HoursData.length > 0 
      ? Math.min(...last24HoursData.map(d => d.low)) 
      : (data.length > 0 ? Math.min(...data.map(d => d.low)) : (fullHistory.length > 0 ? Math.min(...fullHistory.map(d => d.low)) : null));
    
    // Use real price from candle data - fallback when no context price
    const currentPrice = data.length > 0 
      ? data[data.length - 1]?.close 
      : (fullHistory.length > 0 ? fullHistory[fullHistory.length - 1]?.close : null);
    
    // Calculate price change from 24 hours ago (or first available data point if less than 24h)
    const price24hAgo = last24HoursData.length > 0 
      ? last24HoursData[0]?.close 
      : (data.length > 0 ? data[0]?.close : (fullHistory.length > 0 ? fullHistory[0]?.close : null));
    
    const priceChange = currentPrice !== null && price24hAgo !== null
      ? (currentPrice - price24hAgo)
      : null;
    const priceChangePercent = currentPrice !== null && price24hAgo !== null && price24hAgo !== 0
      ? ((priceChange! / price24hAgo) * 100)
      : null;
    
    return {
      dayHigh,
      dayLow,
      currentPrice,
      priceChange,
      priceChangePercent,
      hasRealData: true,
    };
  }, [data, fullHistory, goldPrice]); // Recalculate immediately when data or goldPrice changes

  // Zoom handlers (Data based)
  const MIN_CANDLES = 15; // Minimum candles (Tactical View)
  
  const handleZoomIn = () => {
    if (fullHistory.length === 0 || MAX_INDEX <= 0) return;
    
    // تعطيل متابعة السعر الحي عند الزوم
    setFollowLivePrice(false);
    userHasInteractedRef.current = true;
    
    setVisibleRange(prev => {
      const currentRange = prev.end - prev.start;
      if (currentRange <= MIN_CANDLES) return prev;
      
      // Zoom in towards the center or right? Let's zoom towards center usually, but prefer right if near live edge
      const shrinkFactor = 0.2 * currentRange; // Improved zoom factor
      
      let newStart = prev.start + shrinkFactor / 2;
      let newEnd = prev.end - shrinkFactor / 2;
      
      // If we are close to the "Now" edge, anchor the right side
      if (prev.end > MAX_INDEX - 50) {
          newEnd = Math.min(MAX_INDEX, prev.end);
          newStart = Math.max(0, newEnd - (currentRange - shrinkFactor));
      }

      // Ensure valid range
      if (newStart < 0) newStart = 0;
      if (newEnd > MAX_INDEX) newEnd = MAX_INDEX;
      if (newEnd <= newStart) {
        // Fallback: maintain minimum range
        return { start: Math.max(0, prev.end - MIN_CANDLES), end: Math.min(MAX_INDEX, prev.end) };
      }

      return { 
        start: newStart, 
        end: newEnd 
      };
    });
  };

  const handleZoomOut = () => {
    if (fullHistory.length === 0 || MAX_INDEX <= 0) return;
    
    // تعطيل متابعة السعر الحي عند الزوم
    setFollowLivePrice(false);
    userHasInteractedRef.current = true;
    
    setVisibleRange(prev => {
      const currentRange = prev.end - prev.start;
      if (currentRange >= MAX_INDEX) return { start: 0, end: MAX_INDEX };
      
      const expandFactor = 0.2 * currentRange; // Improved zoom factor
      let newStart = prev.start - expandFactor; // Expand mostly to the left (history)
      
      // If we are at the right edge, keep it pinned
      let newEnd = prev.end;
      if (prev.end >= MAX_INDEX - 10) {
         newEnd = MAX_INDEX;
      } else {
         newEnd = prev.end + expandFactor / 2;
      }
      
      // Ensure valid range
      if (newStart < 0) newStart = 0;
      if (newEnd > MAX_INDEX) newEnd = MAX_INDEX;
      if (newEnd <= newStart) {
        // Fallback: expand to full range
        return { start: 0, end: MAX_INDEX };
      }
      
      return { 
        start: newStart, 
        end: newEnd 
      };
    });
  };

  const handleResetZoom = () => {
    setVisibleRange({ start: MAX_INDEX - 50, end: MAX_INDEX }); // Reset to tactical view
    setFollowLivePrice(true); // إعادة تفعيل متابعة السعر الحي عند إعادة الضبط
  };

  // Pan handlers (Mouse/Touch Drag) - محسّن باستخدام refs و requestAnimationFrame
  const handleMouseDown = (e: React.MouseEvent | React.TouchEvent) => {
    // تجاهل إذا كان click على tooltip أو عناصر داخلية
    const target = e.target as HTMLElement;
    if (target.closest('.recharts-tooltip-wrapper') || 
        target.closest('.recharts-active-dot') ||
        target.closest('[class*="tooltip"]') ||
        target.closest('button')) {
      return;
    }
    
    // تجاهل right-click و middle-click
    if ('button' in e && e.button !== 0) {
      return;
    }
    
    isDraggingRef.current = true;
    setFollowLivePrice(false);
    userHasInteractedRef.current = true;
    const clientX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
    dragStartXRef.current = clientX;
  };

  const handleMouseMove = (e: React.MouseEvent | React.TouchEvent) => {
    // إذا لم يكن هناك سحب، تجاهل
    if (!isDraggingRef.current) return;
    
    // استخدام requestAnimationFrame لتنظيم التحديثات ومنع الثقل
    if (rafRef.current) return; // تجاهل إذا كان هناك frame قيد التنفيذ
    
    const clientX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
    
    rafRef.current = requestAnimationFrame(() => {
      const deltaX = dragStartXRef.current - clientX;
      
      // Threshold: لا تبدأ السحب إلا إذا تحرك المؤشر أكثر من 3 بكسل
      if (Math.abs(deltaX) < 3) {
        rafRef.current = null;
        return;
      }
      
      // Sensitivity factor - محسّن
      const range = visibleRange.end - visibleRange.start;
      const sensitivity = range / 800;
      const deltaCandles = deltaX * sensitivity;

      setVisibleRange(prev => {
        let newStart = prev.start + deltaCandles;
        let newEnd = prev.end + deltaCandles;

        // Bound checks
        if (newStart < 0) {
          newStart = 0;
          newEnd = range;
        } else if (newEnd > MAX_INDEX) {
          newEnd = MAX_INDEX;
          newStart = MAX_INDEX - range;
        }

        return { start: newStart, end: newEnd };
      });
      
      dragStartXRef.current = clientX;
      rafRef.current = null;
    });
  };

  const handleMouseUp = () => {
    isDraggingRef.current = false;
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  };

  // Pinch to zoom handlers (Touch)
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      const distance = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      lastDistanceRef.current = distance;
    } else {
      handleMouseDown(e);
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      // Pinch Logic
      const distance = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      
      if (lastDistanceRef.current > 0) {
        const delta = distance - lastDistanceRef.current;
        if (Math.abs(delta) > 20) { // زيادة threshold من 10 إلى 20 لجعل الزوم أقل حساسية
          if (delta > 0) handleZoomIn();
          else handleZoomOut();
          lastDistanceRef.current = distance;
        }
      }
    } else {
      // Pan Logic
      handleMouseMove(e);
    }
  };

  const handleTouchEnd = () => {
    handleMouseUp();
    lastDistanceRef.current = 0;
  };

  // Trackpad / Wheel Handler
  const handleWheel = (e: React.WheelEvent) => {
    // Skip if no data
    if (fullHistory.length === 0 || MAX_INDEX <= 0) return;
    
    // Prevent default page scroll behavior when interacting with chart
    e.preventDefault();
    e.stopPropagation();
    
    if (e.ctrlKey || e.metaKey) {
      // Pinch Gesture (Zoom) on Trackpad often fires wheel + ctrl
      const delta = -e.deltaY;
      if (Math.abs(delta) > 5) { // Add threshold to prevent jitter
        if (delta > 0) {
          handleZoomIn();
        } else {
          handleZoomOut();
        }
      }
    } else {
      // Two-finger scroll (Pan) - Horizontal or Vertical
      const panAmount = e.deltaX !== 0 ? e.deltaX : e.deltaY;
      
      if (Math.abs(panAmount) > 2) { // Add threshold to prevent jitter
        const range = visibleRange.end - visibleRange.start;
        const sensitivity = Math.max(0.1, range / 800); // Improved sensitivity calculation
        const deltaCandles = panAmount * sensitivity * (range > 500 ? 1.5 : 1);

        setVisibleRange(prev => {
          const currentRange = prev.end - prev.start;
          let newStart = prev.start + deltaCandles;
          let newEnd = prev.end + deltaCandles;

          // Bound checks - keep range constant when hitting boundaries
          if (newStart < 0) {
            newStart = 0;
            newEnd = currentRange;
          } else if (newEnd > MAX_INDEX) {
            newEnd = MAX_INDEX;
            newStart = MAX_INDEX - currentRange;
          }

          // Ensure valid range
          if (newStart < 0) newStart = 0;
          if (newEnd > MAX_INDEX) newEnd = MAX_INDEX;
          if (newEnd <= newStart) {
            // Fallback: maintain current range
            return prev;
          }

          return { start: newStart, end: newEnd };
        });
      }
    }
  };

  // Custom Tooltip Component
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      const isPrediction = data.predictedPrice !== undefined;
      
      // If it's a prediction point
      if (isPrediction && aiPrediction) {
        const prediction = aiPrediction.predictions.find(
          (p) => Math.abs(p.price - data.predictedPrice) < 1
        ) || aiPrediction.nextPrediction;
        
        return (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-zinc-900/95 backdrop-blur-xl border border-[#F5C518]/50 rounded-lg p-3 shadow-2xl"
            style={{
              boxShadow: `0 0 30px rgba(245, 197, 24, 0.4)`
            }}
            onMouseDown={(e) => e.stopPropagation()}
            onMouseMove={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-2 min-w-[200px]">
              <div className="flex items-center gap-2 mb-2">
                <Brain className="w-4 h-4 text-[#F5C518]" />
                <span className="text-sm font-bold text-[#F5C518]">تنبؤ الذكاء الاصطناعي</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-zinc-500 font-mono">السعر المتوقع</span>
                <span className="text-base font-mono font-bold text-[#F5C518]">
                  ${data.predictedPrice?.toFixed(2) || data.price?.toFixed(2)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-zinc-500 font-mono">نسبة الثقة</span>
                <span className="text-base font-mono font-bold text-white">
                  {data.predictionConfidence || aiPrediction.overallConfidence.toFixed(0)}%
                </span>
              </div>
              {prediction && (
                <>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm text-zinc-500 font-mono">الإطار الزمني</span>
                    <span className="text-xs font-mono text-zinc-400">
                      {prediction.timeHorizon < 60 
                        ? `${prediction.timeHorizon} دقيقة`
                        : `${Math.round(prediction.timeHorizon / 60)} ساعة`}
                    </span>
                  </div>
                  {prediction.reasons && prediction.reasons.length > 0 && (
                    <div className="pt-2 border-t border-zinc-800">
                      <div className="text-xs text-zinc-500 mb-1">الأسباب:</div>
                      <div className="space-y-1">
                        {prediction.reasons.slice(0, 2).map((reason: string, idx: number) => (
                          <div key={idx} className="text-xs text-zinc-400">• {reason}</div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </motion.div>
        );
      }
      
      // Regular candle tooltip
      const isGreen = data.close >= data.open;
      const change = data.close - data.open;
      const changePercent = ((change / data.open) * 100).toFixed(2);
      
      return (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-zinc-900/95 backdrop-blur-xl border border-zinc-700 rounded-lg p-3 shadow-2xl"
          style={{
            boxShadow: `0 0 30px ${isGreen ? '#00E676' : '#FF1744'}40`
          }}
          onMouseDown={(e) => e.stopPropagation()}
          onMouseMove={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="space-y-2 min-w-[140px]">
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm text-zinc-500 font-mono">الافتتاح</span>
              <span className="text-base font-mono text-white font-bold">
                ${data.open.toFixed(2)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm text-zinc-500 font-mono">الإغلاق</span>
              <span 
                className="text-base font-mono font-bold"
                style={{ color: isGreen ? '#00E676' : '#FF1744' }}
              >
                ${data.close.toFixed(2)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm text-zinc-500 font-mono">الأعلى</span>
              <span className="text-base font-mono text-zinc-300">
                ${data.high.toFixed(2)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm text-zinc-500 font-mono">الأدنى</span>
              <span className="text-base font-mono text-zinc-300">
                ${data.low.toFixed(2)}
              </span>
            </div>
            <div className="pt-2 border-t border-zinc-800 flex items-center justify-between gap-3">
              <span className="text-sm text-zinc-500 font-mono">التغيير</span>
              <span 
                className="text-base font-mono font-bold"
                style={{ color: isGreen ? '#00E676' : '#FF1744' }}
              >
                {change >= 0 ? '+' : ''}{changePercent}%
              </span>
            </div>
          </div>
        </motion.div>
      );
    }
    return null;
  };

  return (
    <div ref={chartRef} className="relative bg-zinc-900/50 backdrop-blur-md border-y border-zinc-800 overflow-hidden">
      {/* Scanline overlay */}
      <div className="absolute inset-0 pointer-events-none opacity-5">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#F5C518] to-transparent animate-scan" />
      </div>

      {/* Header - High/Low and Current Price */}
      <div className="flex items-start justify-between mb-4 px-4 pt-4">
        {hasRealData ? (
          <>
            {/* Left - High/Low */}
            <div className="space-y-2">
              <div>
                <div className="text-sm text-zinc-500 font-mono mb-0.5">الأعلى اليوم</div>
                <div className="text-xl font-mono font-bold text-[#00E676]">
                  {dayHigh !== null ? `$${dayHigh.toFixed(2)}` : '--'}
                </div>
              </div>
              <div>
                <div className="text-sm text-zinc-500 font-mono mb-0.5">الأدنى اليوم</div>
                <div className="text-xl font-mono font-bold text-[#FF1744]">
                  {dayLow !== null ? `$${dayLow.toFixed(2)}` : '--'}
                </div>
              </div>
            </div>

            {/* Right - Current Price and Timeframe Selector */}
            <div className="text-left">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-sm text-zinc-500 font-mono">XAU/USD</span>
                <div className="flex items-center gap-1">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#00E676] animate-pulse" />
                  <span className="text-sm text-[#00E676] font-mono">LIVE</span>
                </div>
              </div>
              
              {/* Timeframe Selector */}
              <div className="flex items-center gap-1 mt-2">
                {(['1m', '5m', '15m', '1h', '4h', '1d'] as const).map((tf) => (
                  <button
                    key={tf}
                    onClick={() => {
                      setCandleTimeframe(tf);
                      // Map Binance timeframe to historical data interval
                      const intervalMap: Record<string, "1min" | "5min" | "15min" | "30min" | "60min" | "daily"> = {
                        '1m': '1min',
                        '5m': '5min',
                        '15m': '15min',
                        '1h': '60min',
                        '4h': '60min', // Use 60min as closest
                        '1d': 'daily',
                      };
                      refreshCandleData(intervalMap[tf] || '15min');
                    }}
                    className={`px-2 py-0.5 rounded text-xs font-mono transition-all ${
                      candleTimeframe === tf
                        ? 'bg-[#7C4DFF] text-white'
                        : 'bg-zinc-800/50 text-zinc-500 hover:bg-zinc-700'
                    }`}
                  >
                    {tf}
                  </button>
                ))}
              </div>
              {/* Moving Averages Toggle */}
              <button
                onClick={() => setShowMovingAverages(!showMovingAverages)}
                className={`mt-2 px-2 py-0.5 rounded text-xs font-mono transition-all ${
                  showMovingAverages
                    ? 'bg-[#00E676]/20 text-[#00E676] border border-[#00E676]/30'
                    : 'bg-zinc-800/50 text-zinc-500 hover:bg-zinc-700'
                }`}
                title="إظهار/إخفاء المتوسطات المتحركة"
              >
                MA {showMovingAverages ? 'ON' : 'OFF'}
              </button>
              
              {/* AI Prediction Toggle */}
              {aiPrediction && (
                <button
                  onClick={() => setShowAIPrediction(!showAIPrediction)}
                  className={`mt-2 px-2 py-0.5 rounded text-xs font-mono transition-all ${
                    showAIPrediction
                      ? 'bg-[#F5C518]/20 text-[#F5C518] border border-[#F5C518]/30'
                      : 'bg-zinc-800/50 text-zinc-500 hover:bg-zinc-700'
                  }`}
                  title="إظهار/إخفاء خط التنبؤ بالذكاء الاصطناعي"
                >
                  AI {showAIPrediction ? 'ON' : 'OFF'} ({aiPrediction.overallConfidence.toFixed(0)}%)
                </button>
              )}
              
              {/* Follow Live Price Toggle */}
              <button
                onClick={() => {
                  if (!followLivePrice) {
                    // عند تفعيل المتابعة - الانتقال لآخر البيانات
                    setVisibleRange(prev => {
                      const currentRange = prev.end - prev.start;
                      return { 
                        start: Math.max(0, MAX_INDEX - currentRange), 
                        end: MAX_INDEX 
                      };
                    });
                  }
                  setFollowLivePrice(!followLivePrice);
                }}
                className={`mt-2 px-2 py-0.5 rounded text-xs font-mono transition-all flex items-center gap-1 ${
                  followLivePrice
                    ? 'bg-[#00E676]/20 text-[#00E676] border border-[#00E676]/30 animate-pulse'
                    : 'bg-zinc-800/50 text-zinc-500 hover:bg-zinc-700'
                }`}
                title={followLivePrice ? 'متابعة السعر الحي - اضغط لإيقاف' : 'اضغط لمتابعة السعر الحي'}
              >
                <Radio className="w-3 h-3" />
                {followLivePrice ? 'LIVE' : 'متابعة'}
              </button>
              
              {/* Decision Dashboard Toggle */}
              <button
                onClick={() => setShowDecisionDashboard(!showDecisionDashboard)}
                className={`mt-2 px-2 py-0.5 rounded text-xs font-mono transition-all flex items-center gap-1 ${
                  showDecisionDashboard
                    ? 'bg-[#7C4DFF]/20 text-[#7C4DFF] border border-[#7C4DFF]/30'
                    : 'bg-zinc-800/50 text-zinc-500 hover:bg-zinc-700'
                }`}
                title="إظهار/إخفاء لوحة القرارات"
              >
                <LayoutDashboard className="w-3 h-3" />
                قرارات {currentDecision ? `(${currentDecision.action})` : ''}
              </button>
              
              <div className="text-4xl font-mono font-bold text-white mb-1">
                {currentPrice !== null ? `$${currentPrice.toFixed(2)}` : '--'}
              </div>
              {priceChange !== null && priceChangePercent !== null ? (
                <div className={`text-base font-mono ${priceChange >= 0 ? 'text-[#00E676]' : 'text-[#FF1744]'}`}>
                  {priceChange >= 0 ? '▲' : '▼'} {Math.abs(priceChange).toFixed(2)}+ ({priceChangePercent >= 0 ? '+' : ''}{priceChangePercent.toFixed(2)}%)
                </div>
              ) : (
                <div className="text-sm text-zinc-500 font-mono">--</div>
              )}
            </div>
          </>
        ) : (
          <div className="w-full text-center py-8">
            <div className="flex flex-col items-center gap-4">
              <div className="w-12 h-12 border-4 border-[#F5C518] border-t-transparent rounded-full animate-spin" />
              <div className="text-zinc-400 text-lg mb-2 font-mono">جاري تحميل البيانات...</div>
              <div className="text-zinc-600 text-sm font-mono">
                {isCandleDataLoading 
                  ? 'جاري جلب البيانات من Binance...' 
                  : 'يرجى الانتظار حتى يتم تحميل البيانات من المصدر'}
              </div>
              {!isCandleDataLoading && (
                <button
                  onClick={() => refreshCandleData('15min')}
                  className="mt-4 px-4 py-2 bg-[#F5C518] text-zinc-950 font-semibold rounded-lg hover:bg-[#F5C518]/90 transition-all"
                >
                  إعادة تحميل البيانات
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Chart */}
      <div 
        className="h-[400px] w-full relative overflow-hidden cursor-grab active:cursor-grabbing"
        style={{ minHeight: '400px', touchAction: 'none' }} // Prevent default touch behaviors
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={() => {
          // إيقاف السحب عند مغادرة المنطقة
          handleMouseUp();
        }}
        onWheel={handleWheel}
      >
        {fullHistory.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <div className="w-12 h-12 border-4 border-[#F5C518] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <div className="text-zinc-400 text-lg mb-2 font-mono">جاري تحميل البيانات...</div>
              <div className="text-zinc-600 text-sm font-mono">
                {isCandleDataLoading 
                  ? 'جاري جلب البيانات من Binance...' 
                  : 'يرجى الانتظار حتى يتم تحميل البيانات من المصدر'}
              </div>
              {!isCandleDataLoading && (
                <button
                  onClick={() => refreshCandleData('15min')}
                  className="mt-4 px-4 py-2 bg-[#F5C518] text-zinc-950 font-semibold rounded-lg hover:bg-[#F5C518]/90 transition-all"
                >
                  إعادة تحميل البيانات
                </button>
              )}
            </div>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={400}>
            <ComposedChart 
              data={showAIPrediction && aiPrediction ? chartDataWithPrediction : visibleData} 
              onClick={handleChartClick}
              margin={{ top: 10, right: 10, left: 10, bottom: 0 }}
            >
            <defs>
              <linearGradient id="goldGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#F5C518" stopOpacity={0.4} />
                <stop offset="100%" stopColor="#F5C518" stopOpacity={0} />
              </linearGradient>
            </defs>
            
            <CartesianGrid strokeDasharray="3 3" stroke="#27272a" opacity={0.3} />
            
            <XAxis 
              dataKey={isHistoricalMode ? "fullDate" : "time"} 
              stroke="#52525b"
              tick={{ fill: '#71717a', fontSize: 10 }}
              tickLine={false}
              interval={isHistoricalMode ? 'preserveStartEnd' : 4}
              tickFormatter={(value) => {
                 if (isHistoricalMode) return Math.floor(value).toString();
                 return value;
              }}
            />
            
            <YAxis 
              yAxisId="left"
              orientation="left"
              domain={['dataMin - 20', 'dataMax + 20']}
              stroke="#52525b"
              tick={{ fill: '#71717a', fontSize: 10 }}
              tickLine={false}
            />

            <YAxis 
              yAxisId="right"
              orientation="right"
              domain={['dataMin - 20', 'dataMax + 20']}
              stroke="#52525b"
              tick={{ fill: '#71717a', fontSize: 10 }}
              tickLine={false}
            />

            <Tooltip 
              content={<CustomTooltip />}
              wrapperStyle={{ pointerEvents: 'auto' }}
              cursor={{ stroke: '#F5C518', strokeWidth: 1, strokeDasharray: '5 5' }}
            />

            {/* Historical Mode: Area Chart */}
            {isHistoricalMode && (
              <Area
                yAxisId="right"
                type="monotone"
                dataKey="price"
                stroke="#F5C518"
                fill="url(#goldGradient)"
                strokeWidth={2}
                animationDuration={500}
              />
            )}

            {/* Tactical Mode: Candlesticks */}
            {!isHistoricalMode && (
              <Bar
                yAxisId="right"
                dataKey="close"
                shape={<CustomCandlestick />}
                animationDuration={300}
              />
            )}

            {/* Moving Averages Lines */}
            {showMovingAverages && (
              <>
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="sma20"
                  stroke="#00E676"
                  strokeWidth={1}
                  dot={false}
                  strokeDasharray="4 4"
                  name="SMA 20"
                  animationDuration={500}
                  strokeOpacity={0.7}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="sma50"
                  stroke="#7C4DFF"
                  strokeWidth={1}
                  dot={false}
                  strokeDasharray="4 4"
                  name="SMA 50"
                  animationDuration={500}
                  strokeOpacity={0.7}
                />
              </>
            )}

            {/* AI Prediction Line - only show prediction points */}
            {showAIPrediction && aiPrediction && (
              <>
                {/* Glow effect layer - behind the main line */}
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="predictedPrice"
                  stroke="#F5C518"
                  strokeWidth={6}
                  dot={false}
                  strokeDasharray="15 8"
                  name="AI Prediction Glow"
                  animationDuration={700}
                  strokeOpacity={0.3}
                  connectNulls={false}
                  isAnimationActive={false}
                />
                {/* Main prediction line - more visible */}
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="predictedPrice"
                  stroke="#FFD700"
                  strokeWidth={4}
                  dot={{ r: 3, fill: '#FFD700', strokeWidth: 2, stroke: '#000' }}
                  strokeDasharray="12 6"
                  name="AI Prediction"
                  animationDuration={700}
                  strokeOpacity={1}
                  connectNulls={false}
                  isAnimationActive={true}
                  style={{
                    filter: `drop-shadow(0 0 12px rgba(255, 215, 0, 0.9)) drop-shadow(0 0 6px rgba(255, 215, 0, 0.6))`,
                  }}
                  activeDot={{ r: 6, fill: '#FFD700', stroke: '#000', strokeWidth: 2 }}
                />
              </>
            )}

            </ComposedChart>
          </ResponsiveContainer>
        )}
      </div>
      
      {/* Decision Dashboard Panel */}
      <AnimatePresence>
        {showDecisionDashboard && (
          <motion.div
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 100 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="absolute top-2 right-2 w-80 max-h-[90%] overflow-y-auto z-20"
          >
            <DecisionDashboard 
              decision={currentDecision}
              isLoading={isAnalysisLoading}
            />
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Bottom Sheet for Details */}
      <AnimatePresence>
        {isBottomSheetOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeBottomSheet}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm z-10"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="absolute bottom-0 left-0 right-0 bg-zinc-900 border-t border-zinc-800 rounded-t-2xl p-6 z-20 shadow-2xl"
            >
              <div className="w-12 h-1 bg-zinc-800 rounded-full mx-auto mb-6" />
              
              {selectedCandle && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-bold text-white">تفاصيل الشمعة</h3>
                    <span className="text-base font-mono text-zinc-500">{selectedCandle.time}</span> {/* Increased from text-sm */}
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-3 bg-zinc-950 rounded-lg border border-zinc-800">
                      <div className="text-sm text-zinc-500 mb-1">السعر</div> {/* Increased from text-xs */}
                      <div className="text-xl font-mono font-bold text-white">${selectedCandle.close.toFixed(2)}</div> {/* Increased from text-lg */}
                    </div>
                    <div className="p-3 bg-zinc-950 rounded-lg border border-zinc-800">
                      <div className="text-sm text-zinc-500 mb-1">التغيير</div> {/* Increased from text-xs */}
                      <div className={`text-xl font-mono font-bold ${isPositiveChange ? 'text-[#00E676]' : 'text-[#FF1744]'}`}> {/* Increased from text-lg */}
                        {getChangePercentage()}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {selectedEvent && (
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-lg bg-zinc-800">
                      <selectedEvent.icon className="w-6 h-6" style={{ color: selectedEvent.color }} />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-white leading-tight">{selectedEvent.title}</h3> {/* Increased from text-lg */}
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-sm px-2 py-0.5 rounded bg-zinc-800 text-zinc-400"> {/* Increased from text-xs */}
                          {selectedEvent.type}
                        </span>
                        <span className="text-sm text-zinc-500">{selectedEvent.publishedAt}</span> {/* Increased from text-xs */}
                      </div>
                    </div>
                  </div>
                  
                  <p className="text-base text-zinc-300 leading-relaxed"> {/* Increased from text-sm */}
                    {selectedEvent.description}
                  </p>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 bg-zinc-950 rounded border border-zinc-800">
                      <div className="text-sm text-zinc-500 mb-1">التأثير المتوقع</div> {/* Increased from text-xs */}
                      <div className="font-mono text-base text-[#F5C518]">{selectedEvent.priceImpact}</div> {/* Added text-base */}
                    </div>
                    <div className="p-3 bg-zinc-950 rounded border border-zinc-800">
                      <div className="text-sm text-zinc-500 mb-1">الثقة</div> {/* Increased from text-xs */}
                      <div className="font-mono text-base text-white">{selectedEvent.confidence}%</div> {/* Added text-base */}
                    </div>
                  </div>
                </div>
              )}

              {selectedInsight && (
                <div className="space-y-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Brain className="w-6 h-6 text-[#7C4DFF]" /> {/* Increased from w-5 h-5 */}
                    <span className="text-base font-bold text-[#7C4DFF]">تحليل الذكاء الاصطناعي</span> {/* Increased from text-sm */}
                  </div>
                  <h3 className="text-xl font-bold text-white">{selectedInsight.reason}</h3> {/* Increased from text-lg */}
                  <p className="text-base text-zinc-300 leading-relaxed bg-zinc-950/50 p-3 rounded border border-zinc-800"> {/* Increased from text-sm */}
                    {selectedInsight.analysis}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {selectedInsight.sources.map((source, idx) => (
                      <span key={idx} className="text-sm px-2 py-1 rounded bg-zinc-800 text-zinc-400"> {/* Increased from text-xs */}
                        {source}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}