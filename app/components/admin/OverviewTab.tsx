import { motion } from 'motion/react';
import {
  Users,
  Activity,
  DollarSign,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  Clock,
  Zap,
} from 'lucide-react';
import { AreaChart, Area, ResponsiveContainer, BarChart, Bar, XAxis, YAxis } from 'recharts';

export function OverviewTab() {
  // No mock data - will fetch from backend when available
  const stats: Array<{
    label: string;
    value: string;
    change: string;
    trend: 'up' | 'down';
    icon: any;
    color: string;
  }> = [];

  const recentActivity: Array<{
    type: string;
    title: string;
    description: string;
    time: string;
  }> = [];

  const chartData: Array<{
    name: string;
    users: number;
    trades: number;
  }> = [];

  const systemHealth: Array<{
    name: string;
    status: string;
    uptime: string;
    responseTime: string;
  }> = [];

  return (
    <div className="max-w-[1400px] mx-auto space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="relative bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-4 overflow-hidden group hover:border-zinc-700 transition-all"
            >
              {/* Glow Effect */}
              <div
                className="absolute -top-10 -right-10 w-20 h-20 rounded-full blur-3xl opacity-0 group-hover:opacity-20 transition-opacity"
                style={{ backgroundColor: stat.color }}
              />

              <div className="relative">
                <div className="flex items-center justify-between mb-3">
                  <Icon className="w-5 h-5" style={{ color: stat.color }} />
                  <span
                    className="text-xs font-bold font-mono"
                    style={{ color: stat.color }}
                  >
                    {stat.change}
                  </span>
                </div>

                <div className="text-2xl font-bold mb-1">{stat.value}</div>
                <div className="text-xs text-zinc-500">{stat.label}</div>
              </div>
            </motion.div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-6"
        >
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-[#7C4DFF]" />
            نشاط المستخدمين (7 أيام)
          </h3>

          <div className="h-[200px] w-full min-h-[200px]">
            <ResponsiveContainer width="100%" height="100%" minHeight={200}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="userGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#7C4DFF" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#7C4DFF" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Area
                  type="monotone"
                  dataKey="users"
                  stroke="#7C4DFF"
                  fill="url(#userGradient)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* System Health */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-6"
        >
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
            <Zap className="w-5 h-5 text-[#00E676]" />
            صحة النظام
          </h3>

          <div className="space-y-3">
            {systemHealth.map((system, idx) => (
              <motion.div
                key={system.name}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="flex items-center justify-between p-3 bg-zinc-800/50 rounded-lg"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-2 h-2 rounded-full ${
                      system.status === 'healthy' ? 'bg-[#00E676]' : 'bg-[#F5C518]'
                    }`}
                  />
                  <div>
                    <div className="text-sm font-medium">{system.name}</div>
                    <div className="text-xs text-zinc-500 font-mono">
                      {system.responseTime} • Uptime {system.uptime}
                    </div>
                  </div>
                </div>

                {system.status === 'healthy' ? (
                  <CheckCircle className="w-4 h-4 text-[#00E676]" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-[#F5C518]" />
                )}
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Recent Activity */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-6"
      >
        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
          <Activity className="w-5 h-5 text-[#F5C518]" />
          النشاط الأخير
        </h3>

        <div className="space-y-3">
          {recentActivity.map((activity, idx) => {
            const iconMap = {
              success: { icon: CheckCircle, color: '#00E676' },
              warning: { icon: AlertCircle, color: '#F5C518' },
              info: { icon: Activity, color: '#7C4DFF' },
            };

            const { icon: Icon, color } = iconMap[activity.type as keyof typeof iconMap];

            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="flex items-start gap-4 p-4 bg-zinc-800/30 rounded-lg hover:bg-zinc-800/50 transition-all"
              >
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: `${color}20` }}
                >
                  <Icon className="w-5 h-5" style={{ color }} />
                </div>

                <div className="flex-1">
                  <div className="font-medium mb-1">{activity.title}</div>
                  <div className="text-sm text-zinc-400">{activity.description}</div>
                </div>

                <div className="flex items-center gap-1 text-xs text-zinc-500">
                  <Clock className="w-3 h-3" />
                  {activity.time}
                </div>
              </motion.div>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
}