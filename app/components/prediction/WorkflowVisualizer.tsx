/**
 * WorkflowVisualizer Component
 * عرض تدفق العمل التفاعلي للخوارزمية
 */

import { motion } from 'motion/react';
import { 
  Database,
  Newspaper,
  BarChart3,
  Building2,
  Brain,
  ArrowDown,
  ArrowLeft,
  CheckCircle2,
  Loader2
} from 'lucide-react';
import { GoldenSightOutput } from '../../services/GoldenSightAI';

interface WorkflowVisualizerProps {
  result: GoldenSightOutput | null;
  isRunning: boolean;
}

export function WorkflowVisualizer({ result, isRunning }: WorkflowVisualizerProps) {
  const dataSources = [
    { 
      id: 'news', 
      name: 'الأخبار', 
      nameEn: 'News',
      icon: Newspaper, 
      color: '#00E676',
      value: result?.reasoning.sentiment.newsCount || 0,
      unit: 'خبر'
    },
    { 
      id: 'technical', 
      name: 'الفني', 
      nameEn: 'Technical',
      icon: BarChart3, 
      color: '#F5C518',
      value: result?.reasoning.quantitative.technicalScore || 0,
      unit: 'نقطة'
    },
    { 
      id: 'institutional', 
      name: 'المؤسسي', 
      nameEn: 'Institutional',
      icon: Building2, 
      color: '#7C4DFF',
      value: result?.reasoning.regime || 'N/A',
      unit: ''
    },
    { 
      id: 'ai', 
      name: 'AI', 
      nameEn: 'AI Analysis',
      icon: Brain, 
      color: '#FF6B35',
      value: result?.confidence || 0,
      unit: '%'
    },
  ];

  return (
    <div className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-6">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-gradient-to-br from-[#F5C518] to-[#F5C518]/60 rounded-lg flex items-center justify-center">
          <Database className="w-5 h-5 text-zinc-950" />
        </div>
        <div>
          <h3 className="font-mono font-bold text-white">Data Workflow</h3>
          <p className="text-xs text-zinc-500">تدفق البيانات</p>
        </div>
      </div>

      {/* Data Sources */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        {dataSources.map((source, index) => {
          const Icon = source.icon;
          return (
            <motion.div
              key={source.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1 }}
              className="relative"
            >
              <div 
                className="p-4 rounded-lg border transition-all"
                style={{ 
                  backgroundColor: `${source.color}10`,
                  borderColor: `${source.color}30`
                }}
              >
                <div className="flex items-center gap-2 mb-2">
                  <Icon className="w-4 h-4" style={{ color: source.color }} />
                  <span className="text-xs font-mono text-zinc-400">{source.nameEn}</span>
                </div>
                <div className="text-lg font-mono font-bold text-white">
                  {typeof source.value === 'number' 
                    ? source.value.toFixed(0) 
                    : source.value}
                  <span className="text-xs text-zinc-500 mr-1">{source.unit}</span>
                </div>
                <div className="text-xs text-zinc-500">{source.name}</div>

                {/* Status Indicator */}
                <div className="absolute top-2 left-2">
                  {isRunning ? (
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                    >
                      <Loader2 className="w-3 h-3 text-[#F5C518]" />
                    </motion.div>
                  ) : result ? (
                    <CheckCircle2 className="w-3 h-3 text-[#00E676]" />
                  ) : null}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Flow Arrow */}
      <div className="flex justify-center mb-6">
        <motion.div
          animate={isRunning ? { y: [0, 5, 0] } : {}}
          transition={{ duration: 1, repeat: Infinity }}
          className="flex flex-col items-center"
        >
          <ArrowDown className={`w-6 h-6 ${isRunning ? 'text-[#F5C518]' : 'text-zinc-600'}`} />
          <span className="text-xs text-zinc-500 mt-1">معالجة</span>
        </motion.div>
      </div>

      {/* Processing Center */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className={`relative p-6 rounded-lg border text-center ${
          isRunning 
            ? 'border-[#F5C518] bg-[#F5C518]/10' 
            : result 
              ? 'border-[#00E676] bg-[#00E676]/10'
              : 'border-zinc-700 bg-zinc-800/50'
        }`}
      >
        {/* Animated Border */}
        {isRunning && (
          <motion.div
            className="absolute inset-0 rounded-lg"
            style={{
              background: 'linear-gradient(90deg, transparent, #F5C518, transparent)',
              backgroundSize: '200% 100%',
            }}
            animate={{
              backgroundPosition: ['200% 0%', '-200% 0%'],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: 'linear',
            }}
          />
        )}

        <div className="relative">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center">
            {isRunning ? (
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
              >
                <Brain className="w-8 h-8 text-[#F5C518]" />
              </motion.div>
            ) : (
              <Brain className={`w-8 h-8 ${result ? 'text-[#00E676]' : 'text-zinc-500'}`} />
            )}
          </div>

          <h4 className="text-lg font-mono font-bold text-white mb-1">
            Golden Sight AI
          </h4>
          <p className="text-sm text-zinc-400">
            {isRunning 
              ? 'جاري تحليل البيانات...'
              : result 
                ? 'التحليل مكتمل'
                : 'في انتظار البدء'}
          </p>

          {/* Phases Progress */}
          {result && (
            <div className="mt-4 flex justify-center gap-1">
              {result.phases.map((phase, index) => (
                <motion.div
                  key={phase.phase}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.6 + index * 0.1 }}
                  className={`w-3 h-3 rounded-full ${
                    phase.status === 'completed' ? 'bg-[#00E676]' :
                    phase.status === 'running' ? 'bg-[#F5C518]' :
                    phase.status === 'error' ? 'bg-[#FF1744]' :
                    'bg-zinc-600'
                  }`}
                  title={phase.nameAr}
                />
              ))}
            </div>
          )}
        </div>
      </motion.div>

      {/* Flow Arrow */}
      <div className="flex justify-center my-6">
        <motion.div
          animate={result ? { y: [0, 5, 0] } : {}}
          transition={{ duration: 1, repeat: Infinity }}
          className="flex flex-col items-center"
        >
          <ArrowDown className={`w-6 h-6 ${result ? 'text-[#00E676]' : 'text-zinc-600'}`} />
          <span className="text-xs text-zinc-500 mt-1">نتيجة</span>
        </motion.div>
      </div>

      {/* Output */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: result ? 1 : 0.5 }}
        transition={{ delay: 0.8 }}
        className={`p-4 rounded-lg border text-center ${
          result 
            ? 'border-[#7C4DFF] bg-[#7C4DFF]/10'
            : 'border-zinc-700 bg-zinc-800/30'
        }`}
      >
        <div className="text-xs text-zinc-500 mb-1">القرار النهائي</div>
        <div className={`text-xl font-mono font-bold ${
          result 
            ? result.decision.includes('BUY') ? 'text-[#00E676]' :
              result.decision.includes('SELL') || result.decision === 'LIQUIDATE' ? 'text-[#FF1744]' :
              'text-[#F5C518]'
            : 'text-zinc-600'
        }`}>
          {result ? result.decision : '---'}
        </div>
        {result && (
          <div className="text-sm text-zinc-400 mt-1">
            ثقة: {result.confidence}%
          </div>
        )}
      </motion.div>

      {/* Legend */}
      <div className="mt-6 pt-4 border-t border-zinc-800">
        <div className="flex items-center justify-center gap-4 text-xs">
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-[#00E676]" />
            <span className="text-zinc-500">مكتمل</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-[#F5C518]" />
            <span className="text-zinc-500">قيد التنفيذ</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-zinc-600" />
            <span className="text-zinc-500">في الانتظار</span>
          </div>
        </div>
      </div>
    </div>
  );
}
















