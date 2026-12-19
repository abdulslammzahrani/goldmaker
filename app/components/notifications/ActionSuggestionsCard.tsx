/**
 * Action Suggestions Card Component
 * مكون عرض مقترحات الإجراءات
 */

import { motion } from 'motion/react';
import { ActionSuggestion } from '../../services/SmartAlertsSystem';
import { TrendingUp, TrendingDown, Eye, AlertTriangle, Target, DollarSign } from 'lucide-react';

interface ActionSuggestionsCardProps {
  suggestions: ActionSuggestion;
  lang?: 'en' | 'ar';
}

export function ActionSuggestionsCard({ suggestions, lang = 'ar' }: ActionSuggestionsCardProps) {
  const getActionIcon = () => {
    switch (suggestions.action) {
      case 'buy':
        return <TrendingUp className="w-4 h-4 text-[#00E676]" />;
      case 'sell':
        return <TrendingDown className="w-4 h-4 text-[#FF1744]" />;
      case 'watch':
        return <Eye className="w-4 h-4 text-[#F5C518]" />;
      default:
        return <AlertTriangle className="w-4 h-4 text-zinc-500" />;
    }
  };

  const getActionLabel = () => {
    switch (suggestions.action) {
      case 'buy':
        return lang === 'ar' ? 'شراء' : 'Buy';
      case 'sell':
        return lang === 'ar' ? 'بيع' : 'Sell';
      case 'watch':
        return lang === 'ar' ? 'ترقب' : 'Watch';
      default:
        return lang === 'ar' ? 'انتظر' : 'Wait';
    }
  };

  const getActionDescription = () => {
    switch (suggestions.action) {
      case 'buy':
        return lang === 'ar' 
          ? 'إشارة شراء - يمكنك الدخول في صفقة شراء' 
          : 'Buy signal - You can enter a buy position';
      case 'sell':
        return lang === 'ar' 
          ? 'إشارة بيع - يمكنك الدخول في صفقة بيع' 
          : 'Sell signal - You can enter a sell position';
      case 'watch':
        return lang === 'ar' 
          ? 'ترقب - راقب السعر وانتظر تأكيد الإشارة قبل الدخول' 
          : 'Watch - Monitor price and wait for signal confirmation before entering';
      default:
        return lang === 'ar' 
          ? 'انتظر - لا توجد إشارة واضحة حالياً' 
          : 'Wait - No clear signal at the moment';
    }
  };

  const getActionColor = () => {
    switch (suggestions.action) {
      case 'buy':
        return '#00E676';
      case 'sell':
        return '#FF1744';
      case 'watch':
        return '#F5C518';
      default:
        return '#71717a';
    }
  };

  const getRiskLevelColor = () => {
    switch (suggestions.riskLevel) {
      case 'low':
        return '#00E676';
      case 'medium':
        return '#F5C518';
      case 'high':
        return '#FF1744';
      default:
        return '#71717a';
    }
  };

  const getRiskLevelLabel = () => {
    switch (suggestions.riskLevel) {
      case 'low':
        return lang === 'ar' ? 'منخفض' : 'Low';
      case 'medium':
        return lang === 'ar' ? 'متوسط' : 'Medium';
      case 'high':
        return lang === 'ar' ? 'عالي' : 'High';
      default:
        return lang === 'ar' ? 'غير محدد' : 'Unknown';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="mt-3 bg-zinc-900/50 border border-zinc-800 rounded-lg p-4 space-y-3"
    >
      {/* Header */}
      <div className="flex items-center gap-2 mb-2">
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center"
          style={{ backgroundColor: `${getActionColor()}20` }}
        >
          {getActionIcon()}
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <span
              className="font-bold text-sm"
              style={{ color: getActionColor() }}
            >
              {lang === 'ar' ? '💡 المقترح' : '💡 Suggested Action'}
            </span>
            <span
              className="text-xs px-2 py-0.5 rounded-full font-mono"
              style={{
                backgroundColor: `${getActionColor()}20`,
                color: getActionColor(),
              }}
            >
              {getActionLabel()}
            </span>
          </div>
        </div>
      </div>

      {/* Action Description */}
      <div className="text-xs font-medium mb-2" style={{ color: getActionColor() }}>
        {getActionDescription()}
      </div>

      {/* Reasoning */}
      <div className="text-xs text-zinc-400 leading-relaxed bg-zinc-900/30 rounded p-2">
        <span className="text-zinc-500 font-mono text-[10px] block mb-1">
          {lang === 'ar' ? 'السبب:' : 'Reason:'}
        </span>
        {lang === 'ar' ? suggestions.reasoningAr : suggestions.reasoning}
      </div>

      {/* Price Details */}
      {(suggestions.entryPrice || suggestions.stopLoss || suggestions.takeProfit) && (
        <div className="space-y-2 pt-2 border-t border-zinc-800">
          <div className="text-xs font-mono text-zinc-500 mb-2">
            {lang === 'ar' ? 'تفاصيل الصفقة' : 'Trade Details'}
          </div>

          {suggestions.entryPrice && (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Target className="w-3 h-3 text-zinc-500" />
                <span className="text-xs text-zinc-400">
                  {lang === 'ar' ? 'سعر الدخول' : 'Entry Price'}
                </span>
              </div>
              <span className="text-xs font-mono font-bold text-white">
                ${suggestions.entryPrice.toFixed(2)}
              </span>
            </div>
          )}

          {suggestions.stopLoss && (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-3 h-3 text-[#FF1744]" />
                <span className="text-xs text-zinc-400">
                  {lang === 'ar' ? 'وقف الخسارة' : 'Stop Loss'}
                </span>
              </div>
              <span className="text-xs font-mono font-bold text-[#FF1744]">
                ${suggestions.stopLoss.toFixed(2)}
              </span>
            </div>
          )}

          {suggestions.takeProfit && (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <DollarSign className="w-3 h-3 text-[#00E676]" />
                <span className="text-xs text-zinc-400">
                  {lang === 'ar' ? 'الهدف' : 'Take Profit'}
                </span>
              </div>
              <span className="text-xs font-mono font-bold text-[#00E676]">
                ${suggestions.takeProfit.toFixed(2)}
              </span>
            </div>
          )}

          {/* Risk/Reward Ratio */}
          {suggestions.riskRewardRatio && (
            <div className="flex items-center justify-between pt-2 border-t border-zinc-800">
              <span className="text-xs text-zinc-400">
                {lang === 'ar' ? 'نسبة المخاطرة/العائد' : 'Risk/Reward Ratio'}
              </span>
              <span className="text-xs font-mono font-bold" style={{ color: getRiskLevelColor() }}>
                1:{suggestions.riskRewardRatio.toFixed(2)}
              </span>
            </div>
          )}

          {/* Risk Level */}
          <div className="flex items-center justify-between pt-1">
            <span className="text-xs text-zinc-400">
              {lang === 'ar' ? 'مستوى المخاطرة' : 'Risk Level'}
            </span>
            <span
              className="text-xs px-2 py-0.5 rounded-full font-mono"
              style={{
                backgroundColor: `${getRiskLevelColor()}20`,
                color: getRiskLevelColor(),
              }}
            >
              {getRiskLevelLabel()}
            </span>
          </div>
        </div>
      )}
    </motion.div>
  );
}

