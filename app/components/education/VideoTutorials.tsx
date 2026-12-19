import { motion } from 'motion/react';
import { PlayCircle, Clock, Star, Lock, CheckCircle } from 'lucide-react';
import { useState } from 'react';

interface Video {
  id: string;
  title: string;
  titleAr: string;
  description: string;
  descriptionAr: string;
  duration: string;
  category: 'basics' | 'technical' | 'fundamental' | 'psychology' | 'advanced';
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  thumbnail: string;
  views: number;
  rating: number;
  premium: boolean;
  completed: boolean;
  videoUrl?: string;
}

export function VideoTutorials() {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedVideo, setSelectedVideo] = useState<string | null>(null);

  const videos: Video[] = [
    {
      id: '1',
      title: 'Introduction to Gold Trading',
      titleAr: 'مقدمة في تداول الذهب',
      description: 'Learn the basics of gold trading and why gold is important',
      descriptionAr: 'تعلم أساسيات تداول الذهب ولماذا الذهب مهم',
      duration: '12:34',
      category: 'basics',
      difficulty: 'beginner',
      thumbnail: '🥇',
      views: 12543,
      rating: 4.8,
      premium: false,
      completed: true,
    },
    {
      id: '2',
      title: 'Understanding XAU/USD',
      titleAr: 'فهم زوج XAU/USD',
      description: 'Deep dive into the gold-dollar relationship',
      descriptionAr: 'غوص عميق في العلاقة بين الذهب والدولار',
      duration: '18:45',
      category: 'basics',
      difficulty: 'beginner',
      thumbnail: '📊',
      views: 9876,
      rating: 4.9,
      premium: false,
      completed: true,
    },
    {
      id: '3',
      title: 'Support & Resistance Mastery',
      titleAr: 'إتقان الدعم والمقاومة',
      description: 'How to identify and trade key S/R levels',
      descriptionAr: 'كيفية تحديد وتداول مستويات الدعم والمقاومة',
      duration: '25:12',
      category: 'technical',
      difficulty: 'intermediate',
      thumbnail: '📈',
      views: 8234,
      rating: 4.7,
      premium: false,
      completed: false,
    },
    {
      id: '4',
      title: 'RSI & MACD Strategy',
      titleAr: 'استراتيجية RSI و MACD',
      description: 'Combine RSI and MACD for powerful signals',
      descriptionAr: 'دمج RSI و MACD للحصول على إشارات قوية',
      duration: '32:08',
      category: 'technical',
      difficulty: 'intermediate',
      thumbnail: '📉',
      views: 7123,
      rating: 4.6,
      premium: true,
      completed: false,
    },
    {
      id: '5',
      title: 'How NFP Affects Gold',
      titleAr: 'كيف يؤثر NFP على الذهب',
      description: 'Trading gold during Non-Farm Payrolls',
      descriptionAr: 'تداول الذهب خلال تقرير الوظائف',
      duration: '21:30',
      category: 'fundamental',
      difficulty: 'intermediate',
      thumbnail: '📰',
      views: 6543,
      rating: 4.8,
      premium: false,
      completed: false,
    },
    {
      id: '6',
      title: 'Federal Reserve & Gold',
      titleAr: 'الفيدرالي والذهب',
      description: 'Understanding Fed policy impact on gold',
      descriptionAr: 'فهم تأثير سياسة الفيدرالي على الذهب',
      duration: '28:15',
      category: 'fundamental',
      difficulty: 'advanced',
      thumbnail: '🏛️',
      views: 5432,
      rating: 4.9,
      premium: true,
      completed: false,
    },
    {
      id: '7',
      title: 'Trading Psychology',
      titleAr: 'علم نفس التداول',
      description: 'Master your emotions and trade like a pro',
      descriptionAr: 'سيطر على عواطفك وتداول كالمحترفين',
      duration: '35:42',
      category: 'psychology',
      difficulty: 'intermediate',
      thumbnail: '🧠',
      views: 9123,
      rating: 4.9,
      premium: false,
      completed: false,
    },
    {
      id: '8',
      title: 'Advanced Fibonacci',
      titleAr: 'فيبوناتشي المتقدم',
      description: 'Advanced Fibonacci techniques and confluences',
      descriptionAr: 'تقنيات فيبوناتشي المتقدمة والتقاءات',
      duration: '41:20',
      category: 'advanced',
      difficulty: 'advanced',
      thumbnail: '🔢',
      views: 4321,
      rating: 4.7,
      premium: true,
      completed: false,
    },
  ];

  const categories = [
    { value: 'all', label: 'الكل', color: '#7C4DFF' },
    { value: 'basics', label: 'الأساسيات', color: '#00E676' },
    { value: 'technical', label: 'تحليل فني', color: '#F5C518' },
    { value: 'fundamental', label: 'تحليل أساسي', color: '#00BCD4' },
    { value: 'psychology', label: 'علم النفس', color: '#FF9800' },
    { value: 'advanced', label: 'متقدم', color: '#FF1744' },
  ];

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner':
        return '#00E676';
      case 'intermediate':
        return '#F5C518';
      case 'advanced':
        return '#FF1744';
      default:
        return '#7C4DFF';
    }
  };

  const getDifficultyLabel = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner':
        return 'مبتدئ';
      case 'intermediate':
        return 'متوسط';
      case 'advanced':
        return 'متقدم';
      default:
        return '';
    }
  };

  const filteredVideos = selectedCategory === 'all'
    ? videos
    : videos.filter(v => v.category === selectedCategory);

  const selectedVideoData = videos.find(v => v.id === selectedVideo);

  return (
    <div>
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <div className="flex-1 h-px bg-zinc-800" />
        <div className="flex items-center gap-2">
          <PlayCircle className="w-5 h-5 text-[#FF1744]" />
          <span className="text-sm font-mono text-zinc-500 tracking-wider">
            دروس الفيديو
          </span>
        </div>
        <div className="flex-1 h-px bg-zinc-800" />
      </div>

      {/* Category Filter */}
      <div className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-3 mb-4">
        <div className="flex gap-2 overflow-x-auto">
          {categories.map(category => (
            <button
              key={category.value}
              onClick={() => setSelectedCategory(category.value)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono whitespace-nowrap transition-all ${
                selectedCategory === category.value
                  ? 'text-white'
                  : 'bg-zinc-800/50 text-zinc-400 hover:bg-zinc-800'
              }`}
              style={{
                backgroundColor:
                  selectedCategory === category.value ? category.color : undefined,
              }}
            >
              {category.label}
            </button>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-3 mb-4">
        <div className="grid grid-cols-3 gap-3 text-center">
          <div>
            <div className="text-xs text-zinc-600 mb-1">إجمالي الدروس</div>
            <div className="font-mono text-lg font-bold">{videos.length}</div>
          </div>
          <div>
            <div className="text-xs text-zinc-600 mb-1">تم إكمالها</div>
            <div className="font-mono text-lg font-bold text-[#00E676]">
              {videos.filter(v => v.completed).length}
            </div>
          </div>
          <div>
            <div className="text-xs text-zinc-600 mb-1">المتبقي</div>
            <div className="font-mono text-lg font-bold text-[#F5C518]">
              {videos.filter(v => !v.completed).length}
            </div>
          </div>
        </div>
      </div>

      {!selectedVideoData ? (
        /* Video List */
        <div className="space-y-3">
          {filteredVideos.map((video, idx) => {
            const difficultyColor = getDifficultyColor(video.difficulty);
            const categoryColor =
              categories.find(c => c.value === video.category)?.color || '#7C4DFF';

            return (
              <motion.button
                key={video.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.1 }}
                onClick={() => setSelectedVideo(video.id)}
                className="w-full bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-4 text-right hover:border-zinc-700 transition-all"
              >
                {/* Header */}
                <div className="flex items-start gap-3 mb-2">
                  <div
                    className="w-16 h-16 rounded-lg flex items-center justify-center text-3xl flex-shrink-0"
                    style={{ backgroundColor: `${categoryColor}15` }}
                  >
                    {video.thumbnail}
                  </div>

                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-1">
                      <h3 className="font-bold text-base">{video.titleAr}</h3>
                      {video.completed && (
                        <CheckCircle className="w-5 h-5 text-[#00E676] flex-shrink-0 ml-2" />
                      )}
                      {video.premium && !video.completed && (
                        <Lock className="w-4 h-4 text-[#F5C518] flex-shrink-0 ml-2" />
                      )}
                    </div>
                    <p className="text-xs text-zinc-600 font-mono mb-2">{video.title}</p>
                    <p className="text-sm text-zinc-400">{video.descriptionAr}</p>
                  </div>
                </div>

                {/* Stats */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-zinc-600" />
                      <span className="text-xs font-mono text-zinc-600">{video.duration}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Star className="w-3 h-3 text-[#F5C518]" />
                      <span className="text-xs font-mono text-zinc-600">{video.rating}</span>
                    </div>
                    <span className="text-xs text-zinc-600">
                      {video.views.toLocaleString()} مشاهدة
                    </span>
                  </div>
                  <span
                    className="text-xs px-2 py-0.5 rounded"
                    style={{
                      backgroundColor: `${difficultyColor}15`,
                      color: difficultyColor,
                    }}
                  >
                    {getDifficultyLabel(video.difficulty)}
                  </span>
                </div>
              </motion.button>
            );
          })}
        </div>
      ) : (
        /* Video Player */
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <button
            onClick={() => setSelectedVideo(null)}
            className="mb-4 text-sm text-zinc-400 hover:text-white transition-colors"
          >
            ← العودة إلى القائمة
          </button>

          <div className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg overflow-hidden">
            {/* Video Player Placeholder */}
            <div className="aspect-video bg-zinc-950 flex items-center justify-center relative overflow-hidden">
              <div
                className="text-9xl opacity-20"
                style={{
                  color:
                    categories.find(c => c.value === selectedVideoData.category)?.color ||
                    '#7C4DFF',
                }}
              >
                {selectedVideoData.thumbnail}
              </div>
              <div className="absolute inset-0 flex items-center justify-center">
                <button className="w-20 h-20 bg-[#FF1744]/90 rounded-full flex items-center justify-center hover:bg-[#FF1744] transition-all">
                  <PlayCircle className="w-12 h-12 text-white" />
                </button>
              </div>

              {/* Scanline Effect */}
              <div
                className="absolute inset-0 pointer-events-none opacity-10"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.03) 2px, rgba(255,255,255,0.03) 4px)',
                }}
              />
            </div>

            {/* Video Info */}
            <div className="p-4">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h2 className="font-bold text-xl mb-1">{selectedVideoData.titleAr}</h2>
                  <p className="text-sm text-zinc-600 font-mono">{selectedVideoData.title}</p>
                </div>
                {selectedVideoData.premium && (
                  <div className="flex items-center gap-1 px-2 py-1 bg-[#F5C518]/10 border border-[#F5C518]/30 rounded">
                    <Lock className="w-3 h-3 text-[#F5C518]" />
                    <span className="text-xs text-[#F5C518] font-mono">PRO</span>
                  </div>
                )}
              </div>

              <p className="text-sm text-zinc-400 mb-4">{selectedVideoData.descriptionAr}</p>

              {/* Stats */}
              <div className="grid grid-cols-4 gap-2 mb-4">
                <div className="bg-zinc-800/30 rounded-lg p-2 text-center">
                  <div className="text-xs text-zinc-600 mb-1">المدة</div>
                  <div className="font-mono text-sm font-bold">{selectedVideoData.duration}</div>
                </div>
                <div className="bg-zinc-800/30 rounded-lg p-2 text-center">
                  <div className="text-xs text-zinc-600 mb-1">التقييم</div>
                  <div className="font-mono text-sm font-bold text-[#F5C518]">
                    {selectedVideoData.rating}
                  </div>
                </div>
                <div className="bg-zinc-800/30 rounded-lg p-2 text-center">
                  <div className="text-xs text-zinc-600 mb-1">المشاهدات</div>
                  <div className="font-mono text-sm font-bold">
                    {(selectedVideoData.views / 1000).toFixed(1)}K
                  </div>
                </div>
                <div className="bg-zinc-800/30 rounded-lg p-2 text-center">
                  <div className="text-xs text-zinc-600 mb-1">المستوى</div>
                  <div
                    className="text-sm font-bold"
                    style={{ color: getDifficultyColor(selectedVideoData.difficulty) }}
                  >
                    {getDifficultyLabel(selectedVideoData.difficulty)}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2">
                <button className="flex-1 py-3 bg-[#00E676] rounded-lg font-bold text-zinc-950 hover:bg-[#00E676]/80 transition-all flex items-center justify-center gap-2">
                  <CheckCircle className="w-5 h-5" />
                  تم المشاهدة
                </button>
                <button className="flex-1 py-3 bg-zinc-800 rounded-lg font-bold hover:bg-zinc-700 transition-all">
                  الفيديو التالي
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
