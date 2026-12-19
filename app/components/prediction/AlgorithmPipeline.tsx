/**
 * AlgorithmPipeline Component
 * عرض المراحل الخمس للخوارزمية Golden Sight AI
 */

import { motion } from 'motion/react';
import { 
  Sigma, 
  Globe2, 
  Brain, 
  Target, 
  Shield,
  CheckCircle2,
  Loader2,
  AlertCircle,
  Clock
} from 'lucide-react';
import { PhaseStatus } from '../../services/GoldenSightAI';

interface AlgorithmPipelineProps {
  phases: PhaseStatus[];
  isRunning: boolean;
}

const phaseIcons = [Sigma, Globe2, Brain, Target, Shield];
const phaseColors = ['#F5C518', '#00E676', '#7C4DFF', '#FF6B35', '#FF1744'];

export function AlgorithmPipeline({ phases, isRunning }: AlgorithmPipelineProps) {
  const getStatusIcon = (status: PhaseStatus['status']) => {
    switch (status) {
      case 'completed':
        return <CheckCircle2 className="w-4 h-4 text-[#00E676]" />;
      case 'running':
        return (
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          >
            <Loader2 className="w-4 h-4 text-[#F5C518]" />
          </motion.div>
        );
      case 'error':
        return <AlertCircle className="w-4 h-4 text-[#FF1744]" />;
      default:
        return <Clock className="w-4 h-4 text-zinc-500" />;
    }
  };

  const getStatusColor = (status: PhaseStatus['status']) => {
    switch (status) {
      case 'completed':
        return 'border-[#00E676] bg-[#00E676]/10';
      case 'running':
        return 'border-[#F5C518] bg-[#F5C518]/10';
      case 'error':
        return 'border-[#FF1744] bg-[#FF1744]/10';
      default:
        return 'border-zinc-700 bg-zinc-800/50';
    }
  };

  return (
    <div className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-[#7C4DFF] to-[#7C4DFF]/60 rounded-lg flex items-center justify-center">
            <Brain className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-mono font-bold text-white">Algorithm Pipeline</h3>
            <p className="text-xs text-zinc-500">خط أنابيب الخوارزمية</p>
          </div>
        </div>
        
        {isRunning && (
          <motion.div
            className="flex items-center gap-2 px-3 py-1.5 bg-[#F5C518]/10 border border-[#F5C518]/30 rounded-full"
            animate={{ opacity: [0.7, 1, 0.7] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          >
            <motion.div
              className="w-2 h-2 bg-[#F5C518] rounded-full"
              animate={{ scale: [1, 1.3, 1] }}
              transition={{ duration: 1, repeat: Infinity }}
            />
            <span className="text-xs font-mono text-[#F5C518]">PROCESSING</span>
          </motion.div>
        )}
      </div>

      {/* Pipeline */}
      <div className="space-y-3">
        {phases.map((phase, index) => {
          const Icon = phaseIcons[index];
          const color = phaseColors[index];

          return (
            <motion.div
              key={phase.phase}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="relative"
            >
              {/* Connection Line */}
              {index < phases.length - 1 && (
                <div 
                  className={`absolute right-5 top-14 w-0.5 h-6 ${
                    phase.status === 'completed' ? 'bg-[#00E676]' : 'bg-zinc-700'
                  }`}
                />
              )}

              <div
                className={`flex items-center gap-4 p-4 rounded-lg border transition-all ${getStatusColor(phase.status)}`}
              >
                {/* Phase Icon */}
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
                  style={{ 
                    backgroundColor: `${color}20`,
                    border: `1px solid ${color}40`
                  }}
                >
                  <Icon className="w-5 h-5" style={{ color }} />
                </div>

                {/* Phase Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-zinc-500">
                      Phase {phase.phase}
                    </span>
                    <span className="text-zinc-600">•</span>
                    <span className="text-sm font-medium text-white truncate">
                      {phase.name}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 mt-0.5">{phase.nameAr}</p>
                </div>

                {/* Status */}
                <div className="flex items-center gap-2 shrink-0">
                  {getStatusIcon(phase.status)}
                  <span className={`text-xs font-mono ${
                    phase.status === 'completed' ? 'text-[#00E676]' :
                    phase.status === 'running' ? 'text-[#F5C518]' :
                    phase.status === 'error' ? 'text-[#FF1744]' :
                    'text-zinc-500'
                  }`}>
                    {phase.status === 'completed' ? 'DONE' :
                     phase.status === 'running' ? 'RUN' :
                     phase.status === 'error' ? 'ERR' :
                     'WAIT'}
                  </span>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Summary */}
      <div className="mt-6 pt-4 border-t border-zinc-800">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <div className="text-2xl font-mono font-bold text-[#00E676]">
              {phases.filter(p => p.status === 'completed').length}
            </div>
            <div className="text-xs text-zinc-500">مكتمل</div>
          </div>
          <div>
            <div className="text-2xl font-mono font-bold text-[#F5C518]">
              {phases.filter(p => p.status === 'running').length}
            </div>
            <div className="text-xs text-zinc-500">قيد التنفيذ</div>
          </div>
          <div>
            <div className="text-2xl font-mono font-bold text-zinc-400">
              {phases.filter(p => p.status === 'pending').length}
            </div>
            <div className="text-xs text-zinc-500">في الانتظار</div>
          </div>
        </div>
      </div>
    </div>
  );
}
















