/**
 * Prediction Summary Component
 * مكون ملخص التنبؤ
 * 
 * - عرض السعر المتوقع خلال 15د، 1س، 4س، يوم
 * - نسبة الثقة لكل إطار زمني
 * - الأسباب الرئيسية للتنبؤ
 * - توصية الدخول/الخروج بناءً على التنبؤ
 */

import { useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Sparkles,
  TrendingUp,
  TrendingDown,
  Minus,
  Clock,
  Target,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Lightbulb,
  ChevronRight,
  BarChart3,
  Zap,
} from 'lucide-react';
import {
  ChartPredictionResult,
  PredictionPoint,
  getPredictionColor,
} from '../../services/ml/ChartPredictionService';

// ============================================================================
// Main Prediction Summary Panel
// ============================================================================

interface PredictionSummaryProps {
  prediction: ChartPredictionResult;
  currentPrice: number;
  lang?: 'en' | 'ar';
  onActionClick?: (action: 'buy' | 'sell' | 'wait') => void;
}

export function PredictionSummary({
  prediction,
  currentPrice,
  lang = 'ar',
  onActionClick,
}: PredictionSummaryProps) {
  const { 
    mainPrediction,
    overallDirection,
    overallConfidence,
    targets,
    reasons,
    reasonsAr,
    primaryReason,
    primaryReasonAr,
    activeScenario,
  } = prediction;

  // Calculate action recommendation
  const recommendation = useMemo(() => {
    if (overallConfidence >= 70) {
      if (overallDirection === 'up') {
        return { action: 'buy' as const, label: lang === 'ar' ? 'شراء' : 'BUY', color: '#00E676' };
      } else if (overallDirection === 'down') {
        return { action: 'sell' as const, label: lang === 'ar' ? 'بيع' : 'SELL', color: '#FF1744' };
      }
    }
    return { action: 'wait' as const, label: lang === 'ar' ? 'انتظار' : 'WAIT', color: '#FFC107' };
  }, [overallDirection, overallConfidence, lang]);

  // Get the next target
  const nextTarget = targets.find(t => 
    t.type === 'tp1' || (overallDirection === 'down' && t.type === 'tp1')
  );

  // Price change calculation
  const endPrediction = mainPrediction[mainPrediction.length - 1];
  const priceChange = endPrediction ? endPrediction.price - currentPrice : 0;
  const priceChangePercent = (priceChange / currentPrice) * 100;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-zinc-900/80 backdrop-blur-xl rounded-xl border border-zinc-800/50 overflow-hidden"
    >
      {/* Header */}
      <div className="p-4 border-b border-zinc-800/50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#F5C518] to-[#F5C518]/50 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <div>
              <div className="text-sm font-bold text-white">
                {lang === 'ar' ? 'التنبؤ الذكي' : 'AI Prediction'}
              </div>
              <div className="text-[10px] text-zinc-500">
                {lang === 'ar' ? 'محدث الآن' : 'Updated now'}
              </div>
            </div>
          </div>
          
          {/* Direction Badge */}
          <motion.div
            animate={{ 
              scale: [1, 1.05, 1],
            }}
            transition={{ duration: 2, repeat: Infinity }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full"
            style={{ backgroundColor: `${getPredictionColor(overallDirection, overallConfidence)}20` }}
          >
            {overallDirection === 'up' ? (
              <TrendingUp className="w-4 h-4" style={{ color: getPredictionColor(overallDirection, overallConfidence) }} />
            ) : overallDirection === 'down' ? (
              <TrendingDown className="w-4 h-4" style={{ color: getPredictionColor(overallDirection, overallConfidence) }} />
            ) : (
              <Minus className="w-4 h-4" style={{ color: getPredictionColor(overallDirection, overallConfidence) }} />
            )}
            <span 
              className="font-mono text-sm font-bold"
              style={{ color: getPredictionColor(overallDirection, overallConfidence) }}
            >
              {overallConfidence}%
            </span>
          </motion.div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-4 space-y-4">
        {/* Price Prediction Cards */}
        <div className="grid grid-cols-4 gap-2">
          {mainPrediction.slice(1).map((point, idx) => (
            <PredictionTimeCard 
              key={idx} 
              point={point} 
              currentPrice={currentPrice}
              isFirst={idx === 0}
            />
          ))}
        </div>

        {/* Expected Change */}
        <div 
          className="rounded-xl p-3"
          style={{ 
            backgroundColor: `${getPredictionColor(overallDirection, overallConfidence)}10`,
            borderLeft: `3px solid ${getPredictionColor(overallDirection, overallConfidence)}`,
          }}
        >
          <div className="flex items-center justify-between">
            <div>
              <div className="text-[10px] text-zinc-500 mb-1">
                {lang === 'ar' ? 'التغير المتوقع' : 'Expected Change'}
              </div>
              <div 
                className="font-mono text-xl font-bold"
                style={{ color: getPredictionColor(overallDirection, overallConfidence) }}
              >
                {priceChange >= 0 ? '+' : ''}{priceChangePercent.toFixed(2)}%
              </div>
            </div>
            <div className="text-right">
              <div className="text-[10px] text-zinc-500 mb-1">
                {lang === 'ar' ? 'السعر المتوقع' : 'Target Price'}
              </div>
              <div className="font-mono text-lg text-white">
                ${endPrediction?.price.toFixed(2) || currentPrice.toFixed(2)}
              </div>
            </div>
          </div>
        </div>

        {/* Primary Reason */}
        <div className="bg-zinc-800/40 rounded-xl p-3">
          <div className="flex items-start gap-2">
            <Lightbulb className="w-4 h-4 text-[#F5C518] mt-0.5 flex-shrink-0" />
            <div>
              <div className="text-[10px] text-zinc-500 mb-1">
                {lang === 'ar' ? 'السبب الرئيسي' : 'Primary Reason'}
              </div>
              <div className="text-sm text-zinc-300">
                {lang === 'ar' ? primaryReasonAr : primaryReason}
              </div>
            </div>
          </div>
        </div>

        {/* All Reasons */}
        {(lang === 'ar' ? reasonsAr : reasons).length > 1 && (
          <div className="space-y-1">
            <div className="text-[10px] text-zinc-500 mb-1.5">
              {lang === 'ar' ? 'عوامل التنبؤ' : 'Prediction Factors'}
            </div>
            {(lang === 'ar' ? reasonsAr : reasons).slice(0, 4).map((reason, idx) => (
              <div 
                key={idx}
                className="flex items-center gap-2 text-xs text-zinc-400"
              >
                <ChevronRight className="w-3 h-3 text-[#F5C518]" />
                <span>{reason}</span>
              </div>
            ))}
          </div>
        )}

        {/* Target Quick View */}
        {nextTarget && (
          <div className="flex items-center justify-between p-3 bg-zinc-800/30 rounded-xl">
            <div className="flex items-center gap-2">
              <Target className="w-4 h-4" style={{ color: nextTarget.color }} />
              <span className="text-xs text-zinc-400">
                {lang === 'ar' ? 'الهدف الأول' : 'First Target'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-sm font-bold" style={{ color: nextTarget.color }}>
                ${nextTarget.price.toFixed(2)}
              </span>
              <span 
                className="text-[10px] px-1.5 py-0.5 rounded"
                style={{ backgroundColor: `${nextTarget.color}20`, color: nextTarget.color }}
              >
                {nextTarget.probability}%
              </span>
            </div>
          </div>
        )}

        {/* Action Button */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => onActionClick?.(recommendation.action)}
          className="w-full py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all"
          style={{
            backgroundColor: recommendation.color,
            color: recommendation.action === 'wait' ? '#000' : '#fff',
            boxShadow: `0 4px 20px ${recommendation.color}40`,
          }}
        >
          <Zap className="w-4 h-4" />
          <span>
            {lang === 'ar' 
              ? `${recommendation.label} بثقة ${overallConfidence}%`
              : `${recommendation.label} with ${overallConfidence}% confidence`}
          </span>
        </motion.button>

        {/* Warning */}
        <div className="flex items-start gap-2 text-[10px] text-zinc-600">
          <AlertTriangle className="w-3 h-3 flex-shrink-0 mt-0.5" />
          <span>
            {lang === 'ar' 
              ? 'التنبؤات لأغراض تعليمية فقط. تداول بحذر.'
              : 'Predictions are for educational purposes only. Trade with caution.'}
          </span>
        </div>
      </div>
    </motion.div>
  );
}

// ============================================================================
// Prediction Time Card (for grid)
// ============================================================================

interface PredictionTimeCardProps {
  point: PredictionPoint;
  currentPrice: number;
  isFirst?: boolean;
}

function PredictionTimeCard({ point, currentPrice, isFirst }: PredictionTimeCardProps) {
  const change = point.price - currentPrice;
  const changePercent = (change / currentPrice) * 100;
  const color = getPredictionColor(point.direction, point.confidence);
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 5 }}
      animate={{ opacity: 1, y: 0 }}
      className={`rounded-lg p-2 text-center transition-all ${
        isFirst ? 'ring-1' : ''
      }`}
      style={{ 
        backgroundColor: `${color}10`,
        ringColor: isFirst ? color : 'transparent',
      }}
    >
      {/* Time */}
      <div className="text-[9px] text-zinc-500 mb-1 font-mono">
        {point.timeLabel}
      </div>
      
      {/* Price */}
      <div className="font-mono text-xs font-bold text-white mb-0.5">
        ${point.price.toFixed(0)}
      </div>
      
      {/* Change */}
      <div 
        className="font-mono text-[10px]"
        style={{ color }}
      >
        {change >= 0 ? '+' : ''}{changePercent.toFixed(1)}%
      </div>
      
      {/* Confidence bar */}
      <div className="mt-1.5 h-1 bg-zinc-800 rounded-full overflow-hidden">
        <div 
          className="h-full rounded-full transition-all"
          style={{ 
            width: `${point.confidence}%`,
            backgroundColor: color,
          }}
        />
      </div>
    </motion.div>
  );
}

// ============================================================================
// Compact Prediction Widget
// ============================================================================

interface CompactPredictionWidgetProps {
  prediction: ChartPredictionResult;
  currentPrice: number;
  lang?: 'en' | 'ar';
  onClick?: () => void;
}

export function CompactPredictionWidget({
  prediction,
  currentPrice,
  lang = 'ar',
  onClick,
}: CompactPredictionWidgetProps) {
  const { overallDirection, overallConfidence, mainPrediction } = prediction;
  const color = getPredictionColor(overallDirection, overallConfidence);
  
  const nextPrediction = mainPrediction[1]; // 15min prediction
  const priceChange = nextPrediction ? nextPrediction.price - currentPrice : 0;
  const priceChangePercent = (priceChange / currentPrice) * 100;
  
  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className="w-full flex items-center gap-3 p-3 rounded-xl border transition-all"
      style={{ 
        backgroundColor: `${color}10`,
        borderColor: `${color}30`,
      }}
    >
      {/* Icon */}
      <motion.div
        animate={{ 
          y: overallDirection === 'up' ? [-2, 2, -2] : 
             overallDirection === 'down' ? [2, -2, 2] : [0, 0, 0],
        }}
        transition={{ duration: 1.5, repeat: Infinity }}
        className="w-10 h-10 rounded-lg flex items-center justify-center"
        style={{ backgroundColor: `${color}20` }}
      >
        {overallDirection === 'up' ? (
          <TrendingUp className="w-5 h-5" style={{ color }} />
        ) : overallDirection === 'down' ? (
          <TrendingDown className="w-5 h-5" style={{ color }} />
        ) : (
          <Minus className="w-5 h-5" style={{ color }} />
        )}
      </motion.div>
      
      {/* Content */}
      <div className="flex-1 text-left">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-zinc-400">
            {lang === 'ar' ? 'التنبؤ' : 'Prediction'}
          </span>
          <span 
            className="text-[10px] px-1.5 py-0.5 rounded-full font-mono"
            style={{ backgroundColor: `${color}20`, color }}
          >
            {overallConfidence}%
          </span>
        </div>
        <div 
          className="font-mono text-sm font-bold"
          style={{ color }}
        >
          {priceChange >= 0 ? '+' : ''}{priceChangePercent.toFixed(2)}% 
          <span className="text-zinc-500 font-normal text-xs ml-1">
            ({nextPrediction?.timeLabel || '15د'})
          </span>
        </div>
      </div>
      
      {/* Arrow */}
      <ChevronRight className="w-4 h-4 text-zinc-500" />
    </motion.button>
  );
}

// ============================================================================
// Prediction Confidence Meter
// ============================================================================

interface PredictionConfidenceMeterProps {
  confidence: number;
  direction: 'up' | 'down' | 'neutral';
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  lang?: 'en' | 'ar';
}

export function PredictionConfidenceMeter({
  confidence,
  direction,
  size = 'md',
  showLabel = true,
  lang = 'ar',
}: PredictionConfidenceMeterProps) {
  const color = getPredictionColor(direction, confidence);
  
  const sizes = {
    sm: { width: 60, height: 60, stroke: 4, fontSize: 'text-xs' },
    md: { width: 80, height: 80, stroke: 6, fontSize: 'text-sm' },
    lg: { width: 100, height: 100, stroke: 8, fontSize: 'text-lg' },
  };
  
  const config = sizes[size];
  const radius = (config.width - config.stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = (confidence / 100) * circumference;
  
  return (
    <div className="flex flex-col items-center">
      <div className="relative" style={{ width: config.width, height: config.height }}>
        <svg 
          width={config.width} 
          height={config.height} 
          className="transform -rotate-90"
        >
          {/* Background circle */}
          <circle
            cx={config.width / 2}
            cy={config.height / 2}
            r={radius}
            fill="none"
            stroke="#27272a"
            strokeWidth={config.stroke}
          />
          {/* Progress circle */}
          <motion.circle
            cx={config.width / 2}
            cy={config.height / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={config.stroke}
            strokeLinecap="round"
            initial={{ strokeDasharray: circumference, strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: circumference - progress }}
            transition={{ duration: 1, ease: 'easeOut' }}
          />
        </svg>
        
        {/* Center text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span 
            className={`font-mono font-bold ${config.fontSize}`}
            style={{ color }}
          >
            {confidence}%
          </span>
        </div>
      </div>
      
      {showLabel && (
        <div className="mt-1 text-[10px] text-zinc-500">
          {lang === 'ar' ? 'ثقة التنبؤ' : 'Confidence'}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// Export all components
// ============================================================================

export {
  PredictionTimeCard,
};







