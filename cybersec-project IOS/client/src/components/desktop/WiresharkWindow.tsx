import { useState, useEffect, useRef } from "react";
import type { WiresharkPacket } from "@shared/schema";
import { generateWiresharkPackets, getProtocolColor } from "@/lib/simulatedTools";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Play, Square, Pause, Trash2 } from "lucide-react";

interface WiresharkWindowProps {
  windowId: string;
}

type CaptureState = "stopped" | "capturing" | "paused";

export function WiresharkWindow({ windowId }: WiresharkWindowProps) {
  const [packets, setPackets] = useState<WiresharkPacket[]>([]);
  const [captureState, setCaptureState] = useState<CaptureState>("stopped");
  const [selectedPacket, setSelectedPacket] = useState<WiresharkPacket | null>(null);
  const [filter, setFilter] = useState("");
  const captureInterval = useRef<NodeJS.Timeout | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    return () => {
      if (captureInterval.current) {
        clearInterval(captureInterval.current);
      }
    };
  }, []);

  useEffect(() => {
    if (scrollRef.current && captureState === "capturing") {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [packets, captureState]);

  const startCapture = () => {
    setCaptureState("capturing");
    captureInterval.current = setInterval(() => {
      const newPackets = generateWiresharkPackets(Math.floor(Math.random() * 3) + 1);
      setPackets((prev) => [...prev, ...newPackets].slice(-500));
    }, 500);
  };

  const pauseCapture = () => {
    setCaptureState("paused");
    if (captureInterval.current) {
      clearInterval(captureInterval.current);
      captureInterval.current = null;
    }
  };

  const stopCapture = () => {
    setCaptureState("stopped");
    if (captureInterval.current) {
      clearInterval(captureInterval.current);
      captureInterval.current = null;
    }
  };

  const clearPackets = () => {
    setPackets([]);
    setSelectedPacket(null);
  };

  const filteredPackets = filter
    ? packets.filter(
        (p) =>
          p.protocol.toLowerCase().includes(filter.toLowerCase()) ||
          p.source.includes(filter) ||
          p.destination.includes(filter) ||
          p.info.toLowerCase().includes(filter.toLowerCase())
      )
    : packets;

  return (
    <div className="h-full flex flex-col bg-[#0d1117]" data-testid="wireshark-content">
      <div className="p-2 border-b border-border bg-window-header flex items-center gap-2">
        {captureState === "stopped" && (
          <Button size="sm" onClick={startCapture} data-testid="button-wireshark-start">
            <Play className="w-4 h-4 mr-1" />
            Start
          </Button>
        )}
        {captureState === "capturing" && (
          <Button size="sm" variant="secondary" onClick={pauseCapture} data-testid="button-wireshark-pause">
            <Pause className="w-4 h-4 mr-1" />
            Pause
          </Button>
        )}
        {captureState === "paused" && (
          <Button size="sm" onClick={startCapture} data-testid="button-wireshark-resume">
            <Play className="w-4 h-4 mr-1" />
            Resume
          </Button>
        )}
        {captureState !== "stopped" && (
          <Button size="sm" variant="destructive" onClick={stopCapture} data-testid="button-wireshark-stop">
            <Square className="w-4 h-4 mr-1" />
            Stop
          </Button>
        )}
        <Button size="sm" variant="ghost" onClick={clearPackets} data-testid="button-wireshark-clear">
          <Trash2 className="w-4 h-4 mr-1" />
          Clear
        </Button>
        
        <div className="flex-1" />
        
        <input
          type="text"
          placeholder="Filter (e.g., tcp, 192.168)"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="h-8 px-2 rounded-md border border-input bg-background/50 text-sm font-mono w-48"
          data-testid="input-wireshark-filter"
        />
        
        <Badge variant={captureState === "capturing" ? "default" : "secondary"}>
          {packets.length} packets
        </Badge>
      </div>
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="flex-1 overflow-hidden">
          <div className="h-8 flex items-center text-xs font-semibold text-muted-foreground bg-muted/30 border-b border-border px-2">
            <span className="w-12">No.</span>
            <span className="w-20">Time</span>
            <span className="w-32">Source</span>
            <span className="w-32">Destination</span>
            <span className="w-16">Protocol</span>
            <span className="w-16">Length</span>
            <span className="flex-1">Info</span>
          </div>
          
          <ScrollArea className="h-[calc(100%-32px)]" ref={scrollRef as React.RefObject<HTMLDivElement>}>
            <div className="font-mono text-xs">
              {filteredPackets.map((packet) => (
                <div
                  key={packet.id}
                  className={cn(
                    "flex items-center h-6 px-2 cursor-pointer border-b border-border/30",
                    selectedPacket?.id === packet.id
                      ? "bg-primary/20"
                      : "hover:bg-muted/30"
                  )}
                  onClick={() => setSelectedPacket(packet)}
                  data-testid={`packet-row-${packet.id}`}
                >
                  <span className="w-12 text-muted-foreground">{packet.id}</span>
                  <span className="w-20 text-muted-foreground">{packet.time}</span>
                  <span className="w-32 text-terminal-cyan">{packet.source}</span>
                  <span className="w-32 text-terminal-orange">{packet.destination}</span>
                  <span className={cn("w-16 font-semibold", getProtocolColor(packet.protocol))}>
                    {packet.protocol}
                  </span>
                  <span className="w-16 text-muted-foreground">{packet.length}</span>
                  <span className="flex-1 truncate text-foreground/80">{packet.info}</span>
                </div>
              ))}
              {packets.length === 0 && (
                <div className="flex items-center justify-center h-32 text-muted-foreground">
                  {captureState === "stopped"
                    ? "Click Start to begin packet capture"
                    : "Waiting for packets..."}
                </div>
              )}
            </div>
          </ScrollArea>
        </div>
        
        {selectedPacket && (
          <div className="h-40 border-t border-border bg-card/30 overflow-hidden">
            <div className="p-2 text-xs font-semibold text-muted-foreground border-b border-border/50">
              Packet Details
            </div>
            <ScrollArea className="h-[calc(100%-28px)]">
              <div className="p-3 font-mono text-xs space-y-1">
                <div className="text-terminal-purple">
                  Frame {selectedPacket.id}: {selectedPacket.length} bytes on wire
                </div>
                <div className="text-terminal-blue">
                  Internet Protocol Version 4, Src: {selectedPacket.source}, Dst: {selectedPacket.destination}
                </div>
                <div className={getProtocolColor(selectedPacket.protocol)}>
                  {selectedPacket.protocol}: {selectedPacket.info}
                </div>
                <div className="text-muted-foreground mt-2">
                  <div>Time: {selectedPacket.time}</div>
                  <div>Length: {selectedPacket.length} bytes</div>
                </div>
                <div className="mt-2 p-2 bg-background/50 rounded font-mono text-terminal-green/70">
                  0000   {generateHexDump()}
                </div>
              </div>
            </ScrollArea>
          </div>
        )}
      </div>
    </div>
  );
}

function generateHexDump(): string {
  const bytes = Array.from({ length: 16 }, () =>
    Math.floor(Math.random() * 256)
      .toString(16)
      .padStart(2, "0")
  );
  return bytes.join(" ") + "   " + bytes.map((b) => {
    const code = parseInt(b, 16);
    return code >= 32 && code <= 126 ? String.fromCharCode(code) : ".";
  }).join("");
}
