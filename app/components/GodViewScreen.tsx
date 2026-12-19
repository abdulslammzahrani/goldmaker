import { CongressCard } from './godview/CongressCard';
import { FlightRadar } from './godview/FlightRadar';
import { SatelliteIntel } from './godview/SatelliteIntel';
import { DarkPoolData } from './godview/DarkPoolData';
import { WhaleAlerts } from './godview/WhaleAlerts';
import { TechnicalIndicators } from './TechnicalIndicators';
import { TimeframeSelector } from './TimeframeSelector';
import { motion } from 'motion/react';
import { Shield, Lock, Eye, TrendingUp } from 'lucide-react';
import { useState } from 'react';

const congressTrades = [
  {
    name: 'Nancy Pelosi',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=100&h=100&fit=crop',
    action: 'بيع' as const,
    sector: 'تقنية',
    amount: '$2.3M',
    date: 'منذ يومين',
    insight: 'تصفية كبيرة للتقنية وسط مخاوف تنظيم الذكاء الاصطناعي. يشير النمط التاريخي إلى تناوب القطاع إلى الملاذات الآمنة.',
    probability: 87
  },
  {
    name: 'Josh Gottheimer',
    avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=100&h=100&fit=crop',
    action: 'شراء' as const,
    sector: 'دفاع',
    amount: '$890K',
    date: 'منذ يوم',
    insight: 'تراكم لمقاولي الدفاع. تشير الاستخبارات إلى إعلان وشيك عن تخصيص الميزانية.',
    probability: 72
  },
  {
    name: 'Dan Crenshaw',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop',
    action: 'شراء' as const,
    sector: 'طاقة',
    amount: '$1.2M',
    date: 'منذ 3 أيام',
    insight: 'إشارات احتياطي البترول الاستراتيجي لقيود محتملة في العرض قريباً.',
    probability: 65
  }
];

export function GodViewScreen() {
  const [timeframe, setTimeframe] = useState('1D');

  return (
    <div className="pb-24">
      {/* Header */}
      <div className="px-4 py-5 border-b border-zinc-800 bg-gradient-to-b from-zinc-950 to-transparent">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3 mb-2"
        >
          <div className="relative">
            <Shield className="w-6 h-6 text-[#7C4DFF]" />
            <motion.div
              className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-[#7C4DFF] rounded-full"
              animate={{
                scale: [1, 1.4, 1],
                opacity: [0.6, 1, 0.6],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
              }}
            />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">
            نظرة إلهية
          </h1>
        </motion.div>
        <p className="text-sm text-zinc-500 flex items-center gap-2">
          <Lock className="w-3 h-3" />
          <span className="font-mono">الوصول إلى الاستخبارات السرية</span>
        </p>
      </div>

      {/* Auto Layout Wrap Container */}
      <div className="px-4 py-5">
        <div className="flex flex-wrap gap-4">
          
          {/* Congress Watch Section */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex-1 min-w-[300px] max-w-full lg:max-w-[calc(50%-0.5rem)] bg-zinc-900/50 rounded-xl p-4 border border-zinc-800/50"
          >
            <div className="flex items-center justify-between mb-3">
              <div>
                <h2 className="text-lg font-bold tracking-tight mb-1">
                  مراقبة الكونجرس
                </h2>
                <p className="text-xs text-zinc-500 font-mono">
                  أنماط التداول من الداخل
                </p>
              </div>
              <motion.div
                animate={{
                  rotate: [0, 360],
                }}
                transition={{
                  duration: 20,
                  repeat: Infinity,
                  ease: "linear"
                }}
              >
                <div className="w-8 h-8 rounded-full border-2 border-[#7C4DFF] border-t-transparent" />
              </motion.div>
            </div>

            <div className="space-y-3">
              {congressTrades.map((trade, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                >
                  <CongressCard trade={trade} />
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Flight Radar Section */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="flex-1 min-w-[300px] max-w-full lg:max-w-[calc(50%-0.5rem)] bg-zinc-900/50 rounded-xl p-4 border border-zinc-800/50"
          >
            <div className="mb-3">
              <h2 className="text-lg font-bold tracking-tight mb-1">
                رادار الطائرات الخفية
              </h2>
              <p className="text-xs text-zinc-500 font-mono">
                الحركات العسكرية والدبلوماسية
              </p>
            </div>

            <FlightRadar />
          </motion.div>

          {/* Satellite Intel Section */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex-1 min-w-[300px] max-w-full lg:max-w-[calc(50%-0.5rem)] bg-zinc-900/50 rounded-xl p-4 border border-zinc-800/50"
          >
            <div className="mb-3">
              <h2 className="text-lg font-bold tracking-tight mb-1">
                استخبارات الأقمار الصناعية
              </h2>
              <p className="text-xs text-zinc-500 font-mono">
                مراقبة مناجم الذهب العالمية
              </p>
            </div>

            <SatelliteIntel />
          </motion.div>

          {/* Dark Pool Data Section */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex-1 min-w-[300px] max-w-full lg:max-w-[calc(50%-0.5rem)] bg-zinc-900/50 rounded-xl p-4 border border-zinc-800/50"
          >
            <div className="mb-3">
              <h2 className="text-lg font-bold tracking-tight mb-1">
                بيانات البول المظلم
              </h2>
              <p className="text-xs text-zinc-500 font-mono">
                نشاطات التداول غير مرئية
              </p>
            </div>

            <DarkPoolData />
          </motion.div>

          {/* Whale Alerts Section */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="flex-1 min-w-[300px] max-w-full lg:max-w-[calc(50%-0.5rem)] bg-zinc-900/50 rounded-xl p-4 border border-zinc-800/50"
          >
            <div className="mb-3">
              <h2 className="text-lg font-bold tracking-tight mb-1">
                تنبيهات الحيتان
              </h2>
              <p className="text-xs text-zinc-500 font-mono">
                عمليات تداول كبيرة
              </p>
            </div>

            <WhaleAlerts />
          </motion.div>

          {/* Technical Indicators Section */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="flex-1 min-w-[300px] max-w-full lg:max-w-[calc(50%-0.5rem)] bg-zinc-900/50 rounded-xl p-4 border border-zinc-800/50"
          >
            <div className="mb-3">
              <h2 className="text-lg font-bold tracking-tight mb-1">
                مؤشرات تقنية
              </h2>
              <p className="text-xs text-zinc-500 font-mono">
                تحليلات الأسواق
              </p>
            </div>

            <div className="mb-4">
              <TimeframeSelector onTimeframeChange={setTimeframe} />
            </div>
            <TechnicalIndicators />
          </motion.div>

        </div>
      </div>

      {/* Warning Footer */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="mx-4 mb-4 bg-[#7C4DFF]/10 border border-[#7C4DFF]/30 rounded-xl p-4"
      >
        <div className="flex items-start gap-3">
          <Lock className="w-4 h-4 text-[#7C4DFF] flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-xs text-zinc-400 leading-relaxed">
              <span className="font-bold text-[#7C4DFF]">إخلاء مسؤولية:</span> يتم تجميع هذه الاستخبارات من مصادر عامة وشبه عامة. للاستخدام لأغراض إعلامية فقط. ليست نصيحة مالية.
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}