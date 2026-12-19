/**
 * Prediction Layer Component
 * مكون طبقة التنبؤ على التشارت
 * 
 * - خط التنبؤ الرئيسي: Area Chart مع تدرج لوني يعكس الاتجاه
 * - نطاق الثقة: منطقة مظللة تتسع مع الوقت (عدم اليقين يزداد)
 * - نقاط الأهداف: علامات على مستويات TP1/TP2/TP3 المتوقعة
 * - مؤشر الاتجاه المتوقع: سهم متحرك يوضح الاتجاه
 */

import { useMemo } from 'react';
import { Area, Line, ReferenceLine, ReferenceArea, ReferenceDot } from 'recharts';
import { motion } from 'motion/react';
import { TrendingUp, TrendingDown, Minus, Target, AlertTriangle } from 'lucide-react';
import {
  ChartPredictionResult,
  PredictionPoint,
  PredictionTarget,
  PredictionScenario,
  getPredictionColor,
  getPredictionGradient,
} from '../../services/ml/ChartPredictionService';

// ============================================================================
// Prediction Line Layer (for Recharts)
// ============================================================================

interface PredictionLineLayerProps {
  prediction: ChartPredictionResult;
  yAxisId?: string;
  showConfidenceBand?: boolean;
  showTargets?: boolean;
  showIntersections?: boolean;
  animated?: boolean;
}

/**
 * Render prediction elements on Recharts chart
 * Note: This returns Recharts elements that should be placed inside a ComposedChart
 */
export function PredictionLineLayer({
  prediction,
  yAxisId = 'right',
  showConfidenceBand = true,
  showTargets = true,
  showIntersections = true,
}: PredictionLineLayerProps) {
  const { mainPrediction, targets, keyIntersections, overallDirection } = prediction;
  const gradientColors = getPredictionGradient(overallDirection);
  const lineColor = getPredictionColor(overallDirection, prediction.overallConfidence);

  // Get min/max for confidence band
  const bandData = useMemo(() => {
    return mainPrediction.map(point => ({
      ...point,
      timeStr: new Date(point.time).toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: false 
      }),
    }));
  }, [mainPrediction]);

  return (
    <>
      {/* Confidence Band (Area between priceHigh and priceLow) */}
      {showConfidenceBand && mainPrediction.length > 1 && (
        <>
          {/* Upper confidence bound */}
          <ReferenceArea
            yAxisId={yAxisId}
            y1={mainPrediction[0].price}
            y2={mainPrediction[mainPrediction.length - 1].priceHigh}
            fill={gradientColors.start}
            fillOpacity={0.15}
            stroke="none"
          />
        </>
      )}

      {/* Target Lines */}
      {showTargets && targets.map(target => (
        <ReferenceLine
          key={target.id}
          yAxisId={yAxisId}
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
            fontFamily: 'monospace',
          }}
        />
      ))}

      {/* Key Level Intersections */}
      {showIntersections && keyIntersections.map((intersection, idx) => (
        <ReferenceDot
          key={`intersection-${idx}`}
          yAxisId={yAxisId}
          x={new Date(intersection.time).toLocaleTimeString('en-US', { 
            hour: '2-digit', 
            minute: '2-digit',
            hour12: false 
          })}
          y={intersection.price}
          r={6}
          fill={intersection.type === 'support' ? '#00E676' : 
                intersection.type === 'resistance' ? '#FF1744' : '#F5C518'}
          stroke="#fff"
          strokeWidth={2}
        />
      ))}

      {/* Prediction End Point */}
      {mainPrediction.length > 0 && (
        <ReferenceLine
          yAxisId={yAxisId}
          y={mainPrediction[mainPrediction.length - 1].price}
          stroke={lineColor}
          strokeWidth={1}
          strokeDasharray="2 2"
          strokeOpacity={0.5}
        />
      )}
    </>
  );
}

// ============================================================================
// Prediction Direction Indicator
// ============================================================================

interface PredictionDirectionProps {
  direction: 'up' | 'down' | 'neutral';
  confidence: number;
  targetPrice: number;
  currentPrice: number;
  lang?: 'en' | 'ar';
}

export function PredictionDirection({
  direction,
  confidence,
  targetPrice,
  currentPrice,
  lang = 'ar',
}: PredictionDirectionProps) {
  const priceChange = targetPrice - currentPrice;
  const priceChangePercent = (priceChange / currentPrice) * 100;
  
  const directionConfig = {
    up: {
      icon: TrendingUp,
      label: lang === 'ar' ? 'صعودي' : 'Bullish',
      color: '#00E676',
      bgColor: 'rgba(0, 230, 118, 0.15)',
    },
    down: {
      icon: TrendingDown,
      label: lang === 'ar' ? 'هبوطي' : 'Bearish',
      color: '#FF1744',
      bgColor: 'rgba(255, 23, 68, 0.15)',
    },
    neutral: {
      icon: Minus,
      label: lang === 'ar' ? 'محايد' : 'Neutral',
      color: '#FFC107',
      bgColor: 'rgba(255, 193, 7, 0.15)',
    },
  };

  const config = directionConfig[direction];
  const Icon = config.icon;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="rounded-xl p-4 border"
      style={{ 
        backgroundColor: config.bgColor,
        borderColor: `${config.color}40`,
      }}
    >
      <div className="flex items-center gap-3">
        <motion.div
          animate={{ 
            y: direction === 'up' ? [-2, 2, -2] : 
               direction === 'down' ? [2, -2, 2] : [0, 0, 0],
          }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="w-12 h-12 rounded-xl flex items-center justify-center"
          style={{ backgroundColor: `${config.color}30` }}
        >
          <Icon className="w-6 h-6" style={{ color: config.color }} />
        </motion.div>
        
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <span 
              className="font-bold text-lg"
              style={{ color: config.color }}
            >
              {config.label}
            </span>
            <span 
              className="text-xs px-2 py-0.5 rounded-full font-mono"
              style={{ backgroundColor: `${config.color}20`, color: config.color }}
            >
              {confidence}%
            </span>
          </div>
          
          <div className="flex items-center gap-2 mt-1">
            <span className="text-xs text-zinc-500">
              {lang === 'ar' ? 'الهدف' : 'Target'}:
            </span>
            <span className="font-mono text-sm text-white">
              ${targetPrice.toFixed(2)}
            </span>
            <span 
              className="font-mono text-xs"
              style={{ color: priceChange >= 0 ? '#00E676' : '#FF1744' }}
            >
              ({priceChange >= 0 ? '+' : ''}{priceChangePercent.toFixed(2)}%)
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// ============================================================================
// Prediction Targets Panel
// ============================================================================

interface PredictionTargetsPanelProps {
  targets: PredictionTarget[];
  currentPrice: number;
  direction: 'up' | 'down' | 'neutral';
  lang?: 'en' | 'ar';
}

export function PredictionTargetsPanel({
  targets,
  currentPrice,
  direction,
  lang = 'ar',
}: PredictionTargetsPanelProps) {
  const sortedTargets = useMemo(() => {
    return [...targets].sort((a, b) => {
      if (a.type === 'sl') return 1;
      if (b.type === 'sl') return -1;
      return direction === 'up' ? a.price - b.price : b.price - a.price;
    });
  }, [targets, direction]);

  return (
    <div className="bg-zinc-900/80 backdrop-blur-xl rounded-xl p-3 border border-zinc-800/50">
      <div className="flex items-center gap-2 mb-3">
        <Target className="w-4 h-4 text-[#F5C518]" />
        <span className="text-xs font-medium text-zinc-300">
          {lang === 'ar' ? 'الأهداف المتوقعة' : 'Price Targets'}
        </span>
      </div>
      
      <div className="space-y-2">
        {sortedTargets.map(target => {
          const distance = Math.abs(target.price - currentPrice);
          const distancePercent = (distance / currentPrice) * 100;
          const isBelow = target.price < currentPrice;
          
          return (
            <div
              key={target.id}
              className="flex items-center gap-2 p-2 rounded-lg transition-colors"
              style={{ 
                backgroundColor: `${target.color}10`,
                borderLeft: `3px solid ${target.color}`,
              }}
            >
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span 
                    className="font-mono text-xs font-bold px-1.5 py-0.5 rounded"
                    style={{ backgroundColor: `${target.color}30`, color: target.color }}
                  >
                    {target.label}
                  </span>
                  <span className="font-mono text-sm text-white">
                    ${target.price.toFixed(2)}
                  </span>
                </div>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-[10px] text-zinc-500">
                    {isBelow ? '↓' : '↑'} {distancePercent.toFixed(2)}%
                  </span>
                  {target.type !== 'sl' && (
                    <>
                      <span className="text-[10px] text-zinc-600">•</span>
                      <span className="text-[10px] text-zinc-500">
                        {target.timeframe}
                      </span>
                    </>
                  )}
                </div>
              </div>
              
              {target.type !== 'sl' && (
                <div className="text-right">
                  <div 
                    className="font-mono text-sm font-bold"
                    style={{ color: target.color }}
                  >
                    {target.probability}%
                  </div>
                  <div className="text-[9px] text-zinc-500">
                    {lang === 'ar' ? 'احتمال' : 'prob'}
                  </div>
                </div>
              )}
              
              {target.type === 'sl' && (
                <AlertTriangle 
                  className="w-4 h-4" 
                  style={{ color: target.color }} 
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================================
// Scenario Selector
// ============================================================================

interface ScenarioSelectorProps {
  scenarios: PredictionScenario[];
  activeScenario: PredictionScenario;
  onScenarioChange: (scenario: PredictionScenario) => void;
  lang?: 'en' | 'ar';
}

export function ScenarioSelector({
  scenarios,
  activeScenario,
  onScenarioChange,
  lang = 'ar',
}: ScenarioSelectorProps) {
  return (
    <div className="bg-zinc-900/80 backdrop-blur-xl rounded-xl p-3 border border-zinc-800/50">
      <div className="text-[10px] text-zinc-500 mb-2">
        {lang === 'ar' ? 'السيناريوهات' : 'Scenarios'}
      </div>
      
      <div className="flex gap-1">
        {scenarios.map(scenario => (
          <button
            key={scenario.id}
            onClick={() => onScenarioChange(scenario)}
            className={`flex-1 py-2 px-2 rounded-lg transition-all ${
              activeScenario.id === scenario.id
                ? 'ring-2'
                : 'opacity-60 hover:opacity-100'
            }`}
            style={{
              backgroundColor: `${scenario.color}15`,
              borderColor: scenario.color,
              ...({ '--tw-ring-color': scenario.color } as Record<string, string>),
            }}
          >
            <div 
              className="font-mono text-xs font-bold mb-0.5"
              style={{ color: scenario.color }}
            >
              {scenario.probability}%
            </div>
            <div className="text-[9px] text-zinc-400">
              {lang === 'ar' ? scenario.nameAr : scenario.name}
            </div>
          </button>
        ))}
      </div>
      
      {/* Active scenario triggers */}
      <div className="mt-2 pt-2 border-t border-zinc-800">
        <div className="text-[9px] text-zinc-600 mb-1">
          {lang === 'ar' ? 'محفزات التفعيل' : 'Triggers'}
        </div>
        <div className="flex flex-wrap gap-1">
          {(lang === 'ar' ? activeScenario.triggersAr : activeScenario.triggers).map((trigger, idx) => (
            <span
              key={idx}
              className="text-[9px] px-1.5 py-0.5 rounded"
              style={{ 
                backgroundColor: `${activeScenario.color}15`,
                color: activeScenario.color,
              }}
            >
              {trigger}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// Prediction Timeline
// ============================================================================

interface PredictionTimelineProps {
  predictions: PredictionPoint[];
  currentPrice: number;
  lang?: 'en' | 'ar';
}

export function PredictionTimeline({
  predictions,
  currentPrice,
  lang = 'ar',
}: PredictionTimelineProps) {
  return (
    <div className="bg-zinc-900/80 backdrop-blur-xl rounded-xl p-3 border border-zinc-800/50">
      <div className="flex items-center gap-2 mb-3">
        <div className="w-2 h-2 rounded-full bg-[#F5C518] animate-pulse" />
        <span className="text-xs font-medium text-zinc-300">
          {lang === 'ar' ? 'التنبؤ الزمني' : 'Price Timeline'}
        </span>
      </div>
      
      <div className="relative">
        {/* Timeline line */}
        <div className="absolute top-4 left-4 right-4 h-0.5 bg-zinc-800" />
        
        {/* Timeline points */}
        <div className="flex justify-between relative z-10">
          {predictions.map((point, idx) => {
            const change = point.price - currentPrice;
            const changePercent = (change / currentPrice) * 100;
            const isPositive = change >= 0;
            
            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="flex flex-col items-center"
              >
                {/* Point */}
                <div 
                  className="w-3 h-3 rounded-full border-2 border-zinc-900"
                  style={{ 
                    backgroundColor: idx === 0 ? '#F5C518' : 
                      getPredictionColor(point.direction, point.confidence),
                  }}
                />
                
                {/* Time label */}
                <div className="text-[9px] text-zinc-500 mt-1 font-mono">
                  {point.timeLabel}
                </div>
                
                {/* Price */}
                <div 
                  className="font-mono text-[10px] font-bold mt-0.5"
                  style={{ color: idx === 0 ? '#F5C518' : 
                    isPositive ? '#00E676' : '#FF1744' }}
                >
                  ${point.price.toFixed(0)}
                </div>
                
                {/* Change percent (skip current) */}
                {idx > 0 && (
                  <div 
                    className="text-[8px] font-mono"
                    style={{ color: isPositive ? '#00E676' : '#FF1744' }}
                  >
                    {isPositive ? '+' : ''}{changePercent.toFixed(2)}%
                  </div>
                )}
                
                {/* Confidence bar */}
                <div className="w-6 h-1 bg-zinc-800 rounded-full mt-1 overflow-hidden">
                  <div 
                    className="h-full rounded-full"
                    style={{ 
                      width: `${point.confidence}%`,
                      backgroundColor: getPredictionColor(point.direction, point.confidence),
                    }}
                  />
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// Compact Prediction Badge
// ============================================================================

interface PredictionBadgeProps {
  direction: 'up' | 'down' | 'neutral';
  confidence: number;
  priceChange: number;
  priceChangePercent: number;
  lang?: 'en' | 'ar';
}

export function PredictionBadge({
  direction,
  confidence,
  priceChange,
  priceChangePercent,
  lang = 'ar',
}: PredictionBadgeProps) {
  const color = getPredictionColor(direction, confidence);
  const Icon = direction === 'up' ? TrendingUp : 
               direction === 'down' ? TrendingDown : Minus;
  
  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full"
      style={{ backgroundColor: `${color}20` }}
    >
      <motion.div
        animate={{ 
          y: direction === 'up' ? [-1, 1, -1] : 
             direction === 'down' ? [1, -1, 1] : [0, 0, 0],
        }}
        transition={{ duration: 1, repeat: Infinity }}
      >
        <Icon className="w-4 h-4" style={{ color }} />
      </motion.div>
      
      <span className="font-mono text-xs font-bold" style={{ color }}>
        {priceChange >= 0 ? '+' : ''}{priceChangePercent.toFixed(2)}%
      </span>
      
      <span 
        className="text-[10px] px-1.5 py-0.5 rounded-full"
        style={{ backgroundColor: `${color}30`, color }}
      >
        {confidence}%
      </span>
    </motion.div>
  );
}







