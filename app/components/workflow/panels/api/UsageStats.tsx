/**
 * Usage Stats Component
 * إحصائيات الاستخدام
 */

import React from 'react';
import { motion } from 'framer-motion';
import * as Icons from 'lucide-react';
import { UsageSummary, DailyUsage } from '../../../../services/api/APIUsageTracker';

interface UsageStatsProps {
  summary: UsageSummary;
  dailyUsage: DailyUsage[];
  isRTL?: boolean;
}

const StatCard: React.FC<{
  icon: React.ReactNode;
  label: string;
  value: string | number;
  subValue?: string;
  color: string;
  isRTL?: boolean;
}> = ({ icon, label, value, subValue, color, isRTL }) => (
  <div className={`bg-slate-800/50 rounded-lg p-4 ${isRTL ? 'text-right' : ''}`}>
    <div className={`flex items-center gap-2 mb-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
      <div className={`p-1.5 rounded-lg ${color}`}>{icon}</div>
      <span className="text-sm text-slate-400">{label}</span>
    </div>
    <div className="text-2xl font-bold text-white">{value}</div>
    {subValue && <div className="text-xs text-slate-500 mt-1">{subValue}</div>}
  </div>
);

export const UsageStats: React.FC<UsageStatsProps> = ({
  summary,
  dailyUsage,
  isRTL = true,
}) => {
  const maxDailyRequests = Math.max(...dailyUsage.map(d => d.requests), 1);

  return (
    <div className="space-y-4">
      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3">
        <StatCard
          icon={<Icons.Send className="w-4 h-4 text-blue-400" />}
          label={isRTL ? 'الطلبات اليوم' : 'Requests Today'}
          value={summary.requestsToday.toLocaleString()}
          color="bg-blue-500/10"
          isRTL={isRTL}
        />
        <StatCard
          icon={<Icons.Calendar className="w-4 h-4 text-purple-400" />}
          label={isRTL ? 'هذا الشهر' : 'This Month'}
          value={summary.requestsThisMonth.toLocaleString()}
          color="bg-purple-500/10"
          isRTL={isRTL}
        />
        <StatCard
          icon={<Icons.CheckCircle2 className="w-4 h-4 text-emerald-400" />}
          label={isRTL ? 'نسبة النجاح' : 'Success Rate'}
          value={`${summary.successRate.toFixed(1)}%`}
          color="bg-emerald-500/10"
          isRTL={isRTL}
        />
        <StatCard
          icon={<Icons.DollarSign className="w-4 h-4 text-amber-400" />}
          label={isRTL ? 'التكلفة' : 'Cost'}
          value={`$${summary.totalCost.toFixed(2)}`}
          subValue={isRTL ? 'التكلفة التقديرية' : 'Estimated'}
          color="bg-amber-500/10"
          isRTL={isRTL}
        />
      </div>

      {/* Mini Chart */}
      <div className="bg-slate-800/50 rounded-lg p-4">
        <div className={`flex items-center justify-between mb-3 ${isRTL ? 'flex-row-reverse' : ''}`}>
          <span className="text-sm text-slate-400">
            {isRTL ? 'آخر 7 أيام' : 'Last 7 Days'}
          </span>
          <span className="text-xs text-slate-500">
            {isRTL ? 'الطلبات' : 'Requests'}
          </span>
        </div>
        
        <div className={`flex items-end gap-1 h-24 ${isRTL ? 'flex-row-reverse' : ''}`}>
          {dailyUsage.slice(-7).map((day, i) => (
            <motion.div
              key={day.date}
              initial={{ height: 0 }}
              animate={{ height: `${(day.requests / maxDailyRequests) * 100}%` }}
              transition={{ delay: i * 0.05 }}
              className="flex-1 bg-gradient-to-t from-amber-500/50 to-amber-500/20 rounded-t-sm min-h-[4px] relative group"
            >
              <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-700 px-2 py-1 rounded text-xs text-white opacity-0 group-hover:opacity-100 transition whitespace-nowrap pointer-events-none z-10">
                {day.requests} {isRTL ? 'طلب' : 'req'}
              </div>
            </motion.div>
          ))}
        </div>

        <div className={`flex justify-between mt-2 text-xs text-slate-500 ${isRTL ? 'flex-row-reverse' : ''}`}>
          {dailyUsage.slice(-7).map((day) => (
            <span key={day.date} className="flex-1 text-center">
              {new Date(day.date).toLocaleDateString(isRTL ? 'ar' : 'en', { weekday: 'short' }).slice(0, 2)}
            </span>
          ))}
        </div>
      </div>

      {/* Category Breakdown */}
      <div className="bg-slate-800/50 rounded-lg p-4">
        <div className={`text-sm text-slate-400 mb-3 ${isRTL ? 'text-right' : ''}`}>
          {isRTL ? 'توزيع الطلبات' : 'Request Distribution'}
        </div>
        
        <div className="space-y-2">
          {Object.entries(summary.byCategory).map(([category, count]) => {
            const percent = summary.totalRequests > 0 
              ? (count / summary.totalRequests) * 100 
              : 0;
            
            const categoryLabels: Record<string, { en: string; ar: string; color: string }> = {
              ai: { en: 'AI Models', ar: 'نماذج AI', color: 'bg-emerald-500' },
              market: { en: 'Market Data', ar: 'بيانات السوق', color: 'bg-blue-500' },
              news: { en: 'News', ar: 'الأخبار', color: 'bg-red-500' },
              economic: { en: 'Economic', ar: 'اقتصادية', color: 'bg-purple-500' },
            };
            
            const cat = categoryLabels[category];
            
            return (
              <div key={category}>
                <div className={`flex items-center justify-between text-xs mb-1 ${isRTL ? 'flex-row-reverse' : ''}`}>
                  <span className="text-slate-400">{isRTL ? cat.ar : cat.en}</span>
                  <span className="text-slate-500">{count.toLocaleString()} ({percent.toFixed(0)}%)</span>
                </div>
                <div className="h-1.5 bg-slate-700 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${percent}%` }}
                    className={`h-full rounded-full ${cat.color}`}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Tokens Used */}
      {summary.totalTokens > 0 && (
        <div className={`flex items-center justify-between text-sm bg-slate-800/50 rounded-lg p-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
          <div className={`flex items-center gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
            <Icons.Cpu className="w-4 h-4 text-slate-400" />
            <span className="text-slate-400">
              {isRTL ? 'التوكنات المستخدمة' : 'Tokens Used'}
            </span>
          </div>
          <span className="font-mono text-white">
            {summary.totalTokens.toLocaleString()}
          </span>
        </div>
      )}
    </div>
  );
};

export default UsageStats;
















