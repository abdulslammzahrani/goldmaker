import { motion } from 'motion/react';
import { Globe, TrendingUp, TrendingDown, AlertCircle } from 'lucide-react';
import { useState, useEffect } from 'react';
import { fetchIMFGoldReserves, CentralBankData } from '../../services/InstitutionalDataService';

interface CentralBank {
  country: string;
  flag: string;
  tons: number;
  change: number;
  trend: 'ACCUMULATING' | 'SELLING' | 'NEUTRAL';
  quarter: string;
  position: { x: number; y: number }; // موقع على الخريطة
}

// Default positions for countries (used when real data is available)
const COUNTRY_POSITIONS: Record<string, { x: number; y: number }> = {
  'الصين': { x: 75, y: 35 },
  'بولندا': { x: 48, y: 28 },
  'تركيا': { x: 52, y: 36 },
  'الهند': { x: 72, y: 42 },
  'سنغافورة': { x: 78, y: 52 },
  'روسيا': { x: 65, y: 25 },
};

export function SovereignHeatmap() {
  const [centralBanks, setCentralBanks] = useState<CentralBank[]>([]);
  const [selectedCountry, setSelectedCountry] = useState<CentralBank | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Fetch real data on mount
  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        const data = await fetchIMFGoldReserves();
        
        if (data && data.length > 0) {
          // Transform API data to component format
          const transformed = data.map((bank, idx) => ({
            country: bank.country,
            flag: bank.flag,
            tons: bank.tons,
            change: bank.changePercent,
            trend: bank.trend,
            quarter: bank.quarter,
            position: COUNTRY_POSITIONS[bank.country] || { x: 50, y: 50 },
          }));
          
          setCentralBanks(transformed);
          setSelectedCountry(transformed[0]);
        } else {
          // No data available
          setCentralBanks([]);
          setSelectedCountry(null);
        }
      } catch (error) {
        console.error('Error loading central bank data:', error);
        setCentralBanks([]);
        setSelectedCountry(null);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, []);

  const topBuyer = centralBanks.filter(b => b.trend === 'ACCUMULATING').sort(
    (a, b) => b.tons - a.tons
  )[0];

  if (centralBanks.length === 0) {
    return (
      <div className="pb-6">
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-gradient-to-br from-[#F5C518] to-[#F5C518]/60 rounded-lg flex items-center justify-center">
              <Globe className="w-6 h-6 text-zinc-950" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">خريطة البنوك المركزية</h2>
              <p className="text-sm text-zinc-500">تدفقات الذهب السيادية العالمية</p>
            </div>
          </div>
        </div>
        <div className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-12 text-center">
          <Globe className="w-12 h-12 mx-auto mb-4 text-zinc-600 opacity-50" />
          <p className="text-zinc-400 mb-2">لا توجد بيانات متاحة</p>
          <p className="text-xs text-zinc-600">يرجى التأكد من توفر بيانات البنوك المركزية من IMF</p>
        </div>
      </div>
    );
  }

  return (
    <div className="pb-6">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 bg-gradient-to-br from-[#F5C518] to-[#F5C518]/60 rounded-lg flex items-center justify-center">
            <Globe className="w-6 h-6 text-zinc-950" />
          </div>
          <div>
            <h2 className="text-2xl font-bold">خريطة البنوك المركزية</h2>
            <p className="text-sm text-zinc-500">تدفقات الذهب السيادية العالمية</p>
          </div>
        </div>
      </div>

      {/* Top Buyer Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative bg-gradient-to-br from-[#00E676]/20 to-[#00E676]/10 border-2 border-[#00E676]/30 rounded-lg p-4 mb-6 overflow-hidden"
      >
        {/* Pulse Animation */}
        <motion.div
          className="absolute -top-10 -right-10 w-32 h-32 bg-[#00E676]/20 rounded-full blur-3xl"
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.6, 0.3],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
          }}
        />

        <div className="relative z-10">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-[#00E676]" />
              <span className="text-xs text-[#00E676] font-bold uppercase tracking-wider">
                أكبر مشتري
              </span>
            </div>
            <span className="text-xs text-zinc-500 font-mono">{topBuyer.quarter}</span>
          </div>

          <div className="flex items-center gap-3 mb-3">
            <span className="text-4xl">{topBuyer.flag}</span>
            <div>
              <div className="text-2xl font-bold">{topBuyer.country}</div>
              <div className="text-sm text-zinc-400">البنك المركزي</div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div>
              <div className="text-xs text-zinc-500 mb-1">الكمية</div>
              <div className="font-mono text-xl font-bold text-[#00E676]">
                +{topBuyer.tons} طن
              </div>
            </div>
            <div>
              <div className="text-xs text-zinc-500 mb-1">النمو</div>
              <div className="font-mono text-xl font-bold text-[#00E676]">
                +{topBuyer.change.toFixed(1)}%
              </div>
            </div>
            <div className="flex-1 text-left">
              <div
                className="inline-flex px-3 py-1.5 rounded-lg text-sm font-bold"
                style={{
                  backgroundColor: '#00E67620',
                  color: '#00E676',
                }}
              >
                {topBuyer.trend === 'ACCUMULATING' && 'تراكم مستمر'}
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* World Map Visualization */}
      <div className="relative bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-6 mb-6 overflow-hidden">
        {/* Simple World Map Background */}
        <div className="relative w-full h-64 bg-zinc-950/50 rounded-lg border border-zinc-800/50 overflow-hidden">
          {/* Grid Background */}
          <div
            className="absolute inset-0 opacity-10"
            style={{
              backgroundImage:
                'linear-gradient(to right, #52525b 1px, transparent 1px), linear-gradient(to bottom, #52525b 1px, transparent 1px)',
              backgroundSize: '20px 20px',
            }}
          />

          {/* Continents Outlines (Simplified) */}
          <svg
            className="absolute inset-0 w-full h-full opacity-20"
            viewBox="0 0 100 60"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* أوروبا */}
            <path
              d="M 45 25 L 50 24 L 52 26 L 50 28 L 48 27 Z"
              fill="none"
              stroke="#52525b"
              strokeWidth="0.3"
            />
            {/* آسيا */}
            <path
              d="M 60 20 L 80 22 L 85 35 L 80 45 L 65 42 L 60 35 Z"
              fill="none"
              stroke="#52525b"
              strokeWidth="0.3"
            />
            {/* أفريقيا */}
            <path
              d="M 48 35 L 52 34 L 55 45 L 50 52 L 45 50 L 46 40 Z"
              fill="none"
              stroke="#52525b"
              strokeWidth="0.3"
            />
            {/* أمريكا */}
            <path
              d="M 15 25 L 25 23 L 28 35 L 22 48 L 15 45 L 12 35 Z"
              fill="none"
              stroke="#52525b"
              strokeWidth="0.3"
            />
          </svg>

          {/* Country Markers */}
          {centralBanks.map((bank, idx) => {
            const isActive = selectedCountry?.country === bank.country;
            const isBuying = bank.trend === 'ACCUMULATING';

            return (
              <motion.div
                key={bank.country}
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.1 }}
                className="absolute cursor-pointer group"
                style={{
                  left: `${bank.position.x}%`,
                  top: `${bank.position.y}%`,
                  transform: 'translate(-50%, -50%)',
                }}
                onClick={() => setSelectedCountry(bank)}
              >
                {/* Pulse Ring */}
                {isBuying && (
                  <motion.div
                    className="absolute inset-0 rounded-full border-2"
                    style={{
                      borderColor: isBuying ? '#00E676' : '#FF1744',
                    }}
                    animate={{
                      scale: [1, 2, 2.5],
                      opacity: [0.6, 0.3, 0],
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      delay: idx * 0.3,
                    }}
                  />
                )}

                {/* Marker Dot */}
                <div
                  className={`w-4 h-4 rounded-full transition-all ${
                    isActive ? 'scale-125' : 'group-hover:scale-110'
                  }`}
                  style={{
                    backgroundColor: isBuying ? '#00E676' : '#FF1744',
                    boxShadow: `0 0 20px ${isBuying ? '#00E676' : '#FF1744'}80`,
                  }}
                />

                {/* Tooltip */}
                <div className="absolute bottom-6 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
                  <div className="bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 shadow-xl">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-lg">{bank.flag}</span>
                      <span className="text-sm font-bold">{bank.country}</span>
                    </div>
                    <div className="text-xs font-mono text-[#00E676]">
                      {bank.tons > 0 ? '+' : ''}
                      {bank.tons} طن
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Banks List */}
      <div className="space-y-3">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-bold text-zinc-400">جميع البنوك المركزية</span>
          <div className="flex items-center gap-2 text-xs text-zinc-500">
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-[#00E676] rounded-full" />
              <span>شراء</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-[#FF1744] rounded-full" />
              <span>بيع</span>
            </div>
          </div>
        </div>

        {centralBanks.sort((a, b) => Math.abs(b.tons) - Math.abs(a.tons)).map((bank, idx) => {
          const isBuying = bank.trend === 'ACCUMULATING';

          return (
            <motion.div
              key={bank.country}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.05 }}
              className={`bg-zinc-900/50 backdrop-blur-md border rounded-lg p-4 hover:border-zinc-700 transition-all cursor-pointer ${
                selectedCountry?.country === bank.country
                  ? isBuying
                    ? 'border-[#00E676]/50'
                    : 'border-[#FF1744]/50'
                  : 'border-zinc-800'
              }`}
              onClick={() => setSelectedCountry(bank)}
            >
              <div className="flex items-center justify-between">
                {/* Country Info */}
                <div className="flex items-center gap-3 flex-1">
                  <span className="text-3xl">{bank.flag}</span>
                  <div>
                    <div className="font-bold text-white mb-1">{bank.country}</div>
                    <div className="text-xs text-zinc-500 font-mono">{bank.quarter}</div>
                  </div>
                </div>

                {/* Stats */}
                <div className="text-left">
                  <div
                    className="font-mono text-lg font-bold mb-1"
                    style={{
                      color: isBuying ? '#00E676' : '#FF1744',
                    }}
                  >
                    {bank.tons > 0 ? '+' : ''}
                    {bank.tons} طن
                  </div>
                  <div className="flex items-center gap-2">
                    {isBuying ? (
                      <TrendingUp className="w-4 h-4 text-[#00E676]" />
                    ) : (
                      <TrendingDown className="w-4 h-4 text-[#FF1744]" />
                    )}
                    <span
                      className="text-xs font-mono font-bold"
                      style={{
                        color: isBuying ? '#00E676' : '#FF1744',
                      }}
                    >
                      {bank.change > 0 ? '+' : ''}
                      {bank.change.toFixed(1)}%
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Info Note */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="mt-6 bg-zinc-900/30 border border-zinc-800 rounded-lg p-4"
      >
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-[#F5C518] flex-shrink-0 mt-0.5" />
          <div className="text-xs text-zinc-400 leading-relaxed">
            <strong className="text-white">ملاحظة:</strong> البيانات من التقارير الرسمية للبنوك
            المركزية (IMF, World Gold Council). التحديثات ربع سنوية.
          </div>
        </div>
      </motion.div>
    </div>
  );
}