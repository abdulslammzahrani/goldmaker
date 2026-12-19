import { motion } from 'motion/react';
import { GitCompareArrows, TrendingUp, TrendingDown } from 'lucide-react';
import { useState, useEffect } from 'react';

interface CorrelationData {
  asset1: string;
  asset1Ar: string;
  asset2: string;
  asset2Ar: string;
  correlation: number;
  strength: 'strong' | 'moderate' | 'weak';
}

export function CorrelationMatrix() {
  const assets = [
    { symbol: 'XAU', nameAr: 'الذهب', color: '#F5C518' },
    { symbol: 'DXY', nameAr: 'الدولار', color: '#00E676' },
    { symbol: 'SPX', nameAr: 'S&P 500', color: '#7C4DFF' },
    { symbol: 'BTC', nameAr: 'بتكوين', color: '#FF9800' },
    { symbol: 'OIL', nameAr: 'النفط', color: '#FF1744' },
    { symbol: 'BONDS', nameAr: 'السندات', color: '#00BCD4' },
  ];

  const [correlations, setCorrelations] = useState<number[][]>([
    [1.0, -0.87, 0.42, 0.56, 0.73, -0.34],
    [-0.87, 1.0, -0.52, -0.48, -0.61, 0.45],
    [0.42, -0.52, 1.0, 0.68, 0.38, -0.28],
    [0.56, -0.48, 0.68, 1.0, 0.41, -0.19],
    [0.73, -0.61, 0.38, 0.41, 1.0, -0.31],
    [-0.34, 0.45, -0.28, -0.19, -0.31, 1.0],
  ]);

  const [topCorrelations, setTopCorrelations] = useState<CorrelationData[]>([]);

  useEffect(() => {
    // Calculate top correlations
    const correlationPairs: CorrelationData[] = [];

    for (let i = 0; i < assets.length; i++) {
      for (let j = i + 1; j < assets.length; j++) {
        const corr = correlations[i][j];
        const absCorr = Math.abs(corr);
        let strength: 'strong' | 'moderate' | 'weak' = 'weak';

        if (absCorr > 0.7) strength = 'strong';
        else if (absCorr > 0.4) strength = 'moderate';

        correlationPairs.push({
          asset1: assets[i].symbol,
          asset1Ar: assets[i].nameAr,
          asset2: assets[j].symbol,
          asset2Ar: assets[j].nameAr,
          correlation: corr,
          strength,
        });
      }
    }

    // Sort by absolute correlation
    correlationPairs.sort((a, b) => Math.abs(b.correlation) - Math.abs(a.correlation));
    setTopCorrelations(correlationPairs.slice(0, 6));

    // Simulate updates
    const interval = setInterval(() => {
      setCorrelations(prev =>
        prev.map((row, i) =>
          row.map((val, j) => {
            if (i === j) return 1.0;
            const change = (Math.random() - 0.5) * 0.1;
            return Math.max(-1, Math.min(1, val + change));
          })
        )
      );
    }, 8000);

    return () => clearInterval(interval);
  }, [correlations]);

  const getCorrelationColor = (correlation: number) => {
    const abs = Math.abs(correlation);
    if (abs > 0.7) return correlation > 0 ? '#00E676' : '#FF1744';
    if (abs > 0.4) return correlation > 0 ? '#F5C518' : '#FF9800';
    return '#7C4DFF';
  };

  const getCorrelationLabel = (correlation: number) => {
    const abs = Math.abs(correlation);
    const type = correlation > 0 ? 'طردي' : 'عكسي';

    if (abs > 0.7) return `${type} قوي`;
    if (abs > 0.4) return `${type} متوسط`;
    return `${type} ضعيف`;
  };

  const getStrengthLabel = (strength: string) => {
    switch (strength) {
      case 'strong':
        return 'قوي';
      case 'moderate':
        return 'متوسط';
      case 'weak':
        return 'ضعيف';
      default:
        return '';
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <div className="flex-1 h-px bg-zinc-800" />
        <div className="flex items-center gap-2">
          <GitCompareArrows className="w-5 h-5 text-[#7C4DFF]" />
          <span className="text-sm font-mono text-zinc-500 tracking-wider">
            مصفوفة الارتباطات
          </span>
        </div>
        <div className="flex-1 h-px bg-zinc-800" />
      </div>

      {/* Correlation Matrix Grid */}
      <div className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-4 mb-4 overflow-x-auto">
        <div className="min-w-max">
          {/* Header Row */}
          <div className="flex gap-1 mb-1">
            <div className="w-16" /> {/* Empty corner */}
            {assets.map(asset => (
              <div
                key={asset.symbol}
                className="w-16 h-16 flex flex-col items-center justify-center"
              >
                <div className="text-xs font-mono font-bold" style={{ color: asset.color }}>
                  {asset.symbol}
                </div>
                <div className="text-xs text-zinc-600">{asset.nameAr}</div>
              </div>
            ))}
          </div>

          {/* Matrix Rows */}
          {assets.map((asset1, i) => (
            <div key={asset1.symbol} className="flex gap-1 mb-1">
              {/* Row Label */}
              <div className="w-16 h-16 flex flex-col items-center justify-center">
                <div className="text-xs font-mono font-bold" style={{ color: asset1.color }}>
                  {asset1.symbol}
                </div>
                <div className="text-xs text-zinc-600">{asset1.nameAr}</div>
              </div>

              {/* Correlation Cells */}
              {assets.map((asset2, j) => {
                const correlation = correlations[i][j];
                const isDiagonal = i === j;
                const bgColor = isDiagonal
                  ? '#7C4DFF'
                  : getCorrelationColor(correlation);
                const opacity = isDiagonal ? 0.3 : Math.abs(correlation) * 0.8;

                return (
                  <motion.div
                    key={`${asset1.symbol}-${asset2.symbol}`}
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: (i + j) * 0.02 }}
                    className="w-16 h-16 rounded-lg flex items-center justify-center relative overflow-hidden"
                    style={{
                      backgroundColor: `${bgColor}${Math.floor(opacity * 255)
                        .toString(16)
                        .padStart(2, '0')}`,
                      border: `1px solid ${bgColor}40`,
                    }}
                  >
                    <div className="font-mono text-xs font-bold text-white relative z-10">
                      {correlation.toFixed(2)}
                    </div>

                    {/* Scanline effect */}
                    <div
                      className="absolute inset-0 opacity-20"
                      style={{
                        backgroundImage:
                          'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.1) 2px, rgba(255,255,255,0.1) 4px)',
                      }}
                    />
                  </motion.div>
                );
              })}
            </div>
          ))}
        </div>

        {/* Legend */}
        <div className="mt-4 pt-4 border-t border-zinc-800 flex items-center justify-center gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-[#00E676]" />
            <span className="text-xs text-zinc-500">ارتباط طردي قوي</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-[#FF1744]" />
            <span className="text-xs text-zinc-500">ارتباط عكسي قوي</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-[#7C4DFF]" />
            <span className="text-xs text-zinc-500">ارتباط ضعيف</span>
          </div>
        </div>
      </div>

      {/* Top Correlations */}
      <div className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-4">
        <div className="text-sm font-bold mb-3">أقوى الارتباطات</div>

        <div className="space-y-2">
          {topCorrelations.map((corr, idx) => {
            const isPositive = corr.correlation > 0;
            const color = getCorrelationColor(corr.correlation);

            return (
              <motion.div
                key={`${corr.asset1}-${corr.asset2}`}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="bg-zinc-800/30 rounded-lg p-3"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    {isPositive ? (
                      <TrendingUp className="w-4 h-4" style={{ color }} />
                    ) : (
                      <TrendingDown className="w-4 h-4" style={{ color }} />
                    )}
                    <div>
                      <div className="text-sm font-bold">
                        {corr.asset1Ar} × {corr.asset2Ar}
                      </div>
                      <div className="text-xs text-zinc-600 font-mono">
                        {corr.asset1} / {corr.asset2}
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="font-mono text-sm font-bold" style={{ color }}>
                      {(corr.correlation * 100).toFixed(0)}%
                    </div>
                    <div className="text-xs text-zinc-600">
                      {getCorrelationLabel(corr.correlation)}
                    </div>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="h-1 bg-zinc-700 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.abs(corr.correlation) * 100}%` }}
                    transition={{ duration: 1, delay: idx * 0.1 }}
                    className="h-full rounded-full"
                    style={{ backgroundColor: color }}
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
