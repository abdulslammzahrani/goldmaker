import { useState, useEffect } from 'react';
import { motion } from 'motion/react';

const loadingMessages = [
  'تحليل بيانات الأقمار الصناعية...',
  'فك تشفير تداولات الكونجرس...',
  'فحص الأحداث الجيوسياسية...',
  'حساب معنويات السوق...',
  'الوصول إلى التدفقات السرية...',
];

export function TerminalLoader() {
  const [currentMessage, setCurrentMessage] = useState(0);
  const [displayedText, setDisplayedText] = useState('');
  const [charIndex, setCharIndex] = useState(0);

  useEffect(() => {
    if (charIndex < loadingMessages[currentMessage].length) {
      const timeout = setTimeout(() => {
        setDisplayedText(prev => prev + loadingMessages[currentMessage][charIndex]);
        setCharIndex(prev => prev + 1);
      }, 30);
      return () => clearTimeout(timeout);
    } else {
      const timeout = setTimeout(() => {
        setCurrentMessage((prev) => (prev + 1) % loadingMessages.length);
        setDisplayedText('');
        setCharIndex(0);
      }, 1000);
      return () => clearTimeout(timeout);
    }
  }, [charIndex, currentMessage]);

  return (
    <div className="fixed inset-0 bg-zinc-950 flex items-center justify-center z-50">
      <div className="max-w-md w-full px-6">
        <div className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-6">
          {/* Header */}
          <div className="flex items-center gap-3 mb-6">
            <div className="flex gap-1.5">
              <div className="w-3 h-3 rounded-full bg-[#FF1744]" />
              <div className="w-3 h-3 rounded-full bg-[#F5C518]" />
              <div className="w-3 h-3 rounded-full bg-[#00E676]" />
            </div>
            <span className="text-xs font-mono text-zinc-600">
              طرفية ميكر [AI]
            </span>
          </div>

          {/* Terminal Content */}
          <div className="font-mono text-sm space-y-2">
            <div className="text-[#00E676]">
              $ initializing_maker_ai
            </div>
            <div className="text-zinc-500 h-6">
              {displayedText}
              <motion.span
                animate={{ opacity: [1, 0, 1] }}
                transition={{ duration: 0.8, repeat: Infinity }}
                className="text-[#F5C518]"
              >
                _
              </motion.span>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mt-6">
            <div className="h-1 bg-zinc-800 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-[#7C4DFF] via-[#F5C518] to-[#00E676]"
                animate={{
                  x: ['-100%', '100%'],
                }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  ease: "linear"
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}