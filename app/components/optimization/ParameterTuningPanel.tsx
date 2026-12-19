/**
 * ParameterTuningPanel Component
 * لوحة ضبط معاملات الخوارزميات
 */

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Settings,
  RotateCcw,
  Save,
  ChevronDown,
  ChevronRight,
  Sliders,
  Download,
  Upload,
  History,
  Bookmark,
  Check,
  AlertCircle,
} from 'lucide-react';
import {
  getParameterManager,
  ParameterDefinition,
  ParameterCategory,
  ParameterPreset,
} from '../../services/optimization/ParameterManager';

// ============================================================================
// CATEGORY ICONS
// ============================================================================

const CATEGORY_ICONS: Record<ParameterCategory, string> = {
  normalization: '📊',
  macro_regime: '🌍',
  sentiment: '💬',
  quantitative: '🎯',
  kill_switch: '🛑',
  alpha_matrix: '🔢',
  position_sizing: '📐',
};

// ============================================================================
// COMPONENT
// ============================================================================

interface ParameterTuningPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ParameterTuningPanel({ isOpen, onClose }: ParameterTuningPanelProps) {
  const [manager] = useState(() => getParameterManager());
  const [parameters, setParameters] = useState<ParameterDefinition[]>([]);
  const [expandedCategories, setExpandedCategories] = useState<Set<ParameterCategory>>(new Set());
  const [presets, setPresets] = useState<ParameterPreset[]>([]);
  const [showPresets, setShowPresets] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [newPresetName, setNewPresetName] = useState('');
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');

  // Load parameters
  useEffect(() => {
    const loadData = () => {
      setParameters(manager.getAllParameters());
      setPresets(manager.getPresets());
    };

    loadData();
    const unsubscribe = manager.subscribe(loadData);

    return () => unsubscribe();
  }, [manager]);

  // Toggle category expansion
  const toggleCategory = useCallback((category: ParameterCategory) => {
    setExpandedCategories((prev) => {
      const next = new Set(prev);
      if (next.has(category)) {
        next.delete(category);
      } else {
        next.add(category);
      }
      return next;
    });
  }, []);

  // Handle parameter change
  const handleParameterChange = useCallback(
    (id: string, value: any) => {
      manager.setValue(id, value);
      setSaveStatus('saving');
      setTimeout(() => setSaveStatus('saved'), 500);
      setTimeout(() => setSaveStatus('idle'), 2000);
    },
    [manager]
  );

  // Reset parameter
  const handleResetParameter = useCallback(
    (id: string) => {
      manager.resetParameter(id);
    },
    [manager]
  );

  // Reset category
  const handleResetCategory = useCallback(
    (category: ParameterCategory) => {
      manager.resetCategory(category);
    },
    [manager]
  );

  // Reset all
  const handleResetAll = useCallback(() => {
    if (confirm('هل أنت متأكد من إعادة تعيين جميع المعاملات؟')) {
      manager.resetAll();
    }
  }, [manager]);

  // Save preset
  const handleSavePreset = useCallback(() => {
    if (!newPresetName.trim()) return;
    manager.savePreset(newPresetName, newPresetName);
    setNewPresetName('');
    setPresets(manager.getPresets());
  }, [manager, newPresetName]);

  // Apply preset
  const handleApplyPreset = useCallback(
    (id: string) => {
      manager.applyPreset(id);
    },
    [manager]
  );

  // Delete preset
  const handleDeletePreset = useCallback(
    (id: string) => {
      if (confirm('هل أنت متأكد من حذف هذا الإعداد المسبق؟')) {
        manager.deletePreset(id);
        setPresets(manager.getPresets());
      }
    },
    [manager]
  );

  // Export config
  const handleExport = useCallback(() => {
    const config = manager.exportConfig();
    const blob = new Blob([config], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'goldmaker_parameters.json';
    a.click();
    URL.revokeObjectURL(url);
  }, [manager]);

  // Import config
  const handleImport = useCallback(() => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
          const content = e.target?.result as string;
          if (manager.importConfig(content)) {
            setParameters(manager.getAllParameters());
            setPresets(manager.getPresets());
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  }, [manager]);

  // Group parameters by category
  const parametersByCategory = parameters.reduce((acc, param) => {
    if (!acc[param.category]) {
      acc[param.category] = [];
    }
    acc[param.category].push(param);
    return acc;
  }, {} as Record<ParameterCategory, ParameterDefinition[]>);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className="fixed top-0 left-0 h-full w-[400px] bg-zinc-900 border-l border-zinc-800 z-50 flex flex-col overflow-hidden shadow-2xl"
      >
        {/* Header */}
        <div className="px-4 py-3 border-b border-zinc-800 bg-zinc-950">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sliders className="w-5 h-5 text-[#7C4DFF]" />
              <h2 className="text-lg font-bold text-white">ضبط المعاملات</h2>
            </div>
            <div className="flex items-center gap-2">
              {saveStatus === 'saving' && (
                <span className="text-xs text-zinc-500">جاري الحفظ...</span>
              )}
              {saveStatus === 'saved' && (
                <span className="text-xs text-[#00E676] flex items-center gap-1">
                  <Check className="w-3 h-3" />
                  تم الحفظ
                </span>
              )}
              <button
                onClick={onClose}
                className="p-1 hover:bg-zinc-800 rounded transition-colors"
              >
                <ChevronRight className="w-5 h-5 text-zinc-400" />
              </button>
            </div>
          </div>
        </div>

        {/* Toolbar */}
        <div className="px-4 py-2 border-b border-zinc-800 flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setShowPresets(!showPresets)}
            className={`flex items-center gap-1 px-2 py-1 rounded text-xs transition-colors ${
              showPresets ? 'bg-[#7C4DFF] text-white' : 'bg-zinc-800 text-zinc-400 hover:text-white'
            }`}
          >
            <Bookmark className="w-3 h-3" />
            الإعدادات المسبقة
          </button>
          <button
            onClick={() => setShowHistory(!showHistory)}
            className={`flex items-center gap-1 px-2 py-1 rounded text-xs transition-colors ${
              showHistory ? 'bg-[#7C4DFF] text-white' : 'bg-zinc-800 text-zinc-400 hover:text-white'
            }`}
          >
            <History className="w-3 h-3" />
            السجل
          </button>
          <div className="flex-1" />
          <button
            onClick={handleExport}
            className="flex items-center gap-1 px-2 py-1 bg-zinc-800 hover:bg-zinc-700 rounded text-xs text-zinc-400 hover:text-white transition-colors"
          >
            <Download className="w-3 h-3" />
          </button>
          <button
            onClick={handleImport}
            className="flex items-center gap-1 px-2 py-1 bg-zinc-800 hover:bg-zinc-700 rounded text-xs text-zinc-400 hover:text-white transition-colors"
          >
            <Upload className="w-3 h-3" />
          </button>
          <button
            onClick={handleResetAll}
            className="flex items-center gap-1 px-2 py-1 bg-[#FF1744]/20 hover:bg-[#FF1744]/30 rounded text-xs text-[#FF1744] transition-colors"
          >
            <RotateCcw className="w-3 h-3" />
          </button>
        </div>

        {/* Presets Section */}
        <AnimatePresence>
          {showPresets && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="border-b border-zinc-800 bg-zinc-950 overflow-hidden"
            >
              <div className="p-3 space-y-2">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newPresetName}
                    onChange={(e) => setNewPresetName(e.target.value)}
                    placeholder="اسم الإعداد المسبق..."
                    className="flex-1 px-2 py-1 bg-zinc-800 border border-zinc-700 rounded text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#7C4DFF]"
                  />
                  <button
                    onClick={handleSavePreset}
                    disabled={!newPresetName.trim()}
                    className="px-3 py-1 bg-[#7C4DFF] hover:bg-[#7C4DFF]/80 disabled:bg-zinc-700 disabled:text-zinc-500 rounded text-sm text-white transition-colors"
                  >
                    <Save className="w-4 h-4" />
                  </button>
                </div>
                {presets.length > 0 && (
                  <div className="space-y-1 max-h-[150px] overflow-y-auto">
                    {presets.map((preset) => (
                      <div
                        key={preset.id}
                        className="flex items-center justify-between px-2 py-1.5 bg-zinc-800 rounded"
                      >
                        <span className="text-xs text-white">{preset.nameAr || preset.name}</span>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleApplyPreset(preset.id)}
                            className="px-2 py-0.5 bg-[#00E676]/20 hover:bg-[#00E676]/30 rounded text-[10px] text-[#00E676] transition-colors"
                          >
                            تطبيق
                          </button>
                          <button
                            onClick={() => handleDeletePreset(preset.id)}
                            className="p-0.5 hover:bg-[#FF1744]/20 rounded text-zinc-500 hover:text-[#FF1744] transition-colors"
                          >
                            ×
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Parameters List */}
        <div className="flex-1 overflow-y-auto">
          {Object.entries(parametersByCategory).map(([category, params]) => (
            <div key={category} className="border-b border-zinc-800">
              {/* Category Header */}
              <button
                onClick={() => toggleCategory(category as ParameterCategory)}
                className="w-full px-4 py-3 flex items-center justify-between hover:bg-zinc-800/50 transition-colors"
              >
                <div className="flex items-center gap-2">
                  <span className="text-lg">{CATEGORY_ICONS[category as ParameterCategory]}</span>
                  <span className="text-sm font-medium text-white">
                    {manager.getCategoryLabel(category as ParameterCategory)}
                  </span>
                  <span className="text-xs text-zinc-500">({params.length})</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleResetCategory(category as ParameterCategory);
                    }}
                    className="p-1 hover:bg-zinc-700 rounded text-zinc-500 hover:text-white transition-colors"
                  >
                    <RotateCcw className="w-3 h-3" />
                  </button>
                  {expandedCategories.has(category as ParameterCategory) ? (
                    <ChevronDown className="w-4 h-4 text-zinc-400" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-zinc-400" />
                  )}
                </div>
              </button>

              {/* Parameters */}
              <AnimatePresence>
                {expandedCategories.has(category as ParameterCategory) && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="px-4 pb-3 space-y-3">
                      {params.map((param) => (
                        <ParameterInput
                          key={param.id}
                          param={param}
                          onChange={handleParameterChange}
                          onReset={handleResetParameter}
                        />
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

// ============================================================================
// PARAMETER INPUT COMPONENT
// ============================================================================

interface ParameterInputProps {
  param: ParameterDefinition;
  onChange: (id: string, value: any) => void;
  onReset: (id: string) => void;
}

function ParameterInput({ param, onChange, onReset }: ParameterInputProps) {
  const isModified = param.currentValue !== param.defaultValue;

  const renderInput = () => {
    switch (param.type) {
      case 'number':
        return (
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <input
                type="range"
                min={param.min}
                max={param.max}
                step={param.step}
                value={param.currentValue}
                onChange={(e) => onChange(param.id, parseFloat(e.target.value))}
                className="flex-1 h-1.5 bg-zinc-700 rounded-lg appearance-none cursor-pointer
                  [&::-webkit-slider-thumb]:appearance-none 
                  [&::-webkit-slider-thumb]:w-3 
                  [&::-webkit-slider-thumb]:h-3 
                  [&::-webkit-slider-thumb]:rounded-full 
                  [&::-webkit-slider-thumb]:bg-[#7C4DFF]
                  [&::-webkit-slider-thumb]:cursor-pointer"
              />
              <input
                type="number"
                min={param.min}
                max={param.max}
                step={param.step}
                value={param.currentValue}
                onChange={(e) => onChange(param.id, parseFloat(e.target.value))}
                className="w-16 px-2 py-1 bg-zinc-800 border border-zinc-700 rounded text-xs text-white text-center focus:outline-none focus:border-[#7C4DFF]"
              />
            </div>
            <div className="flex justify-between text-[10px] text-zinc-600">
              <span>{param.min}</span>
              <span>{param.max}</span>
            </div>
          </div>
        );

      case 'boolean':
        return (
          <button
            onClick={() => onChange(param.id, !param.currentValue)}
            className={`w-10 h-5 rounded-full transition-colors ${
              param.currentValue ? 'bg-[#7C4DFF]' : 'bg-zinc-700'
            }`}
          >
            <motion.div
              className="w-4 h-4 bg-white rounded-full"
              animate={{ x: param.currentValue ? 20 : 2 }}
              transition={{ type: 'spring', stiffness: 500, damping: 30 }}
            />
          </button>
        );

      case 'select':
        return (
          <select
            value={param.currentValue}
            onChange={(e) => onChange(param.id, e.target.value)}
            className="w-full px-2 py-1 bg-zinc-800 border border-zinc-700 rounded text-xs text-white focus:outline-none focus:border-[#7C4DFF]"
          >
            {param.options?.map((option) => (
              <option key={option.value} value={option.value}>
                {option.labelAr}
              </option>
            ))}
          </select>
        );

      default:
        return (
          <input
            type="text"
            value={param.currentValue}
            onChange={(e) => onChange(param.id, e.target.value)}
            className="w-full px-2 py-1 bg-zinc-800 border border-zinc-700 rounded text-xs text-white focus:outline-none focus:border-[#7C4DFF]"
          />
        );
    }
  };

  return (
    <div className="p-3 bg-zinc-800/50 rounded-lg">
      <div className="flex items-start justify-between mb-2">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-white">{param.nameAr}</span>
            {isModified && (
              <span className="px-1.5 py-0.5 bg-[#7C4DFF]/20 rounded text-[9px] text-[#7C4DFF]">
                معدّل
              </span>
            )}
          </div>
          <div className="text-[10px] text-zinc-500">{param.descriptionAr}</div>
        </div>
        {isModified && (
          <button
            onClick={() => onReset(param.id)}
            className="p-1 hover:bg-zinc-700 rounded text-zinc-500 hover:text-white transition-colors"
            title="إعادة تعيين"
          >
            <RotateCcw className="w-3 h-3" />
          </button>
        )}
      </div>
      {renderInput()}
    </div>
  );
}
















