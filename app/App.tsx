import { useState, useEffect, lazy, Suspense } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Toaster } from 'sonner';
import { User } from 'lucide-react';
import { BottomNav } from './components/BottomNav';
import { SpeculationScreen } from './components/SpeculationScreen';
import { InvestmentDisclaimer } from './components/common/InvestmentDisclaimer';
import { DEFAULT_SCREEN, isScreenEnabled } from './config/launch';
import { TerminalLoader } from './components/TerminalLoader';
import { ProfileModal } from './components/ProfileModal';
import { LayoutProvider, useLayout } from './contexts/LayoutContext';
import { DesktopLayout } from './components/layouts/DesktopLayout';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { AdminRoute } from './components/admin/AdminRoute';
import { NewsProvider } from './contexts/NewsContext';
import { DataIntegrationProvider } from './contexts/DataIntegrationContext';
import { ErrorBoundary } from './components/ErrorBoundary';

import type { NavItem } from './types/navigation';

// Screens other than the default one are loaded on demand to keep the first load small.
const IntelScreen = lazy(() => import('./components/IntelScreen').then((m) => ({ default: m.IntelScreen })));
const GodViewScreen = lazy(() => import('./components/GodViewScreen').then((m) => ({ default: m.GodViewScreen })));
const PortfolioScreen = lazy(() => import('./components/PortfolioScreen').then((m) => ({ default: m.PortfolioScreen })));
const InstitutionalRadar = lazy(() => import('./components/InstitutionalRadar').then((m) => ({ default: m.InstitutionalRadar })));
const NewsScreen = lazy(() => import('./components/NewsScreen').then((m) => ({ default: m.NewsScreen })));
const CalendarScreen = lazy(() => import('./components/CalendarScreen').then((m) => ({ default: m.CalendarScreen })));
const PredictionScreen = lazy(() => import('./components/PredictionScreen').then((m) => ({ default: m.PredictionScreen })));
const AdminLayout = lazy(() => import('./components/admin/AdminLayout').then((m) => ({ default: m.AdminLayout })));

const ScreenFallback = () => (
  <div className="flex min-h-[40vh] items-center justify-center text-sm text-zinc-500">جارٍ التحميل…</div>
);

function AppContent() {
  const [activeScreen, setActiveScreen] = useState<NavItem>(DEFAULT_SCREEN);
  const [isOnline] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isAdminRoute, setIsAdminRoute] = useState(false);
  
  const { isMobileOrTablet, isDesktop } = useLayout();
  const { isAdmin } = useAuth();

  // Check if we're on admin route - check on mount and when URL changes
  useEffect(() => {
    const checkAdminRoute = () => {
      try {
        if (typeof window !== 'undefined') {
          const params = new URLSearchParams(window.location.search);
          const hasAdminParam = params.get('admin') === 'true' || 
                               params.get('admin') === '1' ||
                               window.location.hash.includes('admin');
          
          setIsAdminRoute(hasAdminParam);
        }
      } catch (error) {
        console.error('Error checking admin route:', error);
      }
    };

    checkAdminRoute();

    // Listen for hash changes
    const handleHashChange = () => {
      try {
        checkAdminRoute();
      } catch (error) {
        console.error('Error handling hash change:', error);
      }
    };
    
    try {
      window.addEventListener('hashchange', handleHashChange);
    } catch (error) {
      console.error('Error adding hashchange listener:', error);
    }

    return () => {
      try {
        window.removeEventListener('hashchange', handleHashChange);
      } catch (error) {
        console.error('Error removing hashchange listener:', error);
      }
    };
  }, []);

  // Simulate initial loading
  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 3000);
    return () => clearTimeout(timer);
  }, []);

  // If on admin route, show admin layout
  if (isAdminRoute) {
    return (
      <AdminRoute>
        <Suspense fallback={<ScreenFallback />}>
          <AdminLayout />
        </Suspense>
      </AdminRoute>
    );
  }

  if (isLoading) {
    return <TerminalLoader />;
  }

  const renderScreen = () => (
    <Suspense fallback={<ScreenFallback />}>
      {renderScreenContent()}
      <InvestmentDisclaimer />
    </Suspense>
  );

  const renderScreenContent = () => {
    const screen = isScreenEnabled(activeScreen) ? activeScreen : DEFAULT_SCREEN;
    switch (screen) {
      case 'intel':
        return <IntelScreen />;
      case 'godview':
        return <GodViewScreen />;
      case 'portfolio':
        return <PortfolioScreen />;
      case 'institutional':
        return <InstitutionalRadar />;
      case 'news':
        return <NewsScreen />;
      case 'calendar':
        return <CalendarScreen />;
      case 'prediction':
        return <PredictionScreen />;
      case 'speculation':
        return <SpeculationScreen />;
      default:
        return <SpeculationScreen />;
    }
  };

  // Desktop Layout (≥ 1024px)
  if (isDesktop) {
    return (
      <>
        {/* Toast Notifications */}
        <Toaster 
          position="top-center"
          toastOptions={{
            style: {
              fontFamily: 'JetBrains Mono, monospace',
            },
          }}
        />

        {/* Desktop Layout with Sidebar & Live Panel */}
        <DesktopLayout
          activeScreen={activeScreen}
          onNavigate={setActiveScreen}
          onOpenSettings={() => {}}
          onOpenProfile={() => setIsProfileOpen(true)}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={activeScreen}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              {renderScreen()}
            </motion.div>
          </AnimatePresence>
        </DesktopLayout>

        {/* Modals */}
        <ProfileModal 
          isOpen={isProfileOpen} 
          onClose={() => setIsProfileOpen(false)}
        />

      </>
    );
  }

  // Mobile/Tablet Layout (< 1024px)
  return (
    <div className="min-h-screen bg-zinc-950 text-white" style={{ fontFamily: 'Inter, sans-serif' }} dir="rtl">
      {/* Toast Notifications */}
      <Toaster 
        position="top-center"
        toastOptions={{
          style: {
            fontFamily: 'JetBrains Mono, monospace',
          },
        }}
      />
      
      {/* Top Bar */}
      <div className="sticky top-0 z-40 bg-zinc-950/95 backdrop-blur-md border-b border-zinc-800">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center justify-between">
          {/* Logo - Right (RTL = first) */}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-[#F5C518] to-[#F5C518]/60 rounded flex items-center justify-center">
              <span className="font-bold text-zinc-950 text-sm">M</span>
            </div>
            <h1 className="font-mono font-bold tracking-tighter text-lg">
              ميكر <span className="text-[#F5C518]">[AI]</span>
            </h1>
          </div>

          {/* Status Indicator - Center */}
          <div className="flex items-center gap-2">
            <motion.div
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: isOnline ? '#00E676' : '#FF1744' }}
              animate={{
                scale: isOnline ? [1, 1.3, 1] : 1,
                opacity: isOnline ? [0.8, 1, 0.8] : 0.5,
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
              }}
            />
            <span className="text-xs font-mono text-white tracking-wider">
              {isOnline ? 'متصل' : 'غير متصل'}
            </span>
          </div>

          {/* Profile Icon - Left (RTL = last) */}
          <button 
            onClick={() => setIsProfileOpen(true)}
            className="w-10 h-10 bg-zinc-900/50 backdrop-blur-sm border border-zinc-800 rounded-lg flex items-center justify-center hover:border-[#F5C518] transition-all group"
          >
            <User className="w-5 h-5 text-zinc-500 group-hover:text-[#F5C518] transition-all" />
          </button>
        </div>

        {/* Scanline Effect */}
        <div 
          className="absolute inset-0 pointer-events-none opacity-10"
          style={{
            backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.03) 2px, rgba(255,255,255,0.03) 4px)',
          }}
        />
      </div>

      {/* Main Content */}
      <div className="max-w-2xl mx-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeScreen}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            {renderScreen()}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom Navigation */}
      <BottomNav active={activeScreen} onNavigate={setActiveScreen} />

      {/* Modals */}
      <ProfileModal 
        isOpen={isProfileOpen} 
        onClose={() => setIsProfileOpen(false)}
      />


      {/* Global Scanline Overlay */}
      <div 
        className="fixed inset-0 pointer-events-none opacity-5 z-50"
        style={{
          backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.03) 2px, rgba(255,255,255,0.03) 4px)',
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <DataIntegrationProvider>
          <NewsProvider>
            <LayoutProvider>
              <ErrorBoundary>
                <AppContent />
              </ErrorBoundary>
            </LayoutProvider>
          </NewsProvider>
        </DataIntegrationProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}