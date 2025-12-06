import { useState, useRef, useEffect, useCallback } from "react";
import type { TerminalLine } from "@shared/schema";
import { processCommand, getPrompt, getPreviousCommand, getNextCommand } from "@/lib/terminalCommands";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";

interface TerminalWindowProps {
  windowId: string;
  onOpenWindow?: (type: string) => void;
}

export function TerminalWindow({ windowId, onOpenWindow }: TerminalWindowProps) {
  const [lines, setLines] = useState<TerminalLine[]>([
    {
      id: "welcome-1",
      type: "info",
      content: "Welcome to Kali Linux Virtual Terminal",
      timestamp: new Date(),
    },
    {
      id: "welcome-2",
      type: "output",
      content: "Type 'help' for available commands",
      timestamp: new Date(),
    },
  ]);
  const [currentInput, setCurrentInput] = useState("");
  const [cursorVisible, setCursorVisible] = useState(true);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const prompt = getPrompt(windowId);

  useEffect(() => {
    const interval = setInterval(() => {
      setCursorVisible((v) => !v);
    }, 530);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [lines]);

  const handleSubmit = useCallback(() => {
    if (currentInput.trim() === "") {
      setLines((prev) => [
        ...prev,
        {
          id: `input-${Date.now()}`,
          type: "input",
          content: prompt,
          timestamp: new Date(),
        },
      ]);
      return;
    }

    const inputLine: TerminalLine = {
      id: `input-${Date.now()}`,
      type: "input",
      content: `${prompt}${currentInput}`,
      timestamp: new Date(),
    };

    const outputLines = processCommand(currentInput, windowId, onOpenWindow);

    if (outputLines.length === 1 && outputLines[0].id === "clear") {
      setLines([]);
    } else {
      setLines((prev) => [...prev, inputLine, ...outputLines]);
    }

    setCurrentInput("");
  }, [currentInput, prompt, windowId, onOpenWindow]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSubmit();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const prevCmd = getPreviousCommand(windowId);
      if (prevCmd !== null) {
        setCurrentInput(prevCmd);
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      const nextCmd = getNextCommand(windowId);
      if (nextCmd !== null) {
        setCurrentInput(nextCmd);
      }
    } else if (e.key === "l" && e.ctrlKey) {
      e.preventDefault();
      setLines([]);
    } else if (e.key === "c" && e.ctrlKey) {
      e.preventDefault();
      setLines((prev) => [
        ...prev,
        {
          id: `input-${Date.now()}`,
          type: "input",
          content: `${prompt}${currentInput}^C`,
          timestamp: new Date(),
        },
      ]);
      setCurrentInput("");
    }
  };

  const focusInput = () => {
    inputRef.current?.focus();
  };

  const getLineColor = (type: TerminalLine["type"]) => {
    switch (type) {
      case "error":
        return "text-terminal-red";
      case "success":
        return "text-terminal-green";
      case "info":
        return "text-terminal-cyan";
      case "input":
        return "text-foreground";
      default:
        return "text-foreground/90";
    }
  };

  return (
    <div
      ref={containerRef}
      className="h-full flex flex-col bg-[#0d1117] font-mono text-sm cursor-text"
      onClick={focusInput}
      data-testid="terminal-content"
    >
      <ScrollArea className="flex-1" ref={scrollRef as React.RefObject<HTMLDivElement>}>
        <div className="p-3 min-h-full">
          {lines.map((line) => (
            <div
              key={line.id}
              className={cn("leading-relaxed whitespace-pre-wrap break-all", getLineColor(line.type))}
            >
              {line.type === "input" ? (
                <>
                  <span className="text-terminal-green">{line.content.split("#")[0]}#</span>
                  <span className="text-foreground"> {line.content.split("# ")[1] || ""}</span>
                </>
              ) : (
                formatOutput(line.content)
              )}
            </div>
          ))}

          <div className="flex items-center leading-relaxed">
            <span className="text-terminal-green">{prompt.split("#")[0]}#</span>
            <span className="text-foreground ml-1">{currentInput}</span>
            <span
              className={cn(
                "inline-block w-2 h-5 bg-terminal-green ml-0.5",
                cursorVisible ? "opacity-100" : "opacity-0"
              )}
            />
          </div>

          <input
            ref={inputRef}
            type="text"
            value={currentInput}
            onChange={(e) => setCurrentInput(e.target.value)}
            onKeyDown={handleKeyDown}
            className="absolute opacity-0 pointer-events-none"
            autoFocus
            data-testid="terminal-input"
          />
        </div>
      </ScrollArea>
    </div>
  );
}

function formatOutput(content: string): React.ReactNode {
  if (content.includes("\x1b[1;34m")) {
    const parts = content.split(/\x1b\[1;34m|\x1b\[0m/);
    return (
      <>
        {parts.map((part, i) =>
          i % 2 === 1 ? (
            <span key={i} className="text-terminal-blue font-semibold">
              {part}
            </span>
          ) : (
            <span key={i}>{part}</span>
          )
        )}
      </>
    );
  }
  return content;
}
