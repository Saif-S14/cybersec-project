import { useState, useRef, useEffect, useCallback } from "react";
import type { WindowState } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { X, Minus, Square, Maximize2, Terminal, Radar, Shield, Activity, Folder } from "lucide-react";
import { cn } from "@/lib/utils";

interface DesktopWindowProps {
  window: WindowState;
  children: React.ReactNode;
  onClose: () => void;
  onMinimize: () => void;
  onMaximize: () => void;
  onFocus: () => void;
  onMove: (position: { x: number; y: number }) => void;
  onResize: (size: { width: number; height: number }) => void;
  isActive: boolean;
}

const windowIcons: Record<WindowState["type"], React.ReactNode> = {
  terminal: <Terminal className="w-4 h-4" />,
  nmap: <Radar className="w-4 h-4" />,
  metasploit: <Shield className="w-4 h-4" />,
  wireshark: <Activity className="w-4 h-4" />,
  files: <Folder className="w-4 h-4" />,
};

export function DesktopWindow({
  window,
  children,
  onClose,
  onMinimize,
  onMaximize,
  onFocus,
  onMove,
  onResize,
  isActive,
}: DesktopWindowProps) {
  const windowRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [resizeDirection, setResizeDirection] = useState<string>("");
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [initialSize, setInitialSize] = useState({ width: 0, height: 0 });
  const [initialPos, setInitialPos] = useState({ x: 0, y: 0 });
  const [startMouse, setStartMouse] = useState({ x: 0, y: 0 });

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest(".window-controls")) return;
    
    setIsDragging(true);
    setDragOffset({
      x: e.clientX - window.position.x,
      y: e.clientY - window.position.y,
    });
    onFocus();
  }, [window.position.x, window.position.y, onFocus]);

  const handleResizeStart = useCallback((e: React.MouseEvent, direction: string) => {
    e.stopPropagation();
    e.preventDefault();
    setIsResizing(true);
    setResizeDirection(direction);
    setInitialSize({ width: window.size.width, height: window.size.height });
    setInitialPos({ x: window.position.x, y: window.position.y });
    setStartMouse({ x: e.clientX, y: e.clientY });
    onFocus();
  }, [window.size.width, window.size.height, window.position.x, window.position.y, onFocus]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDragging && !window.isMaximized) {
        const newX = Math.max(0, Math.min(e.clientX - dragOffset.x, globalThis.innerWidth - 100));
        const newY = Math.max(0, Math.min(e.clientY - dragOffset.y, globalThis.innerHeight - 100));
        onMove({ x: newX, y: newY });
      }
      
      if (isResizing && !window.isMaximized) {
        const deltaX = e.clientX - startMouse.x;
        const deltaY = e.clientY - startMouse.y;
        
        let newWidth = initialSize.width;
        let newHeight = initialSize.height;
        let newX = initialPos.x;
        let newY = initialPos.y;
        
        if (resizeDirection.includes("e")) {
          newWidth = Math.max(300, initialSize.width + deltaX);
        }
        if (resizeDirection.includes("w")) {
          newWidth = Math.max(300, initialSize.width - deltaX);
          newX = initialPos.x + deltaX;
          if (newWidth === 300) newX = initialPos.x + initialSize.width - 300;
        }
        if (resizeDirection.includes("s")) {
          newHeight = Math.max(200, initialSize.height + deltaY);
        }
        if (resizeDirection.includes("n")) {
          newHeight = Math.max(200, initialSize.height - deltaY);
          newY = initialPos.y + deltaY;
          if (newHeight === 200) newY = initialPos.y + initialSize.height - 200;
        }
        
        onResize({ width: newWidth, height: newHeight });
        if (resizeDirection.includes("w") || resizeDirection.includes("n")) {
          onMove({ x: newX, y: newY });
        }
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      setIsResizing(false);
      setResizeDirection("");
    };

    if (isDragging || isResizing) {
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
    }

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isDragging, isResizing, dragOffset, window.isMaximized, onMove, onResize, resizeDirection, initialSize, initialPos, startMouse]);

  if (window.isMinimized) {
    return null;
  }

  const windowStyle = window.isMaximized
    ? {
        left: 0,
        top: 0,
        width: "100%",
        height: "calc(100vh - 52px)",
        zIndex: window.zIndex,
      }
    : {
        left: window.position.x,
        top: window.position.y,
        width: window.size.width,
        height: window.size.height,
        zIndex: window.zIndex,
      };

  return (
    <div
      ref={windowRef}
      className={cn(
        "absolute flex flex-col rounded-lg border-2 overflow-hidden shadow-2xl transition-shadow duration-200",
        isActive
          ? "border-primary/40 shadow-primary/10"
          : "border-window-border/60 shadow-black/20",
        "bg-window-bg"
      )}
      style={windowStyle}
      onMouseDown={onFocus}
      data-testid={`window-${window.type}-${window.id}`}
    >
      <div
        className={cn(
          "flex items-center justify-between px-3 py-2 select-none",
          "bg-window-header border-b border-window-border",
          !window.isMaximized && "cursor-move"
        )}
        onMouseDown={handleMouseDown}
      >
        <div className="flex items-center gap-2">
          <span className={cn("text-primary", isActive ? "opacity-100" : "opacity-60")}>
            {windowIcons[window.type]}
          </span>
          <span className={cn(
            "text-sm font-medium",
            isActive ? "text-foreground" : "text-muted-foreground"
          )}>
            {window.title}
          </span>
        </div>
        
        <div className="window-controls flex items-center gap-1">
          <Button
            size="icon"
            variant="ghost"
            className="w-7 h-7 rounded-sm"
            onClick={(e) => {
              e.stopPropagation();
              onMinimize();
            }}
            data-testid={`button-minimize-${window.id}`}
          >
            <Minus className="w-3.5 h-3.5" />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            className="w-7 h-7 rounded-sm"
            onClick={(e) => {
              e.stopPropagation();
              onMaximize();
            }}
            data-testid={`button-maximize-${window.id}`}
          >
            {window.isMaximized ? (
              <Square className="w-3 h-3" />
            ) : (
              <Maximize2 className="w-3.5 h-3.5" />
            )}
          </Button>
          <Button
            size="icon"
            variant="ghost"
            className="w-7 h-7 rounded-sm text-destructive"
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            data-testid={`button-close-${window.id}`}
          >
            <X className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>
      
      <div className="flex-1 overflow-hidden bg-window-bg">
        {children}
      </div>
      
      {!window.isMaximized && (
        <>
          <div
            className="absolute top-0 left-0 right-0 h-1 cursor-n-resize"
            onMouseDown={(e) => handleResizeStart(e, "n")}
          />
          <div
            className="absolute bottom-0 left-0 right-0 h-1 cursor-s-resize"
            onMouseDown={(e) => handleResizeStart(e, "s")}
          />
          <div
            className="absolute top-0 bottom-0 left-0 w-1 cursor-w-resize"
            onMouseDown={(e) => handleResizeStart(e, "w")}
          />
          <div
            className="absolute top-0 bottom-0 right-0 w-1 cursor-e-resize"
            onMouseDown={(e) => handleResizeStart(e, "e")}
          />
          <div
            className="absolute top-0 left-0 w-3 h-3 cursor-nw-resize"
            onMouseDown={(e) => handleResizeStart(e, "nw")}
          />
          <div
            className="absolute top-0 right-0 w-3 h-3 cursor-ne-resize"
            onMouseDown={(e) => handleResizeStart(e, "ne")}
          />
          <div
            className="absolute bottom-0 left-0 w-3 h-3 cursor-sw-resize"
            onMouseDown={(e) => handleResizeStart(e, "sw")}
          />
          <div
            className="absolute bottom-0 right-0 w-3 h-3 cursor-se-resize"
            onMouseDown={(e) => handleResizeStart(e, "se")}
          />
        </>
      )}
    </div>
  );
}
