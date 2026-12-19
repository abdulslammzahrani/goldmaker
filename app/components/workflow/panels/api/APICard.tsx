/**
 * API Card Component
 * بطاقة مزود API
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import * as Icons from 'lucide-react';
import { APIProviderInfo, APIStatus } from '../../../../services/api/providers/BaseAPIProvider';

interface APICardProps {
  provider: APIProviderInfo;
  onToggle: (enabled: boolean) => void;
  onTest: () => Promise<void>;
  onConfigure: (config: { apiKey?: string }) => void;
  onDisconnect?: () => void;
  isRTL?: boolean;
  isTesting?: boolean;
}

const statusColors: Record<APIStatus, { bg: string; text: string; dot: string }> = {
  connected: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', dot: 'bg-emerald-500' },
  disconnected: { bg: 'bg-amber-500/10', text: 'text-amber-400', dot: 'bg-amber-500' },
  error: { bg: 'bg-red-500/10', text: 'text-red-400', dot: 'bg-red-500' },
  rate_limited: { bg: 'bg-orange-500/10', text: 'text-orange-400', dot: 'bg-orange-500' },
  not_configured: { bg: 'bg-slate-500/10', text: 'text-slate-400', dot: 'bg-slate-500' },
};

const statusLabels: Record<APIStatus, { en: string; ar: string }> = {
  connected: { en: 'Connected', ar: 'متصل' },
  disconnected: { en: 'Disconnected', ar: 'غير متصل' },
  error: { en: 'Error', ar: 'خطأ' },
  rate_limited: { en: 'Rate Limited', ar: 'تم تجاوز الحد' },
  not_configured: { en: 'Not Configured', ar: 'غير مُعَد' },
};

export const APICard: React.FC<APICardProps> = ({
  provider,
  onToggle,
  onTest,
  onConfigure,
  onDisconnect,
  isRTL = true,
  isTesting = false,
}) => {
  const [showConfig, setShowConfig] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [showSteps, setShowSteps] = useState(false);
  const [showDisconnectConfirm, setShowDisconnectConfirm] = useState(false);

  const IconComponent = (Icons as any)[provider.icon] || Icons.Plug;
  const status = statusColors[provider.status];
  const statusLabel = statusLabels[provider.status];

  const handleSaveConfig = () => {
    if (apiKeyInput.trim()) {
      onConfigure({ apiKey: apiKeyInput.trim() });
      setApiKeyInput('');
      setShowConfig(false);
    }
  };

  const usagePercent = provider.usage.quotaLimit
    ? Math.min(100, (provider.usage.quotaUsed || 0) / provider.usage.quotaLimit * 100)
    : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-slate-800/50 border border-slate-700/50 rounded-xl overflow-hidden hover:border-slate-600/50 transition-colors"
    >
      {/* Header */}
      <div className={`p-4 flex items-center gap-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
        {/* Icon */}
        <div 
          className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
          style={{ backgroundColor: `${provider.color}20` }}
        >
          <IconComponent className="w-6 h-6" style={{ color: provider.color }} />
        </div>

        {/* Info */}
        <div className={`flex-1 min-w-0 ${isRTL ? 'text-right' : ''}`}>
          <div className={`flex items-center gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
            <h3 className="font-medium text-white truncate">
              {isRTL ? provider.nameAr : provider.name}
            </h3>
            {/* Website Link */}
            <a
              href={provider.website}
              target="_blank"
              rel="noopener noreferrer"
              className="p-1 hover:bg-slate-700/50 rounded transition-colors"
              title={isRTL ? 'زيارة الموقع' : 'Visit website'}
              onClick={(e) => e.stopPropagation()}
            >
              <Icons.ExternalLink className="w-3.5 h-3.5 text-slate-500 hover:text-amber-400" />
            </a>
            <span className={`px-2 py-0.5 text-xs rounded-full ${status.bg} ${status.text} flex items-center gap-1`}>
              <span className={`w-1.5 h-1.5 rounded-full ${status.dot} ${provider.status === 'connected' ? 'animate-pulse' : ''}`} />
              {isRTL ? statusLabel.ar : statusLabel.en}
            </span>
          </div>
          <p className="text-sm text-slate-400 mt-0.5 truncate">
            {isRTL ? provider.descriptionAr : provider.description}
          </p>
        </div>

        {/* Toggle */}
        <button
          onClick={() => onToggle(!provider.enabled)}
          className={`relative w-12 h-6 rounded-full transition-colors shrink-0 ${
            provider.enabled ? 'bg-emerald-500' : 'bg-slate-600'
          }`}
        >
          <motion.span
            layout
            className="absolute top-1 w-4 h-4 rounded-full bg-white shadow-md"
            style={{ [isRTL ? 'right' : 'left']: provider.enabled ? 28 : 4 }}
          />
        </button>
      </div>

      {/* API Key Display / Configure */}
      <div className={`px-4 pb-4 flex items-center gap-3 ${isRTL ? 'flex-row-reverse' : ''}`}>
        {provider.requiresApiKey ? (
          <>
            {provider.status === 'not_configured' ? (
              <button
                onClick={() => setShowConfig(true)}
                className={`flex items-center gap-2 text-sm text-amber-400 hover:text-amber-300 transition ${isRTL ? 'flex-row-reverse' : ''}`}
              >
                <Icons.Key className="w-4 h-4" />
                {isRTL ? 'أضف مفتاح API' : 'Add API Key'}
              </button>
            ) : (
              <div className={`flex items-center gap-2 text-sm text-slate-400 ${isRTL ? 'flex-row-reverse' : ''}`}>
                <Icons.Key className="w-4 h-4" />
                <code className="bg-slate-700/50 px-2 py-0.5 rounded text-xs">
                  {provider.lastTestResult?.success ? 
                    `${provider.id.slice(0, 4)}...****` : 
                    isRTL ? 'غير مُعَد' : 'Not set'
                  }
                </code>
                <button
                  onClick={() => setShowConfig(true)}
                  className="text-slate-500 hover:text-slate-300 transition"
                  title={isRTL ? 'تعديل' : 'Edit'}
                >
                  <Icons.Settings className="w-4 h-4" />
                </button>
                {/* Disconnect Button */}
                <button
                  onClick={() => setShowDisconnectConfirm(true)}
                  className="text-slate-500 hover:text-red-400 transition"
                  title={isRTL ? 'إلغاء الربط' : 'Disconnect'}
                >
                  <Icons.Unlink className="w-4 h-4" />
                </button>
              </div>
            )}
          </>
        ) : (
          /* No API Key Required - Show ready status */
          <div className={`flex items-center gap-2 text-sm ${isRTL ? 'flex-row-reverse' : ''}`}>
            <Icons.CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span className="text-emerald-400">
              {isRTL ? 'جاهز للاستخدام - لا يحتاج مفتاح' : 'Ready - No API key needed'}
            </span>
          </div>
        )}

        <div className={`flex-1 ${isRTL ? 'text-left' : 'text-right'}`}>
          <button
            onClick={onTest}
            disabled={isTesting || (!provider.requiresApiKey ? false : provider.status === 'not_configured')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-lg transition ${
              isTesting
                ? 'bg-slate-700 text-slate-400 cursor-wait'
                : 'bg-slate-700/50 text-slate-300 hover:bg-slate-600/50'
            } ${isRTL ? 'flex-row-reverse' : ''}`}
          >
            {isTesting ? (
              <Icons.Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Icons.Zap className="w-4 h-4" />
            )}
            {isRTL ? 'اختبار' : 'Test'}
          </button>
        </div>
      </div>

      {/* Last test result */}
      {provider.lastTestResult && (
        <div className={`px-4 pb-4 flex items-center gap-2 text-xs ${isRTL ? 'flex-row-reverse' : ''}`}>
          {provider.lastTestResult.success ? (
            <>
              <Icons.CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span className="text-slate-400">
                {provider.lastTestResult.latency}ms
              </span>
            </>
          ) : (
            <>
              <Icons.XCircle className="w-4 h-4 text-red-400" />
              <span className="text-red-400 truncate">
                {isRTL ? provider.lastTestResult.messageAr : provider.lastTestResult.message}
              </span>
            </>
          )}
        </div>
      )}

      {/* Usage Stats */}
      {provider.usage.totalRequests > 0 && (
        <div className="px-4 pb-4">
          <div className={`flex items-center justify-between text-xs text-slate-400 mb-1 ${isRTL ? 'flex-row-reverse' : ''}`}>
            <span>{isRTL ? 'الاستخدام' : 'Usage'}</span>
            <span>
              {provider.usage.dailyRequests.toLocaleString()} {isRTL ? 'طلب اليوم' : 'today'}
            </span>
          </div>
          {usagePercent !== null && (
            <div className="h-1.5 bg-slate-700 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${usagePercent}%` }}
                className={`h-full rounded-full ${
                  usagePercent > 90 ? 'bg-red-500' :
                  usagePercent > 70 ? 'bg-amber-500' :
                  'bg-emerald-500'
                }`}
              />
            </div>
          )}
          {provider.usage.estimatedCost !== undefined && provider.usage.estimatedCost > 0 && (
            <div className={`text-xs text-slate-500 mt-1 ${isRTL ? 'text-right' : ''}`}>
              ${provider.usage.estimatedCost.toFixed(4)} {isRTL ? 'التكلفة التقديرية' : 'estimated cost'}
            </div>
          )}
        </div>
      )}

      {/* Quick Links */}
      <div className={`px-4 pb-3 flex items-center gap-2 border-t border-slate-700/50 pt-3 ${isRTL ? 'flex-row-reverse' : ''}`}>
        <a
          href={provider.website}
          target="_blank"
          rel="noopener noreferrer"
          className={`flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-300 transition ${isRTL ? 'flex-row-reverse' : ''}`}
        >
          <Icons.Globe className="w-3.5 h-3.5" />
          {isRTL ? 'الموقع' : 'Website'}
        </a>
        <span className="text-slate-700">•</span>
        <a
          href={provider.docsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={`flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-300 transition ${isRTL ? 'flex-row-reverse' : ''}`}
        >
          <Icons.FileText className="w-3.5 h-3.5" />
          {isRTL ? 'التوثيق' : 'Docs'}
        </a>
        {provider.pricingUrl && (
          <>
            <span className="text-slate-700">•</span>
            <a
              href={provider.pricingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-300 transition ${isRTL ? 'flex-row-reverse' : ''}`}
            >
              <Icons.CreditCard className="w-3.5 h-3.5" />
              {isRTL ? 'الأسعار' : 'Pricing'}
            </a>
          </>
        )}
        <span className="text-slate-700">•</span>
        <button
          onClick={() => setShowSteps(!showSteps)}
          className={`flex items-center gap-1.5 text-xs text-slate-500 hover:text-amber-400 transition ${isRTL ? 'flex-row-reverse' : ''}`}
        >
          <Icons.HelpCircle className="w-3.5 h-3.5" />
          {isRTL ? 'كيفية الاستخدام' : 'How to use'}
          <Icons.ChevronDown className={`w-3 h-3 transition-transform ${showSteps ? 'rotate-180' : ''}`} />
        </button>
      </div>

      {/* Available Endpoints - for multi-service APIs */}
      {provider.endpoints && provider.endpoints.length > 0 && (
        <div className="px-4 pb-3 border-t border-slate-700/50 pt-3">
          <div className={`flex items-center gap-2 mb-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
            <Icons.Layers className="w-4 h-4 text-amber-400" />
            <span className="text-xs font-medium text-slate-300">
              {isRTL ? 'الخدمات المتاحة (مفتاح واحد لكل الخدمات)' : 'Available Services (one key for all)'}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {provider.endpoints.map((endpoint) => (
              <div
                key={endpoint.id}
                className={`flex items-center gap-2 px-2 py-1.5 bg-slate-700/30 rounded-lg ${isRTL ? 'flex-row-reverse' : ''}`}
              >
                <Icons.CheckCircle2 
                  className="w-3.5 h-3.5 shrink-0" 
                  style={{ color: endpoint.enabled ? provider.color : '#64748b' }}
                />
                <div className={`flex-1 min-w-0 ${isRTL ? 'text-right' : ''}`}>
                  <div className="text-xs text-white truncate">
                    {isRTL ? endpoint.nameAr : endpoint.name}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Setup Steps */}
      <AnimatePresence>
        {showSteps && provider.setupSteps && provider.setupSteps.length > 0 && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 space-y-2">
              <div className={`text-xs font-medium text-slate-400 mb-2 ${isRTL ? 'text-right' : ''}`}>
                {isRTL ? '📋 خطوات الإعداد:' : '📋 Setup Steps:'}
              </div>
              {provider.setupSteps.map((step, index) => (
                <div
                  key={step.step}
                  className={`flex items-start gap-3 ${isRTL ? 'flex-row-reverse' : ''}`}
                >
                  <div 
                    className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
                    style={{ 
                      backgroundColor: `${provider.color}20`,
                      color: provider.color 
                    }}
                  >
                    {step.step}
                  </div>
                  <div className={`flex-1 ${isRTL ? 'text-right' : ''}`}>
                    <div className="text-sm text-white font-medium">
                      {isRTL ? step.titleAr : step.title}
                    </div>
                    <div className="text-xs text-slate-400">
                      {isRTL ? step.descriptionAr : step.description}
                    </div>
                    {step.link && (
                      <a
                        href={step.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`inline-flex items-center gap-1 text-xs text-amber-400 hover:text-amber-300 mt-1 ${isRTL ? 'flex-row-reverse' : ''}`}
                      >
                        <Icons.ExternalLink className="w-3 h-3" />
                        {isRTL ? 'افتح الرابط' : 'Open link'}
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Config Modal */}
      <AnimatePresence>
        {showConfig && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setShowConfig(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-800 rounded-xl p-6 w-full max-w-md border border-slate-700"
              onClick={e => e.stopPropagation()}
            >
              <div className={`flex items-center gap-3 mb-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
                <div 
                  className="w-10 h-10 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: `${provider.color}20` }}
                >
                  <IconComponent className="w-5 h-5" style={{ color: provider.color }} />
                </div>
                <div className={isRTL ? 'text-right' : ''}>
                  <h3 className="font-medium text-white">
                    {isRTL ? provider.nameAr : provider.name}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {isRTL ? 'إعداد مفتاح API' : 'Configure API Key'}
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className={`block text-sm text-slate-400 mb-2 ${isRTL ? 'text-right' : ''}`}>
                    {isRTL ? 'مفتاح API' : 'API Key'}
                  </label>
                  <div className="relative">
                    <input
                      type={showKey ? 'text' : 'password'}
                      value={apiKeyInput}
                      onChange={e => setApiKeyInput(e.target.value)}
                      placeholder={isRTL ? 'أدخل مفتاح API...' : 'Enter API key...'}
                      className={`w-full bg-slate-900/50 border border-slate-600 rounded-lg px-4 py-2 text-white placeholder:text-slate-500 focus:border-amber-500/50 focus:outline-none ${isRTL ? 'text-right pl-10' : 'pr-10'}`}
                    />
                    <button
                      onClick={() => setShowKey(!showKey)}
                      className={`absolute top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 ${isRTL ? 'left-3' : 'right-3'}`}
                    >
                      {showKey ? <Icons.EyeOff className="w-5 h-5" /> : <Icons.Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                {provider.docsUrl && (
                  <a
                    href={provider.docsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`flex items-center gap-2 text-sm text-amber-400 hover:text-amber-300 ${isRTL ? 'flex-row-reverse' : ''}`}
                  >
                    <Icons.ExternalLink className="w-4 h-4" />
                    {isRTL ? 'الحصول على مفتاح API' : 'Get API Key'}
                  </a>
                )}

                <div className={`flex gap-3 ${isRTL ? 'flex-row-reverse' : ''}`}>
                  <button
                    onClick={() => setShowConfig(false)}
                    className="flex-1 px-4 py-2 bg-slate-700 rounded-lg text-slate-300 hover:bg-slate-600 transition"
                  >
                    {isRTL ? 'إلغاء' : 'Cancel'}
                  </button>
                  <button
                    onClick={handleSaveConfig}
                    disabled={!apiKeyInput.trim()}
                    className="flex-1 px-4 py-2 bg-amber-500 rounded-lg text-slate-900 font-medium hover:bg-amber-400 transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isRTL ? 'حفظ' : 'Save'}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Disconnect Confirmation Modal */}
      <AnimatePresence>
        {showDisconnectConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setShowDisconnectConfirm(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-800 rounded-xl p-6 w-full max-w-sm border border-red-500/30"
              onClick={e => e.stopPropagation()}
            >
              <div className={`flex items-center gap-3 mb-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
                <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center">
                  <Icons.Unlink className="w-6 h-6 text-red-400" />
                </div>
                <div className={isRTL ? 'text-right' : ''}>
                  <h3 className="font-medium text-white">
                    {isRTL ? 'إلغاء الربط' : 'Disconnect API'}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {isRTL ? provider.nameAr : provider.name}
                  </p>
                </div>
              </div>

              <p className={`text-sm text-slate-400 mb-6 ${isRTL ? 'text-right' : ''}`}>
                {isRTL 
                  ? 'هل أنت متأكد من إلغاء ربط هذا الـ API؟ سيتم حذف مفتاح API المحفوظ.'
                  : 'Are you sure you want to disconnect this API? The saved API key will be removed.'
                }
              </p>

              <div className={`flex gap-3 ${isRTL ? 'flex-row-reverse' : ''}`}>
                <button
                  onClick={() => setShowDisconnectConfirm(false)}
                  className="flex-1 px-4 py-2 bg-slate-700 rounded-lg text-slate-300 hover:bg-slate-600 transition"
                >
                  {isRTL ? 'إلغاء' : 'Cancel'}
                </button>
                <button
                  onClick={() => {
                    onDisconnect?.();
                    setShowDisconnectConfirm(false);
                  }}
                  className={`flex-1 px-4 py-2 bg-red-500 rounded-lg text-white font-medium hover:bg-red-600 transition flex items-center justify-center gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}
                >
                  <Icons.Unlink className="w-4 h-4" />
                  {isRTL ? 'إلغاء الربط' : 'Disconnect'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default APICard;

