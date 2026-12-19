import { motion } from 'motion/react';
import {
  TrendingUp,
  Users,
  Activity,
  DollarSign,
  Eye,
  MousePointer,
  Clock,
  Globe,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts';

export function AnalyticsTab() {
  // No mock data - will fetch from backend when available
  const userActivityData: Array<{ time: string; users: number }> = [];
  const tradesData: Array<{ day: string; trades: number; volume: number }> = [];
  const deviceData: Array<{ name: string; value: number; color: string }> = [];
  const topPages: Array<{ page: string; views: number; avgTime: string }> = [];
  const stats: Array<{
    label: string;
    value: string;
    change: string;
    trend: 'up' | 'down';
    icon: any;
    color: string;
  }> = [];

  return (
    <div className="max-w-[1600px] mx-auto space-y-6">
      {/* Time Period Selector */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold">تحليلات الأداء</h2>
        <div className="flex items-center gap-2">
          <button className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg px-4 py-2 text-sm font-medium">
            يومي
          </button>
          <button className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg px-4 py-2 text-sm font-medium">
            أسبوعي
          </button>
          <button className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg px-4 py-2 text-sm font-medium">
            شهري
          </button>
        </div>
      </div>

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
                <span
                  className="text-xs font-bold font-mono"
                  style={{
                    color: stat.trend === 'up' ? '#00E676' : '#FF1744',
                  }}
                >
                  {stat.change}
                </span>
              </div>
              <div className="text-2xl font-bold mb-1">{stat.value}</div>
              <div className="text-xs text-zinc-500">{stat.label}</div>
            </motion.div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* User Activity Chart */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-6"
        >
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
            <Activity className="w-5 h-5 text-[#7C4DFF]" />
            نشاط المستخدمين (24 ساعة)
          </h3>

          <div className="h-[200px] w-full min-h-[200px]">
            <ResponsiveContainer width="100%" height="100%" minHeight={200}>
              <AreaChart data={userActivityData}>
                <defs>
                  <linearGradient id="activityGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#7C4DFF" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#7C4DFF" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="time"
                  stroke="#52525b"
                  style={{ fontSize: '12px', fontFamily: 'JetBrains Mono' }}
                />
                <YAxis
                  stroke="#52525b"
                  style={{ fontSize: '12px', fontFamily: 'JetBrains Mono' }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#18181b',
                    border: '1px solid #3f3f46',
                    borderRadius: '8px',
                    fontFamily: 'JetBrains Mono',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="users"
                  stroke="#7C4DFF"
                  fill="url(#activityGradient)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Device Distribution */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-6"
        >
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
            <Globe className="w-5 h-5 text-[#00E676]" />
            توزيع الأجهزة
          </h3>

          <div className="flex items-center justify-between">
            <div className="w-1/2 h-[200px]">
              <ResponsiveContainer width="100%" height="100%" minHeight={200}>
                <PieChart>
                  <Pie
                    data={deviceData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {deviceData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="space-y-3">
              {deviceData.map((device, idx) => (
                <div key={idx} className="flex items-center gap-3">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: device.color }}
                  />
                  <div>
                    <div className="text-sm font-medium">{device.name}</div>
                    <div className="text-xs text-zinc-500">{device.value}%</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Trades Chart */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-6"
      >
        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-[#F5C518]" />
          التداولات الأسبوعية
        </h3>

        <div className="h-[250px] w-full">
          <ResponsiveContainer width="100%" height="100%" minHeight={250}>
            <BarChart data={tradesData}>
              <XAxis
                dataKey="day"
                stroke="#52525b"
                style={{ fontSize: '12px', fontFamily: 'Inter' }}
              />
              <YAxis
                stroke="#52525b"
                style={{ fontSize: '12px', fontFamily: 'JetBrains Mono' }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#18181b',
                  border: '1px solid #3f3f46',
                  borderRadius: '8px',
                  fontFamily: 'JetBrains Mono',
                }}
              />
              <Bar dataKey="trades" fill="#F5C518" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      {/* Top Pages */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-6"
      >
        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
          <Eye className="w-5 h-5 text-[#7C4DFF]" />
          أكثر الصفحات زيارة
        </h3>

        <div className="space-y-3">
          {topPages.map((page, idx) => (
            <motion.div
              key={page.page}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="flex items-center justify-between p-4 bg-zinc-800/30 rounded-lg hover:bg-zinc-800/50 transition-all"
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-[#7C4DFF]/20 rounded-lg flex items-center justify-center">
                  <span className="font-bold text-[#7C4DFF]">{idx + 1}</span>
                </div>
                <div>
                  <div className="font-medium mb-1">{page.page}</div>
                  <div className="text-xs text-zinc-500">متوسط الوقت: {page.avgTime}</div>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="text-left">
                  <div className="font-mono font-bold text-[#F5C518]">
                    {page.views.toLocaleString()}
                  </div>
                  <div className="text-xs text-zinc-500">مشاهدة</div>
                </div>

                {/* Progress Bar */}
                <div className="w-24 h-2 bg-zinc-800 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-[#7C4DFF] rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${(page.views / 50000) * 100}%` }}
                    transition={{ duration: 1, delay: idx * 0.1 }}
                  />
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Real-time Stats */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-gradient-to-br from-[#00E676]/20 to-[#00E676]/10 border-2 border-[#00E676]/30 rounded-lg p-6"
      >
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold mb-2 flex items-center gap-2">
              <Activity className="w-5 h-5 text-[#00E676]" />
              الآن على المنصة
            </h3>
            <p className="text-sm text-zinc-400">نشاط لحظي</p>
          </div>

          <div className="text-left">
            <div className="text-4xl font-bold text-[#00E676] font-mono mb-1">1,234</div>
            <div className="text-sm text-zinc-400">مستخدم نشط</div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 mt-6">
          <div className="text-center p-4 bg-zinc-900/50 rounded-lg">
            <div className="text-2xl font-bold text-[#F5C518] font-mono mb-1">45</div>
            <div className="text-xs text-zinc-500">يتداولون الآن</div>
          </div>
          <div className="text-center p-4 bg-zinc-900/50 rounded-lg">
            <div className="text-2xl font-bold text-[#7C4DFF] font-mono mb-1">678</div>
            <div className="text-xs text-zinc-500">يشاهدون الأخبار</div>
          </div>
          <div className="text-center p-4 bg-zinc-900/50 rounded-lg">
            <div className="text-2xl font-bold text-[#00E676] font-mono mb-1">511</div>
            <div className="text-xs text-zinc-500">في God View</div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}