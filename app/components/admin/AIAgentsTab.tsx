import { motion } from 'motion/react';
import {
  Brain,
  Plus,
  Edit,
  Trash2,
  CheckCircle,
  XCircle,
  Activity,
  DollarSign,
  Zap,
  TrendingUp,
  Shield,
  MessageSquare,
  BarChart3,
  AlertTriangle,
  Settings,
} from 'lucide-react';
import { useState } from 'react';

type AgentStatus = 'active' | 'inactive' | 'training';
type LLMProvider = 'openai' | 'claude' | 'gemini' | 'custom';

interface AIAgent {
  id: string;
  name: string;
  nameAr: string;
  type: string;
  provider: LLMProvider;
  model: string;
  status: AgentStatus;
  requestsToday: number;
  successRate: number;
  avgResponseTime: number;
  costToday: number;
  capabilities: string[];
  icon: any;
  color: string;
}

export function AIAgentsTab() {
  const [activeSubTab, setActiveSubTab] = useState<'all' | 'active' | 'inactive'>('all');
  const [agents] = useState<AIAgent[]>([
    {
      id: '1',
      name: 'Market Analyst',
      nameAr: 'محلل السوق الذكي',
      type: 'market-analysis',
      provider: 'openai',
      model: 'gpt-4-turbo',
      status: 'active',
      requestsToday: 892,
      successRate: 98.7,
      avgResponseTime: 2.3,
      costToday: 12.45,
      capabilities: ['تحليل الاتجاهات', 'التنبؤ بالأسعار', 'تقييم المخاطر', 'تحديد الأنماط'],
      icon: TrendingUp,
      color: '#F5C518',
    },
    {
      id: '2',
      name: 'News Sentiment',
      nameAr: 'محلل المشاعر الإخبارية',
      type: 'sentiment-analysis',
      provider: 'openai',
      model: 'gpt-4',
      status: 'active',
      requestsToday: 1456,
      successRate: 99.2,
      avgResponseTime: 1.8,
      costToday: 8.92,
      capabilities: ['تحليل النص', 'استخراج الكيانات', 'تصنيف المشاعر', 'تحديد التأثير'],
      icon: MessageSquare,
      color: '#00E676',
    },
    {
      id: '3',
      name: 'Risk Manager',
      nameAr: 'مدير المخاطر الذكي',
      type: 'risk-management',
      provider: 'claude',
      model: 'claude-3-opus',
      status: 'active',
      requestsToday: 234,
      successRate: 99.8,
      avgResponseTime: 1.5,
      costToday: 15.67,
      capabilities: ['حساب المخاطر', 'تحديد حجم المركز', 'إدارة وقف الخسارة', 'تنويع المحفظة'],
      icon: Shield,
      color: '#7C4DFF',
    },
    {
      id: '4',
      name: 'Trading Strategy',
      nameAr: 'استراتيجي التداول',
      type: 'strategy',
      provider: 'openai',
      model: 'gpt-4-turbo',
      status: 'active',
      requestsToday: 567,
      successRate: 97.5,
      avgResponseTime: 3.2,
      costToday: 18.34,
      capabilities: ['Backtesting', 'تحسين الاستراتيجيات', 'اكتشاف الفرص', 'تقييم الأداء'],
      icon: Zap,
      color: '#FF1744',
    },
    {
      id: '5',
      name: 'Customer Support',
      nameAr: 'مساعد العملاء الذكي',
      type: 'support',
      provider: 'openai',
      model: 'gpt-3.5-turbo',
      status: 'active',
      requestsToday: 2341,
      successRate: 96.3,
      avgResponseTime: 0.9,
      costToday: 4.23,
      capabilities: ['الإجابة على الأسئلة', 'حل المشاكل', 'التوجيه والإرشاد', 'التعليم'],
      icon: MessageSquare,
      color: '#00E676',
    },
    {
      id: '6',
      name: 'Portfolio Optimizer',
      nameAr: 'محسّن المحفظة',
      type: 'portfolio',
      provider: 'claude',
      model: 'claude-3.5-sonnet',
      status: 'inactive',
      requestsToday: 45,
      successRate: 98.9,
      avgResponseTime: 2.1,
      costToday: 3.12,
      capabilities: ['تحليل الأداء', 'إعادة التوازن', 'تحسين التنويع', 'تحليل الارتباط'],
      icon: BarChart3,
      color: '#F5C518',
    },
    {
      id: '7',
      name: 'Alert Engine',
      nameAr: 'محرك التنبيهات الذكي',
      type: 'alerts',
      provider: 'gemini',
      model: 'gemini-pro',
      status: 'training',
      requestsToday: 128,
      successRate: 94.7,
      avgResponseTime: 1.2,
      costToday: 2.45,
      capabilities: ['كشف الأنماط', 'التنبيهات الاستباقية', 'تحديد الأولويات', 'التخصيص'],
      icon: AlertTriangle,
      color: '#FF1744',
    },
  ]);

  const subTabs = [
    { id: 'all', label: 'الكل', count: agents.length },
    { id: 'active', label: 'نشط', count: agents.filter((a) => a.status === 'active').length },
    {
      id: 'inactive',
      label: 'متوقف',
      count: agents.filter((a) => a.status === 'inactive' || a.status === 'training').length,
    },
  ];

  const filteredAgents =
    activeSubTab === 'all'
      ? agents
      : activeSubTab === 'active'
      ? agents.filter((a) => a.status === 'active')
      : agents.filter((a) => a.status === 'inactive' || a.status === 'training');

  const stats = {
    total: agents.length,
    active: agents.filter((a) => a.status === 'active').length,
    totalRequests: agents.reduce((acc, a) => acc + a.requestsToday, 0),
    avgSuccessRate: agents.reduce((acc, a) => acc + a.successRate, 0) / agents.length,
    totalCost: agents.reduce((acc, a) => acc + a.costToday, 0),
    avgResponseTime:
      agents.reduce((acc, a) => acc + a.avgResponseTime, 0) / agents.length,
  };

  const getStatusColor = (status: AgentStatus) => {
    switch (status) {
      case 'active':
        return '#00E676';
      case 'inactive':
        return '#71717A';
      case 'training':
        return '#F5C518';
    }
  };

  const getStatusLabel = (status: AgentStatus) => {
    switch (status) {
      case 'active':
        return 'نشط';
      case 'inactive':
        return 'متوقف';
      case 'training':
        return 'تحت التدريب';
    }
  };

  const getProviderLogo = (provider: LLMProvider) => {
    switch (provider) {
      case 'openai':
        return '🤖 OpenAI';
      case 'claude':
        return '🧠 Claude';
      case 'gemini':
        return '✨ Gemini';
      case 'custom':
        return '⚙️ مخصص';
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
            <Brain className="w-4 h-4 text-[#7C4DFF]" />
            <span className="text-xs text-zinc-500">إجمالي الوكلاء</span>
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
            <Activity className="w-4 h-4 text-[#7C4DFF]" />
            <span className="text-xs text-zinc-500">الطلبات اليوم</span>
          </div>
          <div className="text-2xl font-bold font-mono">{stats.totalRequests.toLocaleString()}</div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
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

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-4"
        >
          <div className="flex items-center gap-2 mb-2">
            <DollarSign className="w-4 h-4 text-[#F5C518]" />
            <span className="text-xs text-zinc-500">التكلفة اليوم</span>
          </div>
          <div className="text-2xl font-bold text-[#F5C518] font-mono">
            ${stats.totalCost.toFixed(2)}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-4"
        >
          <div className="flex items-center gap-2 mb-2">
            <Zap className="w-4 h-4 text-[#F5C518]" />
            <span className="text-xs text-zinc-500">متوسط الاستجابة</span>
          </div>
          <div className="text-2xl font-bold font-mono">
            {stats.avgResponseTime.toFixed(1)}s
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
                  ? 'bg-[#7C4DFF] text-white'
                  : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'
              }`}
            >
              {tab.label} ({tab.count})
            </button>
          ))}
        </div>

        <button className="flex items-center gap-2 px-4 py-2 bg-[#7C4DFF] hover:bg-[#7C4DFF]/90 text-white rounded-lg font-medium transition-all">
          <Plus className="w-4 h-4" />
          إضافة وكيل
        </button>
      </div>

      {/* AI Agents Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filteredAgents.map((agent, index) => {
          const Icon = agent.icon;

          return (
            <motion.div
              key={agent.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-5 hover:border-zinc-700 transition-all group"
            >
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div
                    className="w-12 h-12 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: `${agent.color}20` }}
                  >
                    <Icon className="w-6 h-6" style={{ color: agent.color }} />
                  </div>

                  <div>
                    <h4 className="font-bold">{agent.nameAr}</h4>
                    <p className="text-xs text-zinc-500 font-mono">{agent.name}</p>
                  </div>
                </div>

                <div
                  className="px-2.5 py-1 rounded-full text-xs font-medium flex items-center gap-1.5"
                  style={{
                    backgroundColor: `${getStatusColor(agent.status)}20`,
                    color: getStatusColor(agent.status),
                  }}
                >
                  <motion.div
                    className="w-1.5 h-1.5 rounded-full"
                    style={{ backgroundColor: getStatusColor(agent.status) }}
                    animate={
                      agent.status === 'active'
                        ? { scale: [1, 1.3, 1], opacity: [0.8, 1, 0.8] }
                        : {}
                    }
                    transition={{ duration: 2, repeat: Infinity }}
                  />
                  {getStatusLabel(agent.status)}
                </div>
              </div>

              {/* Provider & Model */}
              <div className="flex items-center gap-2 mb-4 pb-4 border-b border-zinc-800">
                <span className="text-sm">{getProviderLogo(agent.provider)}</span>
                <span className="text-xs text-zinc-600">•</span>
                <code className="text-xs font-mono text-zinc-500">{agent.model}</code>
              </div>

              {/* Capabilities */}
              <div className="mb-4">
                <div className="text-xs text-zinc-500 mb-2">القدرات:</div>
                <div className="flex flex-wrap gap-1.5">
                  {agent.capabilities.map((cap, i) => (
                    <span
                      key={i}
                      className="px-2 py-1 bg-zinc-800 rounded text-xs text-zinc-400"
                    >
                      {cap}
                    </span>
                  ))}
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="bg-zinc-800/50 rounded-lg p-2.5">
                  <div className="text-xs text-zinc-500 mb-1">الطلبات</div>
                  <div className="font-mono font-bold">{agent.requestsToday.toLocaleString()}</div>
                </div>

                <div className="bg-zinc-800/50 rounded-lg p-2.5">
                  <div className="text-xs text-zinc-500 mb-1">النجاح</div>
                  <div className="font-mono font-bold text-[#00E676]">
                    {agent.successRate.toFixed(1)}%
                  </div>
                </div>

                <div className="bg-zinc-800/50 rounded-lg p-2.5">
                  <div className="text-xs text-zinc-500 mb-1">الاستجابة</div>
                  <div className="font-mono font-bold">{agent.avgResponseTime.toFixed(1)}s</div>
                </div>

                <div className="bg-zinc-800/50 rounded-lg p-2.5">
                  <div className="text-xs text-zinc-500 mb-1">التكلفة</div>
                  <div className="font-mono font-bold text-[#F5C518]">
                    ${agent.costToday.toFixed(2)}
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 pt-3 border-t border-zinc-800">
                <button className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-zinc-800 hover:bg-zinc-700 rounded-lg text-sm transition-all">
                  <Settings className="w-3.5 h-3.5" />
                  إعدادات
                </button>

                <button className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-zinc-800 hover:bg-zinc-700 rounded-lg text-sm transition-all">
                  <Activity className="w-3.5 h-3.5" />
                  الأداء
                </button>

                <button
                  className="w-9 h-9 bg-zinc-800 hover:bg-[#FF1744]/10 hover:border-[#FF1744] border border-zinc-700 rounded-lg flex items-center justify-center transition-all group/btn"
                  title="حذف"
                >
                  <Trash2 className="w-4 h-4 text-zinc-400 group-hover/btn:text-[#FF1744] transition-colors" />
                </button>
              </div>

              {/* Performance Bar */}
              <div className="mt-3">
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="text-zinc-500">الأداء العام</span>
                  <span className="font-mono text-zinc-400">{agent.successRate.toFixed(1)}%</span>
                </div>
                <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${agent.successRate}%` }}
                    transition={{ duration: 1, delay: index * 0.1 }}
                    className="h-full rounded-full"
                    style={{ backgroundColor: agent.color }}
                  />
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Empty State */}
      {filteredAgents.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-12"
        >
          <Brain className="w-12 h-12 text-zinc-700 mx-auto mb-4" />
          <p className="text-zinc-500 mb-4">لا توجد وكلاء ذكاء اصطناعي بهذه الحالة</p>
          <button className="px-4 py-2 bg-[#7C4DFF] hover:bg-[#7C4DFF]/90 text-white rounded-lg font-medium transition-all">
            إضافة وكيل جديد
          </button>
        </motion.div>
      )}
    </div>
  );
}