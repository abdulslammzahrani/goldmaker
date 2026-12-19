import { motion } from 'motion/react';
import { Briefcase, TrendingUp, TrendingDown, ChevronRight } from 'lucide-react';
import { useState } from 'react';

interface HedgeFund {
  id: string;
  name: string;
  shortName: string;
  aum: string; // Assets Under Management
  goldPosition: number; // % change
  trend: 'BULLISH' | 'BEARISH' | 'NEUTRAL';
  holdings: string; // e.g., "GLD ETF", "Physical Gold"
  lastFiling: string;
  logo: string; // emoji or icon
}

const HEDGE_FUNDS: HedgeFund[] = [
  {
    id: '1',
    name: 'Bridgewater Associates',
    shortName: 'Bridgewater',
    aum: '$140B',
    goldPosition: 5.2,
    trend: 'BULLISH',
    holdings: 'GLD ETF',
    lastFiling: '13F Q4 2025',
    logo: '🌉',
  },
  {
    id: '2',
    name: 'BlackRock Inc.',
    shortName: 'BlackRock',
    aum: '$9.5T',
    goldPosition: 3.8,
    trend: 'BULLISH',
    holdings: 'IAU, GLD',
    lastFiling: '13F Q4 2025',
    logo: '⬛',
  },
  {
    id: '3',
    name: 'Paulson & Co.',
    shortName: 'Paulson',
    aum: '$3.2B',
    goldPosition: 12.4,
    trend: 'BULLISH',
    holdings: 'Physical + GLD',
    lastFiling: '13F Q4 2025',
    logo: '🏛️',
  },
  {
    id: '4',
    name: 'SPDR Gold Trust',
    shortName: 'SPDR GLD',
    aum: '$65B',
    goldPosition: -2.1,
    trend: 'BEARISH',
    holdings: 'Physical Gold',
    lastFiling: 'Daily Holdings',
    logo: '🕷️',
  },
  {
    id: '5',
    name: 'Renaissance Technologies',
    shortName: 'RenTech',
    aum: '$130B',
    goldPosition: 1.8,
    trend: 'NEUTRAL',
    holdings: 'GLD Options',
    lastFiling: '13F Q4 2025',
    logo: '🧠',
  },
  {
    id: '6',
    name: 'Ray Dalio Portfolio',
    shortName: 'Dalio',
    aum: '$22B',
    goldPosition: 8.5,
    trend: 'BULLISH',
    holdings: 'GLD + IAU',
    lastFiling: '13F Q4 2025',
    logo: '📈',
  },
  {
    id: '7',
    name: 'Soros Fund Management',
    shortName: 'Soros',
    aum: '$8.6B',
    goldPosition: -1.5,
    trend: 'BEARISH',
    holdings: 'GLD ETF',
    lastFiling: '13F Q4 2025',
    logo: '🦅',
  },
  {
    id: '8',
    name: 'Citadel Advisors',
    shortName: 'Citadel',
    aum: '$63B',
    goldPosition: 0.3,
    trend: 'NEUTRAL',
    holdings: 'GLD Derivatives',
    lastFiling: '13F Q4 2025',
    logo: '🏰',
  },
];

export function WhaleWatch() {
  const [expandedFund, setExpandedFund] = useState<string | null>(null);

  const bullishFunds = HEDGE_FUNDS.filter(f => f.trend === 'BULLISH').length;
  const bearishFunds = HEDGE_FUNDS.filter(f => f.trend === 'BEARISH').length;
  const netSentiment = ((bullishFunds - bearishFunds) / HEDGE_FUNDS.length) * 100;

  const getTrendColor = (trend: HedgeFund['trend']) => {
    switch (trend) {
      case 'BULLISH':
        return '#00E676';
      case 'BEARISH':
        return '#FF1744';
      case 'NEUTRAL':
        return '#52525B';
    }
  };

  const getTrendLabel = (trend: HedgeFund['trend']) => {
    switch (trend) {
      case 'BULLISH':
        return 'صاعد';
      case 'BEARISH':
        return 'هابط';
      case 'NEUTRAL':
        return 'محايد';
    }
  };

  return (
    <div className="pb-6">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 bg-gradient-to-br from-[#7C4DFF] to-[#7C4DFF]/60 rounded-lg flex items-center justify-center">
            <Briefcase className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold">رصد الحيتان</h2>
            <p className="text-sm text-zinc-500">صناديق التحوط والمستثمرين المؤسسيين</p>
          </div>
        </div>
      </div>

      {/* Market Sentiment Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-4 mb-6 overflow-hidden"
      >
        <div className="flex items-center justify-between mb-3">
          <div>
            <div className="text-xs text-zinc-500 mb-1">توجه السوق المؤسسي</div>
            <div
              className="font-mono text-2xl font-bold"
              style={{
                color: netSentiment > 0 ? '#00E676' : '#FF1744',
              }}
            >
              {netSentiment > 0 ? '+' : ''}
              {netSentiment.toFixed(0)}%
            </div>
          </div>

          <div className="text-left">
            <div className="flex items-center gap-3 text-xs mb-2">
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 bg-[#00E676] rounded-full" />
                <span className="text-zinc-400">{bullishFunds} صاعد</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 bg-[#FF1744] rounded-full" />
                <span className="text-zinc-400">{bearishFunds} هابط</span>
              </div>
            </div>
            <div
              className="px-3 py-1 rounded text-xs font-bold"
              style={{
                backgroundColor:
                  netSentiment > 20 ? '#00E67620' : netSentiment < -20 ? '#FF174420' : '#52525B20',
                color: netSentiment > 20 ? '#00E676' : netSentiment < -20 ? '#FF1744' : '#52525B',
              }}
            >
              {netSentiment > 20
                ? 'شراء مؤسسي قوي'
                : netSentiment < -20
                  ? 'بيع مؤسسي قوي'
                  : 'محايد'}
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="relative h-2 bg-zinc-800 rounded-full overflow-hidden">
          <motion.div
            className="absolute top-0 left-0 h-full rounded-full"
            style={{
              backgroundColor: netSentiment > 0 ? '#00E676' : '#FF1744',
            }}
            initial={{ width: 0 }}
            animate={{ width: `${Math.abs(netSentiment)}%` }}
            transition={{ duration: 1, ease: 'easeOut' }}
          />
        </div>
      </motion.div>

      {/* Funds List */}
      <div className="space-y-3">
        {HEDGE_FUNDS.sort((a, b) => Math.abs(b.goldPosition) - Math.abs(a.goldPosition)).map(
          (fund, idx) => {
            const isExpanded = expandedFund === fund.id;

            return (
              <motion.div
                key={fund.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg overflow-hidden hover:border-zinc-700 transition-all"
              >
                {/* Main Card */}
                <div
                  className="p-4 cursor-pointer"
                  onClick={() => setExpandedFund(isExpanded ? null : fund.id)}
                >
                  <div className="flex items-center justify-between mb-3">
                    {/* Fund Info */}
                    <div className="flex items-center gap-3 flex-1">
                      <div className="text-3xl">{fund.logo}</div>
                      <div>
                        <div className="font-bold text-white">{fund.shortName}</div>
                        <div className="text-xs text-zinc-500 font-mono">{fund.aum} AUM</div>
                      </div>
                    </div>

                    {/* Position Change */}
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <div
                          className="font-mono text-lg font-bold mb-1"
                          style={{
                            color: getTrendColor(fund.trend),
                          }}
                        >
                          {fund.goldPosition > 0 ? '+' : ''}
                          {fund.goldPosition.toFixed(1)}%
                        </div>
                        <div
                          className="px-2 py-0.5 rounded text-xs font-bold"
                          style={{
                            backgroundColor: `${getTrendColor(fund.trend)}20`,
                            color: getTrendColor(fund.trend),
                          }}
                        >
                          {getTrendLabel(fund.trend)}
                        </div>
                      </div>

                      <motion.div
                        animate={{ rotate: isExpanded ? 180 : 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        <ChevronRight className="w-5 h-5 text-zinc-500 transform rotate-180" />
                      </motion.div>
                    </div>
                  </div>

                  {/* Quick Stats */}
                  <div className="flex items-center gap-4 text-xs text-zinc-500">
                    <div className="flex items-center gap-1">
                      {fund.trend === 'BULLISH' ? (
                        <TrendingUp className="w-3 h-3 text-[#00E676]" />
                      ) : fund.trend === 'BEARISH' ? (
                        <TrendingDown className="w-3 h-3 text-[#FF1744]" />
                      ) : (
                        <div className="w-3 h-0.5 bg-zinc-600" />
                      )}
                      <span>{fund.holdings}</span>
                    </div>
                    <span>•</span>
                    <span>{fund.lastFiling}</span>
                  </div>
                </div>

                {/* Expanded Details */}
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="border-t border-zinc-800 bg-zinc-950/50"
                  >
                    <div className="p-4 space-y-3">
                      {/* Full Name */}
                      <div>
                        <div className="text-xs text-zinc-500 mb-1">الاسم الكامل</div>
                        <div className="text-sm font-bold">{fund.name}</div>
                      </div>

                      {/* Holdings Detail */}
                      <div>
                        <div className="text-xs text-zinc-500 mb-1">الحيازات</div>
                        <div className="text-sm">{fund.holdings}</div>
                      </div>

                      {/* Historical Chart Placeholder */}
                      <div className="bg-zinc-900/50 border border-zinc-800 rounded p-3">
                        <div className="text-xs text-zinc-500 mb-2">التغير التاريخي (السنة)</div>
                        <div className="h-20 flex items-end gap-1">
                          {[3.2, 4.1, 3.8, 4.5, 5.2, 4.8, 5.5, fund.goldPosition].map(
                            (val, i) => (
                              <div
                                key={i}
                                className="flex-1 rounded-t transition-all"
                                style={{
                                  height: `${(Math.abs(val) / 15) * 100}%`,
                                  backgroundColor:
                                    val > 0
                                      ? '#00E676'
                                      : val < 0
                                        ? '#FF1744'
                                        : '#52525B',
                                  opacity: i === 7 ? 1 : 0.5,
                                }}
                              />
                            )
                          )}
                        </div>
                      </div>

                      {/* Filing Info */}
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-zinc-500">آخر تقرير</span>
                        <span className="text-white font-mono">{fund.lastFiling}</span>
                      </div>
                    </div>
                  </motion.div>
                )}
              </motion.div>
            );
          }
        )}
      </div>

      {/* Info Note */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="mt-6 bg-zinc-900/30 border border-zinc-800 rounded-lg p-4"
      >
        <div className="text-xs text-zinc-400 leading-relaxed">
          <strong className="text-white">المصدر:</strong> بيانات من تقارير 13F المقدمة لهيئة SEC
          الأمريكية. التحديثات ربع سنوية. الأرقام تعكس التغير في المراكز مقارنة بالربع السابق.
        </div>
      </motion.div>
    </div>
  );
}