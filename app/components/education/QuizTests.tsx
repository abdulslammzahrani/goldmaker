import { motion, AnimatePresence } from 'motion/react';
import { BrainCircuit, CheckCircle, XCircle, Trophy, Play, RotateCcw } from 'lucide-react';
import { useState } from 'react';

interface Question {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

interface Quiz {
  id: string;
  title: string;
  titleAr: string;
  description: string;
  descriptionAr: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  questions: Question[];
  passingScore: number;
}

export function QuizTests() {
  const [selectedQuiz, setSelectedQuiz] = useState<string | null>(null);
  const [isActive, setIsActive] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [userAnswers, setUserAnswers] = useState<number[]>([]);
  const [showResults, setShowResults] = useState(false);

  const quizzes: Quiz[] = [
    {
      id: '1',
      title: 'Gold Trading Basics',
      titleAr: 'أساسيات تداول الذهب',
      description: 'Test your basic knowledge of gold trading',
      descriptionAr: 'اختبر معرفتك الأساسية بتداول الذهب',
      difficulty: 'beginner',
      passingScore: 70,
      questions: [
        {
          id: '1',
          question: 'ما هو رمز الذهب في تداول الفوركس؟',
          options: ['GOLD', 'XAU/USD', 'AU', 'GLD'],
          correctAnswer: 1,
          explanation: 'XAU/USD هو الرمز الرسمي للذهب مقابل الدولار في سوق الفوركس',
          difficulty: 'easy',
        },
        {
          id: '2',
          question: 'أي من هذه العوامل يؤثر سلباً على سعر الذهب؟',
          options: [
            'ارتفاع التضخم',
            'ارتفاع أسعار الفائدة',
            'التوترات الجيوسياسية',
            'ضعف الدولار',
          ],
          correctAnswer: 1,
          explanation: 'ارتفاع أسعار الفائدة يجعل الدولار أكثر جاذبية مما يضغط على الذهب',
          difficulty: 'medium',
        },
        {
          id: '3',
          question: 'ما هو أفضل وقت للتداول على الذهب؟',
          options: [
            'الجلسة الآسيوية',
            'الجلسة الأوروبية',
            'الجلسة الأمريكية',
            'تقاطع الجلسة الأوروبية والأمريكية',
          ],
          correctAnswer: 3,
          explanation: 'تقاطع الجلسات يوفر أعلى سيولة وتقلب للذهب',
          difficulty: 'medium',
        },
        {
          id: '4',
          question: 'عندما يضعف الدولار الأمريكي، ماذا يحدث للذهب عادةً؟',
          options: ['ينخفض', 'يرتفع', 'لا يتأثر', 'يتذبذب بشكل عشوائي'],
          correctAnswer: 1,
          explanation: 'الذهب والدولار لهما علاقة عكسية - عندما يضعف الدولار يرتفع الذهب',
          difficulty: 'easy',
        },
        {
          id: '5',
          question: 'ما هي نسبة Risk/Reward المثالية للمبتدئين؟',
          options: ['1:1', '1:2', '1:3', '2:1'],
          correctAnswer: 1,
          explanation: 'نسبة 1:2 تعتبر مثالية للمبتدئين - تخاطر بدولار لتربح اثنين',
          difficulty: 'medium',
        },
      ],
    },
    {
      id: '2',
      title: 'Technical Analysis',
      titleAr: 'التحليل الفني',
      description: 'Test your technical analysis skills',
      descriptionAr: 'اختبر مهاراتك في التحليل الفني',
      difficulty: 'intermediate',
      passingScore: 75,
      questions: [
        {
          id: '1',
          question: 'ما هو مؤشر RSI وما المدى الطبيعي له؟',
          options: ['0-50', '0-100', '30-70', '-100 إلى +100'],
          correctAnswer: 1,
          explanation: 'RSI يتراوح من 0 إلى 100، مع 70+ تشبع شرائي و30- تشبع بيعي',
          difficulty: 'easy',
        },
        {
          id: '2',
          question: 'نمط Head and Shoulders يشير إلى:',
          options: [
            'استمرار الاتجاه الصاعد',
            'انعكاس من صاعد لهابط',
            'استمرار الاتجاه الهابط',
            'لا يعني شيئاً',
          ],
          correctAnswer: 1,
          explanation: 'Head and Shoulders هو نمط انعكاسي هبوطي كلاسيكي',
          difficulty: 'medium',
        },
        {
          id: '3',
          question: 'عند تقاطع MACD مع خط الإشارة من الأسفل للأعلى:',
          options: [
            'إشارة بيع',
            'إشارة شراء',
            'انتظار',
            'إغلاق جميع الصفقات',
          ],
          correctAnswer: 1,
          explanation: 'التقاطع الصاعد لـ MACD يعطي إشارة شراء',
          difficulty: 'medium',
        },
        {
          id: '4',
          question: 'ما هو مستوى فيبوناتشي الأهم للارتداد؟',
          options: ['23.6%', '38.2%', '50%', '61.8%'],
          correctAnswer: 3,
          explanation: '61.8% هو النسبة الذهبية وأقوى مستوى للارتداد',
          difficulty: 'hard',
        },
        {
          id: '5',
          question: 'شمعة Doji تشير إلى:',
          options: [
            'استمرار قوي',
            'تردد في السوق',
            'انعكاس مؤكد',
            'انخفاض حاد',
          ],
          correctAnswer: 1,
          explanation: 'Doji تعني تردد وتوازن بين البائعين والمشترين',
          difficulty: 'medium',
        },
      ],
    },
    {
      id: '3',
      title: 'Risk Management',
      titleAr: 'إدارة المخاطر',
      description: 'Master risk management principles',
      descriptionAr: 'أتقن مبادئ إدارة المخاطر',
      difficulty: 'advanced',
      passingScore: 80,
      questions: [
        {
          id: '1',
          question: 'ما هي القاعدة الذهبية للمخاطرة لكل صفقة؟',
          options: ['لا تخاطر بأكثر من 1-2%', 'لا تخاطر بأكثر من 5%', '10% مقبول', 'لا توجد قاعدة'],
          correctAnswer: 0,
          explanation: 'القاعدة الذهبية هي عدم المخاطرة بأكثر من 1-2% من رأس المال لكل صفقة',
          difficulty: 'easy',
        },
        {
          id: '2',
          question: 'ما هو Drawdown؟',
          options: [
            'الربح الإجمالي',
            'الخسارة من أعلى قمة',
            'عدد الصفقات الخاسرة',
            'رصيد الحساب',
          ],
          correctAnswer: 1,
          explanation: 'Drawdown هو الانخفاض من أعلى قمة في رصيد الحساب',
          difficulty: 'medium',
        },
        {
          id: '3',
          question: 'متى يجب تحريك Stop Loss للتعادل؟',
          options: [
            'فوراً بعد الدخول',
            'عند الوصول لـ 1:1',
            'عند تحقيق نصف الهدف',
            'أبداً',
          ],
          correctAnswer: 1,
          explanation: 'تحريك SL للتعادل عند 1:1 يحمي رأس المال ويضمن عدم الخسارة',
          difficulty: 'medium',
        },
        {
          id: '4',
          question: 'ما هي نسبة Sharpe Ratio الجيدة؟',
          options: ['أقل من 1', '1-2', 'أكثر من 2', 'لا تهم'],
          correctAnswer: 2,
          explanation: 'نسبة Sharpe أكثر من 2 تعتبر ممتازة وتعني عوائد جيدة مقارنة بالمخاطرة',
          difficulty: 'hard',
        },
        {
          id: '5',
          question: 'عند خسارة 3 صفقات متتالية، ماذا يجب أن تفعل؟',
          options: [
            'مضاعفة حجم المركز التالي',
            'التوقف ومراجعة الاستراتيجية',
            'الاستمرار بنفس الوتيرة',
            'زيادة الرافعة المالية',
          ],
          correctAnswer: 1,
          explanation: 'بعد 3 خسائر متتالية، توقف وراجع استراتيجيتك لتجنب Revenge Trading',
          difficulty: 'hard',
        },
      ],
    },
  ];

  const selectedQuizData = quizzes.find(q => q.id === selectedQuiz);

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

  const handleAnswer = (answerIndex: number) => {
    const newAnswers = [...userAnswers];
    newAnswers[currentQuestion] = answerIndex;
    setUserAnswers(newAnswers);

    if (selectedQuizData && currentQuestion < selectedQuizData.questions.length - 1) {
      setTimeout(() => {
        setCurrentQuestion(currentQuestion + 1);
      }, 1000);
    } else {
      setTimeout(() => {
        setShowResults(true);
      }, 1000);
    }
  };

  const calculateScore = () => {
    if (!selectedQuizData) return 0;
    let correct = 0;
    selectedQuizData.questions.forEach((q, idx) => {
      if (userAnswers[idx] === q.correctAnswer) {
        correct++;
      }
    });
    return (correct / selectedQuizData.questions.length) * 100;
  };

  const resetQuiz = () => {
    setCurrentQuestion(0);
    setUserAnswers([]);
    setShowResults(false);
    setIsActive(false);
  };

  const score = calculateScore();
  const passed = selectedQuizData ? score >= selectedQuizData.passingScore : false;

  return (
    <div>
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <div className="flex-1 h-px bg-zinc-800" />
        <div className="flex items-center gap-2">
          <BrainCircuit className="w-5 h-5 text-[#7C4DFF]" />
          <span className="text-sm font-mono text-zinc-500 tracking-wider">
            الاختبارات التفاعلية
          </span>
        </div>
        <div className="flex-1 h-px bg-zinc-800" />
      </div>

      {!selectedQuizData ? (
        /* Quiz List */
        <div className="space-y-3">
          {quizzes.map((quiz, idx) => {
            const difficultyColor = getDifficultyColor(quiz.difficulty);

            return (
              <motion.button
                key={quiz.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.1 }}
                onClick={() => setSelectedQuiz(quiz.id)}
                className="w-full bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-4 text-right hover:border-zinc-700 transition-all"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-12 h-12 rounded-lg flex items-center justify-center"
                      style={{ backgroundColor: `${difficultyColor}15` }}
                    >
                      <BrainCircuit className="w-6 h-6" style={{ color: difficultyColor }} />
                    </div>
                    <div className="text-right">
                      <h3 className="font-bold text-base">{quiz.titleAr}</h3>
                      <p className="text-xs text-zinc-600 font-mono">{quiz.title}</p>
                    </div>
                  </div>

                  <span
                    className="px-3 py-1 rounded text-xs font-bold"
                    style={{
                      backgroundColor: `${difficultyColor}15`,
                      color: difficultyColor,
                    }}
                  >
                    {getDifficultyLabel(quiz.difficulty)}
                  </span>
                </div>

                <p className="text-sm text-zinc-400 mb-3">{quiz.descriptionAr}</p>

                <div className="flex items-center justify-between text-xs">
                  <span className="text-zinc-600">{quiz.questions.length} سؤال</span>
                  <span className="text-zinc-600">
                    النجاح: {quiz.passingScore}%+
                  </span>
                </div>
              </motion.button>
            );
          })}
        </div>
      ) : !isActive && !showResults ? (
        /* Quiz Start Screen */
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <button
            onClick={() => setSelectedQuiz(null)}
            className="mb-4 text-sm text-zinc-400 hover:text-white transition-colors"
          >
            ← العودة إلى القائمة
          </button>

          <div className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-6 text-center">
            <div
              className="w-20 h-20 mx-auto mb-4 rounded-full flex items-center justify-center"
              style={{
                backgroundColor: `${getDifficultyColor(selectedQuizData.difficulty)}15`,
              }}
            >
              <BrainCircuit
                className="w-10 h-10"
                style={{ color: getDifficultyColor(selectedQuizData.difficulty) }}
              />
            </div>

            <h2 className="font-bold text-2xl mb-2">{selectedQuizData.titleAr}</h2>
            <p className="text-zinc-400 mb-6">{selectedQuizData.descriptionAr}</p>

            <div className="grid grid-cols-2 gap-3 mb-6">
              <div className="bg-zinc-800/30 rounded-lg p-3">
                <div className="text-xs text-zinc-600 mb-1">عدد الأسئلة</div>
                <div className="font-mono text-xl font-bold">
                  {selectedQuizData.questions.length}
                </div>
              </div>
              <div className="bg-zinc-800/30 rounded-lg p-3">
                <div className="text-xs text-zinc-600 mb-1">النجاح</div>
                <div className="font-mono text-xl font-bold text-[#F5C518]">
                  {selectedQuizData.passingScore}%+
                </div>
              </div>
            </div>

            <button
              onClick={() => setIsActive(true)}
              className="w-full py-4 bg-[#7C4DFF] rounded-lg font-bold text-white hover:bg-[#7C4DFF]/80 transition-all flex items-center justify-center gap-2"
            >
              <Play className="w-5 h-5" />
              ابدأ الاختبار
            </button>
          </div>
        </motion.div>
      ) : showResults ? (
        /* Results Screen */
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <div className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-6 text-center">
            <div
              className="w-24 h-24 mx-auto mb-4 rounded-full flex items-center justify-center"
              style={{
                backgroundColor: passed ? '#00E67615' : '#FF174415',
              }}
            >
              {passed ? (
                <Trophy className="w-12 h-12 text-[#00E676]" />
              ) : (
                <XCircle className="w-12 h-12 text-[#FF1744]" />
              )}
            </div>

            <h2 className="font-bold text-2xl mb-2">
              {passed ? 'تهانينا! 🎉' : 'حاول مرة أخرى'}
            </h2>
            <p className="text-zinc-400 mb-6">
              {passed
                ? 'لقد نجحت في الاختبار'
                : `تحتاج ${selectedQuizData.passingScore}% للنجاح`}
            </p>

            <div className="bg-zinc-800/30 rounded-lg p-6 mb-6">
              <div className="text-xs text-zinc-600 mb-2">نتيجتك</div>
              <div
                className="font-mono text-5xl font-bold mb-2"
                style={{ color: passed ? '#00E676' : '#FF1744' }}
              >
                {score.toFixed(0)}%
              </div>
              <div className="text-sm text-zinc-600">
                {userAnswers.filter((a, idx) => a === selectedQuizData.questions[idx].correctAnswer).length} / {selectedQuizData.questions.length} صحيح
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={resetQuiz}
                className="py-3 bg-zinc-800 rounded-lg font-bold hover:bg-zinc-700 transition-all flex items-center justify-center gap-2"
              >
                <RotateCcw className="w-5 h-5" />
                إعادة المحاولة
              </button>
              <button
                onClick={() => {
                  setSelectedQuiz(null);
                  resetQuiz();
                }}
                className="py-3 bg-[#7C4DFF] rounded-lg font-bold hover:bg-[#7C4DFF]/80 transition-all"
              >
                اختبار آخر
              </button>
            </div>
          </div>
        </motion.div>
      ) : (
        /* Quiz Active */
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <div className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-4 mb-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-zinc-600">
                السؤال {currentQuestion + 1} من {selectedQuizData.questions.length}
              </span>
              <span className="text-sm font-mono text-[#F5C518]">
                {((currentQuestion / selectedQuizData.questions.length) * 100).toFixed(0)}%
              </span>
            </div>
            <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-[#7C4DFF]"
                initial={{ width: 0 }}
                animate={{
                  width: `${((currentQuestion + 1) / selectedQuizData.questions.length) * 100}%`,
                }}
              />
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={currentQuestion}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-6"
            >
              <h3 className="font-bold text-xl mb-6">
                {selectedQuizData.questions[currentQuestion].question}
              </h3>

              <div className="space-y-3">
                {selectedQuizData.questions[currentQuestion].options.map((option, idx) => {
                  const isSelected = userAnswers[currentQuestion] === idx;
                  const isCorrect =
                    idx === selectedQuizData.questions[currentQuestion].correctAnswer;
                  const showFeedback = userAnswers[currentQuestion] !== undefined;

                  return (
                    <button
                      key={idx}
                      onClick={() => handleAnswer(idx)}
                      disabled={showFeedback}
                      className={`w-full p-4 rounded-lg border text-right transition-all ${
                        showFeedback
                          ? isCorrect
                            ? 'bg-[#00E676]/10 border-[#00E676]'
                            : isSelected
                            ? 'bg-[#FF1744]/10 border-[#FF1744]'
                            : 'bg-zinc-800/30 border-zinc-800'
                          : 'bg-zinc-800/30 border-zinc-800 hover:border-[#7C4DFF]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span>{option}</span>
                        {showFeedback && isCorrect && (
                          <CheckCircle className="w-5 h-5 text-[#00E676]" />
                        )}
                        {showFeedback && isSelected && !isCorrect && (
                          <XCircle className="w-5 h-5 text-[#FF1744]" />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              {userAnswers[currentQuestion] !== undefined && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-4 p-4 bg-[#7C4DFF]/10 border border-[#7C4DFF]/30 rounded-lg"
                >
                  <p className="text-sm text-zinc-400">
                    {selectedQuizData.questions[currentQuestion].explanation}
                  </p>
                </motion.div>
              )}
            </motion.div>
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
}
