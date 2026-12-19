import { motion } from 'motion/react';
import {
  Database,
  HardDrive,
  Download,
  Upload,
  Trash2,
  RefreshCw,
  CheckCircle,
  AlertTriangle,
} from 'lucide-react';

export function DatabaseTab() {
  const tables = [
    { name: 'users', records: 12543, size: '45.2 MB', lastUpdate: 'منذ دقيقة', status: 'healthy' },
    { name: 'trades', records: 234567, size: '123.8 MB', lastUpdate: 'منذ 2 دقيقة', status: 'healthy' },
    { name: 'news', records: 1234, size: '8.5 MB', lastUpdate: 'منذ 5 دقائق', status: 'healthy' },
    { name: 'analytics', records: 45678, size: '67.3 MB', lastUpdate: 'منذ 10 دقائق', status: 'healthy' },
    { name: 'portfolios', records: 8234, size: '34.7 MB', lastUpdate: 'منذ ساعة', status: 'healthy' },
    { name: 'alerts', records: 15432, size: '12.4 MB', lastUpdate: 'منذ ساعتين', status: 'warning' },
  ];

  const backups = [
    { id: '1', date: '2026-01-09 10:00 AM', size: '340 MB', type: 'auto', status: 'success' },
    { id: '2', date: '2026-01-08 10:00 AM', size: '338 MB', type: 'auto', status: 'success' },
    { id: '3', date: '2026-01-07 03:00 PM', size: '335 MB', type: 'manual', status: 'success' },
    { id: '4', date: '2026-01-07 10:00 AM', size: '334 MB', type: 'auto', status: 'success' },
    { id: '5', date: '2026-01-06 10:00 AM', size: '330 MB', type: 'auto', status: 'failed' },
  ];

  const stats = [
    { label: 'حجم قاعدة البيانات', value: '340 MB', color: '#7C4DFF', icon: Database },
    { label: 'إجمالي السجلات', value: '318K+', color: '#00E676', icon: HardDrive },
    { label: 'آخر نسخة احتياطية', value: 'منذ ساعة', color: '#F5C518', icon: Download },
    { label: 'النسخ المتاحة', value: '30', color: '#71717A', icon: RefreshCw },
  ];

  return (
    <div className="max-w-[1400px] mx-auto space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {stats.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-4"
            >
              <div className="flex items-center justify-between mb-2">
                <Icon className="w-5 h-5" style={{ color: stat.color }} />
              </div>
              <div className="text-2xl font-bold mb-1">{stat.value}</div>
              <div className="text-xs text-zinc-500">{stat.label}</div>
            </motion.div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-6"
      >
        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
          <Database className="w-5 h-5 text-[#F5C518]" />
          إجراءات سريعة
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <button className="flex items-center justify-center gap-2 p-4 bg-[#00E676]/10 border border-[#00E676]/30 rounded-lg hover:bg-[#00E676]/20 transition-all group">
            <Download className="w-5 h-5 text-[#00E676]" />
            <span className="font-medium text-[#00E676]">نسخ احتياطي</span>
          </button>

          <button className="flex items-center justify-center gap-2 p-4 bg-[#7C4DFF]/10 border border-[#7C4DFF]/30 rounded-lg hover:bg-[#7C4DFF]/20 transition-all group">
            <Upload className="w-5 h-5 text-[#7C4DFF]" />
            <span className="font-medium text-[#7C4DFF]">استعادة</span>
          </button>

          <button className="flex items-center justify-center gap-2 p-4 bg-[#F5C518]/10 border border-[#F5C518]/30 rounded-lg hover:bg-[#F5C518]/20 transition-all group">
            <RefreshCw className="w-5 h-5 text-[#F5C518]" />
            <span className="font-medium text-[#F5C518]">تحسين</span>
          </button>

          <button className="flex items-center justify-center gap-2 p-4 bg-[#FF1744]/10 border border-[#FF1744]/30 rounded-lg hover:bg-[#FF1744]/20 transition-all group">
            <Trash2 className="w-5 h-5 text-[#FF1744]" />
            <span className="font-medium text-[#FF1744]">تنظيف</span>
          </button>
        </div>
      </motion.div>

      {/* Tables */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-6"
      >
        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
          <HardDrive className="w-5 h-5 text-[#7C4DFF]" />
          الجداول
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-zinc-800/50 border-b border-zinc-700">
              <tr>
                <th className="text-right px-4 py-3 text-sm font-medium text-zinc-400">الجدول</th>
                <th className="text-right px-4 py-3 text-sm font-medium text-zinc-400">السجلات</th>
                <th className="text-right px-4 py-3 text-sm font-medium text-zinc-400">الحجم</th>
                <th className="text-right px-4 py-3 text-sm font-medium text-zinc-400">آخر تحديث</th>
                <th className="text-right px-4 py-3 text-sm font-medium text-zinc-400">الحالة</th>
                <th className="text-right px-4 py-3 text-sm font-medium text-zinc-400">إجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800">
              {tables.map((table, idx) => (
                <motion.tr
                  key={table.name}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="hover:bg-zinc-800/30 transition-colors"
                >
                  <td className="px-4 py-3">
                    <span className="font-mono font-medium">{table.name}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="font-mono text-sm">{table.records.toLocaleString()}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="font-mono text-sm">{table.size}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm text-zinc-500">{table.lastUpdate}</span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      {table.status === 'healthy' ? (
                        <>
                          <CheckCircle className="w-4 h-4 text-[#00E676]" />
                          <span className="text-sm text-[#00E676]">سليم</span>
                        </>
                      ) : (
                        <>
                          <AlertTriangle className="w-4 h-4 text-[#F5C518]" />
                          <span className="text-sm text-[#F5C518]">تحذير</span>
                        </>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button className="w-8 h-8 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded-lg flex items-center justify-center transition-all group">
                        <RefreshCw className="w-4 h-4 text-zinc-400 group-hover:text-[#00E676]" />
                      </button>
                      <button className="w-8 h-8 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded-lg flex items-center justify-center transition-all group">
                        <Download className="w-4 h-4 text-zinc-400 group-hover:text-[#7C4DFF]" />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Backups History */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-6"
      >
        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
          <Download className="w-5 h-5 text-[#00E676]" />
          سجل النسخ الاحتياطية
        </h3>

        <div className="space-y-3">
          {backups.map((backup, idx) => (
            <motion.div
              key={backup.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="flex items-center justify-between p-4 bg-zinc-800/30 rounded-lg hover:bg-zinc-800/50 transition-all"
            >
              <div className="flex items-center gap-4">
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center"
                  style={{
                    backgroundColor:
                      backup.status === 'success'
                        ? '#00E67620'
                        : backup.status === 'failed'
                        ? '#FF174420'
                        : '#71717A20',
                  }}
                >
                  {backup.status === 'success' ? (
                    <CheckCircle className="w-5 h-5 text-[#00E676]" />
                  ) : (
                    <AlertTriangle className="w-5 h-5 text-[#FF1744]" />
                  )}
                </div>

                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <span className="font-medium">{backup.date}</span>
                    <span
                      className="px-2 py-0.5 rounded text-xs font-bold"
                      style={{
                        backgroundColor: backup.type === 'auto' ? '#7C4DFF20' : '#F5C51820',
                        color: backup.type === 'auto' ? '#7C4DFF' : '#F5C518',
                      }}
                    >
                      {backup.type === 'auto' ? 'تلقائي' : 'يدوي'}
                    </span>
                  </div>
                  <div className="text-sm text-zinc-500 font-mono">{backup.size}</div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button className="w-9 h-9 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded-lg flex items-center justify-center transition-all group">
                  <Download className="w-4 h-4 text-zinc-400 group-hover:text-[#00E676]" />
                </button>
                <button className="w-9 h-9 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded-lg flex items-center justify-center transition-all group">
                  <Upload className="w-4 h-4 text-zinc-400 group-hover:text-[#7C4DFF]" />
                </button>
                <button className="w-9 h-9 bg-zinc-800 hover:bg-[#FF1744]/10 border border-zinc-700 hover:border-[#FF1744] rounded-lg flex items-center justify-center transition-all group">
                  <Trash2 className="w-4 h-4 text-zinc-400 group-hover:text-[#FF1744]" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}