/**
 * AIPromptEditor Panel
 * محرر Prompts للـ AI
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Save,
  Sparkles,
  Variable,
  AlertCircle,
  Wand2,
  Code2,
} from 'lucide-react';

interface AIPromptEditorProps {
  isOpen: boolean;
  onClose: () => void;
  nodeId: string;
  initialConfig: {
    model: 'openai' | 'gemini' | 'local';
    prompt: string;
    variables: string[];
    temperature: number;
    maxTokens: number;
  };
  onSave: (config: any) => void;
}

const defaultPrompts = [
  {
    name: 'Market Analysis',
    nameAr: 'تحليل السوق',
    prompt: `Analyze the following gold market data and provide trading insights:

Price: {{price}}
News Sentiment: {{sentiment}}
Technical Indicators: {{technical}}

Provide your analysis in JSON format with:
- direction: "up" | "down" | "neutral"
- confidence: 0-100
- reasoning: string
- keyFactors: string[]`,
  },
  {
    name: 'Sentiment Summary',
    nameAr: 'ملخص المشاعر',
    prompt: `Summarize the sentiment from the following news articles about gold:

{{news}}

Return JSON with:
- overallSentiment: "bullish" | "bearish" | "neutral"
- score: 0-100
- topFactors: string[]
- recommendation: string`,
  },
  {
    name: 'Price Prediction',
    nameAr: 'التنبؤ بالسعر',
    prompt: `Based on the following market data, predict the gold price movement:

Current Price: {{price}}
Technical Analysis: {{technical}}
Macro Environment: {{macro}}
Sentiment Score: {{sentiment}}

Provide prediction in JSON:
- prediction: number (target price)
- timeframe: string
- confidence: 0-100
- reasoning: string`,
  },
];

const availableVariables = [
  { name: 'price', label: 'السعر الحالي' },
  { name: 'sentiment', label: 'نتيجة المشاعر' },
  { name: 'technical', label: 'المؤشرات الفنية' },
  { name: 'macro', label: 'البيانات الكلية' },
  { name: 'news', label: 'الأخبار' },
  { name: 'context', label: 'السياق الكامل' },
];

export function AIPromptEditor({
  isOpen,
  onClose,
  nodeId,
  initialConfig,
  onSave,
}: AIPromptEditorProps) {
  const [config, setConfig] = useState(initialConfig);
  const [showVariables, setShowVariables] = useState(false);

  const handleInsertVariable = (variable: string) => {
    const insertion = `{{${variable}}}`;
    setConfig((prev) => ({
      ...prev,
      prompt: prev.prompt + insertion,
      variables: [...new Set([...prev.variables, variable])],
    }));
  };

  const handleApplyTemplate = (template: typeof defaultPrompts[0]) => {
    setConfig((prev) => ({
      ...prev,
      prompt: template.prompt,
      variables: template.prompt.match(/\{\{(\w+)\}\}/g)?.map((v) => v.slice(2, -2)) || [],
    }));
  };

  const handleSave = () => {
    // Extract variables from prompt
    const extractedVars = config.prompt.match(/\{\{(\w+)\}\}/g)?.map((v) => v.slice(2, -2)) || [];
    onSave({
      ...config,
      variables: [...new Set(extractedVars)],
    });
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="w-full max-w-3xl max-h-[90vh] bg-zinc-900 border border-zinc-700 rounded-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-[#7C4DFF] to-[#7C4DFF]/60 rounded-lg flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="font-bold text-white">محرر AI Prompt</h2>
                  <p className="text-xs text-zinc-500">Node: {nodeId}</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-zinc-800 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-zinc-400" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
              {/* Model Selection */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-zinc-400 mb-2">
                  نموذج AI
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { id: 'openai', label: 'OpenAI GPT', color: '#00E676' },
                    { id: 'gemini', label: 'Google Gemini', color: '#4285F4' },
                    { id: 'local', label: 'Local Model', color: '#FF9800' },
                  ].map((model) => (
                    <button
                      key={model.id}
                      onClick={() => setConfig((prev) => ({ ...prev, model: model.id as any }))}
                      className={`p-3 rounded-lg border transition-all ${
                        config.model === model.id
                          ? 'border-[#7C4DFF] bg-[#7C4DFF]/20'
                          : 'border-zinc-700 hover:border-zinc-600'
                      }`}
                    >
                      <div
                        className="w-3 h-3 rounded-full mx-auto mb-2"
                        style={{ backgroundColor: model.color }}
                      />
                      <div className="text-xs text-white text-center">{model.label}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Templates */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-zinc-400 mb-2">
                  قوالب جاهزة
                </label>
                <div className="flex flex-wrap gap-2">
                  {defaultPrompts.map((template, i) => (
                    <button
                      key={i}
                      onClick={() => handleApplyTemplate(template)}
                      className="flex items-center gap-2 px-3 py-2 bg-zinc-800 hover:bg-zinc-700 rounded-lg transition-colors"
                    >
                      <Wand2 className="w-4 h-4 text-[#7C4DFF]" />
                      <span className="text-xs text-white">{template.nameAr}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Prompt Editor */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium text-zinc-400">Prompt</label>
                  <button
                    onClick={() => setShowVariables(!showVariables)}
                    className="flex items-center gap-1 px-2 py-1 bg-zinc-800 hover:bg-zinc-700 rounded text-xs text-zinc-400"
                  >
                    <Variable className="w-3 h-3" />
                    المتغيرات
                  </button>
                </div>

                {/* Variables panel */}
                <AnimatePresence>
                  {showVariables && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="mb-3 p-3 bg-zinc-800 rounded-lg overflow-hidden"
                    >
                      <div className="text-xs text-zinc-500 mb-2">
                        اضغط لإضافة متغير:
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {availableVariables.map((v) => (
                          <button
                            key={v.name}
                            onClick={() => handleInsertVariable(v.name)}
                            className="px-2 py-1 bg-[#7C4DFF]/20 hover:bg-[#7C4DFF]/30 rounded text-xs text-[#7C4DFF] font-mono transition-colors"
                          >
                            {`{{${v.name}}}`}
                            <span className="text-zinc-500 mr-1">({v.label})</span>
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <textarea
                  value={config.prompt}
                  onChange={(e) =>
                    setConfig((prev) => ({ ...prev, prompt: e.target.value }))
                  }
                  placeholder="اكتب الـ prompt هنا... استخدم {{variable}} للمتغيرات"
                  className="w-full h-48 bg-zinc-950 border border-zinc-700 rounded-lg p-4 text-sm text-white font-mono resize-none focus:outline-none focus:border-[#7C4DFF]"
                  dir="ltr"
                />

                {/* Active variables */}
                {config.variables.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    <span className="text-xs text-zinc-500">المتغيرات النشطة:</span>
                    {config.variables.map((v) => (
                      <span
                        key={v}
                        className="px-1.5 py-0.5 bg-[#7C4DFF]/20 rounded text-[10px] text-[#7C4DFF] font-mono"
                      >
                        {v}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Parameters */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-zinc-400 mb-2">
                    Temperature: {config.temperature}
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.1"
                    value={config.temperature}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        temperature: parseFloat(e.target.value),
                      }))
                    }
                    className="w-full accent-[#7C4DFF]"
                  />
                  <div className="flex justify-between text-xs text-zinc-600 mt-1">
                    <span>دقيق</span>
                    <span>إبداعي</span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-zinc-400 mb-2">
                    Max Tokens: {config.maxTokens}
                  </label>
                  <input
                    type="range"
                    min="100"
                    max="4000"
                    step="100"
                    value={config.maxTokens}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        maxTokens: parseInt(e.target.value),
                      }))
                    }
                    className="w-full accent-[#7C4DFF]"
                  />
                  <div className="flex justify-between text-xs text-zinc-600 mt-1">
                    <span>قصير</span>
                    <span>طويل</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between px-6 py-4 border-t border-zinc-800 bg-zinc-950/50">
              <div className="flex items-center gap-2 text-xs text-zinc-500">
                <Code2 className="w-4 h-4" />
                <span>يدعم JSON output format</span>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={onClose}
                  className="px-4 py-2 text-sm text-zinc-400 hover:text-white transition-colors"
                >
                  إلغاء
                </button>
                <button
                  onClick={handleSave}
                  className="flex items-center gap-2 px-4 py-2 bg-[#7C4DFF] hover:bg-[#7C4DFF]/80 text-white rounded-lg text-sm font-medium transition-colors"
                >
                  <Save className="w-4 h-4" />
                  حفظ
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
















