import { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { useBreakpoint } from '../hooks/useMediaQuery';

interface LayoutContextType {
  // Breakpoints
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  isXL: boolean;
  isMobileOrTablet: boolean;
  isDesktopOrXL: boolean;
  
  // Sidebar state
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (collapsed: boolean) => void;
  toggleSidebar: () => void;
  
  // Live panel state
  livePanelCollapsed: boolean;
  setLivePanelCollapsed: (collapsed: boolean) => void;
  toggleLivePanel: () => void;
  
  // Layout preferences
  compactMode: boolean;
  setCompactMode: (compact: boolean) => void;
}

const LayoutContext = createContext<LayoutContextType | undefined>(undefined);

export function LayoutProvider({ children }: { children: ReactNode }) {
  const breakpoint = useBreakpoint();
  
  // State - Load from localStorage if available
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('sidebarCollapsed');
      return saved ? JSON.parse(saved) : false;
    }
    return false;
  });

  const [livePanelCollapsed, setLivePanelCollapsed] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('livePanelCollapsed');
      return saved ? JSON.parse(saved) : false;
    }
    return false;
  });

  const [compactMode, setCompactMode] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('compactMode');
      return saved ? JSON.parse(saved) : false;
    }
    return false;
  });

  // Actions
  const toggleSidebar = () => setSidebarCollapsed(!sidebarCollapsed);
  const toggleLivePanel = () => setLivePanelCollapsed(!livePanelCollapsed);

  // Save to localStorage when state changes
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('sidebarCollapsed', JSON.stringify(sidebarCollapsed));
    }
  }, [sidebarCollapsed]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('livePanelCollapsed', JSON.stringify(livePanelCollapsed));
    }
  }, [livePanelCollapsed]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('compactMode', JSON.stringify(compactMode));
    }
  }, [compactMode]);

  const value: LayoutContextType = {
    ...breakpoint,
    sidebarCollapsed,
    setSidebarCollapsed,
    toggleSidebar,
    livePanelCollapsed,
    setLivePanelCollapsed,
    toggleLivePanel,
    compactMode,
    setCompactMode,
  };

  return (
    <LayoutContext.Provider value={value}>
      {children}
    </LayoutContext.Provider>
  );
}

/**
 * Hook للوصول إلى Layout context
 * @throws Error if used outside LayoutProvider
 */
export function useLayout() {
  const context = useContext(LayoutContext);
  if (!context) {
    throw new Error('useLayout must be used within LayoutProvider');
  }
  return context;
}
