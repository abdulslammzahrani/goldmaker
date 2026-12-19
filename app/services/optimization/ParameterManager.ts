/**
 * Parameter Manager
 * إدارة معاملات الخوارزميات
 */

// ============================================================================
// TYPES
// ============================================================================

export interface ParameterDefinition {
  id: string;
  name: string;
  nameAr: string;
  description: string;
  descriptionAr: string;
  type: 'number' | 'string' | 'boolean' | 'select';
  category: ParameterCategory;
  min?: number;
  max?: number;
  step?: number;
  options?: { value: string; label: string; labelAr: string }[];
  defaultValue: any;
  currentValue: any;
}

export type ParameterCategory = 
  | 'normalization' 
  | 'macro_regime' 
  | 'sentiment' 
  | 'quantitative' 
  | 'kill_switch' 
  | 'alpha_matrix'
  | 'position_sizing';

export interface ParameterPreset {
  id: string;
  name: string;
  nameAr: string;
  description: string;
  values: Record<string, any>;
  createdAt: Date;
  isDefault?: boolean;
}

export interface ParameterChangeLog {
  parameterId: string;
  oldValue: any;
  newValue: any;
  timestamp: Date;
  source: 'manual' | 'ab_test' | 'auto_optimize';
}

// ============================================================================
// STORAGE KEYS
// ============================================================================

const STORAGE_KEY = 'goldmaker_algorithm_parameters';
const PRESETS_KEY = 'goldmaker_parameter_presets';
const HISTORY_KEY = 'goldmaker_parameter_history';

// ============================================================================
// DEFAULT PARAMETERS
// ============================================================================

const DEFAULT_PARAMETERS: ParameterDefinition[] = [
  // Normalization Phase
  {
    id: 'norm_window_size',
    name: 'Window Size',
    nameAr: 'حجم النافذة',
    description: 'Number of periods for Z-Score calculation',
    descriptionAr: 'عدد الفترات لحساب Z-Score',
    type: 'number',
    category: 'normalization',
    min: 5,
    max: 100,
    step: 1,
    defaultValue: 20,
    currentValue: 20,
  },
  {
    id: 'norm_zscore_threshold',
    name: 'Z-Score Threshold',
    nameAr: 'عتبة Z-Score',
    description: 'Threshold for significant deviations',
    descriptionAr: 'العتبة للانحرافات المهمة',
    type: 'number',
    category: 'normalization',
    min: 1,
    max: 4,
    step: 0.1,
    defaultValue: 2.0,
    currentValue: 2.0,
  },

  // Macro-Regime Phase
  {
    id: 'macro_fsi_threshold_inflation',
    name: 'FSI Inflation Threshold',
    nameAr: 'عتبة FSI للتضخم',
    description: 'Financial Stress Index threshold for inflation regime',
    descriptionAr: 'عتبة مؤشر الضغط المالي لنظام التضخم',
    type: 'number',
    category: 'macro_regime',
    min: 0,
    max: 5,
    step: 0.1,
    defaultValue: 1.5,
    currentValue: 1.5,
  },
  {
    id: 'macro_liquidity_threshold',
    name: 'Net Liquidity Threshold',
    nameAr: 'عتبة السيولة الصافية',
    description: 'Threshold for net dollar liquidity',
    descriptionAr: 'العتبة للسيولة الصافية للدولار',
    type: 'number',
    category: 'macro_regime',
    min: -3,
    max: 3,
    step: 0.1,
    defaultValue: 0.5,
    currentValue: 0.5,
  },
  {
    id: 'macro_erp_threshold',
    name: 'ERP Threshold',
    nameAr: 'عتبة علاوة المخاطر',
    description: 'Equity Risk Premium threshold',
    descriptionAr: 'عتبة علاوة مخاطر الأسهم',
    type: 'number',
    category: 'macro_regime',
    min: 0,
    max: 10,
    step: 0.1,
    defaultValue: 3.0,
    currentValue: 3.0,
  },

  // Sentiment Phase
  {
    id: 'sentiment_confidence_threshold',
    name: 'Confidence Threshold',
    nameAr: 'عتبة الثقة',
    description: 'Minimum confidence for sentiment signals',
    descriptionAr: 'الحد الأدنى للثقة لإشارات المشاعر',
    type: 'number',
    category: 'sentiment',
    min: 0.3,
    max: 0.9,
    step: 0.05,
    defaultValue: 0.6,
    currentValue: 0.6,
  },
  {
    id: 'sentiment_noise_filter',
    name: 'Noise Filter Level',
    nameAr: 'مستوى فلتر الضجيج',
    description: 'Filter out low-impact news',
    descriptionAr: 'تصفية الأخبار منخفضة التأثير',
    type: 'select',
    category: 'sentiment',
    options: [
      { value: 'low', label: 'Low', labelAr: 'منخفض' },
      { value: 'medium', label: 'Medium', labelAr: 'متوسط' },
      { value: 'high', label: 'High', labelAr: 'مرتفع' },
    ],
    defaultValue: 'medium',
    currentValue: 'medium',
  },
  {
    id: 'sentiment_velocity_window',
    name: 'Velocity Window (min)',
    nameAr: 'نافذة السرعة (دقائق)',
    description: 'Time window for news velocity calculation',
    descriptionAr: 'نافذة الوقت لحساب سرعة الخبر',
    type: 'number',
    category: 'sentiment',
    min: 1,
    max: 30,
    step: 1,
    defaultValue: 5,
    currentValue: 5,
  },

  // Quantitative Phase
  {
    id: 'quant_volume_threshold',
    name: 'Volume Threshold',
    nameAr: 'عتبة الحجم',
    description: 'Multiplier for institutional volume detection',
    descriptionAr: 'مضاعف لاكتشاف حجم المؤسسات',
    type: 'number',
    category: 'quantitative',
    min: 1.0,
    max: 3.0,
    step: 0.1,
    defaultValue: 1.5,
    currentValue: 1.5,
  },
  {
    id: 'quant_vwap_bands',
    name: 'VWAP Bands Width',
    nameAr: 'عرض نطاقات VWAP',
    description: 'Standard deviation multiplier for VWAP bands',
    descriptionAr: 'مضاعف الانحراف المعياري لنطاقات VWAP',
    type: 'number',
    category: 'quantitative',
    min: 1,
    max: 4,
    step: 0.1,
    defaultValue: 2.0,
    currentValue: 2.0,
  },
  {
    id: 'quant_order_block_lookback',
    name: 'Order Block Lookback',
    nameAr: 'مدى البحث عن مناطق السيولة',
    description: 'Number of candles to look back for order blocks',
    descriptionAr: 'عدد الشموع للبحث عن مناطق السيولة',
    type: 'number',
    category: 'quantitative',
    min: 10,
    max: 100,
    step: 5,
    defaultValue: 50,
    currentValue: 50,
  },

  // Kill Switch Phase
  {
    id: 'kill_correlation_threshold',
    name: 'Correlation Threshold',
    nameAr: 'عتبة الارتباط',
    description: 'Asset correlation threshold for kill switch',
    descriptionAr: 'عتبة ارتباط الأصول لصمام الأمان',
    type: 'number',
    category: 'kill_switch',
    min: 0.7,
    max: 0.99,
    step: 0.01,
    defaultValue: 0.9,
    currentValue: 0.9,
  },
  {
    id: 'kill_correlation_window',
    name: 'Correlation Window',
    nameAr: 'نافذة الارتباط',
    description: 'Rolling window for correlation calculation',
    descriptionAr: 'النافذة المتحركة لحساب الارتباط',
    type: 'number',
    category: 'kill_switch',
    min: 10,
    max: 60,
    step: 5,
    defaultValue: 30,
    currentValue: 30,
  },

  // Alpha Matrix
  {
    id: 'alpha_strong_buy_threshold',
    name: 'Strong Buy Threshold',
    nameAr: 'عتبة الشراء القوي',
    description: 'Z-Score threshold for strong buy signal',
    descriptionAr: 'عتبة Z-Score لإشارة الشراء القوي',
    type: 'number',
    category: 'alpha_matrix',
    min: 1.5,
    max: 3.0,
    step: 0.1,
    defaultValue: 2.0,
    currentValue: 2.0,
  },
  {
    id: 'alpha_dip_buy_threshold',
    name: 'Dip Buy Threshold',
    nameAr: 'عتبة شراء الهبوط',
    description: 'Z-Score threshold for dip buy signal',
    descriptionAr: 'عتبة Z-Score لإشارة شراء الهبوط',
    type: 'number',
    category: 'alpha_matrix',
    min: 0.3,
    max: 1.5,
    step: 0.1,
    defaultValue: 0.5,
    currentValue: 0.5,
  },
  {
    id: 'alpha_short_threshold',
    name: 'Short Threshold',
    nameAr: 'عتبة البيع المكشوف',
    description: 'Z-Score threshold for short signal',
    descriptionAr: 'عتبة Z-Score لإشارة البيع المكشوف',
    type: 'number',
    category: 'alpha_matrix',
    min: -3.0,
    max: -1.5,
    step: 0.1,
    defaultValue: -2.0,
    currentValue: -2.0,
  },

  // Position Sizing
  {
    id: 'sizing_volatility_target',
    name: 'Volatility Target (%)',
    nameAr: 'هدف التقلب (%)',
    description: 'Target portfolio volatility for position sizing',
    descriptionAr: 'تقلب المحفظة المستهدف لتحديد حجم الصفقة',
    type: 'number',
    category: 'position_sizing',
    min: 5,
    max: 30,
    step: 1,
    defaultValue: 15,
    currentValue: 15,
  },
  {
    id: 'sizing_max_position',
    name: 'Max Position (%)',
    nameAr: 'الحد الأقصى للصفقة (%)',
    description: 'Maximum position size as percentage of portfolio',
    descriptionAr: 'الحد الأقصى لحجم الصفقة كنسبة من المحفظة',
    type: 'number',
    category: 'position_sizing',
    min: 5,
    max: 50,
    step: 5,
    defaultValue: 20,
    currentValue: 20,
  },
  {
    id: 'sizing_atr_multiplier',
    name: 'ATR Multiplier',
    nameAr: 'مضاعف ATR',
    description: 'ATR multiplier for stop loss calculation',
    descriptionAr: 'مضاعف ATR لحساب وقف الخسارة',
    type: 'number',
    category: 'position_sizing',
    min: 1,
    max: 5,
    step: 0.5,
    defaultValue: 2.0,
    currentValue: 2.0,
  },
];

const CATEGORY_LABELS: Record<ParameterCategory, { en: string; ar: string }> = {
  normalization: { en: 'Normalization', ar: 'التطبيع' },
  macro_regime: { en: 'Macro-Regime', ar: 'نظام السوق' },
  sentiment: { en: 'Sentiment', ar: 'المشاعر' },
  quantitative: { en: 'Quantitative', ar: 'الكمي' },
  kill_switch: { en: 'Kill Switch', ar: 'صمام الأمان' },
  alpha_matrix: { en: 'Alpha Matrix', ar: 'مصفوفة ألفا' },
  position_sizing: { en: 'Position Sizing', ar: 'حجم الصفقة' },
};

// ============================================================================
// PARAMETER MANAGER CLASS
// ============================================================================

class ParameterManagerClass {
  private parameters: Map<string, ParameterDefinition> = new Map();
  private presets: Map<string, ParameterPreset> = new Map();
  private history: ParameterChangeLog[] = [];
  private listeners: Set<() => void> = new Set();

  constructor() {
    this.loadFromStorage();
  }

  private loadFromStorage(): void {
    // Load parameters
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const savedParams = JSON.parse(saved);
        DEFAULT_PARAMETERS.forEach((param) => {
          const savedValue = savedParams[param.id];
          this.parameters.set(param.id, {
            ...param,
            currentValue: savedValue !== undefined ? savedValue : param.defaultValue,
          });
        });
      } else {
        DEFAULT_PARAMETERS.forEach((param) => {
          this.parameters.set(param.id, { ...param });
        });
      }
    } catch (e) {
      console.error('Failed to load parameters:', e);
      DEFAULT_PARAMETERS.forEach((param) => {
        this.parameters.set(param.id, { ...param });
      });
    }

    // Load presets
    try {
      const savedPresets = localStorage.getItem(PRESETS_KEY);
      if (savedPresets) {
        const presets = JSON.parse(savedPresets);
        Object.values(presets).forEach((preset: any) => {
          this.presets.set(preset.id, preset);
        });
      }
    } catch (e) {
      console.error('Failed to load presets:', e);
    }

    // Load history
    try {
      const savedHistory = localStorage.getItem(HISTORY_KEY);
      if (savedHistory) {
        this.history = JSON.parse(savedHistory);
      }
    } catch (e) {
      console.error('Failed to load history:', e);
    }
  }

  private saveToStorage(): void {
    const values: Record<string, any> = {};
    this.parameters.forEach((param, id) => {
      values[id] = param.currentValue;
    });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(values));
  }

  private savePresets(): void {
    const presets: Record<string, ParameterPreset> = {};
    this.presets.forEach((preset, id) => {
      presets[id] = preset;
    });
    localStorage.setItem(PRESETS_KEY, JSON.stringify(presets));
  }

  private saveHistory(): void {
    // Keep last 1000 entries
    const trimmedHistory = this.history.slice(-1000);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(trimmedHistory));
  }

  private notifyListeners(): void {
    this.listeners.forEach((listener) => listener());
  }

  // Get all parameters
  getAllParameters(): ParameterDefinition[] {
    return Array.from(this.parameters.values());
  }

  // Get parameters by category
  getParametersByCategory(category: ParameterCategory): ParameterDefinition[] {
    return this.getAllParameters().filter((p) => p.category === category);
  }

  // Get a single parameter
  getParameter(id: string): ParameterDefinition | undefined {
    return this.parameters.get(id);
  }

  // Get parameter value
  getValue(id: string): any {
    return this.parameters.get(id)?.currentValue;
  }

  // Get all values as object
  getAllValues(): Record<string, any> {
    const values: Record<string, any> = {};
    this.parameters.forEach((param, id) => {
      values[id] = param.currentValue;
    });
    return values;
  }

  // Set parameter value
  setValue(
    id: string, 
    value: any, 
    source: ParameterChangeLog['source'] = 'manual'
  ): boolean {
    const param = this.parameters.get(id);
    if (!param) return false;

    // Validate value
    if (param.type === 'number') {
      if (param.min !== undefined && value < param.min) value = param.min;
      if (param.max !== undefined && value > param.max) value = param.max;
    }

    // Log change
    this.history.push({
      parameterId: id,
      oldValue: param.currentValue,
      newValue: value,
      timestamp: new Date(),
      source,
    });

    // Update value
    param.currentValue = value;
    this.saveToStorage();
    this.saveHistory();
    this.notifyListeners();

    return true;
  }

  // Set multiple values
  setValues(
    values: Record<string, any>,
    source: ParameterChangeLog['source'] = 'manual'
  ): void {
    Object.entries(values).forEach(([id, value]) => {
      this.setValue(id, value, source);
    });
  }

  // Reset parameter to default
  resetParameter(id: string): void {
    const param = this.parameters.get(id);
    if (param) {
      this.setValue(id, param.defaultValue);
    }
  }

  // Reset all parameters to defaults
  resetAll(): void {
    this.parameters.forEach((param) => {
      param.currentValue = param.defaultValue;
    });
    this.saveToStorage();
    this.notifyListeners();
  }

  // Reset category
  resetCategory(category: ParameterCategory): void {
    this.getParametersByCategory(category).forEach((param) => {
      this.resetParameter(param.id);
    });
  }

  // Presets
  getPresets(): ParameterPreset[] {
    return Array.from(this.presets.values());
  }

  getPreset(id: string): ParameterPreset | undefined {
    return this.presets.get(id);
  }

  savePreset(name: string, nameAr: string, description: string = ''): ParameterPreset {
    const preset: ParameterPreset = {
      id: `preset_${Date.now()}`,
      name,
      nameAr,
      description,
      values: this.getAllValues(),
      createdAt: new Date(),
    };

    this.presets.set(preset.id, preset);
    this.savePresets();

    return preset;
  }

  applyPreset(id: string): boolean {
    const preset = this.presets.get(id);
    if (!preset) return false;

    this.setValues(preset.values, 'manual');
    return true;
  }

  deletePreset(id: string): boolean {
    const result = this.presets.delete(id);
    if (result) {
      this.savePresets();
    }
    return result;
  }

  // History
  getHistory(limit?: number): ParameterChangeLog[] {
    if (limit) {
      return this.history.slice(-limit);
    }
    return [...this.history];
  }

  getParameterHistory(parameterId: string): ParameterChangeLog[] {
    return this.history.filter((log) => log.parameterId === parameterId);
  }

  // Category labels
  getCategoryLabel(category: ParameterCategory, lang: 'en' | 'ar' = 'ar'): string {
    return CATEGORY_LABELS[category]?.[lang] || category;
  }

  getAllCategories(): ParameterCategory[] {
    return Object.keys(CATEGORY_LABELS) as ParameterCategory[];
  }

  // Subscribe to changes
  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  // Export/Import
  exportConfig(): string {
    return JSON.stringify({
      values: this.getAllValues(),
      presets: Array.from(this.presets.values()),
    }, null, 2);
  }

  importConfig(json: string): boolean {
    try {
      const data = JSON.parse(json);
      if (data.values) {
        this.setValues(data.values, 'manual');
      }
      if (data.presets) {
        data.presets.forEach((preset: ParameterPreset) => {
          this.presets.set(preset.id, preset);
        });
        this.savePresets();
      }
      return true;
    } catch (e) {
      console.error('Failed to import config:', e);
      return false;
    }
  }
}

// ============================================================================
// SINGLETON INSTANCE
// ============================================================================

let managerInstance: ParameterManagerClass | null = null;

export function getParameterManager(): ParameterManagerClass {
  if (!managerInstance) {
    managerInstance = new ParameterManagerClass();
  }
  return managerInstance;
}

export { ParameterManagerClass };
















