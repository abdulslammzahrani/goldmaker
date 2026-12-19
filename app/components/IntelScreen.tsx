import { motion, AnimatePresence } from 'motion/react';
import { Newspaper, Brain, GraduationCap, TrendingUp } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useDataIntegration } from '../contexts/DataIntegrationContext';

// Market Data Components - Removed (now in separate screens)

// AI Components
import { SentimentAnalysis } from './ai/SentimentAnalysis';
import { AlertsNotifications } from './notifications/AlertsNotifications';

// Education Components
import { StrategyLibrary } from './education/StrategyLibrary';
import { VideoTutorials } from './education/VideoTutorials';

// Analytics Components
import { MarketHeatmap } from './analytics/MarketHeatmap';
import { PerformanceDashboard } from './analytics/PerformanceDashboard';

type IntelTab = 'ai' | 'education' | 'analytics';

export function IntelScreen() {
  const [activeTab, setActiveTab] = useState<IntelTab>('ai');

  const tabs = [
    {
      id: 'ai' as const,
      label: 'الذكاء',
      icon: Brain,
      color: '#7C4DFF',
    },
    {
      id: 'education' as const,
      label: 'التعليم',
      icon: GraduationCap,
      color: '#F5C518',
    },
    {
      id: 'analytics' as const,
      label: 'التحليلات',
      icon: TrendingUp,
      color: '#FF1744',
    },
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'ai':
        return (
          <div className="space-y-6">
            <SentimentAnalysis />
            <div className="border-t border-zinc-800 pt-6">
              <AlertsNotifications />
            </div>
          </div>
        );
      case 'education':
        return (
          <div className="space-y-6">
            <StrategyLibrary />
            <div className="border-t border-zinc-800 pt-6">
              <VideoTutorials />
            </div>
          </div>
        );
      case 'analytics':
        return (
          <div className="space-y-6">
            <MarketHeatmap />
            <div className="border-t border-zinc-800 pt-6">
              <PerformanceDashboard />
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  const activeTabData = tabs.find(t => t.id === activeTab);

  return (
    <div className="pb-24">
      {/* Header */}
      <div className="px-4 py-5 border-b border-zinc-800 bg-gradient-to-b from-zinc-950 to-transparent">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-2xl font-bold tracking-tight mb-2">
            مركز الاستخبارات
          </h1>
          <p className="text-sm text-zinc-500 font-mono">
            Intelligence Center
          </p>
        </motion.div>
      </div>

      {/* Tab Navigation */}
      <div className="sticky top-0 z-30 bg-zinc-950/95 backdrop-blur-md border-b border-zinc-800">
        <div className="px-4 py-3">
          <div className="grid grid-cols-4 gap-2">
            {tabs.map((tab, idx) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;

              return (
                <motion.button
                  key={tab.id}
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative py-3 rounded-lg transition-all ${
                    isActive
                      ? 'bg-zinc-800/50'
                      : 'hover:bg-zinc-900/30'
                  }`}
                >
                  <div className="flex flex-col items-center gap-1">
                    <Icon
                      className="w-5 h-5"
                      style={{ color: isActive ? tab.color : '#71717a' }}
                    />
                    <span
                      className="text-xs font-bold"
                      style={{ color: isActive ? tab.color : '#71717a' }}
                    >
                      {tab.label}
                    </span>
                  </div>

                  {/* Active Indicator */}
                  {isActive && (
                    <motion.div
                      layoutId="activeTab"
                      className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full"
                      style={{ backgroundColor: tab.color }}
                    />
                  )}
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Scanline Effect */}
        <div
          className="absolute inset-0 pointer-events-none opacity-10"
          style={{
            backgroundImage:
              'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.03) 2px, rgba(255,255,255,0.03) 4px)',
          }}
        />
      </div>

      {/* Tab Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
          className="px-4 py-5"
        >
          {/* Tab Header */}
          <div className="mb-5">
            <div className="flex items-center gap-3 mb-2">
              {activeTabData && (
                <>
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: `${activeTabData.color}15` }}
                  >
                    <activeTabData.icon
                      className="w-5 h-5"
                      style={{ color: activeTabData.color }}
                    />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold">{activeTabData.label}</h2>
                    <p className="text-xs text-zinc-600 font-mono">
                      {activeTab === 'ai' && 'تحليلات الذكاء الاصطناعي'}
                      {activeTab === 'education' && 'استراتيجيات ودروس تعليمية'}
                      {activeTab === 'analytics' && 'تحليلات وإحصائيات متقدمة'}
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Content */}
          {renderTabContent()}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}