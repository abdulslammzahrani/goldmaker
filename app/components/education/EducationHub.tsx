import { motion, AnimatePresence } from 'motion/react';
import { GraduationCap, BookOpen, BookMarked, BrainCircuit, PlayCircle, X } from 'lucide-react';
import { useState } from 'react';
import { StrategyLibrary } from './StrategyLibrary';
import { TradingJournal } from './TradingJournal';
import { QuizTests } from './QuizTests';
import { VideoTutorials } from './VideoTutorials';

type EducationFeature = 'strategies' | 'journal' | 'quiz' | 'videos' | null;

export function EducationHub() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeFeature, setActiveFeature] = useState<EducationFeature>(null);

  const educationFeatures = [
    {
      id: 'strategies' as const,
      icon: BookOpen,
      label: 'مكتبة الاستراتيجيات',
      description: 'استراتيجيات جاهزة',
      color: '#7C4DFF',
    },
    {
      id: 'journal' as const,
      icon: BookMarked,
      label: 'يومية التداول',
      description: 'وثق صفقاتك',
      color: '#F5C518',
    },
    {
      id: 'quiz' as const,
      icon: BrainCircuit,
      label: 'الاختبارات',
      description: 'اختبر معرفتك',
      color: '#00E676',
    },
    {
      id: 'videos' as const,
      icon: PlayCircle,
      label: 'دروس الفيديو',
      description: 'تعلم بالفيديو',
      color: '#FF1744',
    },
  ];

  const renderFeatureContent = () => {
    switch (activeFeature) {
      case 'strategies':
        return <StrategyLibrary />;
      case 'journal':
        return <TradingJournal />;
      case 'quiz':
        return <QuizTests />;
      case 'videos':
        return <VideoTutorials />;
      default:
        return null;
    }
  };

  return (
    <>
      {/* Education Hub Floating Button */}
      <motion.button
        onClick={() => setIsOpen(true)}
        className="fixed top-20 right-4 z-50 w-14 h-14 bg-gradient-to-br from-[#F5C518] to-[#FF9800] rounded-full shadow-lg shadow-[#F5C518]/50 flex items-center justify-center"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        animate={{
          boxShadow: [
            '0 0 20px rgba(245, 197, 24, 0.5)',
            '0 0 30px rgba(245, 197, 24, 0.8)',
            '0 0 20px rgba(245, 197, 24, 0.5)',
          ],
        }}
        transition={{
          boxShadow: {
            duration: 2,
            repeat: Infinity,
          },
        }}
      >
        <GraduationCap className="w-6 h-6 text-zinc-950" />
      </motion.button>

      {/* Education Hub Modal */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                setIsOpen(false);
                setActiveFeature(null);
              }}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50"
            />

            {/* Modal Content */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="fixed inset-4 z-50 bg-zinc-900/95 backdrop-blur-xl border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col"
            >
              {/* Header */}
              <div className="px-6 py-4 border-b border-zinc-800 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-[#F5C518] to-[#FF9800] rounded-lg flex items-center justify-center">
                    <GraduationCap className="w-5 h-5 text-zinc-950" />
                  </div>
                  <div>
                    <h2 className="font-bold text-lg">مركز التعليم والاستراتيجيات</h2>
                    <p className="text-xs text-zinc-500 font-mono">Education & Strategy Hub</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setIsOpen(false);
                    setActiveFeature(null);
                  }}
                  className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-zinc-800 transition-colors"
                >
                  <X className="w-5 h-5 text-zinc-400" />
                </button>
              </div>

              {/* Content */}
              <div className="flex-1 overflow-y-auto">
                {!activeFeature ? (
                  /* Feature Grid */
                  <div className="p-6">
                    <div className="grid grid-cols-2 gap-3">
                      {educationFeatures.map((feature, idx) => (
                        <motion.button
                          key={feature.id}
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: idx * 0.1 }}
                          onClick={() => setActiveFeature(feature.id)}
                          className="bg-zinc-800/50 backdrop-blur-md border border-zinc-700 rounded-xl p-4 text-right hover:border-zinc-600 transition-all aspect-square flex flex-col justify-between"
                        >
                          <div
                            className="w-12 h-12 rounded-lg flex items-center justify-center"
                            style={{ backgroundColor: `${feature.color}15` }}
                          >
                            <feature.icon className="w-6 h-6" style={{ color: feature.color }} />
                          </div>
                          <div>
                            <h3 className="font-bold text-white mb-1">{feature.label}</h3>
                            <p className="text-xs text-zinc-500">{feature.description}</p>
                          </div>
                        </motion.button>
                      ))}
                    </div>

                    {/* Info Banner */}
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.4 }}
                      className="mt-4 bg-[#F5C518]/10 border border-[#F5C518]/30 rounded-lg p-4"
                    >
                      <div className="flex items-start gap-3">
                        <GraduationCap className="w-5 h-5 text-[#F5C518] flex-shrink-0 mt-0.5" />
                        <div>
                          <h4 className="font-bold text-sm text-[#F5C518] mb-1">
                            تعلم وطور مهاراتك
                          </h4>
                          <p className="text-xs text-zinc-400">
                            استكشف استراتيجيات التداول، وثق صفقاتك، اختبر معرفتك، وتعلم من دروس
                            الفيديو الاحترافية.
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  </div>
                ) : (
                  /* Feature Detail */
                  <div className="p-6">
                    <button
                      onClick={() => setActiveFeature(null)}
                      className="mb-4 text-sm text-zinc-400 hover:text-white transition-colors flex items-center gap-2"
                    >
                      ← العودة إلى القائمة
                    </button>
                    {renderFeatureContent()}
                  </div>
                )}
              </div>

              {/* Scanline Effect */}
              <div
                className="absolute inset-0 pointer-events-none opacity-5"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.03) 2px, rgba(255,255,255,0.03) 4px)',
                }}
              />
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
