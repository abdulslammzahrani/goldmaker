import { motion } from 'motion/react';
import { BookOpen, Video, FileText, Award, ChevronLeft } from 'lucide-react';
import { useState } from 'react';

interface Lesson {
  id: string;
  title: string;
  description: string;
  duration: string;
  difficulty: 'مبتدئ' | 'متوسط' | 'متقدم';
  type: 'فيديو' | 'مقال' | 'تفاعلي';
  completed: boolean;
}

export function AcademySection() {
  const [selectedCategory, setSelectedCategory] = useState<string>('الكل');

  const categories = ['الكل', 'أساسيات', 'مؤشرات تقنية', 'إدارة المخاطر', 'استراتيجيات'];

  const lessons: Lesson[] = [
    {
      id: '1',
      title: 'مقدمة في تداول الذهب',
      description: 'تعلم أساسيات تداول الذهب وفهم العوامل المؤثرة على السعر',
      duration: '15 دقيقة',
      difficulty: 'مبتدئ',
      type: 'فيديو',
      completed: true
    },
    {
      id: '2',
      title: 'فهم مؤشر RSI',
      description: 'كيفية استخدام مؤشر القوة النسبية لتحديد فرص الشراء والبيع',
      duration: '10 دقائق',
      difficulty: 'متوسط',
      type: 'مقال',
      completed: true
    },
    {
      id: '3',
      title: 'إدارة المخاطر المتقدمة',
      description: 'استراتيجيات حماية رأس المال وتقليل الخسائر',
      duration: '20 دقيقة',
      difficulty: 'متقدم',
      type: 'تفاعلي',
      completed: false
    },
    {
      id: '4',
      title: 'Bollinger Bands Strategy',
      description: 'استخدام نطاقات بولينجر لتحديد نقاط الدخول والخروج',
      duration: '12 دقيقة',
      difficulty: 'متوسط',
      type: 'فيديو',
      completed: false
    },
    {
      id: '5',
      title: 'سيكولوجية التداول',
      description: 'التحكم في العواطف واتخاذ قرارات منطقية',
      duration: '18 دقيقة',
      difficulty: 'مبتدئ',
      type: 'مقال',
      completed: false
    },
    {
      id: '6',
      title: 'استراتيجية الاختراق',
      description: 'كيفية التداول عند كسر مستويات الدعم والمقاومة',
      duration: '25 دقيقة',
      difficulty: 'متقدم',
      type: 'تفاعلي',
      completed: false
    }
  ];

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'مبتدئ':
        return '#00E676';
      case 'متوسط':
        return '#F5C518';
      case 'متقدم':
        return '#FF1744';
      default:
        return '#7C4DFF';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'فيديو':
        return <Video className="w-4 h-4" />;
      case 'مقال':
        return <FileText className="w-4 h-4" />;
      case 'تفاعلي':
        return <Award className="w-4 h-4" />;
      default:
        return <BookOpen className="w-4 h-4" />;
    }
  };

  const completedCount = lessons.filter(l => l.completed).length;
  const progress = (completedCount / lessons.length) * 100;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      {/* Header with Progress */}
      <div className="bg-gradient-to-br from-[#F5C518]/10 to-zinc-900/50 backdrop-blur-md border border-[#F5C518]/30 rounded-lg p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#F5C518]" />
            <h3 className="font-bold text-white">أكاديمية التداول</h3>
          </div>
          <div className="text-xs text-[#F5C518] font-mono">
            {completedCount}/{lessons.length} دروس
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mb-2">
          <div className="flex justify-between text-xs text-zinc-500 mb-1">
            <span>التقدم</span>
            <span>{progress.toFixed(0)}%</span>
          </div>
          <div className="h-2 bg-zinc-950 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-[#F5C518] rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 1, ease: 'easeOut' }}
              style={{
                boxShadow: '0 0 10px #F5C518'
              }}
            />
          </div>
        </div>
        
        <p className="text-xs text-zinc-500">
          استمر في التعلم لتصبح متداول محترف
        </p>
      </div>

      {/* Category Filter */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-2 rounded-lg text-sm font-bold whitespace-nowrap transition-all ${
              selectedCategory === cat
                ? 'bg-[#F5C518] text-black'
                : 'bg-zinc-900/50 border border-zinc-800 text-zinc-500'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Lessons List */}
      <div className="space-y-3">
        {lessons.map((lesson, idx) => (
          <motion.div
            key={lesson.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.05 }}
            className={`bg-zinc-900/50 backdrop-blur-md border rounded-lg p-4 cursor-pointer hover:border-[#F5C518] transition-all ${
              lesson.completed ? 'border-zinc-800/50' : 'border-zinc-800'
            }`}
          >
            <div className="flex items-start justify-between mb-2">
              <div className="flex items-start gap-3 flex-1">
                {/* Type Icon */}
                <div 
                  className="p-2 rounded-lg flex-shrink-0"
                  style={{
                    backgroundColor: `${getDifficultyColor(lesson.difficulty)}20`,
                    color: getDifficultyColor(lesson.difficulty)
                  }}
                >
                  {getTypeIcon(lesson.type)}
                </div>

                {/* Content */}
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-bold text-white text-sm">
                      {lesson.title}
                    </h4>
                    {lesson.completed && (
                      <div className="w-5 h-5 rounded-full bg-[#00E676]/20 flex items-center justify-center">
                        <span className="text-[#00E676] text-xs">✓</span>
                      </div>
                    )}
                  </div>
                  <p className="text-xs text-zinc-500 mb-2">
                    {lesson.description}
                  </p>

                  {/* Meta Info */}
                  <div className="flex items-center gap-3 text-xs">
                    <div 
                      className="px-2 py-0.5 rounded"
                      style={{
                        backgroundColor: `${getDifficultyColor(lesson.difficulty)}20`,
                        color: getDifficultyColor(lesson.difficulty)
                      }}
                    >
                      {lesson.difficulty}
                    </div>
                    <span className="text-zinc-600 font-mono">{lesson.duration}</span>
                    <span className="text-zinc-700">•</span>
                    <span className="text-zinc-600">{lesson.type}</span>
                  </div>
                </div>
              </div>

              {/* Arrow */}
              <ChevronLeft className="w-5 h-5 text-zinc-600 flex-shrink-0" />
            </div>
          </motion.div>
        ))}
      </div>

      {/* Call to Action */}
      <div className="bg-gradient-to-r from-[#F5C518]/10 to-[#7C4DFF]/10 border border-[#F5C518]/30 rounded-lg p-4">
        <div className="flex items-center gap-3">
          <Award className="w-8 h-8 text-[#F5C518]" />
          <div className="flex-1">
            <h4 className="font-bold text-white text-sm mb-1">
              احصل على شهادة
            </h4>
            <p className="text-xs text-zinc-500">
              أكمل جميع الدروس واحصل على شهادة معتمدة في تداول الذهب
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
