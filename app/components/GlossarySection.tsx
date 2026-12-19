import { motion } from 'motion/react';
import { Search, BookOpen, Star } from 'lucide-react';
import { useState } from 'react';

interface Term {
  id: string;
  term: string;
  definition: string;
  category: string;
  example?: string;
  important: boolean;
}

export function GlossarySection() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('الكل');

  const categories = ['الكل', 'مؤشرات', 'أنماط', 'إدارة المخاطر', 'مصطلحات عامة'];

  const terms: Term[] = [
    {
      id: '1',
      term: 'RSI',
      definition: 'مؤشر القوة النسبية - يقيس قوة السعر من 0 إلى 100. فوق 70 = ذروة شراء، تحت 30 = ذروة بيع',
      category: 'مؤشرات',
      example: 'RSI = 75 يعني السوق في ذروة شراء وقد يتصحح',
      important: true
    },
    {
      id: '2',
      term: 'MACD',
      definition: 'المتوسط المتحرك للتقارب والتباعد - يوضح قوة واتجاه الترند',
      category: 'مؤشرات',
      example: 'عندما يعبر MACD فوق خط الإشارة = إشارة شراء',
      important: true
    },
    {
      id: '3',
      term: 'Bollinger Bands',
      definition: 'نطاقات بولينجر - تقيس تقلبات السعر. النطاق الضيق = حركة قادمة',
      category: 'مؤشرات',
      example: 'السعر عند النطاق السفلي قد يكون فرصة شراء',
      important: true
    },
    {
      id: '4',
      term: 'Stop Loss',
      definition: 'إيقاف الخسارة - أمر لإغلاق الصفقة تلقائياً عند خسارة معينة',
      category: 'إدارة المخاطر',
      example: 'شراء عند 2680، Stop Loss عند 2650 = حماية من خسارة 30$',
      important: true
    },
    {
      id: '5',
      term: 'Take Profit',
      definition: 'جني الأرباح - أمر لإغلاق الصفقة تلقائياً عند ربح معين',
      category: 'إدارة المخاطر',
      example: 'شراء عند 2680، Take Profit عند 2720 = جني ربح 40$',
      important: false
    },
    {
      id: '6',
      term: 'Leverage',
      definition: 'الرافعة المالية - التداول بمبلغ أكبر من رأس المال. مخاطر عالية!',
      category: 'مصطلحات عامة',
      example: 'رافعة 10x = تداول 10,000$ برأس مال 1,000$',
      important: true
    },
    {
      id: '7',
      term: 'Breakout',
      definition: 'الاختراق - كسر مستوى دعم أو مقاومة مهم',
      category: 'أنماط',
      example: 'كسر فوق 2700$ بقوة = احتمال استمرار الصعود',
      important: false
    },
    {
      id: '8',
      term: 'Support',
      definition: 'الدعم - مستوى سعري يصعب على السعر النزول تحته',
      category: 'أنماط',
      example: 'السعر ارتد من 2650$ ثلاث مرات = دعم قوي',
      important: false
    },
    {
      id: '9',
      term: 'Resistance',
      definition: 'المقاومة - مستوى سعري يصعب على السعر تجاوزه',
      category: 'أنماط',
      example: 'السعر فشل في تجاوز 2700$ مرتين = مقاومة قوية',
      important: false
    },
    {
      id: '10',
      term: 'Risk/Reward Ratio',
      definition: 'نسبة المخاطرة للعائد - مقارنة الربح المحتمل بالخسارة المحتملة',
      category: 'إدارة المخاطر',
      example: 'مخاطرة 20$ لربح 60$ = نسبة 1:3 (ممتازة)',
      important: true
    },
    {
      id: '11',
      term: 'Dark Pool',
      definition: 'البول المظلم - تداولات كبيرة تتم خارج الأسواق العامة',
      category: 'مصطلحات عامة',
      example: 'مؤسسة تشتري 1M$ من الذهب بدون إظهار الصفقة للعامة',
      important: false
    },
    {
      id: '12',
      term: 'Whale',
      definition: 'الحوت - متداول أو مؤسسة تتداول بمبالغ ضخمة',
      category: 'مصطلحات عامة',
      example: 'حوت اشترى 5M$ من الذهب = قد يحرك السوق',
      important: false
    }
  ];

  const filteredTerms = terms.filter(term => {
    const matchesSearch = term.term.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         term.definition.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'الكل' || term.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      {/* Header */}
      <div className="bg-gradient-to-br from-[#7C4DFF]/10 to-zinc-900/50 backdrop-blur-md border border-[#7C4DFF]/30 rounded-lg p-4">
        <div className="flex items-center gap-2 mb-2">
          <BookOpen className="w-5 h-5 text-[#7C4DFF]" />
          <h3 className="font-bold text-white">قاموس المصطلحات</h3>
        </div>
        <p className="text-xs text-zinc-500">
          {filteredTerms.length} مصطلح • تعلم لغة التداول الاحترافية
        </p>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="ابحث عن مصطلح..."
          className="w-full bg-zinc-900/50 border border-zinc-800 rounded-lg pr-10 pl-4 py-3 text-white text-sm focus:outline-none focus:border-[#7C4DFF]"
        />
      </div>

      {/* Category Filter */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-2 rounded-lg text-sm font-bold whitespace-nowrap transition-all ${
              selectedCategory === cat
                ? 'bg-[#7C4DFF] text-white'
                : 'bg-zinc-900/50 border border-zinc-800 text-zinc-500'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Terms List */}
      <div className="space-y-3">
        {filteredTerms.length === 0 ? (
          <div className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-8 text-center">
            <BookOpen className="w-12 h-12 text-zinc-700 mx-auto mb-3" />
            <p className="text-sm text-zinc-600">لا توجد نتائج</p>
          </div>
        ) : (
          filteredTerms.map((term, idx) => (
            <motion.div
              key={term.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.03 }}
              className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-4 hover:border-[#7C4DFF]/50 transition-all"
            >
              {/* Term Header */}
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                  <h4 className="font-bold text-white text-lg">
                    {term.term}
                  </h4>
                  {term.important && (
                    <Star className="w-4 h-4 text-[#F5C518] fill-[#F5C518]" />
                  )}
                </div>
                <div className="text-xs font-mono px-2 py-1 rounded bg-[#7C4DFF]/20 text-[#7C4DFF]">
                  {term.category}
                </div>
              </div>

              {/* Definition */}
              <p className="text-sm text-zinc-400 mb-3">
                {term.definition}
              </p>

              {/* Example */}
              {term.example && (
                <div className="bg-zinc-950/50 border border-zinc-800/50 rounded-lg p-3">
                  <div className="text-xs text-zinc-600 mb-1">مثال:</div>
                  <p className="text-sm text-zinc-300">
                    {term.example}
                  </p>
                </div>
              )}
            </motion.div>
          ))
        )}
      </div>

      {/* Footer Tip */}
      <div className="bg-[#7C4DFF]/10 border border-[#7C4DFF]/30 rounded-lg p-4">
        <div className="flex items-start gap-2">
          <Star className="w-4 h-4 text-[#F5C518] flex-shrink-0 mt-0.5" />
          <p className="text-xs text-zinc-400">
            <span className="text-[#F5C518] font-bold">نصيحة: </span>
            المصطلحات المميزة بنجمة ⭐ هي الأكثر أهمية للمبتدئين
          </p>
        </div>
      </div>
    </motion.div>
  );
}
