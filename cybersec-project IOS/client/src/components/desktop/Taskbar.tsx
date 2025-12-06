import type { WindowState } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Terminal, Radar, Shield, Activity, Folder, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState, useEffect } from "react";

interface TaskbarProps {
  windows: WindowState[];
  activeWindowId: string | null;
  onOpenWindow: (type: WindowState["type"]) => void;
  onFocusWindow: (id: string) => void;
  onToggleMinimize: (id: string) => void;
}

const toolButtons: { type: WindowState["type"]; icon: React.ReactNode; label: string }[] = [
  { type: "terminal", icon: <Terminal className="w-5 h-5" />, label: "Terminal" },
  { type: "nmap", icon: <Radar className="w-5 h-5" />, label: "Nmap" },
  { type: "metasploit", icon: <Shield className="w-5 h-5" />, label: "Metasploit" },
  { type: "wireshark", icon: <Activity className="w-5 h-5" />, label: "Wireshark" },
  { type: "files", icon: <Folder className="w-5 h-5" />, label: "Files" },
];

const windowIcons: Record<WindowState["type"], React.ReactNode> = {
  terminal: <Terminal className="w-4 h-4" />,
  nmap: <Radar className="w-4 h-4" />,
  metasploit: <Shield className="w-4 h-4" />,
  wireshark: <Activity className="w-4 h-4" />,
  files: <Folder className="w-4 h-4" />,
};

export function Taskbar({
  windows,
  activeWindowId,
  onOpenWindow,
  onFocusWindow,
  onToggleMinimize,
}: TaskbarProps) {
  const [currentTime, setCurrentTime] = useState(new Date());
  
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const openWindows = windows.filter((w) => w.isOpen);

  return (
    <div
      className="fixed bottom-0 left-0 right-0 h-[52px] bg-taskbar border-t border-border flex items-center px-3 gap-2 z-[9999]"
      data-testid="taskbar"
    >
      <div className="flex items-center gap-1 pr-3 border-r border-border/50">
        {toolButtons.map((tool) => (
          <Button
            key={tool.type}
            variant="ghost"
            size="sm"
            className={cn(
              "flex items-center gap-2 px-3 py-2 h-9",
              "text-taskbar-foreground"
            )}
            onClick={() => onOpenWindow(tool.type)}
            data-testid={`button-open-${tool.type}`}
          >
            <span className="text-primary">{tool.icon}</span>
            <span className="text-sm hidden sm:inline">{tool.label}</span>
          </Button>
        ))}
      </div>
      
      <div className="flex-1 flex items-center gap-1 overflow-x-auto px-2">
        {openWindows.map((window) => (
          <Button
            key={window.id}
            variant="ghost"
            size="sm"
            className={cn(
              "flex items-center gap-2 px-3 py-2 h-9 min-w-0 max-w-[180px]",
              "text-taskbar-foreground",
              activeWindowId === window.id && !window.isMinimized && "bg-primary/20 border-b-2 border-primary",
              window.isMinimized && "opacity-60"
            )}
            onClick={() => {
              if (window.isMinimized) {
                onToggleMinimize(window.id);
              } else if (activeWindowId === window.id) {
                onToggleMinimize(window.id);
              } else {
                onFocusWindow(window.id);
              }
            }}
            data-testid={`taskbar-window-${window.id}`}
          >
            <span className="text-primary shrink-0">{windowIcons[window.type]}</span>
            <span className="text-sm truncate">{window.title}</span>
          </Button>
        ))}
      </div>
      
      <div className="flex items-center gap-2 pl-3 border-l border-border/50 text-muted-foreground">
        <Clock className="w-4 h-4" />
        <span className="text-sm font-mono tabular-nums">
          {currentTime.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
        </span>
      </div>
    </div>
  );
}
