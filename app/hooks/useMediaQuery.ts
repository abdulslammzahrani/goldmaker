import { useState, useEffect } from 'react';

/**
 * Custom hook للتعامل مع media queries
 * @param query - CSS media query string
 * @returns boolean - هل الشرط متحقق
 */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState<boolean>(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia(query);
    
    // Set initial value
    setMatches(mediaQuery.matches);

    // Create event listener
    const handler = (event: MediaQueryListEvent) => {
      setMatches(event.matches);
    };

    // Add listener
    mediaQuery.addEventListener('change', handler);

    // Cleanup
    return () => mediaQuery.removeEventListener('change', handler);
  }, [query]);

  return matches;
}

/**
 * Helper hook للتحقق من Mobile
 * @returns boolean - هل الشاشة mobile (< 768px)
 */
export function useIsMobile(): boolean {
  return useMediaQuery('(max-width: 767px)');
}

/**
 * Helper hook للتحقق من Tablet
 * @returns boolean - هل الشاشة tablet (768px - 1023px)
 */
export function useIsTablet(): boolean {
  return useMediaQuery('(min-width: 768px) and (max-width: 1023px)');
}

/**
 * Helper hook للتحقق من Desktop
 * @returns boolean - هل الشاشة desktop (≥ 1024px)
 */
export function useIsDesktop(): boolean {
  return useMediaQuery('(min-width: 1024px)');
}

/**
 * Helper hook للتحقق من XL screens
 * @returns boolean - هل الشاشة XL (≥ 1920px)
 */
export function useIsXL(): boolean {
  return useMediaQuery('(min-width: 1920px)');
}

/**
 * Combined hook - يرجع جميع breakpoints
 * @returns object مع جميع حالات الشاشة
 */
export function useBreakpoint() {
  const isMobile = useIsMobile();
  const isTablet = useIsTablet();
  const isDesktop = useIsDesktop();
  const isXL = useIsXL();

  return {
    isMobile,
    isTablet,
    isDesktop,
    isXL,
    // Computed values
    isMobileOrTablet: isMobile || isTablet,
    isDesktopOrXL: isDesktop || isXL,
  };
}
