import { motion } from 'motion/react';
import { Calendar, TrendingUp, TrendingDown, AlertCircle, Clock, Flame } from 'lucide-react';
import { useState } from 'react';
import { EconomicCalendar } from './market/EconomicCalendar';

export function CalendarScreen() {
  return (
    <div className="pb-24">
      {/* Header */}
      <div className="px-4 py-5 border-b border-zinc-800 bg-gradient-to-b from-zinc-950 to-transparent">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-gradient-to-br from-[#F5C518] to-[#F5C518]/60 rounded-lg flex items-center justify-center">
              <Calendar className="w-6 h-6 text-zinc-950" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">التقويم الاقتصادي</h1>
              <p className="text-sm text-zinc-500 font-mono">Economic Calendar</p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Calendar Content */}
      <div className="px-4 py-5">
        <EconomicCalendar />
      </div>
    </div>
  );
}
















