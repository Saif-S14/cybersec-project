import { z } from "zod";

export interface WindowState {
  id: string;
  title: string;
  type: "terminal" | "nmap" | "metasploit" | "wireshark" | "files";
  isOpen: boolean;
  isMinimized: boolean;
  isMaximized: boolean;
  position: { x: number; y: number };
  size: { width: number; height: number };
  zIndex: number;
}

export interface TerminalLine {
  id: string;
  type: "input" | "output" | "error" | "success" | "info";
  content: string;
  timestamp: Date;
}

export interface FileSystemNode {
  name: string;
  type: "file" | "directory";
  path: string;
  children?: FileSystemNode[];
  size?: string;
  modified?: string;
  permissions?: string;
}

export interface NmapScanResult {
  host: string;
  status: string;
  ports: { port: number; state: string; service: string }[];
  osGuess?: string;
}

export interface MetasploitModule {
  name: string;
  type: "exploit" | "auxiliary" | "payload" | "encoder" | "nop";
  description: string;
  rank?: string;
}

export interface WiresharkPacket {
  id: number;
  time: string;
  source: string;
  destination: string;
  protocol: string;
  length: number;
  info: string;
}

export const commandSchema = z.object({
  command: z.string(),
  args: z.array(z.string()).optional(),
});

export type Command = z.infer<typeof commandSchema>;

export const terminalCommandSchema = z.object({
  input: z.string(),
  windowId: z.string(),
});

export type TerminalCommand = z.infer<typeof terminalCommandSchema>;

export interface User {
  id: string;
  username: string;
  password: string;
}

export interface InsertUser {
  username: string;
  password: string;
}
