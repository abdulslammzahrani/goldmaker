import { motion } from 'motion/react';
import { Shield, AlertTriangle, TrendingUp, DollarSign, Activity, Target } from 'lucide-react';
import { useState, useEffect } from 'react';

interface RiskFactor {
  id: string;
  name: string;
  nameAr: string;
  score: number; // 0-100
  weight: number;
  status: 'low' | 'medium' | 'high' | 'critical';
  icon: any;
}

export function RiskScoreSystem() {
  const [overallRiskScore, setOverallRiskScore] = useState(42);
  const [riskFactors, setRiskFactors] = useState<RiskFactor[]>([
    {
      id: 'exposure',
      name: 'Position Exposure',
      nameAr: 'التعرض للمخاطر',
      score: 35,
      weight: 0.3,
      status: 'low',
      icon: Target,
    },
    {
      id: 'leverage',
      name: 'Leverage Usage',
      nameAr: 'استخدام الرافعة',
      score: 58,
      weight: 0.25,
      status: 'medium',
      icon: TrendingUp,
    },
    {
      id: 'volatility',
      name: 'Market Volatility',
      nameAr: 'تقلبات السوق',
      score: 72,
      weight: 0.2,
      status: 'high',
      icon: Activity,
    },
    {
      id: 'concentration',
      name: 'Portfolio Concentration',
      nameAr: 'تركيز المحفظة',
      score: 28,
      weight: 0.15,
      status: 'low',
      icon: DollarSign,
    },
    {
      id: 'correlation',
      name: 'Asset Correlation',
      nameAr: 'ترابط الأصول',
      score: 45,
      weight: 0.1,
      status: 'medium',
      icon: Shield,
    },
  ]);

  const [riskLimits, setRiskLimits] = useState({
    maxDrawdown: 15,
    currentDrawdown: 8.4,
    maxLeverage: 10,
    currentLeverage: 5.2,
    maxPositionSize: 25,
    currentPositionSize: 18.3,
  });

  useEffect(() => {
    const interval = setInterval(() => {
      // Update risk factors
      setRiskFactors(prev =>
        prev.map(factor => {
          const newScore = Math.max(0, Math.min(100, factor.score + (Math.random() - 0.5) * 10));
          let status: 'low' | 'medium' | 'high' | 'critical' = 'low';

          if (newScore > 75) status = 'critical';
          else if (newScore > 50) status = 'high';
          else if (newScore > 25) status = 'medium';

          return {
            ...factor,
            score: newScore,
            status,
          };
        })
      );

      // Update overall risk score
      const newOverall =
        riskFactors.reduce((sum, factor) => sum + factor.score * factor.weight, 0) / 
        riskFactors.reduce((sum, factor) => sum + factor.weight, 0);
      setOverallRiskScore(newOverall);

      // Update risk limits
      setRiskLimits(prev => ({
        ...prev,
        currentDrawdown: Math.max(0, Math.min(prev.maxDrawdown, prev.currentDrawdown + (Math.random() - 0.5) * 2)),
        currentLeverage: Math.max(1, Math.min(prev.maxLeverage, prev.currentLeverage + (Math.random() - 0.5) * 0.5)),
        currentPositionSize: Math.max(5, Math.min(prev.maxPositionSize, prev.currentPositionSize + (Math.random() - 0.5) * 3)),
      }));
    }, 6000);

    return () => clearInterval(interval);
  }, [riskFactors]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'low':
        return '#00E676';
      case 'medium':
        return '#F5C518';
      case 'high':
        return '#FF9800';
      case 'critical':
        return '#FF1744';
      default:
        return '#7C4DFF';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'low':
        return 'منخفض';
      case 'medium':
        return 'متوسط';
      case 'high':
        return 'مرتفع';
      case 'critical':
        return 'حرج';
      default:
        return '';
    }
  };

  const getRiskLevel = (score: number) => {
    if (score > 75) return { label: 'حرج', color: '#FF1744' };
    if (score > 50) return { label: 'مرتفع', color: '#FF9800' };
    if (score > 25) return { label: 'متوسط', color: '#F5C518' };
    return { label: 'منخفض', color: '#00E676' };
  };

  const overallRisk = getRiskLevel(overallRiskScore);

  return (
    <div>
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <div className="flex-1 h-px bg-zinc-800" />
        <div className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-[#00E676]" />
          <span className="text-sm font-mono text-zinc-500 tracking-wider">
            نظام تقييم المخاطر
          </span>
        </div>
        <div className="flex-1 h-px bg-zinc-800" />
      </div>

      {/* Overall Risk Score */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-6 mb-4"
      >
        <div className="text-center mb-4">
          <div className="text-xs text-zinc-500 mb-2">درجة المخاطر الإجمالية</div>
          <motion.div
            key={Math.floor(overallRiskScore)}
            initial={{ scale: 1.2 }}
            animate={{ scale: 1 }}
            className="font-mono text-5xl font-bold mb-2"
            style={{ color: overallRisk.color }}
          >
            {overallRiskScore.toFixed(0)}
          </motion.div>
          <div
            className="inline-block px-3 py-1 rounded-full text-sm font-bold"
            style={{
              backgroundColor: `${overallRisk.color}15`,
              color: overallRisk.color,
            }}
          >
            {overallRisk.label}
          </div>
        </div>

        {/* Risk Score Bar */}
        <div className="relative h-4 bg-zinc-800 rounded-full overflow-hidden">
          <motion.div
            animate={{ width: `${overallRiskScore}%` }}
            transition={{ duration: 0.5 }}
            className="h-full rounded-full"
            style={{
              background: `linear-gradient(to right, #00E676, #F5C518, #FF9800, #FF1744)`,
            }}
          />
          <div className="absolute inset-0 flex justify-between px-2 text-xs font-mono font-bold">
            <span className="text-white/80">0</span>
            <span className="text-white/80">100</span>
          </div>
        </div>

        {/* Risk Thresholds */}
        <div className="grid grid-cols-4 gap-2 mt-4">
          <div className="text-center">
            <div className="w-full h-2 bg-[#00E676] rounded mb-1" />
            <div className="text-xs text-zinc-500">منخفض</div>
          </div>
          <div className="text-center">
            <div className="w-full h-2 bg-[#F5C518] rounded mb-1" />
            <div className="text-xs text-zinc-500">متوسط</div>
          </div>
          <div className="text-center">
            <div className="w-full h-2 bg-[#FF9800] rounded mb-1" />
            <div className="text-xs text-zinc-500">مرتفع</div>
          </div>
          <div className="text-center">
            <div className="w-full h-2 bg-[#FF1744] rounded mb-1" />
            <div className="text-xs text-zinc-500">حرج</div>
          </div>
        </div>
      </motion.div>

      {/* Risk Factors */}
      <div className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-4 mb-4">
        <div className="flex items-center gap-2 mb-3">
          <AlertTriangle className="w-4 h-4 text-[#F5C518]" />
          <span className="text-sm font-bold">عوامل المخاطر</span>
        </div>

        <div className="space-y-3">
          {riskFactors.map((factor, idx) => {
            const Icon = factor.icon;
            const color = getStatusColor(factor.status);

            return (
              <motion.div
                key={factor.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="bg-zinc-800/30 rounded-lg p-3"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center"
                      style={{ backgroundColor: `${color}15` }}
                    >
                      <Icon className="w-4 h-4" style={{ color }} />
                    </div>
                    <div>
                      <div className="font-bold text-sm">{factor.nameAr}</div>
                      <div className="text-xs text-zinc-600 font-mono">{factor.name}</div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="font-mono text-lg font-bold" style={{ color }}>
                      {factor.score.toFixed(0)}
                    </div>
                    <div className="text-xs text-zinc-600">{getStatusLabel(factor.status)}</div>
                  </div>
                </div>

                {/* Factor Score Bar */}
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-2 bg-zinc-700 rounded-full overflow-hidden">
                    <motion.div
                      animate={{ width: `${factor.score}%` }}
                      transition={{ duration: 0.5 }}
                      className="h-full rounded-full"
                      style={{ backgroundColor: color }}
                    />
                  </div>
                  <span className="text-xs text-zinc-600 font-mono w-12">
                    {(factor.weight * 100).toFixed(0)}%
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Risk Limits */}
      <div className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-4">
        <div className="text-sm font-bold mb-3">حدود المخاطر</div>

        <div className="space-y-3">
          {/* Max Drawdown */}
          <div className="bg-zinc-800/30 rounded-lg p-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-zinc-400">الانخفاض الأقصى</span>
              <span className="font-mono text-sm">
                <span className="text-[#FF1744] font-bold">
                  {riskLimits.currentDrawdown.toFixed(1)}%
                </span>
                <span className="text-zinc-600"> / {riskLimits.maxDrawdown}%</span>
              </span>
            </div>
            <div className="h-2 bg-zinc-700 rounded-full overflow-hidden">
              <motion.div
                animate={{ width: `${(riskLimits.currentDrawdown / riskLimits.maxDrawdown) * 100}%` }}
                className="h-full rounded-full bg-[#FF1744]"
              />
            </div>
          </div>

          {/* Leverage */}
          <div className="bg-zinc-800/30 rounded-lg p-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-zinc-400">الرافعة المالية</span>
              <span className="font-mono text-sm">
                <span className="text-[#F5C518] font-bold">
                  {riskLimits.currentLeverage.toFixed(1)}x
                </span>
                <span className="text-zinc-600"> / {riskLimits.maxLeverage}x</span>
              </span>
            </div>
            <div className="h-2 bg-zinc-700 rounded-full overflow-hidden">
              <motion.div
                animate={{ width: `${(riskLimits.currentLeverage / riskLimits.maxLeverage) * 100}%` }}
                className="h-full rounded-full bg-[#F5C518]"
              />
            </div>
          </div>

          {/* Position Size */}
          <div className="bg-zinc-800/30 rounded-lg p-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-zinc-400">حجم المركز</span>
              <span className="font-mono text-sm">
                <span className="text-[#00E676] font-bold">
                  {riskLimits.currentPositionSize.toFixed(1)}%
                </span>
                <span className="text-zinc-600"> / {riskLimits.maxPositionSize}%</span>
              </span>
            </div>
            <div className="h-2 bg-zinc-700 rounded-full overflow-hidden">
              <motion.div
                animate={{ width: `${(riskLimits.currentPositionSize / riskLimits.maxPositionSize) * 100}%` }}
                className="h-full rounded-full bg-[#00E676]"
              />
            </div>
          </div>
        </div>

        {/* Warning */}
        {overallRiskScore > 60 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 bg-[#FF9800]/10 border border-[#FF9800]/30 rounded-lg p-3 flex items-start gap-2"
          >
            <AlertTriangle className="w-4 h-4 text-[#FF9800] flex-shrink-0 mt-0.5" />
            <p className="text-xs text-zinc-400">
              درجة المخاطر مرتفعة! يُنصح بتقليل التعرض أو إغلاق بعض المراكز.
            </p>
          </motion.div>
        )}
      </div>
    </div>
  );
}
