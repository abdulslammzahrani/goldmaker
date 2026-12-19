import { Shield } from 'lucide-react';
import { motion } from 'motion/react';

/**
 * زر للوصول إلى صفحة Admin Login
 * يمكن إضافته في أي مكان في التطبيق للوصول السريع
 */
export function AdminAccessButton() {
  const handleClick = () => {
    const url = new URL(window.location.href);
    url.searchParams.set('admin', 'true');
    window.location.href = url.toString();
  };

  return (
    <motion.button
      onClick={handleClick}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      className="fixed bottom-4 left-4 z-50 w-14 h-14 bg-gradient-to-br from-[#F5C518] to-[#F5C518]/60 rounded-full flex items-center justify-center shadow-lg shadow-[#F5C518]/30 hover:shadow-[#F5C518]/50 transition-all group"
      title="الوصول إلى لوحة التحكم الإدارية"
    >
      <Shield className="w-6 h-6 text-zinc-950" />
      
      {/* Pulse Effect */}
      <motion.div
        className="absolute inset-0 rounded-full bg-[#F5C518]"
        animate={{
          scale: [1, 1.3, 1],
          opacity: [0.5, 0, 0.5],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
        }}
      />
    </motion.button>
  );
}



























