import { useState } from 'react';
import { motion } from 'motion/react';
import { Eye, Globe, Briefcase, Scale } from 'lucide-react';
import { SovereignHeatmap } from './institutional/SovereignHeatmap';
import { WhaleWatch } from './institutional/WhaleWatch';
import { SmartMoneyMeter } from './institutional/SmartMoneyMeter';

type InstitutionalTab = 'sovereign' | 'whales' | 'cot';

export function InstitutionalRadar() {
  const [activeTab, setActiveTab] = useState<InstitutionalTab>('sovereign');

  const tabs = [
    { id: 'sovereign' as InstitutionalTab, label: 'البنوك المركزية', icon: Globe, color: '#F5C518' },
    { id: 'whales' as InstitutionalTab, label: 'الحيتان', icon: Briefcase, color: '#7C4DFF' },
    { id: 'cot' as InstitutionalTab, label: 'المال الذكي', icon: Scale, color: '#00E676' },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'sovereign':
        return <SovereignHeatmap />;
      case 'whales':
        return <WhaleWatch />;
      case 'cot':
        return <SmartMoneyMeter />;
    }
  };

  return (
    <div className="pb-24">
      {/* Header */}
      <div className="sticky top-[73px] z-30 bg-zinc-950/95 backdrop-blur-md border-b border-zinc-800">
        <div className="px-4 pt-6 pb-4">
          <div className="flex items-center gap-3 mb-6">
            <div className="relative">
              <div className="w-12 h-12 bg-gradient-to-br from-[#F5C518] to-[#F5C518]/60 rounded-xl flex items-center justify-center">
                <Eye className="w-7 h-7 text-zinc-950" />
              </div>
              {/* Pulse Effect */}
              <motion.div
                className="absolute inset-0 bg-[#F5C518]/30 rounded-xl"
                animate={{
                  scale: [1, 1.2, 1],
                  opacity: [0.5, 0, 0.5],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                }}
              />
            </div>
            <div>
              <h1 className="text-3xl font-bold">رادار المؤسسات</h1>
              <p className="text-sm text-zinc-500">ماذا يفعل كبار اللاعبين بالذهب؟</p>
            </div>
          </div>

          {/* Tabs */}
          <div className="grid grid-cols-3 gap-2">
            {tabs.map(tab => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;

              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative py-3 px-3 rounded-lg transition-all ${
                    isActive
                      ? 'bg-zinc-900 border-2'
                      : 'bg-zinc-900/30 border border-zinc-800 hover:border-zinc-700'
                  }`}
                  style={{
                    borderColor: isActive ? tab.color : undefined,
                  }}
                >
                  <div className="flex flex-col items-center gap-1.5">
                    <Icon
                      className="w-5 h-5"
                      style={{ color: isActive ? tab.color : '#71717a' }}
                    />
                    <span
                      className={`text-xs font-bold ${
                        isActive ? 'text-white' : 'text-zinc-500'
                      }`}
                    >
                      {tab.label}
                    </span>
                  </div>

                  {/* Active Indicator */}
                  {isActive && (
                    <motion.div
                      layoutId="activeInstitutionalTab"
                      className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full"
                      style={{ backgroundColor: tab.color }}
                      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                    />
                  )}
                </button>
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

      {/* Content */}
      <div className="px-4 pt-6">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.2 }}
        >
          {renderContent()}
        </motion.div>
      </div>
    </div>
  );
}
