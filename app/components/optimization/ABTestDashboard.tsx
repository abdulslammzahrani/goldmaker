/**
 * ABTestDashboard Component
 * لوحة إدارة اختبارات A/B
 */

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  FlaskConical,
  Play,
  Pause,
  CheckCircle2,
  Trash2,
  Plus,
  TrendingUp,
  TrendingDown,
  Trophy,
  BarChart3,
  Clock,
  Target,
  ChevronDown,
  ChevronRight,
  AlertCircle,
  Settings,
} from 'lucide-react';
import {
  getABTestEngine,
  ABTest,
  AlgorithmVariant,
} from '../../services/optimization/ABTestEngine';
import { getParameterManager } from '../../services/optimization/ParameterManager';

// ============================================================================
// TYPES
// ============================================================================

interface ABTestDashboardProps {
  isOpen: boolean;
  onClose: () => void;
}

// ============================================================================
// COMPONENT
// ============================================================================

export function ABTestDashboard({ isOpen, onClose }: ABTestDashboardProps) {
  const [engine] = useState(() => getABTestEngine());
  const [paramManager] = useState(() => getParameterManager());
  const [tests, setTests] = useState<ABTest[]>([]);
  const [activeTest, setActiveTest] = useState<ABTest | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [expandedTestId, setExpandedTestId] = useState<string | null>(null);

  // Load tests
  useEffect(() => {
    const loadData = () => {
      setTests(engine.getAllTests());
      setActiveTest(engine.getActiveTest());
    };

    loadData();
    const unsubscribe = engine.subscribe(loadData);

    return () => unsubscribe();
  }, [engine]);

  // Actions
  const handleStartTest = useCallback(
    (id: string) => {
      engine.startTest(id);
    },
    [engine]
  );

  const handlePauseTest = useCallback(
    (id: string) => {
      engine.pauseTest(id);
    },
    [engine]
  );

  const handleResumeTest = useCallback(
    (id: string) => {
      engine.resumeTest(id);
    },
    [engine]
  );

  const handleCompleteTest = useCallback(
    (id: string) => {
      engine.completeTest(id);
    },
    [engine]
  );

  const handleDeleteTest = useCallback(
    (id: string) => {
      if (confirm('هل أنت متأكد من حذف هذا الاختبار؟')) {
        engine.deleteTest(id);
      }
    },
    [engine]
  );

  const handleApplyWinner = useCallback(
    (id: string) => {
      if (engine.applyWinner(id)) {
        // Show success
      }
    },
    [engine]
  );

  const getStatusColor = (status: ABTest['status']) => {
    switch (status) {
      case 'running':
        return '#00E676';
      case 'paused':
        return '#F5C518';
      case 'completed':
        return '#7C4DFF';
      case 'winner_a':
      case 'winner_b':
        return '#00E676';
      default:
        return '#71717a';
    }
  };

  const getStatusLabel = (status: ABTest['status']) => {
    switch (status) {
      case 'draft':
        return 'مسودة';
      case 'running':
        return 'قيد التشغيل';
      case 'paused':
        return 'متوقف مؤقتاً';
      case 'completed':
        return 'مكتمل';
      case 'winner_a':
        return 'الفائز: A';
      case 'winner_b':
        return 'الفائز: B';
      default:
        return status;
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className="fixed top-0 left-0 h-full w-[500px] bg-zinc-900 border-l border-zinc-800 z-50 flex flex-col overflow-hidden shadow-2xl"
      >
        {/* Header */}
        <div className="px-4 py-3 border-b border-zinc-800 bg-zinc-950">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FlaskConical className="w-5 h-5 text-[#7C4DFF]" />
              <h2 className="text-lg font-bold text-white">اختبارات A/B</h2>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowCreateModal(true)}
                className="flex items-center gap-1 px-3 py-1.5 bg-[#7C4DFF] hover:bg-[#7C4DFF]/80 rounded-lg text-sm text-white transition-colors"
              >
                <Plus className="w-4 h-4" />
                اختبار جديد
              </button>
              <button
                onClick={onClose}
                className="p-1 hover:bg-zinc-800 rounded transition-colors"
              >
                <ChevronRight className="w-5 h-5 text-zinc-400" />
              </button>
            </div>
          </div>
        </div>

        {/* Active Test Banner */}
        {activeTest && (
          <div className="px-4 py-3 bg-[#00E676]/10 border-b border-[#00E676]/20">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <motion.div
                  className="w-2 h-2 rounded-full bg-[#00E676]"
                  animate={{ opacity: [1, 0.5, 1] }}
                  transition={{ duration: 1, repeat: Infinity }}
                />
                <span className="text-sm text-[#00E676]">اختبار نشط:</span>
                <span className="text-sm text-white font-medium">{activeTest.nameAr}</span>
              </div>
              <button
                onClick={() => handlePauseTest(activeTest.id)}
                className="px-2 py-1 bg-[#F5C518]/20 hover:bg-[#F5C518]/30 rounded text-xs text-[#F5C518] transition-colors"
              >
                <Pause className="w-3 h-3" />
              </button>
            </div>
          </div>
        )}

        {/* Tests List */}
        <div className="flex-1 overflow-y-auto">
          {tests.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-zinc-500">
              <FlaskConical className="w-12 h-12 mb-3" />
              <p className="text-sm">لا توجد اختبارات A/B</p>
              <button
                onClick={() => setShowCreateModal(true)}
                className="mt-3 px-4 py-2 bg-[#7C4DFF] hover:bg-[#7C4DFF]/80 rounded-lg text-sm text-white transition-colors"
              >
                إنشاء اختبار جديد
              </button>
            </div>
          ) : (
            <div className="p-4 space-y-3">
              {tests.map((test) => (
                <TestCard
                  key={test.id}
                  test={test}
                  isExpanded={expandedTestId === test.id}
                  onToggleExpand={() =>
                    setExpandedTestId(expandedTestId === test.id ? null : test.id)
                  }
                  onStart={handleStartTest}
                  onPause={handlePauseTest}
                  onResume={handleResumeTest}
                  onComplete={handleCompleteTest}
                  onDelete={handleDeleteTest}
                  onApplyWinner={handleApplyWinner}
                  getStatusColor={getStatusColor}
                  getStatusLabel={getStatusLabel}
                />
              ))}
            </div>
          )}
        </div>

        {/* Create Modal */}
        <AnimatePresence>
          {showCreateModal && (
            <CreateTestModal
              onClose={() => setShowCreateModal(false)}
              onCreate={(name, nameAr, variantA, variantB) => {
                engine.createTest(name, nameAr, '', variantA, variantB);
                setShowCreateModal(false);
              }}
              paramManager={paramManager}
            />
          )}
        </AnimatePresence>
      </motion.div>
    </AnimatePresence>
  );
}

// ============================================================================
// TEST CARD COMPONENT
// ============================================================================

interface TestCardProps {
  test: ABTest;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onStart: (id: string) => void;
  onPause: (id: string) => void;
  onResume: (id: string) => void;
  onComplete: (id: string) => void;
  onDelete: (id: string) => void;
  onApplyWinner: (id: string) => void;
  getStatusColor: (status: ABTest['status']) => string;
  getStatusLabel: (status: ABTest['status']) => string;
}

function TestCard({
  test,
  isExpanded,
  onToggleExpand,
  onStart,
  onPause,
  onResume,
  onComplete,
  onDelete,
  onApplyWinner,
  getStatusColor,
  getStatusLabel,
}: TestCardProps) {
  return (
    <motion.div
      layout
      className="bg-zinc-800/50 rounded-lg overflow-hidden"
    >
      {/* Header */}
      <button
        onClick={onToggleExpand}
        className="w-full px-4 py-3 flex items-center justify-between hover:bg-zinc-800/80 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: `${getStatusColor(test.status)}20` }}
          >
            <FlaskConical
              className="w-4 h-4"
              style={{ color: getStatusColor(test.status) }}
            />
          </div>
          <div className="text-right">
            <div className="text-sm font-medium text-white">{test.nameAr}</div>
            <div className="text-xs text-zinc-500">{test.name}</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span
            className="px-2 py-1 rounded text-xs font-mono"
            style={{
              backgroundColor: `${getStatusColor(test.status)}20`,
              color: getStatusColor(test.status),
            }}
          >
            {getStatusLabel(test.status)}
          </span>
          {isExpanded ? (
            <ChevronDown className="w-4 h-4 text-zinc-400" />
          ) : (
            <ChevronRight className="w-4 h-4 text-zinc-400" />
          )}
        </div>
      </button>

      {/* Expanded Content */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 space-y-4">
              {/* Variants */}
              <div className="grid grid-cols-2 gap-3">
                <VariantCard
                  variant={test.variantA}
                  label="A"
                  result={test.resultA}
                  isWinner={test.status === 'winner_a'}
                />
                <VariantCard
                  variant={test.variantB}
                  label="B"
                  result={test.resultB}
                  isWinner={test.status === 'winner_b'}
                />
              </div>

              {/* Traffic Split */}
              <div className="bg-zinc-900 rounded-lg p-3">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-zinc-500">توزيع الحركة</span>
                  <span className="text-xs text-white">
                    A: {test.trafficSplit}% | B: {100 - test.trafficSplit}%
                  </span>
                </div>
                <div className="h-2 bg-zinc-800 rounded-full overflow-hidden flex">
                  <div
                    className="h-full bg-[#7C4DFF]"
                    style={{ width: `${test.trafficSplit}%` }}
                  />
                  <div
                    className="h-full bg-[#00E676]"
                    style={{ width: `${100 - test.trafficSplit}%` }}
                  />
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2">
                {test.status === 'draft' && (
                  <button
                    onClick={() => onStart(test.id)}
                    className="flex items-center gap-1 px-3 py-1.5 bg-[#00E676]/20 hover:bg-[#00E676]/30 rounded text-sm text-[#00E676] transition-colors"
                  >
                    <Play className="w-4 h-4" />
                    بدء
                  </button>
                )}
                {test.status === 'running' && (
                  <>
                    <button
                      onClick={() => onPause(test.id)}
                      className="flex items-center gap-1 px-3 py-1.5 bg-[#F5C518]/20 hover:bg-[#F5C518]/30 rounded text-sm text-[#F5C518] transition-colors"
                    >
                      <Pause className="w-4 h-4" />
                      إيقاف مؤقت
                    </button>
                    <button
                      onClick={() => onComplete(test.id)}
                      className="flex items-center gap-1 px-3 py-1.5 bg-[#7C4DFF]/20 hover:bg-[#7C4DFF]/30 rounded text-sm text-[#7C4DFF] transition-colors"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      إنهاء
                    </button>
                  </>
                )}
                {test.status === 'paused' && (
                  <button
                    onClick={() => onResume(test.id)}
                    className="flex items-center gap-1 px-3 py-1.5 bg-[#00E676]/20 hover:bg-[#00E676]/30 rounded text-sm text-[#00E676] transition-colors"
                  >
                    <Play className="w-4 h-4" />
                    استئناف
                  </button>
                )}
                {(test.status === 'winner_a' || test.status === 'winner_b') && (
                  <button
                    onClick={() => onApplyWinner(test.id)}
                    className="flex items-center gap-1 px-3 py-1.5 bg-[#00E676]/20 hover:bg-[#00E676]/30 rounded text-sm text-[#00E676] transition-colors"
                  >
                    <Trophy className="w-4 h-4" />
                    تطبيق الفائز
                  </button>
                )}
                <div className="flex-1" />
                <button
                  onClick={() => onDelete(test.id)}
                  className="p-1.5 hover:bg-[#FF1744]/20 rounded text-zinc-500 hover:text-[#FF1744] transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ============================================================================
// VARIANT CARD COMPONENT
// ============================================================================

interface VariantCardProps {
  variant: AlgorithmVariant;
  label: string;
  result?: ABTest['resultA'];
  isWinner: boolean;
}

function VariantCard({ variant, label, result, isWinner }: VariantCardProps) {
  const metrics = result?.metrics;

  return (
    <div
      className={`p-3 rounded-lg ${
        isWinner
          ? 'bg-[#00E676]/10 border border-[#00E676]/30'
          : 'bg-zinc-900 border border-zinc-800'
      }`}
    >
      <div className="flex items-center justify-between mb-2">
        <span
          className={`text-xs font-bold ${
            label === 'A' ? 'text-[#7C4DFF]' : 'text-[#00E676]'
          }`}
        >
          النسخة {label}
        </span>
        {isWinner && <Trophy className="w-4 h-4 text-[#00E676]" />}
      </div>
      <div className="text-sm text-white mb-2">{variant.nameAr}</div>

      {metrics && (
        <div className="space-y-1">
          <div className="flex justify-between text-xs">
            <span className="text-zinc-500">الدقة</span>
            <span className="text-white">{metrics.accuracy.toFixed(1)}%</span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-zinc-500">الربح/الخسارة</span>
            <span
              className={
                metrics.profitLoss >= 0 ? 'text-[#00E676]' : 'text-[#FF1744]'
              }
            >
              {metrics.profitLoss >= 0 ? '+' : ''}
              {metrics.profitLoss.toFixed(2)}
            </span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-zinc-500">Sharpe</span>
            <span className="text-white">{metrics.sharpeRatio.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-zinc-500">الصفقات</span>
            <span className="text-white">{metrics.totalTrades}</span>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// CREATE TEST MODAL
// ============================================================================

interface CreateTestModalProps {
  onClose: () => void;
  onCreate: (
    name: string,
    nameAr: string,
    variantA: AlgorithmVariant,
    variantB: AlgorithmVariant
  ) => void;
  paramManager: ReturnType<typeof getParameterManager>;
}

function CreateTestModal({ onClose, onCreate, paramManager }: CreateTestModalProps) {
  const [name, setName] = useState('');
  const [nameAr, setNameAr] = useState('');
  const [variantAName, setVariantAName] = useState('النسخة الأصلية');
  const [variantBName, setVariantBName] = useState('النسخة المعدلة');

  const handleCreate = () => {
    if (!nameAr.trim()) return;

    const currentParams = paramManager.getAllValues();

    const variantA: AlgorithmVariant = {
      id: `variant_a_${Date.now()}`,
      name: 'Control',
      nameAr: variantAName,
      parameters: { ...currentParams },
    };

    const variantB: AlgorithmVariant = {
      id: `variant_b_${Date.now()}`,
      name: 'Treatment',
      nameAr: variantBName,
      parameters: { ...currentParams },
    };

    onCreate(name || nameAr, nameAr, variantA, variantB);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/80 z-[60] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-zinc-900 rounded-xl border border-zinc-800 w-full max-w-md p-5"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-lg font-bold text-white mb-4">إنشاء اختبار A/B جديد</h3>

        <div className="space-y-4">
          <div>
            <label className="block text-sm text-zinc-400 mb-1">اسم الاختبار</label>
            <input
              type="text"
              value={nameAr}
              onChange={(e) => setNameAr(e.target.value)}
              className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-white focus:outline-none focus:border-[#7C4DFF]"
              placeholder="مثال: اختبار عتبات جديدة"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm text-zinc-400 mb-1">النسخة A</label>
              <input
                type="text"
                value={variantAName}
                onChange={(e) => setVariantAName(e.target.value)}
                className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-white focus:outline-none focus:border-[#7C4DFF]"
              />
            </div>
            <div>
              <label className="block text-sm text-zinc-400 mb-1">النسخة B</label>
              <input
                type="text"
                value={variantBName}
                onChange={(e) => setVariantBName(e.target.value)}
                className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-white focus:outline-none focus:border-[#7C4DFF]"
              />
            </div>
          </div>

          <div className="p-3 bg-zinc-800 rounded-lg">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-[#F5C518] mt-0.5" />
              <div className="text-xs text-zinc-400">
                سيتم استخدام المعاملات الحالية للنسخة A. يمكنك تعديل معاملات النسخة B
                بعد إنشاء الاختبار من لوحة ضبط المعاملات.
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 mt-6">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm text-zinc-400 hover:text-white transition-colors"
          >
            إلغاء
          </button>
          <button
            onClick={handleCreate}
            disabled={!nameAr.trim()}
            className="px-4 py-2 bg-[#7C4DFF] hover:bg-[#7C4DFF]/80 disabled:bg-zinc-700 disabled:text-zinc-500 rounded-lg text-sm text-white transition-colors"
          >
            إنشاء الاختبار
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
















