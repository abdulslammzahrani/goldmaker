/**
 * Quota Indicator Component
 * مؤشر الحصة
 */

import React from 'react';
import { motion } from 'framer-motion';
import * as Icons from 'lucide-react';
import { QuotaInfo } from '../../../../services/api/APIUsageTracker';

interface QuotaIndicatorProps {
  quota: QuotaInfo;
  showDetails?: boolean;
  isRTL?: boolean;
}

export const QuotaIndicator: React.FC<QuotaIndicatorProps> = ({
  quota,
  showDetails = false,
  isRTL = true,
}) => {
  const getColor = (percent: number) => {
    if (percent >= 90) return { bar: 'bg-red-500', text: 'text-red-400', ring: 'ring-red-500/30' };
    if (percent >= 70) return { bar: 'bg-amber-500', text: 'text-amber-400', ring: 'ring-amber-500/30' };
    return { bar: 'bg-emerald-500', text: 'text-emerald-400', ring: 'ring-emerald-500/30' };
  };

  const color = getColor(quota.percentage);
  const isNearLimit = quota.percentage >= 80;

  return (
    <div className={`bg-slate-800/50 rounded-lg p-3 ${isNearLimit ? `ring-2 ${color.ring}` : ''}`}>
      <div className={`flex items-center justify-between mb-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
        <span className="text-sm text-slate-300">{quota.providerId}</span>
        <span className={`text-sm font-mono ${color.text}`}>
          {quota.used.toLocaleString()} / {quota.limit.toLocaleString()}
        </span>
      </div>

      <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${Math.min(100, quota.percentage)}%` }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className={`h-full rounded-full ${color.bar}`}
        />
      </div>

      {showDetails && (
        <div className={`flex items-center justify-between mt-2 text-xs text-slate-400 ${isRTL ? 'flex-row-reverse' : ''}`}>
          <span>
            {quota.remaining.toLocaleString()} {isRTL ? 'متبقي' : 'remaining'}
          </span>
          {quota.resetAt && (
            <span className={`flex items-center gap-1 ${isRTL ? 'flex-row-reverse' : ''}`}>
              <Icons.RefreshCw className="w-3 h-3" />
              {isRTL ? 'إعادة تعيين:' : 'Resets:'} {new Date(quota.resetAt).toLocaleDateString()}
            </span>
          )}
        </div>
      )}

      {isNearLimit && (
        <div className={`flex items-center gap-1 mt-2 text-xs ${color.text} ${isRTL ? 'flex-row-reverse' : ''}`}>
          <Icons.AlertTriangle className="w-3 h-3" />
          {isRTL ? 'اقتراب من الحد الأقصى' : 'Approaching limit'}
        </div>
      )}
    </div>
  );
};

export default QuotaIndicator;
















