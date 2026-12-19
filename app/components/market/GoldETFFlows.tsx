import { motion } from 'motion/react';
import { TrendingUp, TrendingDown, DollarSign, Activity, Zap } from 'lucide-react';
import { useState, useEffect } from 'react';

interface ETFData {
  id: string;
  name: string;
  nameAr: string;
  ticker: string;
  aum: number; // Assets Under Management in billions
  dailyFlow: number; // in millions
  weeklyFlow: number;
  monthlyFlow: number;
  holdings: number; // in tons
  expense: number; // expense ratio
  trend: 'inflow' | 'outflow' | 'neutral';
}

export function GoldETFFlows() {
  const [etfs, setETFs] = useState<ETFData[]>([
    {
      id: '1',
      name: 'SPDR Gold Shares',
      nameAr: 'SPDR للذهب',
      ticker: 'GLD',
      aum: 58.4,
      dailyFlow: 127.5,
      weeklyFlow: 842.3,
      monthlyFlow: 2456.7,
      holdings: 912.3,
      expense: 0.4,
      trend: 'inflow',
    },
    {
      id: '2',
      name: 'iShares Gold Trust',
      nameAr: 'iShares للذهب',
      ticker: 'IAU',
      aum: 28.7,
      dailyFlow: 65.2,
      weeklyFlow: 432.1,
      monthlyFlow: 1234.5,
      holdings: 448.2,
      expense: 0.25,
      trend: 'inflow',
    },
    {
      id: '3',
      name: 'Aberdeen Gold ETF',
      nameAr: 'أبردين للذهب',
      ticker: 'SGOL',
      aum: 3.2,
      dailyFlow: -12.4,
      weeklyFlow: -45.6,
      monthlyFlow: 123.4,
      holdings: 49.8,
      expense: 0.17,
      trend: 'outflow',
    },
    {
      id: '4',
      name: 'VanEck Merk Gold',
      nameAr: 'فان إيك للذهب',
      ticker: 'OUNZ',
      aum: 1.8,
      dailyFlow: 8.3,
      weeklyFlow: 34.2,
      monthlyFlow: 89.7,
      holdings: 28.1,
      expense: 0.4,
      trend: 'inflow',
    },
  ]);

  const [selectedPeriod, setSelectedPeriod] = useState<'daily' | 'weekly' | 'monthly'>('daily');

  const getTotalFlow = () => {
    const flows = etfs.map(etf => {
      switch (selectedPeriod) {
        case 'daily':
          return etf.dailyFlow;
        case 'weekly':
          return etf.weeklyFlow;
        case 'monthly':
          return etf.monthlyFlow;
        default:
          return 0;
      }
    });
    return flows.reduce((sum, flow) => sum + flow, 0);
  };

  const getTotalAUM = () => {
    return etfs.reduce((sum, etf) => sum + etf.aum, 0);
  };

  const getTotalHoldings = () => {
    return etfs.reduce((sum, etf) => sum + etf.holdings, 0);
  };

  const getFlowValue = (etf: ETFData) => {
    switch (selectedPeriod) {
      case 'daily':
        return etf.dailyFlow;
      case 'weekly':
        return etf.weeklyFlow;
      case 'monthly':
        return etf.monthlyFlow;
      default:
        return 0;
    }
  };

  const getPeriodLabel = () => {
    switch (selectedPeriod) {
      case 'daily':
        return 'يومي';
      case 'weekly':
        return 'أسبوعي';
      case 'monthly':
        return 'شهري';
      default:
        return '';
    }
  };

  const totalFlow = getTotalFlow();
  const totalAUM = getTotalAUM();
  const totalHoldings = getTotalHoldings();

  useEffect(() => {
    const interval = setInterval(() => {
      setETFs(prev =>
        prev.map(etf => ({
          ...etf,
          dailyFlow: etf.dailyFlow + (Math.random() - 0.5) * 20,
          weeklyFlow: etf.weeklyFlow + (Math.random() - 0.5) * 50,
          monthlyFlow: etf.monthlyFlow + (Math.random() - 0.5) * 100,
          trend: Math.random() > 0.5 ? 'inflow' : 'outflow',
        }))
      );
    }, 8000);

    return () => clearInterval(interval);
  }, []);

  const maxFlow = Math.max(...etfs.map(etf => Math.abs(getFlowValue(etf))));

  return (
    <div>
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <div className="flex-1 h-px bg-zinc-800" />
        <div className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-[#F5C518]" />
          <span className="text-sm font-mono text-zinc-500 tracking-wider">
            تدفقات صناديق الذهب
          </span>
        </div>
        <div className="flex-1 h-px bg-zinc-800" />
      </div>

      {/* Period Selector */}
      <div className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-3 mb-4">
        <div className="flex gap-2">
          <button
            onClick={() => setSelectedPeriod('daily')}
            className={`flex-1 py-2 rounded-lg font-mono text-sm transition-all ${
              selectedPeriod === 'daily'
                ? 'bg-[#F5C518] text-zinc-950 font-bold'
                : 'bg-zinc-800/50 text-zinc-400 hover:bg-zinc-800'
            }`}
          >
            يومي
          </button>
          <button
            onClick={() => setSelectedPeriod('weekly')}
            className={`flex-1 py-2 rounded-lg font-mono text-sm transition-all ${
              selectedPeriod === 'weekly'
                ? 'bg-[#F5C518] text-zinc-950 font-bold'
                : 'bg-zinc-800/50 text-zinc-400 hover:bg-zinc-800'
            }`}
          >
            أسبوعي
          </button>
          <button
            onClick={() => setSelectedPeriod('monthly')}
            className={`flex-1 py-2 rounded-lg font-mono text-sm transition-all ${
              selectedPeriod === 'monthly'
                ? 'bg-[#F5C518] text-zinc-950 font-bold'
                : 'bg-zinc-800/50 text-zinc-400 hover:bg-zinc-800'
            }`}
          >
            شهري
          </button>
        </div>
      </div>

      {/* Total Flow Summary */}
      <div className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-4 mb-4">
        <div className="grid grid-cols-3 gap-3">
          <div className="text-center">
            <div className="text-xs text-zinc-600 mb-1">التدفق الكلي</div>
            <div
              className="font-mono text-xl font-bold"
              style={{ color: totalFlow > 0 ? '#00E676' : '#FF1744' }}
            >
              {totalFlow > 0 ? '+' : ''}${Math.abs(totalFlow).toFixed(1)}M
            </div>
            <div className="text-xs text-zinc-600">{getPeriodLabel()}</div>
          </div>

          <div className="text-center">
            <div className="text-xs text-zinc-600 mb-1">إجمالي الأصول</div>
            <div className="font-mono text-xl font-bold text-[#F5C518]">
              ${totalAUM.toFixed(1)}B
            </div>
            <div className="text-xs text-zinc-600">مليار دولار</div>
          </div>

          <div className="text-center">
            <div className="text-xs text-zinc-600 mb-1">المخزون الكلي</div>
            <div className="font-mono text-xl font-bold text-[#7C4DFF]">
              {totalHoldings.toFixed(1)}t
            </div>
            <div className="text-xs text-zinc-600">طن ذهب</div>
          </div>
        </div>

        {/* Overall Trend Indicator */}
        <div className="mt-3 pt-3 border-t border-zinc-800">
          <div className="flex items-center justify-center gap-2">
            {totalFlow > 0 ? (
              <>
                <TrendingUp className="w-4 h-4 text-[#00E676]" />
                <span className="text-sm font-bold text-[#00E676]">تدفقات داخلة</span>
              </>
            ) : (
              <>
                <TrendingDown className="w-4 h-4 text-[#FF1744]" />
                <span className="text-sm font-bold text-[#FF1744]">تدفقات خارجة</span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* ETF List */}
      <div className="space-y-3">
        {etfs.map((etf, idx) => {
          const flow = getFlowValue(etf);
          const isPositive = flow > 0;
          const flowPercentage = (Math.abs(flow) / maxFlow) * 100;

          return (
            <motion.div
              key={etf.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-4"
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center"
                    style={{
                      backgroundColor: isPositive ? '#00E67615' : '#FF174415',
                    }}
                  >
                    {isPositive ? (
                      <TrendingUp className="w-5 h-5 text-[#00E676]" />
                    ) : (
                      <TrendingDown className="w-5 h-5 text-[#FF1744]" />
                    )}
                  </div>
                  <div>
                    <h3 className="font-bold text-base">{etf.nameAr}</h3>
                    <p className="text-xs text-zinc-600 font-mono">{etf.ticker}</p>
                  </div>
                </div>

                <div className="text-right">
                  <div
                    className="font-mono text-lg font-bold"
                    style={{ color: isPositive ? '#00E676' : '#FF1744' }}
                  >
                    {isPositive ? '+' : ''}${Math.abs(flow).toFixed(1)}M
                  </div>
                  <div className="text-xs text-zinc-600">{getPeriodLabel()}</div>
                </div>
              </div>

              {/* Flow Bar */}
              <div className="mb-3">
                <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${flowPercentage}%` }}
                    transition={{ duration: 1, delay: idx * 0.1 }}
                    className="h-full rounded-full"
                    style={{
                      backgroundColor: isPositive ? '#00E676' : '#FF1744',
                    }}
                  />
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-3 gap-2">
                <div className="bg-zinc-800/30 rounded-lg p-2">
                  <div className="text-xs text-zinc-600 mb-1">الأصول</div>
                  <div className="font-mono text-sm font-bold">
                    ${etf.aum.toFixed(1)}B
                  </div>
                </div>

                <div className="bg-zinc-800/30 rounded-lg p-2">
                  <div className="text-xs text-zinc-600 mb-1">المخزون</div>
                  <div className="font-mono text-sm font-bold text-[#F5C518]">
                    {etf.holdings.toFixed(1)}t
                  </div>
                </div>

                <div className="bg-zinc-800/30 rounded-lg p-2">
                  <div className="text-xs text-zinc-600 mb-1">الرسوم</div>
                  <div className="font-mono text-sm font-bold text-[#7C4DFF]">
                    {etf.expense}%
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Market Impact */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mt-4 bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-4"
      >
        <div className="flex items-center gap-2 mb-3">
          <Zap className="w-4 h-4 text-[#F5C518]" />
          <span className="text-sm font-bold">تأثير التدفقات على السعر</span>
        </div>

        <div className="space-y-2 text-xs text-zinc-400">
          <div className="flex items-start gap-2">
            <TrendingUp className="w-4 h-4 text-[#00E676] flex-shrink-0 mt-0.5" />
            <p>
              <span className="text-[#00E676] font-bold">التدفقات الداخلة</span> تزيد الطلب على
              الذهب المادي وتدعم ارتفاع الأسعار
            </p>
          </div>
          <div className="flex items-start gap-2">
            <TrendingDown className="w-4 h-4 text-[#FF1744] flex-shrink-0 mt-0.5" />
            <p>
              <span className="text-[#FF1744] font-bold">التدفقات الخارجة</span> تعني بيع الذهب
              وتضغط على الأسعار للأسفل
            </p>
          </div>
          <div className="flex items-start gap-2">
            <DollarSign className="w-4 h-4 text-[#F5C518] flex-shrink-0 mt-0.5" />
            <p>
              صناديق GLD وIAU تمثل <span className="text-[#F5C518] font-bold">95%</span> من
              السوق ولها تأثير كبير على السعر
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
