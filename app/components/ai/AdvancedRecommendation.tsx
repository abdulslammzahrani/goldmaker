import { motion } from 'motion/react';
import { 
  TrendingUp, 
  TrendingDown, 
  AlertCircle, 
  Target, 
  Shield, 
  Clock,
  DollarSign,
  BarChart3,
  Newspaper,
  Zap
} from 'lucide-react';
import { AdvancedRecommendation as Recommendation } from '../../services/RecommendationEngine';

interface AdvancedRecommendationProps {
  recommendation: Recommendation;
}

export function AdvancedRecommendationDisplay({ recommendation }: AdvancedRecommendationProps) {
  const getActionColor = (action: Recommendation['action']) => {
    switch (action) {
      case 'STRONG_BUY':
        return '#00E676';
      case 'BUY':
        return '#10B981';
      case 'HOLD':
        return '#6B7280';
      case 'SELL':
        return '#EF4444';
      case 'STRONG_SELL':
        return '#FF1744';
    }
  };

  const getActionIcon = (action: Recommendation['action']) => {
    switch (action) {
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

  const getActionLabel = (action: Recommendation['action']) => {
    switch (action) {
      case 'STRONG_BUY':
        return 'شراء قوي';
      case 'BUY':
        return 'شراء';
      case 'HOLD':
        return 'انتظار';
      case 'SELL':
        return 'بيع';
      case 'STRONG_SELL':
        return 'بيع قوي';
    }
  };

  const getRiskColor = (risk: Recommendation['riskLevel']) => {
    switch (risk) {
      case 'low':
        return '#00E676';
      case 'medium':
        return '#F5C518';
      case 'high':
        return '#FF9800';
      case 'extreme':
        return '#FF1744';
    }
  };

  const ActionIcon = getActionIcon(recommendation.action);
  const actionColor = getActionColor(recommendation.action);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <div className="flex-1 h-px bg-zinc-800" />
        <div className="flex items-center gap-2">
          <Zap className="w-5 h-5 text-[#F5C518]" />
          <span className="text-sm font-mono text-zinc-500 tracking-wider">
            توصية متقدمة
          </span>
        </div>
        <div className="flex-1 h-px bg-zinc-800" />
      </div>

      {/* Main Recommendation Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-zinc-900/50 backdrop-blur-md border-2 rounded-lg p-6"
        style={{ borderColor: actionColor }}
      >
        {/* Action & Confidence */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-4">
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center"
              style={{ backgroundColor: `${actionColor}15` }}
            >
              <ActionIcon className="w-8 h-8" style={{ color: actionColor }} />
            </div>
            <div>
              <h3 className="text-2xl font-bold" style={{ color: actionColor }}>
                {getActionLabel(recommendation.action)}
              </h3>
              <p className="text-xs text-zinc-500 font-mono">{recommendation.action}</p>
            </div>
          </div>
          <div className="text-left">
            <div className="text-xs text-zinc-500 mb-1">الثقة</div>
            <div className="text-3xl font-mono font-bold" style={{ color: actionColor }}>
              {recommendation.confidence}%
            </div>
          </div>
        </div>

        {/* Price Targets */}
        <div className="grid grid-cols-3 gap-4 mb-4">
          <div className="bg-zinc-950/50 rounded-lg p-3">
            <div className="flex items-center gap-2 mb-1">
              <DollarSign className="w-4 h-4 text-zinc-500" />
              <span className="text-xs text-zinc-500">سعر الدخول</span>
            </div>
            <div className="font-mono text-lg font-bold text-white">
              ${recommendation.entryPrice.toFixed(2)}
            </div>
          </div>
          <div className="bg-zinc-950/50 rounded-lg p-3">
            <div className="flex items-center gap-2 mb-1">
              <Target className="w-4 h-4 text-[#00E676]" />
              <span className="text-xs text-zinc-500">الهدف</span>
            </div>
            <div className="font-mono text-lg font-bold text-[#00E676]">
              ${recommendation.targetPrice.toFixed(2)}
            </div>
          </div>
          <div className="bg-zinc-950/50 rounded-lg p-3">
            <div className="flex items-center gap-2 mb-1">
              <Shield className="w-4 h-4 text-[#FF1744]" />
              <span className="text-xs text-zinc-500">وقف الخسارة</span>
            </div>
            <div className="font-mono text-lg font-bold text-[#FF1744]">
              ${recommendation.stopLoss.toFixed(2)}
            </div>
          </div>
        </div>

        {/* Risk/Reward */}
        <div className="flex items-center justify-between mb-4 p-3 bg-zinc-950/50 rounded-lg">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-zinc-500" />
            <span className="text-sm text-zinc-400">نسبة المخاطر/المكاسب</span>
          </div>
          <div className="font-mono font-bold text-[#F5C518]">
            1 : {recommendation.riskRewardRatio.toFixed(2)}
          </div>
        </div>

        {/* Time Frame */}
        <div className="flex items-center justify-between mb-4 p-3 bg-zinc-950/50 rounded-lg">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-zinc-500" />
            <span className="text-sm text-zinc-400">الإطار الزمني</span>
          </div>
          <div className="font-mono font-bold text-white">
            {recommendation.timeFrame}
          </div>
        </div>

        {/* Risk Level */}
        <div className="flex items-center justify-between p-3 bg-zinc-950/50 rounded-lg">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-zinc-500" />
            <span className="text-sm text-zinc-400">مستوى المخاطر</span>
          </div>
          <div
            className="font-bold text-sm px-3 py-1 rounded"
            style={{
              backgroundColor: `${getRiskColor(recommendation.riskLevel)}15`,
              color: getRiskColor(recommendation.riskLevel),
            }}
          >
            {recommendation.riskLevel === 'low' ? 'منخفض' :
             recommendation.riskLevel === 'medium' ? 'متوسط' :
             recommendation.riskLevel === 'high' ? 'عالي' : 'شديد'}
          </div>
        </div>
      </motion.div>

      {/* Reasons */}
      {recommendation.reasonsAr.length > 0 && (
        <div className="bg-zinc-900/30 backdrop-blur-sm border border-zinc-800/50 rounded-lg p-4">
          <h4 className="text-sm font-bold text-white mb-3">الأسباب</h4>
          <ul className="space-y-2">
            {recommendation.reasonsAr.map((reason, idx) => (
              <li key={idx} className="text-sm text-zinc-400 flex items-start gap-2">
                <span className="text-[#F5C518] mt-1">•</span>
                <span>{reason}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Supporting News */}
      {recommendation.supportingNews.length > 0 && (
        <div className="bg-zinc-900/30 backdrop-blur-sm border border-zinc-800/50 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-3">
            <Newspaper className="w-4 h-4 text-[#00E676]" />
            <h4 className="text-sm font-bold text-white">الأخبار الداعمة</h4>
          </div>
          <div className="space-y-2">
            {recommendation.supportingNews.slice(0, 3).map((news) => (
              <div key={news.id} className="text-xs text-zinc-500">
                {news.titleAr}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Technical Signals */}
      {recommendation.technicalSignals.length > 0 && (
        <div className="bg-zinc-900/30 backdrop-blur-sm border border-zinc-800/50 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-3">
            <BarChart3 className="w-4 h-4 text-[#7C4DFF]" />
            <h4 className="text-sm font-bold text-white">الإشارات الفنية</h4>
          </div>
          <div className="space-y-2">
            {recommendation.technicalSignals.slice(0, 5).map((signal, idx) => (
              <div key={idx} className="flex items-center justify-between text-xs">
                <span className="text-zinc-400">{signal.descriptionAr}</span>
                <span
                  className="font-bold px-2 py-0.5 rounded"
                  style={{
                    backgroundColor: signal.type === 'buy' ? '#00E67615' : '#FF174415',
                    color: signal.type === 'buy' ? '#00E676' : '#FF1744',
                  }}
                >
                  {signal.type === 'buy' ? 'شراء' : signal.type === 'sell' ? 'بيع' : 'انتظار'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Warnings */}
      {recommendation.warningsAr.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[#FF1744]/10 border border-[#FF1744]/30 rounded-lg p-4"
        >
          <div className="flex items-center gap-2 mb-2">
            <AlertCircle className="w-4 h-4 text-[#FF1744]" />
            <h4 className="text-sm font-bold text-[#FF1744]">تحذيرات</h4>
          </div>
          <ul className="space-y-1">
            {recommendation.warningsAr.map((warning, idx) => (
              <li key={idx} className="text-xs text-[#FF1744]">
                • {warning}
              </li>
            ))}
          </ul>
        </motion.div>
      )}

      {/* Valid Until */}
      <div className="text-xs text-zinc-600 text-center">
        صالحة حتى: {recommendation.validUntil.toLocaleString('ar-SA', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        })}
      </div>
    </div>
  );
}



























