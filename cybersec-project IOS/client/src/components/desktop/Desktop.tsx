import { useState, useCallback } from "react";
import type { WindowState } from "@shared/schema";
import { createWindow } from "@/lib/windowManager";
import { DesktopWindow } from "./DesktopWindow";
import { Taskbar } from "./Taskbar";
import { TerminalWindow } from "./TerminalWindow";
import { NmapWindow } from "./NmapWindow";
import { MetasploitWindow } from "./MetasploitWindow";
import { WiresharkWindow } from "./WiresharkWindow";
import { FileManagerWindow } from "./FileManagerWindow";

export function Desktop() {
  const [windows, setWindows] = useState<WindowState[]>([]);
  const [nextZIndex, setNextZIndex] = useState(100);
  const [activeWindowId, setActiveWindowId] = useState<string | null>(null);

  const openWindow = useCallback((type: WindowState["type"]) => {
    const newWindow = createWindow(type, nextZIndex);
    setWindows((prev) => [...prev, newWindow]);
    setNextZIndex((prev) => prev + 1);
    setActiveWindowId(newWindow.id);
  }, [nextZIndex]);

  const closeWindow = useCallback((id: string) => {
    setWindows((prev) => prev.filter((w) => w.id !== id));
    setActiveWindowId((prev) => {
      if (prev === id) {
        const remaining = windows.filter((w) => w.id !== id && w.isOpen && !w.isMinimized);
        return remaining.length > 0 ? remaining[remaining.length - 1].id : null;
      }
      return prev;
    });
  }, [windows]);

  const minimizeWindow = useCallback((id: string) => {
    setWindows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, isMinimized: true } : w))
    );
    setActiveWindowId((prev) => {
      if (prev === id) {
        const visible = windows.filter((w) => w.id !== id && w.isOpen && !w.isMinimized);
        return visible.length > 0 ? visible[visible.length - 1].id : null;
      }
      return prev;
    });
  }, [windows]);

  const maximizeWindow = useCallback((id: string) => {
    setWindows((prev) =>
      prev.map((w) =>
        w.id === id ? { ...w, isMaximized: !w.isMaximized } : w
      )
    );
  }, []);

  const focusWindow = useCallback((id: string) => {
    setWindows((prev) =>
      prev.map((w) =>
        w.id === id
          ? { ...w, zIndex: nextZIndex, isMinimized: false }
          : w
      )
    );
    setNextZIndex((prev) => prev + 1);
    setActiveWindowId(id);
  }, [nextZIndex]);

  const moveWindow = useCallback((id: string, position: { x: number; y: number }) => {
    setWindows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, position } : w))
    );
  }, []);

  const resizeWindow = useCallback((id: string, size: { width: number; height: number }) => {
    setWindows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, size } : w))
    );
  }, []);

  const toggleMinimize = useCallback((id: string) => {
    setWindows((prev) =>
      prev.map((w) => {
        if (w.id === id) {
          const newMinimized = !w.isMinimized;
          if (!newMinimized) {
            setActiveWindowId(id);
          }
          return { ...w, isMinimized: newMinimized, zIndex: newMinimized ? w.zIndex : nextZIndex };
        }
        return w;
      })
    );
    setNextZIndex((prev) => prev + 1);
  }, [nextZIndex]);

  const renderWindowContent = (window: WindowState) => {
    switch (window.type) {
      case "terminal":
        return <TerminalWindow windowId={window.id} onOpenWindow={openWindow} />;
      case "nmap":
        return <NmapWindow windowId={window.id} />;
      case "metasploit":
        return <MetasploitWindow windowId={window.id} />;
      case "wireshark":
        return <WiresharkWindow windowId={window.id} />;
      case "files":
        return <FileManagerWindow windowId={window.id} />;
      default:
        return null;
    }
  };

  return (
    <div
      className="h-screen w-screen overflow-hidden bg-background relative"
      style={{
        backgroundImage: `
          radial-gradient(circle at 20% 80%, rgba(34, 197, 94, 0.05) 0%, transparent 50%),
          radial-gradient(circle at 80% 20%, rgba(34, 197, 94, 0.03) 0%, transparent 50%),
          linear-gradient(180deg, hsl(220, 15%, 8%) 0%, hsl(220, 15%, 6%) 100%)
        `,
      }}
      data-testid="desktop"
    >
      <div className="absolute inset-0 pointer-events-none">
        <svg className="w-full h-full opacity-[0.015]">
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="1" />
          </pattern>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>
      
      <div className="absolute inset-0 pb-[52px]">
        {windows
          .filter((w) => w.isOpen)
          .sort((a, b) => a.zIndex - b.zIndex)
          .map((window) => (
            <DesktopWindow
              key={window.id}
              window={window}
              isActive={activeWindowId === window.id && !window.isMinimized}
              onClose={() => closeWindow(window.id)}
              onMinimize={() => minimizeWindow(window.id)}
              onMaximize={() => maximizeWindow(window.id)}
              onFocus={() => focusWindow(window.id)}
              onMove={(pos) => moveWindow(window.id, pos)}
              onResize={(size) => resizeWindow(window.id, size)}
            >
              {renderWindowContent(window)}
            </DesktopWindow>
          ))}
      </div>
      
      {windows.length === 0 && (
        <div className="absolute inset-0 pb-[52px] flex items-center justify-center pointer-events-none">
          <div className="text-center space-y-4">
            <div className="text-6xl font-bold text-primary/20 font-mono">
              CYBERSEC
            </div>
            <div className="text-muted-foreground/50 text-sm">
              Click a tool in the taskbar to get started
            </div>
          </div>
        </div>
      )}
      
      <Taskbar
        windows={windows}
        activeWindowId={activeWindowId}
        onOpenWindow={openWindow}
        onFocusWindow={focusWindow}
        onToggleMinimize={toggleMinimize}
      />
    </div>
  );
}
