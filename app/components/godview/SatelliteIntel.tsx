import { motion } from 'motion/react';
import { Satellite, TrendingDown, AlertTriangle } from 'lucide-react';

interface MineActivity {
  location: string;
  truckCount: number;
  trend: 'up' | 'down';
  severity: 'low' | 'medium' | 'high';
}

const mineData: MineActivity[] = [
  { location: 'جنوب أفريقيا - ويتواترسراند', truckCount: 23, trend: 'down', severity: 'high' },
  { location: 'روسيا - أولمبيادا', truckCount: 45, trend: 'down', severity: 'medium' },
  { location: 'أستراليا - سوبر بيت', truckCount: 67, trend: 'up', severity: 'low' },
  { location: 'الولايات المتحدة - كارلين', truckCount: 12, trend: 'down', severity: 'high' },
];

export function SatelliteIntel() {
  return (
    <div className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="font-bold text-white tracking-tight mb-1">
            مراقبة المناجم عبر الأقمار الصناعية
          </h3>
          <p className="text-xs text-zinc-500 font-mono">
            تحليل سلسلة التوريد في الوقت الفعلي
          </p>
        </div>
        <Satellite className="w-5 h-5 text-[#7C4DFF]" />
      </div>

      {/* Alert Banner */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="bg-[#FF1744]/10 border border-[#FF1744]/30 rounded-md p-3 mb-4 flex items-start gap-3"
      >
        <AlertTriangle className="w-4 h-4 text-[#FF1744] flex-shrink-0 mt-0.5" />
        <div className="flex-1">
          <p className="text-xs text-zinc-300 leading-relaxed">
            <span className="font-bold text-[#FF1744]">تم اكتشاف صدمة في العرض:</span> المناجم الرئيسية تظهر انخفاضًا بنسبة 34% في نشاط الشاحنات. تباطؤ إنتاج الذهب وشيك.
          </p>
        </div>
      </motion.div>

      {/* Mine Activity Grid */}
      <div className="space-y-3">
        {mineData.map((mine, idx) => {
          const severityColors = {
            low: '#00E676',
            medium: '#F5C518',
            high: '#FF1744'
          };
          const color = severityColors[mine.severity];

          return (
            <motion.div
              key={mine.location}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="bg-zinc-950/50 rounded-md p-4 border border-zinc-800/50"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <h4 className="text-sm font-bold text-white mb-1">
                    {mine.location}
                  </h4>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-zinc-500 font-mono">
                      نشاط الشاحنات
                    </span>
                    {mine.trend === 'down' && (
                      <TrendingDown className="w-3 h-3 text-[#FF1744]" />
                    )}
                  </div>
                </div>
                <div 
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: color }}
                />
              </div>

              <div className="flex items-end justify-between">
                <div>
                  <div className="font-mono text-2xl font-bold" style={{ color }}>
                    {mine.truckCount}
                  </div>
                  <div className="text-xs text-zinc-600 font-mono">
                    مركبة/ساعة
                  </div>
                </div>

                {/* Mini Bar Chart */}
                <div className="flex items-end gap-1 h-12">
                  {[0.6, 0.8, 0.5, 0.7, 0.4, 0.3].map((height, i) => (
                    <div
                      key={i}
                      className="w-2 rounded-sm transition-all"
                      style={{
                        height: `${height * 100}%`,
                        backgroundColor: i < 3 ? '#F5C518' : color,
                        opacity: i < 3 ? 0.3 : 1
                      }}
                    />
                  ))}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Summary */}
      <div className="mt-4 pt-4 border-t border-zinc-800">
        <div className="flex items-center justify-between">
          <span className="text-xs text-zinc-500 font-mono">
            توقعات الإنتاج العالمي
          </span>
          <span className="text-sm font-mono font-bold text-[#FF1744]">
            ↓ 34% سعة
          </span>
        </div>
      </div>
    </div>
  );
}