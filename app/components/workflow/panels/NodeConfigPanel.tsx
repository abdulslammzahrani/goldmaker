/**
 * NodeConfigPanel Component
 * لوحة إعدادات العقدة - تصميم مبسط ومحسن
 */

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Trash2,
  Copy,
  RefreshCw,
  ChevronDown,
  ChevronRight,
  Layers,
  ArrowRightCircle,
  ArrowLeftCircle,
  Zap,
  Key,
  CheckCircle,
  AlertCircle,
  ExternalLink,
  Eye,
  EyeOff,
  Settings,
  Clock,
  Play,
} from 'lucide-react';
import { WorkflowNode, nodeRegistry } from '../utils/nodeTypes';
import {
  getRequiredAPIKeysForNode,
  hasAPIKey,
  getAPIKey,
  setAPIKey,
} from '../../../utils/apiKeysStorage';

// ============================================================================
// FIELD DEFINITIONS
// ============================================================================

interface FieldDefinition {
  label: string;
  type: 'text' | 'number' | 'select' | 'toggle' | 'slider' | 'tags';
  options?: { value: string; label: string }[];
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  placeholder?: string;
}

const FIELD_DEFINITIONS: Record<string, FieldDefinition> = {
  symbol: {
    label: 'الرمز',
    type: 'select',
    options: [
      { value: 'XAUUSD', label: 'XAUUSD' },
      { value: 'XAUEUR', label: 'XAUEUR' },
      { value: 'XAUGBP', label: 'XAUGBP' },
    ],
  },
  timeframe: {
    label: 'الإطار الزمني',
    type: 'select',
    options: [
      { value: '1m', label: '1 دقيقة' },
      { value: '5m', label: '5 دقائق' },
      { value: '15m', label: '15 دقيقة' },
      { value: '1h', label: 'ساعة' },
      { value: '4h', label: '4 ساعات' },
      { value: '1d', label: 'يوم' },
    ],
  },
  candleCount: {
    label: 'عدد الشموع',
    type: 'slider',
    min: 10,
    max: 500,
    step: 10,
  },
  sources: { label: 'المصادر', type: 'tags' },
  categories: { label: 'التصنيفات', type: 'tags' },
  limit: { label: 'الحد الأقصى', type: 'slider', min: 5, max: 100, step: 5 },
  indicators: { label: 'المؤشرات', type: 'tags' },
  method: {
    label: 'الطريقة',
    type: 'select',
    options: [
      { value: 'zscore', label: 'Z-Score' },
      { value: 'minmax', label: 'Min-Max' },
      { value: 'robust', label: 'Robust' },
    ],
  },
  windowSize: { label: 'حجم النافذة', type: 'slider', min: 5, max: 100, step: 5 },
  model: {
    label: 'النموذج',
    type: 'select',
    options: [
      { value: 'finbert', label: 'FinBERT' },
      { value: 'sentiment', label: 'Sentiment' },
      { value: 'local', label: 'محلي' },
    ],
  },
  threshold: { label: 'العتبة', type: 'slider', min: 0.3, max: 0.95, step: 0.05 },
  volumeThreshold: { label: 'عتبة الحجم', type: 'slider', min: 1.0, max: 3.0, step: 0.1 },
  vwapBands: { label: 'نطاقات VWAP', type: 'slider', min: 1, max: 4, step: 0.5 },
  prompt: { label: 'الأمر', type: 'text', placeholder: 'أدخل الأمر...' },
  temperature: { label: 'الإبداع', type: 'slider', min: 0, max: 1, step: 0.1 },
  maxTokens: { label: 'الحد الأقصى', type: 'slider', min: 100, max: 4000, step: 100 },
  format: {
    label: 'الصيغة',
    type: 'select',
    options: [
      { value: 'detailed', label: 'تفصيلي' },
      { value: 'simple', label: 'بسيط' },
      { value: 'json', label: 'JSON' },
    ],
  },
  channels: { label: 'القنوات', type: 'tags' },
  priority: {
    label: 'الأولوية',
    type: 'select',
    options: [
      { value: 'low', label: 'منخفضة' },
      { value: 'medium', label: 'متوسطة' },
      { value: 'high', label: 'عالية' },
      { value: 'critical', label: 'حرجة' },
    ],
  },
  horizons: { label: 'الآفاق', type: 'tags' },
  parallelExecution: { label: 'تشغيل متوازي', type: 'toggle' },
  consensusMethod: {
    label: 'الإجماع',
    type: 'select',
    options: [
      { value: 'majority_voting', label: 'أغلبية' },
      { value: 'weighted_average', label: 'مرجح' },
      { value: 'highest_confidence', label: 'الأعلى' },
    ],
  },
};

// ============================================================================
// MAIN COMPONENT
// ============================================================================

interface NodeConfigPanelProps {
  node: WorkflowNode | null;
  onClose: () => void;
  onDelete: (nodeId: string) => void;
  onDuplicate: (nodeId: string) => void;
  onRun: (nodeId: string) => void;
  onConfigChange: (nodeId: string, config: Record<string, any>) => void;
}

export function NodeConfigPanel({
  node,
  onClose,
  onDelete,
  onDuplicate,
  onRun,
  onConfigChange,
}: NodeConfigPanelProps) {
  const [showSettings, setShowSettings] = useState(true);
  const [showPorts, setShowPorts] = useState(false);
  const [showAPIDetails, setShowAPIDetails] = useState(false);
  
  // Track node change for visual feedback
  const [isFlashing, setIsFlashing] = useState(false);
  const prevNodeIdRef = useRef<string | null>(null);
  
  // Flash animation when node changes
  useEffect(() => {
    if (node && prevNodeIdRef.current && prevNodeIdRef.current !== node.id) {
      setIsFlashing(true);
      const timer = setTimeout(() => setIsFlashing(false), 400);
      return () => clearTimeout(timer);
    }
    if (node) {
      prevNodeIdRef.current = node.id;
    }
  }, [node?.id]);

  if (!node) return null;

  const nodeType = nodeRegistry[node.data.type];
  if (!nodeType) return null;

  const config = node.data.config || {};

  const handleConfigChange = (key: string, value: any) => {
    onConfigChange(node.id, { ...config, [key]: value });
  };

  const handleResetToDefaults = () => {
    onConfigChange(node.id, { ...nodeType.defaultData });
  };

  // Check API status - based on actual node status AND key presence
  const requiredKeys = getRequiredAPIKeysForNode(node.data.type);
  const hasAnyKey = requiredKeys.some(key => hasAPIKey(key.id));
  const allKeysConfigured = requiredKeys.every(key => hasAPIKey(key.id));
  
  // Determine actual API status based on node execution
  const nodeStatus = node.data.status;
  const getAPIStatusInfo = () => {
    // If node ran successfully, API is working
    if (nodeStatus === 'completed') {
      return { status: 'working', label: '● يعمل', color: 'bg-green-500/20 text-green-400' };
    }
    // If node had an error, check if it's API related
    if (nodeStatus === 'error') {
      const errorMsg = node.data.error?.toLowerCase() || '';
      if (errorMsg.includes('api') || errorMsg.includes('key') || errorMsg.includes('unauthorized') || errorMsg.includes('401') || errorMsg.includes('403')) {
        return { status: 'error', label: '● خطأ API', color: 'bg-red-500/20 text-red-400' };
      }
      return { status: 'error', label: '● فشل', color: 'bg-red-500/20 text-red-400' };
    }
    // If node is running
    if (nodeStatus === 'running') {
      return { status: 'running', label: '◌ جاري...', color: 'bg-amber-500/20 text-amber-400' };
    }
    // Node hasn't run yet - check key presence
    if (requiredKeys.length === 0) {
      return { status: 'not_required', label: '● لا يحتاج', color: 'bg-zinc-500/20 text-zinc-400' };
    }
    if (allKeysConfigured) {
      return { status: 'ready', label: '◐ جاهز', color: 'bg-blue-500/20 text-blue-400' };
    }
    if (hasAnyKey) {
      return { status: 'partial', label: '◐ جزئي', color: 'bg-amber-500/20 text-amber-400' };
    }
    return { status: 'missing', label: '○ مطلوب', color: 'bg-red-500/20 text-red-400' };
  };
  
  const apiStatusInfo = getAPIStatusInfo();

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={node.id}
        initial={{ x: 300, opacity: 0 }}
        animate={{ 
          x: 0, 
          opacity: 1,
          boxShadow: isFlashing ? `inset 0 0 30px ${nodeType.color}40` : 'none',
        }}
        exit={{ x: 300, opacity: 0 }}
        transition={{ 
          type: 'spring', 
          stiffness: 300, 
          damping: 30,
          boxShadow: { duration: 0.4 }
        }}
        className="w-80 bg-zinc-900 border-r border-zinc-800 flex flex-col h-full relative overflow-hidden"
      >
        {/* Flash overlay when switching nodes */}
        <AnimatePresence>
          {isFlashing && (
            <motion.div
              initial={{ opacity: 0.6 }}
              animate={{ opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
              className="absolute inset-0 z-50 pointer-events-none"
              style={{ 
                background: `linear-gradient(135deg, ${nodeType.color}30 0%, transparent 100%)`,
              }}
            />
          )}
        </AnimatePresence>
        
        {/* === HEADER - Simplified === */}
        <div className="px-4 py-3 border-b border-zinc-800 flex items-center justify-between">
          <motion.div 
            className="flex items-center gap-2"
            key={`header-${node.id}`}
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.1 }}
          >
            <motion.div
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: nodeType.color }}
              layoutId={`color-${node.id}`}
            />
            <h3 className="font-bold text-white text-sm">{nodeType.labelAr}</h3>
          </motion.div>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-zinc-800 rounded-lg transition-colors"
          >
            <X className="w-4 h-4 text-zinc-400" />
          </button>
        </div>

        {/* === RUN BUTTON - Large & Prominent === */}
        <div className="p-3 border-b border-zinc-800">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onRun(node.id)}
            className="w-full flex items-center justify-center gap-2 py-4 bg-gradient-to-r from-[#00E676] to-[#00C853] text-zinc-950 rounded-xl text-base font-bold shadow-lg shadow-[#00E676]/30"
          >
            <Zap className="w-5 h-5" />
            تشغيل
          </motion.button>
          
          {/* Secondary Actions */}
          <div className="flex items-center justify-center gap-2 mt-2">
            <button
              onClick={() => onDuplicate(node.id)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 rounded-lg text-xs text-zinc-400 transition-colors"
            >
              <Copy className="w-3 h-3" />
              نسخ
            </button>
            <button
              onClick={handleResetToDefaults}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 rounded-lg text-xs text-zinc-400 transition-colors"
            >
              <RefreshCw className="w-3 h-3" />
              إعادة
            </button>
            <button
              onClick={() => onDelete(node.id)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 rounded-lg text-xs text-red-400 transition-colors"
            >
              <Trash2 className="w-3 h-3" />
              حذف
            </button>
          </div>
        </div>

        {/* === API STATUS BAR - Compact === */}
        {requiredKeys.length > 0 && (
          <div className="border-b border-zinc-800">
            <button
              onClick={() => setShowAPIDetails(!showAPIDetails)}
              className="w-full px-4 py-2.5 flex items-center justify-between hover:bg-zinc-800/50 transition-colors"
            >
              <div className="flex items-center gap-2">
                <Key className={`w-4 h-4 ${
                  apiStatusInfo.status === 'working' ? 'text-green-500' :
                  apiStatusInfo.status === 'error' ? 'text-red-500' :
                  'text-amber-500'
                }`} />
                <span className="text-xs text-zinc-300">API</span>
              </div>
              <div className="flex items-center gap-2">
                <span className={`text-xs px-2 py-0.5 rounded-full ${apiStatusInfo.color}`}>
                  {apiStatusInfo.label}
                </span>
                {showAPIDetails ? (
                  <ChevronDown className="w-3 h-3 text-zinc-500" />
                ) : (
                  <ChevronRight className="w-3 h-3 text-zinc-500" />
                )}
              </div>
            </button>

            <AnimatePresence>
              {showAPIDetails && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <APIKeyDetails requiredKeys={requiredKeys} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* === SCROLLABLE CONTENT === */}
        <div className="flex-1 overflow-y-auto">
          {/* Settings Section - Collapsible */}
          <div className="border-b border-zinc-800">
            <button
              onClick={() => setShowSettings(!showSettings)}
              className="w-full px-4 py-2.5 flex items-center justify-between hover:bg-zinc-800/50 transition-colors"
            >
              <div className="flex items-center gap-2">
                <Settings className="w-4 h-4 text-purple-400" />
                <span className="text-xs font-medium text-white">الإعدادات</span>
              </div>
              {showSettings ? (
                <ChevronDown className="w-3 h-3 text-zinc-500" />
              ) : (
                <ChevronRight className="w-3 h-3 text-zinc-500" />
              )}
            </button>

            <AnimatePresence>
              {showSettings && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="px-4 pb-4 space-y-3">
                    {Object.entries(nodeType.defaultData).map(([key, defaultValue]) => {
                      const fieldDef = FIELD_DEFINITIONS[key];
                      const value = config[key] ?? defaultValue;

                      return (
                        <CompactField
                          key={key}
                          fieldKey={key}
                          value={value}
                          defaultValue={defaultValue}
                          fieldDef={fieldDef}
                          onChange={(newValue) => handleConfigChange(key, newValue)}
                          nodeColor={nodeType.color}
                        />
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Ports Section - Collapsed by Default */}
          <div className="border-b border-zinc-800">
            <button
              onClick={() => setShowPorts(!showPorts)}
              className="w-full px-4 py-2.5 flex items-center justify-between hover:bg-zinc-800/50 transition-colors"
            >
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-blue-400" />
                <span className="text-xs font-medium text-white">المنافذ</span>
                <span className="text-[10px] text-zinc-500">
                  {nodeType.inputs.length} ← | → {nodeType.outputs.length}
                </span>
              </div>
              {showPorts ? (
                <ChevronDown className="w-3 h-3 text-zinc-500" />
              ) : (
                <ChevronRight className="w-3 h-3 text-zinc-500" />
              )}
            </button>

            <AnimatePresence>
              {showPorts && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="px-4 pb-4 space-y-3">
                    {/* Inputs */}
                    {nodeType.inputs.length > 0 && (
                      <div>
                        <div className="flex items-center gap-1.5 mb-1.5">
                          <ArrowRightCircle className="w-3 h-3 text-blue-400" />
                          <span className="text-[10px] text-zinc-500">مدخلات</span>
                        </div>
                        <div className="space-y-1">
                          {nodeType.inputs.map((input) => (
                            <div
                              key={input.id}
                              className="flex items-center justify-between py-1.5 px-2 bg-blue-500/5 border border-blue-500/20 rounded text-xs"
                            >
                              <span className="text-zinc-300">{input.labelAr}</span>
                              <span className="text-[9px] text-blue-400 font-mono">{input.type}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Outputs */}
                    {nodeType.outputs.length > 0 && (
                      <div>
                        <div className="flex items-center gap-1.5 mb-1.5">
                          <ArrowLeftCircle className="w-3 h-3 text-green-400" />
                          <span className="text-[10px] text-zinc-500">مخرجات</span>
                        </div>
                        <div className="space-y-1">
                          {nodeType.outputs.map((output) => (
                            <div
                              key={output.id}
                              className="flex items-center justify-between py-1.5 px-2 bg-green-500/5 border border-green-500/20 rounded text-xs"
                            >
                              <span className="text-zinc-300">{output.labelAr}</span>
                              <span className="text-[9px] text-green-400 font-mono">{output.type}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* === STATUS BAR - Compact Bottom === */}
        {node.data.status && node.data.status !== 'idle' && (
          <div
            className={`
              px-4 py-2.5 border-t flex items-center justify-between
              ${node.data.status === 'completed'
                ? 'bg-green-500/10 border-green-500/30'
                : node.data.status === 'error'
                ? 'bg-red-500/10 border-red-500/30'
                : 'bg-amber-500/10 border-amber-500/30'
              }
            `}
          >
            <div className="flex items-center gap-2">
              {node.data.status === 'completed' ? (
                <CheckCircle className="w-4 h-4 text-green-400" />
              ) : node.data.status === 'error' ? (
                <AlertCircle className="w-4 h-4 text-red-400" />
              ) : (
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                >
                  <Play className="w-4 h-4 text-amber-400" />
                </motion.div>
              )}
              <span className={`
                text-xs font-medium
                ${node.data.status === 'completed' ? 'text-green-400' : ''}
                ${node.data.status === 'error' ? 'text-red-400' : ''}
                ${node.data.status === 'running' ? 'text-amber-400' : ''}
              `}>
                {node.data.status === 'completed' && 'مكتمل'}
                {node.data.status === 'error' && 'خطأ'}
                {node.data.status === 'running' && 'جاري...'}
              </span>
            </div>
            {(node.data as any).executionTime && (
              <div className="flex items-center gap-1 text-xs text-zinc-500">
                <Clock className="w-3 h-3" />
                {(node.data as any).executionTime}ms
              </div>
            )}
          </div>
        )}

        {/* Error Details */}
        {node.data.status === 'error' && node.data.error && (
          <div className="px-4 py-2 bg-red-500/5 border-t border-red-500/20">
            <p className="text-xs text-red-400 truncate" title={node.data.error}>
              {node.data.error}
            </p>
          </div>
        )}
      </motion.div>
    </AnimatePresence>
  );
}

// ============================================================================
// COMPACT FIELD COMPONENT
// ============================================================================

interface CompactFieldProps {
  fieldKey: string;
  value: any;
  defaultValue: any;
  fieldDef?: FieldDefinition;
  onChange: (value: any) => void;
  nodeColor: string;
}

function CompactField({
  fieldKey,
  value,
  defaultValue,
  fieldDef,
  onChange,
  nodeColor,
}: CompactFieldProps) {
  const label = fieldDef?.label || fieldKey;
  const fieldType = fieldDef?.type || (typeof defaultValue === 'boolean' ? 'toggle' : typeof defaultValue === 'number' ? 'number' : Array.isArray(defaultValue) ? 'tags' : 'text');

  // Compact select
  if (fieldType === 'select') {
    return (
      <div className="flex items-center justify-between gap-2">
        <label className="text-xs text-zinc-400 whitespace-nowrap">{label}</label>
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="flex-1 max-w-[140px] h-8 bg-zinc-800 border border-zinc-700 rounded px-2 text-xs text-white focus:outline-none focus:border-purple-500"
        >
          {fieldDef?.options?.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      </div>
    );
  }

  // Compact slider
  if (fieldType === 'slider') {
    const min = fieldDef?.min ?? 0;
    const max = fieldDef?.max ?? 100;
    const step = fieldDef?.step ?? 1;
    return (
      <div className="flex items-center justify-between gap-2">
        <label className="text-xs text-zinc-400 whitespace-nowrap">{label}</label>
        <div className="flex items-center gap-2 flex-1 max-w-[140px]">
          <input
            type="range"
            min={min}
            max={max}
            step={step}
            value={value}
            onChange={(e) => onChange(parseFloat(e.target.value))}
            className="flex-1 h-1.5 bg-zinc-700 rounded-full appearance-none cursor-pointer"
            style={{
              background: `linear-gradient(to left, ${nodeColor} ${((value - min) / (max - min)) * 100}%, #3f3f46 ${((value - min) / (max - min)) * 100}%)`,
            }}
          />
          <span className="text-xs text-zinc-300 w-10 text-left">{value}</span>
        </div>
      </div>
    );
  }

  // Compact toggle
  if (fieldType === 'toggle') {
    return (
      <div className="flex items-center justify-between">
        <label className="text-xs text-zinc-400">{label}</label>
        <button
          onClick={() => onChange(!value)}
          className={`w-10 h-5 rounded-full transition-colors relative ${
            value ? 'bg-green-500' : 'bg-zinc-700'
          }`}
        >
          <motion.div
            animate={{ x: value ? 20 : 2 }}
            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
            className="absolute top-0.5 w-4 h-4 bg-white rounded-full shadow"
          />
        </button>
      </div>
    );
  }

  // Compact tags
  if (fieldType === 'tags') {
    return (
      <div>
        <label className="text-xs text-zinc-400 block mb-1.5">{label}</label>
        <div className="flex flex-wrap gap-1.5 p-2 bg-zinc-800 border border-zinc-700 rounded min-h-[32px]">
          {(Array.isArray(value) ? value : []).map((item: string, i: number) => (
            <span
              key={i}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px]"
              style={{ backgroundColor: `${nodeColor}20`, color: nodeColor }}
            >
              {item}
              <button
                onClick={() => {
                  const newValue = [...value];
                  newValue.splice(i, 1);
                  onChange(newValue);
                }}
                className="hover:opacity-70"
              >
                <X className="w-2.5 h-2.5" />
              </button>
            </span>
          ))}
          {(!value || value.length === 0) && (
            <span className="text-[10px] text-zinc-500">فارغ</span>
          )}
        </div>
      </div>
    );
  }

  // Compact text/number
  return (
    <div className="flex items-center justify-between gap-2">
      <label className="text-xs text-zinc-400 whitespace-nowrap">{label}</label>
      <input
        type={fieldType === 'number' ? 'number' : 'text'}
        value={value}
        onChange={(e) => onChange(fieldType === 'number' ? parseFloat(e.target.value) || 0 : e.target.value)}
        className="flex-1 max-w-[140px] h-8 bg-zinc-800 border border-zinc-700 rounded px-2 text-xs text-white focus:outline-none focus:border-purple-500"
        placeholder={fieldDef?.placeholder}
      />
    </div>
  );
}

// ============================================================================
// API KEY DETAILS COMPONENT
// ============================================================================

interface APIKeyDetailsProps {
  requiredKeys: { id: string; nameAr: string; docsUrl?: string }[];
}

function APIKeyDetails({ requiredKeys }: APIKeyDetailsProps) {
  const [showKey, setShowKey] = useState<Record<string, boolean>>({});
  const [keyValues, setKeyValues] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState<Record<string, boolean>>({});

  const handleSave = (keyId: string) => {
    const value = keyValues[keyId];
    if (value?.trim()) {
      setAPIKey(keyId, value);
      setSaved(prev => ({ ...prev, [keyId]: true }));
      setTimeout(() => setSaved(prev => ({ ...prev, [keyId]: false })), 1500);
    }
  };

  return (
    <div className="px-4 pb-3 space-y-2">
      {requiredKeys.map((keyDef) => {
        const currentValue = keyValues[keyDef.id] ?? getAPIKey(keyDef.id) ?? '';
        const isConfigured = hasAPIKey(keyDef.id);
        const isVisible = showKey[keyDef.id];
        const isSaved = saved[keyDef.id];

        return (
          <div
            key={keyDef.id}
            className={`p-2 rounded border ${
              isConfigured ? 'bg-green-500/5 border-green-500/20' : 'bg-zinc-800/50 border-zinc-700'
            }`}
          >
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs text-white flex items-center gap-1.5">
                {keyDef.nameAr}
                {isConfigured && <CheckCircle className="w-3 h-3 text-green-400" />}
              </span>
              {keyDef.docsUrl && (
                <a
                  href={keyDef.docsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[10px] text-amber-400 hover:underline flex items-center gap-0.5"
                >
                  <ExternalLink className="w-2.5 h-2.5" />
                  احصل
                </a>
              )}
            </div>
            <div className="flex gap-1.5">
              <div className="relative flex-1">
                <input
                  type={isVisible ? 'text' : 'password'}
                  value={currentValue}
                  onChange={(e) => setKeyValues(prev => ({ ...prev, [keyDef.id]: e.target.value }))}
                  placeholder="أدخل المفتاح..."
                  className="w-full h-7 bg-zinc-800 border border-zinc-700 rounded px-2 pr-7 text-[10px] text-white font-mono focus:outline-none focus:border-amber-500"
                />
                <button
                  onClick={() => setShowKey(prev => ({ ...prev, [keyDef.id]: !isVisible }))}
                  className="absolute left-1.5 top-1/2 -translate-y-1/2 text-zinc-500"
                >
                  {isVisible ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                </button>
              </div>
              <button
                onClick={() => handleSave(keyDef.id)}
                disabled={!keyValues[keyDef.id]?.trim()}
                className={`px-2 h-7 rounded text-[10px] font-medium ${
                  isSaved
                    ? 'bg-green-500 text-white'
                    : keyValues[keyDef.id]?.trim()
                    ? 'bg-amber-500/20 text-amber-400 hover:bg-amber-500/30'
                    : 'bg-zinc-800 text-zinc-500'
                }`}
              >
                {isSaved ? '✓' : 'حفظ'}
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
