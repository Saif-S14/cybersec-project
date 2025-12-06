import { useState, useRef, useEffect, useCallback } from "react";
import { simulateMetasploitCommand } from "@/lib/simulatedTools";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

interface MetasploitWindowProps {
  windowId: string;
}

interface ConsoleLine {
  id: string;
  type: "input" | "output" | "banner" | "prompt";
  content: string;
}

const msfBanner = `
                                                  
     ,           ,
    /             \\
   ((__---,,,---__))
      (_) O O (_)_________
         \\ _ /            |\\
          o_o \\   M S F   | \\
               \\         |  \\
                '~    ~' |   |
                 \\~~~~~/  \\  |
                  ~~~~~~    | |
                     |       |_|
                   _/  _  __  \\_
                  (____)(____)__)

       =[ metasploit v6.3.4-dev                    ]
+ -- --=[ 2345 exploits - 1220 auxiliary - 413 post ]
+ -- --=[ 1391 payloads - 46 encoders - 11 nops     ]
+ -- --=[ 9 evasion                                 ]

Metasploit Documentation: https://docs.metasploit.com/
`;

export function MetasploitWindow({ windowId }: MetasploitWindowProps) {
  const [lines, setLines] = useState<ConsoleLine[]>([
    { id: "banner", type: "banner", content: msfBanner },
    { id: "welcome", type: "output", content: "Type 'help' to see available commands." },
  ]);
  const [currentInput, setCurrentInput] = useState("");
  const [currentContext, setCurrentContext] = useState<string | null>(null);
  const [cursorVisible, setCursorVisible] = useState(true);
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const prompt = currentContext ? `msf6 ${currentContext} > ` : "msf6 > ";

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
    const trimmedInput = currentInput.trim();
    
    if (trimmedInput) {
      setCommandHistory((prev) => [...prev, trimmedInput]);
      setHistoryIndex(-1);
    }

    const inputLine: ConsoleLine = {
      id: `input-${Date.now()}`,
      type: "input",
      content: `${prompt}${currentInput}`,
    };

    if (trimmedInput === "") {
      setLines((prev) => [...prev, inputLine]);
      return;
    }

    if (trimmedInput === "clear") {
      setLines([]);
      setCurrentInput("");
      return;
    }

    if (trimmedInput.startsWith("use ")) {
      const moduleName = trimmedInput.slice(4).trim();
      setCurrentContext(moduleName.split("/").pop() || moduleName);
      setLines((prev) => [
        ...prev,
        inputLine,
        { id: `output-${Date.now()}`, type: "output", content: `[*] Using configured module ${moduleName}` },
      ]);
      setCurrentInput("");
      return;
    }

    if (trimmedInput === "back") {
      setCurrentContext(null);
      setLines((prev) => [...prev, inputLine]);
      setCurrentInput("");
      return;
    }

    const outputLines = simulateMetasploitCommand(trimmedInput);
    
    setLines((prev) => [
      ...prev,
      inputLine,
      ...outputLines.map((content, i) => ({
        id: `output-${Date.now()}-${i}`,
        type: "output" as const,
        content,
      })),
    ]);

    setCurrentInput("");
  }, [currentInput, prompt]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSubmit();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (commandHistory.length > 0) {
        const newIndex = historyIndex === -1 
          ? commandHistory.length - 1 
          : Math.max(0, historyIndex - 1);
        setHistoryIndex(newIndex);
        setCurrentInput(commandHistory[newIndex]);
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (historyIndex !== -1) {
        const newIndex = historyIndex + 1;
        if (newIndex >= commandHistory.length) {
          setHistoryIndex(-1);
          setCurrentInput("");
        } else {
          setHistoryIndex(newIndex);
          setCurrentInput(commandHistory[newIndex]);
        }
      }
    } else if (e.key === "l" && e.ctrlKey) {
      e.preventDefault();
      setLines([]);
    } else if (e.key === "c" && e.ctrlKey) {
      e.preventDefault();
      setLines((prev) => [
        ...prev,
        { id: `input-${Date.now()}`, type: "input", content: `${prompt}${currentInput}^C` },
      ]);
      setCurrentInput("");
    }
  };

  const focusInput = () => {
    inputRef.current?.focus();
  };

  return (
    <div
      className="h-full flex flex-col bg-[#0d1117] font-mono text-sm cursor-text"
      onClick={focusInput}
      data-testid="metasploit-content"
    >
      <ScrollArea className="flex-1" ref={scrollRef as React.RefObject<HTMLDivElement>}>
        <div className="p-3 min-h-full">
          {lines.map((line) => (
            <div
              key={line.id}
              className={cn(
                "whitespace-pre-wrap leading-relaxed",
                line.type === "banner" && "text-terminal-red",
                line.type === "input" && "text-foreground",
                line.type === "output" && line.content.startsWith("[*]") && "text-terminal-blue",
                line.type === "output" && line.content.startsWith("[+]") && "text-terminal-green",
                line.type === "output" && line.content.startsWith("[-]") && "text-terminal-red",
                line.type === "output" && line.content.startsWith("[!]") && "text-terminal-yellow"
              )}
            >
              {line.type === "input" ? (
                <>
                  <span className="text-terminal-red">
                    {line.content.includes(">") ? line.content.split(">")[0] + ">" : "msf6 >"}
                  </span>
                  <span className="text-foreground">
                    {line.content.includes(">") ? line.content.split("> ")[1] || "" : ""}
                  </span>
                </>
              ) : (
                line.content
              )}
            </div>
          ))}

          <div className="flex items-center leading-relaxed">
            <span className="text-terminal-red">{prompt.slice(0, -2)}</span>
            <span className="text-terminal-red"> &gt; </span>
            <span className="text-foreground">{currentInput}</span>
            <span
              className={cn(
                "inline-block w-2 h-5 bg-terminal-red ml-0.5",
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
            data-testid="metasploit-input"
          />
        </div>
      </ScrollArea>
    </div>
  );
}
