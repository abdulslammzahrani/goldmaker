/**
 * API Management Panel
 * لوحة إدارة APIs
 */

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import * as Icons from 'lucide-react';
import { APICard } from './APICard';
import { UsageStats } from './UsageStats';
import { QuotaIndicator } from './QuotaIndicator';
import { 
  getAPIRegistry, 
  initializeAPIRegistry 
} from '../../../../services/api';
import { getAPIConnectionTester, ConnectionHealth } from '../../../../services/api/APIConnectionTester';
import { getAPIUsageTracker, UsageSummary, DailyUsage, QuotaInfo } from '../../../../services/api/APIUsageTracker';
import { APIProviderInfo, APICategory } from '../../../../services/api/providers/BaseAPIProvider';

interface APIManagementPanelProps {
  isOpen: boolean;
  onClose: () => void;
  isRTL?: boolean;
}

const categoryInfo: Record<APICategory, { icon: any; label: string; labelAr: string; color: string }> = {
  ai: { 
    icon: Icons.Brain, 
    label: 'AI Models', 
    labelAr: 'نماذج الذكاء الاصطناعي',
    color: 'text-emerald-400' 
  },
  market: { 
    icon: Icons.TrendingUp, 
    label: 'Market Data', 
    labelAr: 'بيانات السوق',
    color: 'text-blue-400' 
  },
  news: { 
    icon: Icons.Newspaper, 
    label: 'News & Sentiment', 
    labelAr: 'الأخبار والمشاعر',
    color: 'text-red-400' 
  },
  economic: { 
    icon: Icons.Building2, 
    label: 'Economic Data', 
    labelAr: 'البيانات الاقتصادية',
    color: 'text-purple-400' 
  },
};

export const APIManagementPanel: React.FC<APIManagementPanelProps> = ({
  isOpen,
  onClose,
  isRTL = true,
}) => {
  const [initialized, setInitialized] = useState(false);
  const [providers, setProviders] = useState<Record<APICategory, APIProviderInfo[]>>({
    ai: [],
    market: [],
    news: [],
    economic: [],
  });
  const [testingProviders, setTestingProviders] = useState<Set<string>>(new Set());
  const [health, setHealth] = useState<ConnectionHealth | null>(null);
  const [summary, setSummary] = useState<UsageSummary | null>(null);
  const [dailyUsage, setDailyUsage] = useState<DailyUsage[]>([]);
  const [quotas, setQuotas] = useState<QuotaInfo[]>([]);
  const [activeTab, setActiveTab] = useState<'providers' | 'usage'>('providers');
  const [expandedCategory, setExpandedCategory] = useState<APICategory | 'all'>('all');

  // Initialize registry and load data
  useEffect(() => {
    if (isOpen && !initialized) {
      initializeAPIRegistry();
      setInitialized(true);
    }
  }, [isOpen, initialized]);

  // Subscribe to registry changes
  useEffect(() => {
    if (!initialized) return;

    const registry = getAPIRegistry();
    const tester = getAPIConnectionTester();
    const tracker = getAPIUsageTracker();

    const updateData = () => {
      setProviders(registry.getProvidersInfoByCategory());
      setHealth(tester.getHealth());
      setSummary(tracker.getSummary());
      setDailyUsage(tracker.getDailyUsage(30));
      setQuotas(tracker.getAllQuotas());
    };

    updateData();
    return registry.subscribe(updateData);
  }, [initialized]);

  const handleToggle = useCallback((providerId: string, enabled: boolean) => {
    const registry = getAPIRegistry();
    registry.setProviderEnabled(providerId, enabled);
  }, []);

  const handleConfigure = useCallback((providerId: string, config: { apiKey?: string }) => {
    const registry = getAPIRegistry();
    registry.configureProvider(providerId, config);
  }, []);

  const handleDisconnect = useCallback((providerId: string) => {
    const registry = getAPIRegistry();
    // Clear the API key and disable the provider
    registry.configureProvider(providerId, { apiKey: undefined });
    registry.setProviderEnabled(providerId, false);
  }, []);

  const handleTest = useCallback(async (providerId: string) => {
    setTestingProviders(prev => new Set([...prev, providerId]));
    try {
      const registry = getAPIRegistry();
      await registry.testProvider(providerId);
    } finally {
      setTestingProviders(prev => {
        const next = new Set(prev);
        next.delete(providerId);
        return next;
      });
    }
  }, []);

  const handleTestAll = useCallback(async () => {
    const registry = getAPIRegistry();
    const providers = registry.getAllProviders();
    const toTest = providers.filter(p => p.hasApiKey() || !p.requiresApiKey).map(p => p.id);
    
    setTestingProviders(new Set(toTest));
    try {
      await registry.testAllProviders();
    } finally {
      setTestingProviders(new Set());
    }
  }, []);

  const renderHealthBadge = () => {
    if (!health) return null;
    
    const colors = {
      healthy: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
      degraded: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
      unhealthy: 'bg-red-500/10 text-red-400 border-red-500/30',
    };

    const icons = {
      healthy: Icons.CheckCircle2,
      degraded: Icons.AlertCircle,
      unhealthy: Icons.XCircle,
    };

    const Icon = icons[health.status];

    return (
      <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border ${colors[health.status]} ${isRTL ? 'flex-row-reverse' : ''}`}>
        <Icon className="w-4 h-4" />
        <span className="text-sm">
          {health.connectedCount}/{health.totalConfigured}
        </span>
      </div>
    );
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-40"
            onClick={onClose}
          />

          {/* Panel */}
          <motion.div
            initial={{ x: isRTL ? -400 : 400, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: isRTL ? -400 : 400, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className={`fixed top-0 ${isRTL ? 'left-0' : 'right-0'} h-full w-full max-w-md bg-slate-900 border-${isRTL ? 'r' : 'l'} border-slate-700 z-50 flex flex-col`}
          >
            {/* Header */}
            <div className={`p-4 border-b border-slate-700 flex items-center gap-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
              <button
                onClick={onClose}
                className="p-2 hover:bg-slate-800 rounded-lg transition"
              >
                {isRTL ? <Icons.ChevronLeft className="w-5 h-5 text-slate-400" /> : <Icons.ChevronRight className="w-5 h-5 text-slate-400" />}
              </button>
              
              <div className={`flex-1 ${isRTL ? 'text-right' : ''}`}>
                <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                  <Icons.Plug className="w-5 h-5 text-amber-400" />
                  {isRTL ? 'مركز APIs' : 'API Hub'}
                </h2>
                <p className="text-sm text-slate-400">
                  {isRTL ? 'إدارة جميع اتصالات APIs' : 'Manage all API connections'}
                </p>
              </div>

              {renderHealthBadge()}
            </div>

            {/* Tabs */}
            <div className={`flex border-b border-slate-700 ${isRTL ? 'flex-row-reverse' : ''}`}>
              <button
                onClick={() => setActiveTab('providers')}
                className={`flex-1 px-4 py-3 text-sm font-medium transition ${
                  activeTab === 'providers'
                    ? 'text-amber-400 border-b-2 border-amber-400'
                    : 'text-slate-400 hover:text-slate-300'
                }`}
              >
                <span className={`flex items-center justify-center gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
                  <Icons.Boxes className="w-4 h-4" />
                  {isRTL ? 'المزودين' : 'Providers'}
                </span>
              </button>
              <button
                onClick={() => setActiveTab('usage')}
                className={`flex-1 px-4 py-3 text-sm font-medium transition ${
                  activeTab === 'usage'
                    ? 'text-amber-400 border-b-2 border-amber-400'
                    : 'text-slate-400 hover:text-slate-300'
                }`}
              >
                <span className={`flex items-center justify-center gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
                  <Icons.BarChart3 className="w-4 h-4" />
                  {isRTL ? 'الاستخدام' : 'Usage'}
                </span>
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto">
              {activeTab === 'providers' ? (
                <div className="p-4 space-y-6">
                  {/* Test All Button */}
                  <button
                    onClick={handleTestAll}
                    disabled={testingProviders.size > 0}
                    className={`w-full flex items-center justify-center gap-2 px-4 py-3 bg-slate-800 hover:bg-slate-700 rounded-xl text-slate-300 transition ${isRTL ? 'flex-row-reverse' : ''} disabled:opacity-50`}
                  >
                    {testingProviders.size > 0 ? (
                      <>
                        <Icons.Loader2 className="w-5 h-5 animate-spin" />
                        {isRTL ? 'جاري الاختبار...' : 'Testing...'}
                      </>
                    ) : (
                      <>
                        <Icons.Zap className="w-5 h-5" />
                        {isRTL ? 'اختبار جميع APIs' : 'Test All APIs'}
                      </>
                    )}
                  </button>

                  {/* Category Filter */}
                  <div className={`flex flex-wrap gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
                    <button
                      onClick={() => setExpandedCategory('all')}
                      className={`px-3 py-1.5 rounded-lg text-sm transition ${
                        expandedCategory === 'all'
                          ? 'bg-amber-500/20 text-amber-400'
                          : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                      }`}
                    >
                      {isRTL ? 'الكل' : 'All'}
                    </button>
                    {Object.entries(categoryInfo).map(([key, info]) => (
                      <button
                        key={key}
                        onClick={() => setExpandedCategory(key as APICategory)}
                        className={`px-3 py-1.5 rounded-lg text-sm transition flex items-center gap-1.5 ${isRTL ? 'flex-row-reverse' : ''} ${
                          expandedCategory === key
                            ? 'bg-amber-500/20 text-amber-400'
                            : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                        }`}
                      >
                        <info.icon className="w-4 h-4" />
                        {isRTL ? info.labelAr : info.label}
                      </button>
                    ))}
                  </div>

                  {/* Provider Categories */}
                  {Object.entries(providers).map(([category, categoryProviders]) => {
                    if (expandedCategory !== 'all' && expandedCategory !== category) return null;
                    if (categoryProviders.length === 0) return null;

                    const info = categoryInfo[category as APICategory];
                    
                    return (
                      <div key={category}>
                        <div className={`flex items-center gap-2 mb-3 ${isRTL ? 'flex-row-reverse' : ''}`}>
                          <info.icon className={`w-5 h-5 ${info.color}`} />
                          <h3 className="text-sm font-medium text-slate-300">
                            {isRTL ? info.labelAr : info.label}
                          </h3>
                          <span className="text-xs text-slate-500">
                            ({categoryProviders.length})
                          </span>
                        </div>

                        <div className="space-y-3">
                          {categoryProviders.map(provider => (
                            <APICard
                              key={provider.id}
                              provider={provider}
                              onToggle={(enabled) => handleToggle(provider.id, enabled)}
                              onTest={() => handleTest(provider.id)}
                              onConfigure={(config) => handleConfigure(provider.id, config)}
                              onDisconnect={() => handleDisconnect(provider.id)}
                              isRTL={isRTL}
                              isTesting={testingProviders.has(provider.id)}
                            />
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="p-4 space-y-6">
                  {/* Usage Stats */}
                  {summary && (
                    <UsageStats
                      summary={summary}
                      dailyUsage={dailyUsage}
                      isRTL={isRTL}
                    />
                  )}

                  {/* Quotas */}
                  {quotas.length > 0 && (
                    <div>
                      <h3 className={`text-sm font-medium text-slate-300 mb-3 flex items-center gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
                        <Icons.Gauge className="w-4 h-4" />
                        {isRTL ? 'الحصص' : 'Quotas'}
                      </h3>
                      <div className="space-y-2">
                        {quotas.map(quota => (
                          <QuotaIndicator
                            key={quota.providerId}
                            quota={quota}
                            showDetails
                            isRTL={isRTL}
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Export Button */}
                  <button
                    onClick={() => {
                      const tracker = getAPIUsageTracker();
                      const data = tracker.exportData();
                      const blob = new Blob([data], { type: 'application/json' });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = 'api-usage-export.json';
                      a.click();
                    }}
                    className={`w-full flex items-center justify-center gap-2 px-4 py-3 bg-slate-800 hover:bg-slate-700 rounded-xl text-slate-300 transition ${isRTL ? 'flex-row-reverse' : ''}`}
                  >
                    <Icons.Download className="w-5 h-5" />
                    {isRTL ? 'تصدير البيانات' : 'Export Data'}
                  </button>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className={`p-4 border-t border-slate-700 flex items-center gap-3 text-xs text-slate-500 ${isRTL ? 'flex-row-reverse' : ''}`}>
              <Icons.Shield className="w-4 h-4" />
              <span>
                {isRTL 
                  ? 'يتم تخزين مفاتيح API محلياً ولا يتم مشاركتها'
                  : 'API keys are stored locally and never shared'
                }
              </span>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default APIManagementPanel;

