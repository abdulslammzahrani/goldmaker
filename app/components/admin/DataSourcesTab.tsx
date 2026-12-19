import { motion } from 'motion/react';
import {
  Database,
  Rss,
  Wifi,
  Plus,
  Edit,
  Trash2,
  CheckCircle,
  XCircle,
  RefreshCw,
  Globe,
  TrendingUp,
  Newspaper,
  DollarSign,
  Activity,
} from 'lucide-react';
import { useState } from 'react';

type DataSourceType = 'api' | 'rss' | 'websocket';
type DataSourceStatus = 'active' | 'inactive' | 'error';
type DataCategory = 'gold-price' | 'news' | 'economic' | 'social';

interface DataSource {
  id: string;
  name: string;
  type: DataSourceType;
  category: DataCategory;
  url: string;
  status: DataSourceStatus;
  lastSync: string;
  requestsToday: number;
  successRate: number;
  apiKey?: string;
}

export function DataSourcesTab() {
  const [activeSubTab, setActiveSubTab] = useState<'all' | 'api' | 'rss' | 'websocket'>('all');
  // No mock data - will fetch from backend when available
  const [sources] = useState<DataSource[]>([]);

  const subTabs = [
    { id: 'all', label: 'الكل', count: sources.length },
    { id: 'api', label: 'APIs', count: sources.filter((s) => s.type === 'api').length },
    { id: 'rss', label: 'RSS', count: sources.filter((s) => s.type === 'rss').length },
    {
      id: 'websocket',
      label: 'WebSocket',
      count: sources.filter((s) => s.type === 'websocket').length,
    },
  ];

  const filteredSources =
    activeSubTab === 'all'
      ? sources
      : sources.filter((s) => s.type === activeSubTab);

  const stats = {
    total: sources.length,
    active: sources.filter((s) => s.status === 'active').length,
    inactive: sources.filter((s) => s.status === 'inactive').length,
    errors: sources.filter((s) => s.status === 'error').length,
    totalRequests: sources.reduce((acc, s) => acc + s.requestsToday, 0),
    avgSuccessRate:
      sources.reduce((acc, s) => acc + s.successRate, 0) / sources.length,
  };

  const getStatusColor = (status: DataSourceStatus) => {
    switch (status) {
      case 'active':
        return '#00E676';
      case 'inactive':
        return '#71717A';
      case 'error':
        return '#FF1744';
    }
  };

  const getStatusIcon = (status: DataSourceStatus) => {
    switch (status) {
      case 'active':
        return CheckCircle;
      case 'inactive':
        return XCircle;
      case 'error':
        return XCircle;
    }
  };

  const getTypeIcon = (type: DataSourceType) => {
    switch (type) {
      case 'api':
        return Globe;
      case 'rss':
        return Rss;
      case 'websocket':
        return Wifi;
    }
  };

  const getCategoryIcon = (category: DataCategory) => {
    switch (category) {
      case 'gold-price':
        return DollarSign;
      case 'news':
        return Newspaper;
      case 'economic':
        return TrendingUp;
      case 'social':
        return Activity;
    }
  };

  const getCategoryLabel = (category: DataCategory) => {
    switch (category) {
      case 'gold-price':
        return 'أسعار الذهب';
      case 'news':
        return 'الأخبار';
      case 'economic':
        return 'اقتصادي';
      case 'social':
        return 'تواصل اجتماعي';
    }
  };

  return (
    <div className="max-w-[1400px] mx-auto space-y-6">
      {/* Stats Overview */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-4"
        >
          <div className="flex items-center gap-2 mb-2">
            <Database className="w-4 h-4 text-[#F5C518]" />
            <span className="text-xs text-zinc-500">إجمالي المصادر</span>
          </div>
          <div className="text-2xl font-bold">{stats.total}</div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-4"
        >
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle className="w-4 h-4 text-[#00E676]" />
            <span className="text-xs text-zinc-500">نشط</span>
          </div>
          <div className="text-2xl font-bold text-[#00E676]">{stats.active}</div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-4"
        >
          <div className="flex items-center gap-2 mb-2">
            <XCircle className="w-4 h-4 text-zinc-500" />
            <span className="text-xs text-zinc-500">متوقف</span>
          </div>
          <div className="text-2xl font-bold text-zinc-500">{stats.inactive}</div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-4"
        >
          <div className="flex items-center gap-2 mb-2">
            <XCircle className="w-4 h-4 text-[#FF1744]" />
            <span className="text-xs text-zinc-500">أخطاء</span>
          </div>
          <div className="text-2xl font-bold text-[#FF1744]">{stats.errors}</div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-4"
        >
          <div className="flex items-center gap-2 mb-2">
            <Activity className="w-4 h-4 text-[#7C4DFF]" />
            <span className="text-xs text-zinc-500">الطلبات اليوم</span>
          </div>
          <div className="text-2xl font-bold font-mono">{stats.totalRequests.toLocaleString()}</div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-4"
        >
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle className="w-4 h-4 text-[#00E676]" />
            <span className="text-xs text-zinc-500">معدل النجاح</span>
          </div>
          <div className="text-2xl font-bold text-[#00E676]">
            {stats.avgSuccessRate.toFixed(1)}%
          </div>
        </motion.div>
      </div>

      {/* Sub-tabs */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex gap-2 overflow-x-auto pb-2">
          {subTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id as any)}
              className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
                activeSubTab === tab.id
                  ? 'bg-[#F5C518] text-zinc-950'
                  : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'
              }`}
            >
              {tab.label} ({tab.count})
            </button>
          ))}
        </div>

        <button className="flex items-center gap-2 px-4 py-2 bg-[#00E676] hover:bg-[#00E676]/90 text-zinc-950 rounded-lg font-medium transition-all">
          <Plus className="w-4 h-4" />
          إضافة مصدر
        </button>
      </div>

      {/* Data Sources List */}
      <div className="space-y-3">
        {filteredSources.map((source, index) => {
          const StatusIcon = getStatusIcon(source.status);
          const TypeIcon = getTypeIcon(source.type);
          const CategoryIcon = getCategoryIcon(source.category);

          return (
            <motion.div
              key={source.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-4 hover:border-zinc-700 transition-all group"
            >
              <div className="flex items-start justify-between gap-4">
                {/* Left: Info */}
                <div className="flex-1 space-y-3">
                  {/* Header */}
                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-lg flex items-center justify-center"
                      style={{ backgroundColor: `${getStatusColor(source.status)}20` }}
                    >
                      <TypeIcon className="w-5 h-5" style={{ color: getStatusColor(source.status) }} />
                    </div>

                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold">{source.name}</h4>
                        <div
                          className="px-2 py-0.5 rounded text-xs font-medium"
                          style={{
                            backgroundColor: `${getStatusColor(source.status)}20`,
                            color: getStatusColor(source.status),
                          }}
                        >
                          {source.status === 'active'
                            ? 'نشط'
                            : source.status === 'inactive'
                            ? 'متوقف'
                            : 'خطأ'}
                        </div>
                      </div>

                      <div className="flex items-center gap-4 mt-1">
                        <div className="flex items-center gap-1.5 text-xs text-zinc-500">
                          <CategoryIcon className="w-3.5 h-3.5" />
                          {getCategoryLabel(source.category)}
                        </div>
                        <span className="text-xs text-zinc-600">•</span>
                        <span className="text-xs text-zinc-500 font-mono">{source.url}</span>
                      </div>
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="flex items-center gap-6 text-xs">
                    <div className="flex items-center gap-1.5">
                      <RefreshCw className="w-3.5 h-3.5 text-zinc-500" />
                      <span className="text-zinc-500">آخر مزامنة:</span>
                      <span className="font-mono text-zinc-400">{source.lastSync}</span>
                    </div>

                    {source.type !== 'websocket' && (
                      <div className="flex items-center gap-1.5">
                        <Activity className="w-3.5 h-3.5 text-zinc-500" />
                        <span className="text-zinc-500">الطلبات اليوم:</span>
                        <span className="font-mono text-zinc-400">
                          {source.requestsToday.toLocaleString()}
                        </span>
                      </div>
                    )}

                    <div className="flex items-center gap-1.5">
                      <CheckCircle className="w-3.5 h-3.5 text-[#00E676]" />
                      <span className="text-zinc-500">معدل النجاح:</span>
                      <span
                        className="font-mono font-medium"
                        style={{
                          color:
                            source.successRate >= 95
                              ? '#00E676'
                              : source.successRate >= 80
                              ? '#F5C518'
                              : '#FF1744',
                        }}
                      >
                        {source.successRate.toFixed(1)}%
                      </span>
                    </div>
                  </div>

                  {/* API Key (if exists) */}
                  {source.apiKey && (
                    <div className="flex items-center gap-2 text-xs">
                      <span className="text-zinc-500">مفتاح API:</span>
                      <code className="px-2 py-1 bg-zinc-800 rounded font-mono text-zinc-400">
                        {source.apiKey}
                      </code>
                    </div>
                  )}
                </div>

                {/* Right: Actions */}
                <div className="flex items-center gap-2">
                  <button
                    className="w-9 h-9 bg-zinc-800 hover:bg-[#7C4DFF]/10 hover:border-[#7C4DFF] border border-zinc-700 rounded-lg flex items-center justify-center transition-all group/btn"
                    title="اختبار الاتصال"
                  >
                    <RefreshCw className="w-4 h-4 text-zinc-400 group-hover/btn:text-[#7C4DFF] transition-colors" />
                  </button>

                  <button
                    className="w-9 h-9 bg-zinc-800 hover:bg-[#F5C518]/10 hover:border-[#F5C518] border border-zinc-700 rounded-lg flex items-center justify-center transition-all group/btn"
                    title="تعديل"
                  >
                    <Edit className="w-4 h-4 text-zinc-400 group-hover/btn:text-[#F5C518] transition-colors" />
                  </button>

                  <button
                    className="w-9 h-9 bg-zinc-800 hover:bg-[#FF1744]/10 hover:border-[#FF1744] border border-zinc-700 rounded-lg flex items-center justify-center transition-all group/btn"
                    title="حذف"
                  >
                    <Trash2 className="w-4 h-4 text-zinc-400 group-hover/btn:text-[#FF1744] transition-colors" />
                  </button>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="mt-3 pt-3 border-t border-zinc-800">
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="text-zinc-500">أداء المصدر</span>
                  <span className="font-mono text-zinc-400">{source.successRate.toFixed(1)}%</span>
                </div>
                <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${source.successRate}%` }}
                    transition={{ duration: 1, delay: index * 0.1 }}
                    className="h-full rounded-full"
                    style={{
                      backgroundColor:
                        source.successRate >= 95
                          ? '#00E676'
                          : source.successRate >= 80
                          ? '#F5C518'
                          : '#FF1744',
                    }}
                  />
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Empty State */}
      {filteredSources.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-12"
        >
          <Database className="w-12 h-12 text-zinc-700 mx-auto mb-4" />
          <p className="text-zinc-500 mb-4">لا توجد مصادر بيانات من هذا النوع</p>
          <button className="px-4 py-2 bg-[#00E676] hover:bg-[#00E676]/90 text-zinc-950 rounded-lg font-medium transition-all">
            إضافة مصدر جديد
          </button>
        </motion.div>
      )}
    </div>
  );
}