import { useState } from 'react';
import { motion } from 'motion/react';
import { Shield, Lock, Mail, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

export function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { adminLogin } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const success = await adminLogin(email, password);
      if (success) {
        // Ensure admin=true is in URL
        const url = new URL(window.location.href);
        url.searchParams.set('admin', 'true');
        window.location.href = url.toString();
      } else {
        setError('البريد الإلكتروني أو كلمة المرور غير صحيحة');
      }
    } catch (err) {
      setError('حدث خطأ أثناء تسجيل الدخول');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-4" dir="rtl">
      {/* Background Effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#F5C518]/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#7C4DFF]/5 rounded-full blur-3xl" />
      </div>

      {/* Scanline Overlay */}
      <div
        className="fixed inset-0 pointer-events-none opacity-5"
        style={{
          backgroundImage:
            'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.03) 2px, rgba(255,255,255,0.03) 4px)',
        }}
      />

      {/* Login Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative w-full max-w-md bg-zinc-900/95 backdrop-blur-md border border-zinc-800 rounded-2xl p-8 shadow-2xl"
      >
        {/* Glow Effect */}
        <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-[#F5C518]/10 via-transparent to-[#7C4DFF]/10 opacity-50" />

        {/* Header */}
        <div className="relative text-center mb-8">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
            className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-[#F5C518] to-[#F5C518]/60 rounded-2xl mb-4 shadow-lg shadow-[#F5C518]/30"
          >
            <Shield className="w-10 h-10 text-zinc-950" />
          </motion.div>

          <h1 className="text-2xl font-bold mb-2">لوحة التحكم الإدارية</h1>
          <p className="text-sm text-zinc-500">تسجيل الدخول كمدير للنظام</p>
        </div>

        {/* Error Message */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-4 p-3 bg-[#FF1744]/10 border border-[#FF1744]/30 rounded-lg flex items-center gap-2"
          >
            <AlertCircle className="w-4 h-4 text-[#FF1744] flex-shrink-0" />
            <span className="text-sm text-[#FF1744]">{error}</span>
          </motion.div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Email Input */}
          <div>
            <label className="block text-sm font-medium text-zinc-400 mb-2">
              البريد الإلكتروني
            </label>
            <div className="relative">
              <Mail className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@maker-ai.com"
                required
                className="w-full h-12 bg-zinc-950 border border-zinc-800 rounded-lg pr-12 pl-4 text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#F5C518] transition-all"
                dir="ltr"
              />
            </div>
          </div>

          {/* Password Input */}
          <div>
            <label className="block text-sm font-medium text-zinc-400 mb-2">
              كلمة المرور
            </label>
            <div className="relative">
              <Lock className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full h-12 bg-zinc-950 border border-zinc-800 rounded-lg pr-12 pl-12 text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#F5C518] transition-all"
                dir="ltr"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center text-zinc-500 hover:text-zinc-400 transition-colors"
              >
                {showPassword ? (
                  <EyeOff className="w-5 h-5" />
                ) : (
                  <Eye className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>

          {/* Submit Button */}
          <motion.button
            type="submit"
            disabled={isLoading}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="w-full h-12 bg-gradient-to-br from-[#F5C518] to-[#F5C518]/80 text-zinc-950 font-bold rounded-lg hover:from-[#F5C518]/90 hover:to-[#F5C518]/70 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg shadow-[#F5C518]/20"
          >
            {isLoading ? (
              <>
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  className="w-5 h-5 border-2 border-zinc-950 border-t-transparent rounded-full"
                />
                <span>جاري تسجيل الدخول...</span>
              </>
            ) : (
              <>
                <Shield className="w-5 h-5" />
                <span>تسجيل الدخول</span>
              </>
            )}
          </motion.button>
        </form>

        {/* Footer */}
        <div className="mt-6 pt-6 border-t border-zinc-800 text-center">
          <p className="text-xs text-zinc-600">
            للوصول إلى التطبيق العادي،{' '}
            <a href="/" className="text-[#F5C518] hover:underline">
              اضغط هنا
            </a>
          </p>
        </div>

        {/* Scanline Effect */}
        <div
          className="absolute inset-0 pointer-events-none opacity-10 rounded-2xl"
          style={{
            backgroundImage:
              'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(245,197,24,0.1) 2px, rgba(245,197,24,0.1) 4px)',
          }}
        />
      </motion.div>
    </div>
  );
}

