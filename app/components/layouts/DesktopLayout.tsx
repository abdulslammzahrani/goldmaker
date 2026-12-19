import { ReactNode } from "react";
import { useLayout } from "../../contexts/LayoutContext";
import { Sidebar } from "./Sidebar";
import { LivePanel } from "./LivePanel";
import { DesktopTopBar } from "./DesktopTopBar";

type NavItem =
  | "radar"
  | "intel"
  | "godview"
  | "portfolio"
  | "institutional"
  | "news"
  | "calendar"
  | "prediction"
  | "speculation";

interface DesktopLayoutProps {
  children: ReactNode;
  activeScreen: NavItem;
  onNavigate: (screen: NavItem) => void;
  onOpenSettings: () => void;
  onOpenProfile: () => void;
}

export function DesktopLayout({
  children,
  activeScreen,
  onNavigate,
  onOpenSettings,
  onOpenProfile,
}: DesktopLayoutProps) {
  const { sidebarCollapsed, livePanelCollapsed } = useLayout();

  // حساب عرض المحتوى بناءً على حالة الـ panels
  const getMaxWidth = () => {
    if (sidebarCollapsed && livePanelCollapsed) {
      return "1600px"; // Both collapsed
    } else if (sidebarCollapsed || livePanelCollapsed) {
      return "1400px"; // One collapsed
    } else {
      return "1200px"; // Both expanded
    }
  };

  return (
    <div
      className="flex h-screen bg-zinc-950 text-white overflow-hidden"
      dir="rtl"
    >
      {/* Sidebar - يمين في RTL */}
      <Sidebar
        activeScreen={activeScreen}
        onNavigate={onNavigate}
        onOpenSettings={onOpenSettings}
        onOpenProfile={onOpenProfile}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        {/* Top Bar */}
        <DesktopTopBar
          activeScreen={activeScreen}
          onOpenProfile={onOpenProfile}
        />

        {/* Content - Scrollable */}
        <main className="flex-1 overflow-y-auto">
          <div
            className="container mx-auto px-6 py-6"
            style={{
              maxWidth: getMaxWidth(),
              transition: "max-width 0.3s ease-in-out",
            }}
          >
            {children}
          </div>
        </main>
      </div>

      {/* Live Panel - يسار في RTL */}
      <LivePanel />

      {/* Global Scanline Overlay */}
      <div
        className="fixed inset-0 pointer-events-none opacity-5 z-50"
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.03) 2px, rgba(255,255,255,0.03) 4px)",
        }}
      />
    </div>
  );
}
