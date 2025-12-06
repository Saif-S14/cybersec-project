import { useState, useRef, useEffect } from "react";
import type { NmapScanResult } from "@shared/schema";
import { simulateNmapScan } from "@/lib/simulatedTools";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Play, Square, Loader2, CheckCircle2, XCircle } from "lucide-react";

interface NmapWindowProps {
  windowId: string;
}

type ScanState = "idle" | "scanning" | "complete" | "error";

const scanTypes = [
  { value: "-sT", label: "TCP Connect" },
  { value: "-sS", label: "SYN Scan" },
  { value: "-sV", label: "Version Detection" },
  { value: "-O", label: "OS Detection" },
  { value: "-A", label: "Aggressive" },
];

export function NmapWindow({ windowId }: NmapWindowProps) {
  const [target, setTarget] = useState("192.168.1.0/24");
  const [scanType, setScanType] = useState("-sT");
  const [scanState, setScanState] = useState<ScanState>("idle");
  const [results, setResults] = useState<NmapScanResult[]>([]);
  const [logs, setLogs] = useState<string[]>([
    "Nmap 7.94 ready.",
    "Enter a target IP or range to begin scanning.",
  ]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  const handleScan = async () => {
    if (!target.trim()) {
      setLogs((prev) => [...prev, "[ERROR] Please enter a target IP or range"]);
      return;
    }

    setScanState("scanning");
    setResults([]);
    
    const selectedScan = scanTypes.find((s) => s.value === scanType);
    setLogs((prev) => [
      ...prev,
      "",
      `Starting Nmap ${scanType} scan against ${target}`,
      `Scan type: ${selectedScan?.label || "TCP Connect"}`,
      "Initiating host discovery...",
    ]);

    await new Promise((r) => setTimeout(r, 800));
    setLogs((prev) => [...prev, "Host discovery complete. Scanning ports..."]);

    await new Promise((r) => setTimeout(r, 600));
    setLogs((prev) => [...prev, "Scanning common ports (1-1000)..."]);

    try {
      const scanResults = await simulateNmapScan(target, scanType);
      
      setLogs((prev) => [
        ...prev,
        "",
        `Scan complete. Found ${scanResults.length} host(s).`,
        "-------------------------------------------",
      ]);

      scanResults.forEach((result) => {
        setLogs((prev) => [
          ...prev,
          "",
          `Nmap scan report for ${result.host}`,
          `Host is ${result.status} (0.00${Math.floor(Math.random() * 90 + 10)}s latency).`,
          `PORT     STATE    SERVICE`,
          ...result.ports.map(
            (p) => `${String(p.port).padEnd(8)} ${p.state.padEnd(8)} ${p.service}`
          ),
          ...(result.osGuess ? [`OS guess: ${result.osGuess}`] : []),
        ]);
      });

      setResults(scanResults);
      setScanState("complete");
      
      setLogs((prev) => [
        ...prev,
        "",
        `Nmap done: ${scanResults.length} IP address(es) scanned`,
      ]);
    } catch (error) {
      setScanState("error");
      setLogs((prev) => [...prev, "[ERROR] Scan failed"]);
    }
  };

  const handleStop = () => {
    setScanState("idle");
    setLogs((prev) => [...prev, "[!] Scan stopped by user"]);
  };

  return (
    <div className="h-full flex flex-col bg-[#0d1117]" data-testid="nmap-content">
      <div className="p-3 border-b border-border bg-window-header">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex-1 min-w-[200px]">
            <Input
              placeholder="Target (e.g., 192.168.1.1 or 192.168.1.0/24)"
              value={target}
              onChange={(e) => setTarget(e.target.value)}
              className="bg-background/50 font-mono text-sm"
              disabled={scanState === "scanning"}
              data-testid="input-nmap-target"
            />
          </div>
          
          <div className="flex items-center gap-2">
            <select
              value={scanType}
              onChange={(e) => setScanType(e.target.value)}
              className="h-9 rounded-md border border-input bg-background/50 px-3 text-sm"
              disabled={scanState === "scanning"}
              data-testid="select-nmap-type"
            >
              {scanTypes.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
            
            {scanState === "scanning" ? (
              <Button
                variant="destructive"
                onClick={handleStop}
                data-testid="button-nmap-stop"
              >
                <Square className="w-4 h-4 mr-2" />
                Stop
              </Button>
            ) : (
              <Button onClick={handleScan} data-testid="button-nmap-scan">
                <Play className="w-4 h-4 mr-2" />
                Scan
              </Button>
            )}
          </div>
        </div>
        
        <div className="flex items-center gap-2 mt-2">
          <Badge variant={scanState === "scanning" ? "default" : "secondary"} className="gap-1">
            {scanState === "scanning" && <Loader2 className="w-3 h-3 animate-spin" />}
            {scanState === "complete" && <CheckCircle2 className="w-3 h-3 text-terminal-green" />}
            {scanState === "error" && <XCircle className="w-3 h-3 text-terminal-red" />}
            {scanState === "idle" && "Ready"}
            {scanState === "scanning" && "Scanning..."}
            {scanState === "complete" && `Found ${results.length} host(s)`}
            {scanState === "error" && "Error"}
          </Badge>
        </div>
      </div>
      
      <div className="flex-1 flex">
        <ScrollArea className="flex-1" ref={scrollRef as React.RefObject<HTMLDivElement>}>
          <div className="p-3 font-mono text-sm">
            {logs.map((log, i) => (
              <div
                key={i}
                className={cn(
                  "leading-relaxed whitespace-pre-wrap",
                  log.startsWith("[ERROR]") && "text-terminal-red",
                  log.startsWith("[!]") && "text-terminal-yellow",
                  log.startsWith("Nmap scan report") && "text-terminal-cyan font-semibold",
                  log.startsWith("Host is up") && "text-terminal-green",
                  log.includes("open") && "text-terminal-green",
                  log.includes("filtered") && "text-terminal-yellow",
                  log.includes("closed") && "text-terminal-red"
                )}
              >
                {log}
              </div>
            ))}
            {scanState === "scanning" && (
              <div className="flex items-center gap-2 text-muted-foreground mt-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                Scanning in progress...
              </div>
            )}
          </div>
        </ScrollArea>
        
        {results.length > 0 && (
          <div className="w-64 border-l border-border p-3 bg-card/30">
            <h3 className="text-sm font-semibold text-muted-foreground mb-3">
              Discovered Hosts
            </h3>
            <div className="space-y-2">
              {results.map((result) => (
                <div
                  key={result.host}
                  className="p-2 rounded-md bg-background/40 border border-border/50"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-sm text-terminal-cyan">
                      {result.host}
                    </span>
                    <Badge
                      variant="secondary"
                      className={cn(
                        "text-xs",
                        result.status === "up" && "bg-terminal-green/20 text-terminal-green"
                      )}
                    >
                      {result.status}
                    </Badge>
                  </div>
                  <div className="mt-1 text-xs text-muted-foreground">
                    {result.ports.length} open port(s)
                  </div>
                  {result.osGuess && (
                    <div className="mt-1 text-xs text-terminal-purple">
                      {result.osGuess}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
