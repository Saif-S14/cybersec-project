import type { WindowState } from "@shared/schema";

export const defaultWindowConfigs: Record<string, Omit<WindowState, "id" | "isOpen" | "isMinimized" | "isMaximized" | "zIndex">> = {
  terminal: {
    title: "Terminal",
    type: "terminal",
    position: { x: 80, y: 60 },
    size: { width: 700, height: 450 },
  },
  nmap: {
    title: "Nmap Scanner",
    type: "nmap",
    position: { x: 120, y: 100 },
    size: { width: 750, height: 500 },
  },
  metasploit: {
    title: "Metasploit Framework",
    type: "metasploit",
    position: { x: 160, y: 140 },
    size: { width: 800, height: 520 },
  },
  wireshark: {
    title: "Wireshark",
    type: "wireshark",
    position: { x: 200, y: 80 },
    size: { width: 850, height: 550 },
  },
  files: {
    title: "File Manager",
    type: "files",
    position: { x: 240, y: 120 },
    size: { width: 700, height: 480 },
  },
};

export function createWindow(type: WindowState["type"], zIndex: number): WindowState {
  const config = defaultWindowConfigs[type];
  return {
    id: `${type}-${Date.now()}`,
    ...config,
    isOpen: true,
    isMinimized: false,
    isMaximized: false,
    zIndex,
  };
}

export function getWindowIcon(type: WindowState["type"]): string {
  const icons: Record<WindowState["type"], string> = {
    terminal: "terminal",
    nmap: "radar",
    metasploit: "shield",
    wireshark: "activity",
    files: "folder",
  };
  return icons[type];
}
