import { motion } from 'motion/react';
import { Building2, TrendingUp, TrendingDown, AlertCircle, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { useState, useEffect } from 'react';

interface CentralBank {
  id: string;
  name: string;
  nameAr: string;
  code: string;
  currentRate: number;
  previousRate: number;
  nextMeeting: Date;
  stance: 'hawkish' | 'dovish' | 'neutral';
  lastDecision: 'hike' | 'cut' | 'hold';
  forecast: number;
  influence: number; // 0-100
  country: string;
  countryAr: string;
}

export function CentralBankTracker() {
  const [banks, setBanks] = useState<CentralBank[]>([
    {
      id: '1',
      name: 'Federal Reserve',
      nameAr: 'الاحتياطي الفيدرالي',
      code: 'FED',
      currentRate: 5.25,
      previousRate: 5.5,
      nextMeeting: new Date(2026, 0, 28),
      stance: 'dovish',
      lastDecision: 'cut',
      forecast: 5.0,
      influence: 100,
      country: 'USA',
      countryAr: 'الولايات المتحدة',
    },
    {
      id: '2',
      name: 'European Central Bank',
      nameAr: 'البنك المركزي الأوروبي',
      code: 'ECB',
      currentRate: 4.5,
      previousRate: 4.5,
      nextMeeting: new Date(2026, 0, 22),
      stance: 'neutral',
      lastDecision: 'hold',
      forecast: 4.5,
      influence: 85,
      country: 'EU',
      countryAr: 'الاتحاد الأوروبي',
    },
    {
      id: '3',
      name: 'Bank of England',
      nameAr: 'بنك إنجلترا',
      code: 'BoE',
      currentRate: 5.25,
      previousRate: 5.0,
      nextMeeting: new Date(2026, 0, 30),
      stance: 'hawkish',
      lastDecision: 'hike',
      forecast: 5.5,
      influence: 70,
      country: 'UK',
      countryAr: 'بريطانيا',
    },
    {
      id: '4',
      name: 'Bank of Japan',
      nameAr: 'بنك اليابان',
      code: 'BoJ',
      currentRate: 0.25,
      previousRate: 0.1,
      nextMeeting: new Date(2026, 1, 5),
      stance: 'hawkish',
      lastDecision: 'hike',
      forecast: 0.5,
      influence: 65,
      country: 'Japan',
      countryAr: 'اليابان',
    },
    {
      id: '5',
      name: 'Swiss National Bank',
      nameAr: 'البنك الوطني السويسري',
      code: 'SNB',
      currentRate: 1.75,
      previousRate: 1.75,
      nextMeeting: new Date(2026, 2, 20),
      stance: 'neutral',
      lastDecision: 'hold',
      forecast: 1.5,
      influence: 55,
      country: 'Switzerland',
      countryAr: 'سويسرا',
    },
  ]);

  const [selectedBank, setSelectedBank] = useState<string | null>(null);

  const getStanceColor = (stance: string) => {
    switch (stance) {
      case 'hawkish':
        return '#FF1744';
      case 'dovish':
        return '#00E676';
      case 'neutral':
        return '#F5C518';
      default:
        return '#7C4DFF';
    }
  };

  const getStanceLabel = (stance: string) => {
    switch (stance) {
      case 'hawkish':
        return 'متشدد';
      case 'dovish':
        return 'متساهل';
      case 'neutral':
        return 'محايد';
      default:
        return '';
    }
  };

  const getDecisionLabel = (decision: string) => {
    switch (decision) {
      case 'hike':
        return 'رفع';
      case 'cut':
        return 'خفض';
      case 'hold':
        return 'تثبيت';
      default:
        return '';
    }
  };

  const getDaysUntil = (date: Date) => {
    const now = new Date();
    const diff = date.getTime() - now.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days < 0) return 'انتهى';
    if (days === 0) return 'اليوم';
    if (days === 1) return 'غداً';
    return `بعد ${days} يوم`;
  };

  const getRateChange = (bank: CentralBank) => {
    return bank.currentRate - bank.previousRate;
  };

  const getForecastChange = (bank: CentralBank) => {
    return bank.forecast - bank.currentRate;
  };

  return (
    <div>
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <div className="flex-1 h-px bg-zinc-800" />
        <div className="flex items-center gap-2">
          <Building2 className="w-5 h-5 text-[#7C4DFF]" />
          <span className="text-sm font-mono text-zinc-500 tracking-wider">
            متابع البنوك المركزية
          </span>
        </div>
        <div className="flex-1 h-px bg-zinc-800" />
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-3 gap-2 mb-4">
        <div className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-3">
          <div className="text-xs text-zinc-600 mb-1">متشدد</div>
          <div className="font-mono text-xl font-bold text-[#FF1744]">
            {banks.filter(b => b.stance === 'hawkish').length}
          </div>
        </div>
        <div className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-3">
          <div className="text-xs text-zinc-600 mb-1">متساهل</div>
          <div className="font-mono text-xl font-bold text-[#00E676]">
            {banks.filter(b => b.stance === 'dovish').length}
          </div>
        </div>
        <div className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-3">
          <div className="text-xs text-zinc-600 mb-1">محايد</div>
          <div className="font-mono text-xl font-bold text-[#F5C518]">
            {banks.filter(b => b.stance === 'neutral').length}
          </div>
        </div>
      </div>

      {/* Banks List */}
      <div className="space-y-3">
        {banks
          .sort((a, b) => b.influence - a.influence)
          .map((bank, idx) => {
            const stanceColor = getStanceColor(bank.stance);
            const rateChange = getRateChange(bank);
            const forecastChange = getForecastChange(bank);
            const isExpanded = selectedBank === bank.id;

            return (
              <motion.div
                key={bank.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg overflow-hidden"
              >
                <button
                  onClick={() => setSelectedBank(isExpanded ? null : bank.id)}
                  className="w-full p-4 text-right hover:bg-zinc-800/30 transition-all"
                >
                  {/* Header */}
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-10 h-10 rounded-lg flex items-center justify-center"
                        style={{ backgroundColor: `${stanceColor}15` }}
                      >
                        <Building2 className="w-5 h-5" style={{ color: stanceColor }} />
                      </div>
                      <div>
                        <h3 className="font-bold text-base">{bank.nameAr}</h3>
                        <p className="text-xs text-zinc-600 font-mono">{bank.code}</p>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="font-mono text-xl font-bold">{bank.currentRate.toFixed(2)}%</div>
                      <div className="flex items-center gap-1 justify-end">
                        {rateChange > 0 ? (
                          <ArrowUpRight className="w-3 h-3 text-[#FF1744]" />
                        ) : rateChange < 0 ? (
                          <ArrowDownRight className="w-3 h-3 text-[#00E676]" />
                        ) : null}
                        <span
                          className={`text-xs font-mono ${
                            rateChange > 0
                              ? 'text-[#FF1744]'
                              : rateChange < 0
                              ? 'text-[#00E676]'
                              : 'text-zinc-600'
                          }`}
                        >
                          {rateChange > 0 ? '+' : ''}
                          {rateChange.toFixed(2)}%
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Quick Info */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span
                        className="text-xs font-mono px-2 py-0.5 rounded"
                        style={{
                          backgroundColor: `${stanceColor}15`,
                          color: stanceColor,
                        }}
                      >
                        {getStanceLabel(bank.stance)}
                      </span>
                      <span className="text-xs text-zinc-600">
                        آخر قرار: {getDecisionLabel(bank.lastDecision)}
                      </span>
                    </div>
                    <span className="text-xs text-zinc-600 font-mono">
                      الاجتماع القادم: {getDaysUntil(bank.nextMeeting)}
                    </span>
                  </div>
                </button>

                {/* Expanded Details */}
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="border-t border-zinc-800 p-4"
                  >
                    {/* Rates Comparison */}
                    <div className="grid grid-cols-3 gap-2 mb-3">
                      <div className="bg-zinc-800/30 rounded-lg p-2">
                        <div className="text-xs text-zinc-600 mb-1">السابق</div>
                        <div className="font-mono text-sm font-bold">
                          {bank.previousRate.toFixed(2)}%
                        </div>
                      </div>
                      <div className="bg-zinc-800/30 rounded-lg p-2">
                        <div className="text-xs text-zinc-600 mb-1">الحالي</div>
                        <div className="font-mono text-sm font-bold text-[#F5C518]">
                          {bank.currentRate.toFixed(2)}%
                        </div>
                      </div>
                      <div className="bg-zinc-800/30 rounded-lg p-2">
                        <div className="text-xs text-zinc-600 mb-1">التوقع</div>
                        <div
                          className="font-mono text-sm font-bold"
                          style={{
                            color: forecastChange > 0 ? '#FF1744' : forecastChange < 0 ? '#00E676' : '#F5C518',
                          }}
                        >
                          {bank.forecast.toFixed(2)}%
                        </div>
                      </div>
                    </div>

                    {/* Influence Bar */}
                    <div className="mb-3">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs text-zinc-600">التأثير على الذهب</span>
                        <span className="text-xs font-mono font-bold text-[#F5C518]">
                          {bank.influence}%
                        </span>
                      </div>
                      <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${bank.influence}%` }}
                          transition={{ duration: 1, delay: 0.2 }}
                          className="h-full bg-gradient-to-r from-[#F5C518] to-[#00E676] rounded-full"
                        />
                      </div>
                    </div>

                    {/* Next Meeting */}
                    <div className="bg-zinc-800/30 rounded-lg p-3 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 text-[#7C4DFF]" />
                        <span className="text-xs text-zinc-400">الاجتماع القادم</span>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-bold">
                          {bank.nextMeeting.toLocaleDateString('ar-EG')}
                        </div>
                        <div className="text-xs text-zinc-600">{getDaysUntil(bank.nextMeeting)}</div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </motion.div>
            );
          })}
      </div>

      {/* Impact Summary */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mt-4 bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-4"
      >
        <div className="flex items-center gap-2 mb-3">
          <TrendingUp className="w-4 h-4 text-[#F5C518]" />
          <span className="text-sm font-bold">ملخص التأثير على الذهب</span>
        </div>

        <div className="space-y-2 text-xs text-zinc-400">
          <p>
            • البنوك المتساهلة ({banks.filter(b => b.stance === 'dovish').length}): 
            <span className="text-[#00E676] font-bold"> إيجابي للذهب</span> (خفض الفائدة يضعف العملة)
          </p>
          <p>
            • البنوك المتشددة ({banks.filter(b => b.stance === 'hawkish').length}): 
            <span className="text-[#FF1744] font-bold"> سلبي للذهب</span> (رفع الفائدة يقوي العملة)
          </p>
          <p>
            • البنوك المحايدة ({banks.filter(b => b.stance === 'neutral').length}): 
            <span className="text-[#F5C518] font-bold"> تأثير محدود</span>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
