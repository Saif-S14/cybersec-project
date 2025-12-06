import type { TerminalLine } from "@shared/schema";
import { getNodeByPath, getParentPath, fileSystem } from "./simulatedFileSystem";

interface TerminalState {
  currentPath: string;
  history: string[];
  historyIndex: number;
}

const defaultState: TerminalState = {
  currentPath: "/root",
  history: [],
  historyIndex: -1,
};

const terminalStates: Map<string, TerminalState> = new Map();

export function getTerminalState(windowId: string): TerminalState {
  if (!terminalStates.has(windowId)) {
    terminalStates.set(windowId, { ...defaultState, history: [], historyIndex: -1 });
  }
  return terminalStates.get(windowId)!;
}

function createLine(type: TerminalLine["type"], content: string): TerminalLine {
  return {
    id: `line-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    type,
    content,
    timestamp: new Date(),
  };
}

export function processCommand(
  input: string,
  windowId: string,
  onOpenWindow?: (type: string) => void
): TerminalLine[] {
  const state = getTerminalState(windowId);
  const trimmedInput = input.trim();
  
  if (trimmedInput) {
    state.history.push(trimmedInput);
    state.historyIndex = state.history.length;
  }
  
  const parts = trimmedInput.split(/\s+/);
  const command = parts[0]?.toLowerCase();
  const args = parts.slice(1);
  
  const lines: TerminalLine[] = [];
  
  switch (command) {
    case "":
      break;
      
    case "help":
      lines.push(createLine("info", "Available commands:"));
      lines.push(createLine("output", "  help          - Display this help message"));
      lines.push(createLine("output", "  clear         - Clear the terminal screen"));
      lines.push(createLine("output", "  ls [path]     - List directory contents"));
      lines.push(createLine("output", "  cd <path>     - Change directory"));
      lines.push(createLine("output", "  pwd           - Print working directory"));
      lines.push(createLine("output", "  cat <file>    - Display file contents"));
      lines.push(createLine("output", "  whoami        - Display current user"));
      lines.push(createLine("output", "  hostname      - Display system hostname"));
      lines.push(createLine("output", "  date          - Display current date and time"));
      lines.push(createLine("output", "  uname -a      - Display system information"));
      lines.push(createLine("output", "  ifconfig      - Display network interfaces"));
      lines.push(createLine("output", "  netstat       - Display network connections"));
      lines.push(createLine("output", "  ps aux        - Display running processes"));
      lines.push(createLine("output", "  echo <text>   - Echo text to terminal"));
      lines.push(createLine("output", ""));
      lines.push(createLine("info", "Tool shortcuts:"));
      lines.push(createLine("output", "  open nmap       - Open Nmap Scanner"));
      lines.push(createLine("output", "  open metasploit - Open Metasploit Framework"));
      lines.push(createLine("output", "  open wireshark  - Open Wireshark"));
      lines.push(createLine("output", "  open files      - Open File Manager"));
      break;
      
    case "clear":
      return [{ id: "clear", type: "output", content: "", timestamp: new Date() }];
      
    case "ls":
      const lsPath = args[0] ? resolvePath(args[0], state.currentPath) : state.currentPath;
      const lsNode = getNodeByPath(lsPath);
      if (!lsNode) {
        lines.push(createLine("error", `ls: cannot access '${args[0] || lsPath}': No such file or directory`));
      } else if (lsNode.type === "file") {
        lines.push(createLine("output", lsNode.name));
      } else if (lsNode.children) {
        const entries = lsNode.children.map(child => {
          const isDir = child.type === "directory";
          return isDir ? `\x1b[1;34m${child.name}/\x1b[0m` : child.name;
        });
        if (entries.length === 0) {
          lines.push(createLine("output", "(empty directory)"));
        } else {
          lines.push(createLine("output", entries.join("  ")));
        }
      }
      break;
      
    case "cd":
      if (!args[0] || args[0] === "~") {
        state.currentPath = "/root";
      } else if (args[0] === "..") {
        state.currentPath = getParentPath(state.currentPath);
      } else if (args[0] === "/") {
        state.currentPath = "/";
      } else {
        const newPath = resolvePath(args[0], state.currentPath);
        const node = getNodeByPath(newPath);
        if (!node) {
          lines.push(createLine("error", `cd: ${args[0]}: No such file or directory`));
        } else if (node.type !== "directory") {
          lines.push(createLine("error", `cd: ${args[0]}: Not a directory`));
        } else {
          state.currentPath = newPath;
        }
      }
      break;
      
    case "pwd":
      lines.push(createLine("output", state.currentPath));
      break;
      
    case "cat":
      if (!args[0]) {
        lines.push(createLine("error", "cat: missing file operand"));
      } else {
        const catPath = resolvePath(args[0], state.currentPath);
        const catNode = getNodeByPath(catPath);
        if (!catNode) {
          lines.push(createLine("error", `cat: ${args[0]}: No such file or directory`));
        } else if (catNode.type === "directory") {
          lines.push(createLine("error", `cat: ${args[0]}: Is a directory`));
        } else {
          lines.push(...getFileContent(catNode.path));
        }
      }
      break;
      
    case "whoami":
      lines.push(createLine("output", "root"));
      break;
      
    case "hostname":
      lines.push(createLine("output", "kali"));
      break;
      
    case "date":
      lines.push(createLine("output", new Date().toString()));
      break;
      
    case "uname":
      if (args[0] === "-a") {
        lines.push(createLine("output", "Linux kali 6.1.0-kali5-amd64 #1 SMP PREEMPT_DYNAMIC Debian 6.1.12-1kali2 x86_64 GNU/Linux"));
      } else {
        lines.push(createLine("output", "Linux"));
      }
      break;
      
    case "ifconfig":
      lines.push(createLine("output", "eth0: flags=4163<UP,BROADCAST,RUNNING,MULTICAST>  mtu 1500"));
      lines.push(createLine("output", "        inet 192.168.1.105  netmask 255.255.255.0  broadcast 192.168.1.255"));
      lines.push(createLine("output", "        inet6 fe80::a00:27ff:fe8e:8aa8  prefixlen 64  scopeid 0x20<link>"));
      lines.push(createLine("output", "        ether 08:00:27:8e:8a:a8  txqueuelen 1000  (Ethernet)"));
      lines.push(createLine("output", "        RX packets 15234  bytes 12453672 (11.8 MiB)"));
      lines.push(createLine("output", "        TX packets 8456  bytes 1234567 (1.1 MiB)"));
      lines.push(createLine("output", ""));
      lines.push(createLine("output", "lo: flags=73<UP,LOOPBACK,RUNNING>  mtu 65536"));
      lines.push(createLine("output", "        inet 127.0.0.1  netmask 255.0.0.0"));
      lines.push(createLine("output", "        inet6 ::1  prefixlen 128  scopeid 0x10<host>"));
      lines.push(createLine("output", "        loop  txqueuelen 1000  (Local Loopback)"));
      break;
      
    case "netstat":
      lines.push(createLine("output", "Active Internet connections (servers and established)"));
      lines.push(createLine("output", "Proto Recv-Q Send-Q Local Address           Foreign Address         State"));
      lines.push(createLine("output", "tcp        0      0 0.0.0.0:22              0.0.0.0:*               LISTEN"));
      lines.push(createLine("output", "tcp        0      0 127.0.0.1:5432          0.0.0.0:*               LISTEN"));
      lines.push(createLine("output", "tcp        0      0 0.0.0.0:80              0.0.0.0:*               LISTEN"));
      lines.push(createLine("output", "tcp        0      0 192.168.1.105:45678     93.184.216.34:443       ESTABLISHED"));
      lines.push(createLine("output", "udp        0      0 0.0.0.0:68              0.0.0.0:*"));
      break;
      
    case "ps":
      lines.push(createLine("output", "USER       PID %CPU %MEM    VSZ   RSS TTY      STAT START   TIME COMMAND"));
      lines.push(createLine("output", "root         1  0.0  0.1  21452  4680 ?        Ss   08:00   0:01 /sbin/init"));
      lines.push(createLine("output", "root       256  0.0  0.2  45324  8432 ?        Ss   08:00   0:00 /usr/sbin/sshd"));
      lines.push(createLine("output", "root       312  0.0  0.3  52456 12456 ?        Ssl  08:00   0:02 /usr/sbin/NetworkManager"));
      lines.push(createLine("output", "root       456  0.1  0.5  89456 21456 pts/0    Ss   08:15   0:05 /bin/bash"));
      lines.push(createLine("output", "root       789  0.0  0.1  18456  3456 pts/0    R+   12:30   0:00 ps aux"));
      break;
      
    case "echo":
      lines.push(createLine("output", args.join(" ")));
      break;
      
    case "open":
      const tool = args[0]?.toLowerCase();
      if (tool === "nmap" && onOpenWindow) {
        onOpenWindow("nmap");
        lines.push(createLine("success", "Opening Nmap Scanner..."));
      } else if ((tool === "metasploit" || tool === "msfconsole") && onOpenWindow) {
        onOpenWindow("metasploit");
        lines.push(createLine("success", "Opening Metasploit Framework..."));
      } else if (tool === "wireshark" && onOpenWindow) {
        onOpenWindow("wireshark");
        lines.push(createLine("success", "Opening Wireshark..."));
      } else if (tool === "files" && onOpenWindow) {
        onOpenWindow("files");
        lines.push(createLine("success", "Opening File Manager..."));
      } else if (tool === "terminal" && onOpenWindow) {
        onOpenWindow("terminal");
        lines.push(createLine("success", "Opening new Terminal..."));
      } else {
        lines.push(createLine("error", `open: unknown application '${tool || ""}'`));
        lines.push(createLine("info", "Try: open nmap | open metasploit | open wireshark | open files"));
      }
      break;
      
    case "nmap":
      lines.push(createLine("info", "Tip: For a better experience, use 'open nmap' to launch the Nmap GUI"));
      lines.push(createLine("output", "Starting Nmap 7.94 ( https://nmap.org )"));
      if (args.length === 0) {
        lines.push(createLine("error", "Nmap requires a target. Example: nmap 192.168.1.1"));
      } else {
        lines.push(createLine("output", `Scanning ${args[0]}...`));
        lines.push(createLine("output", "Nmap scan report for " + args[0]));
        lines.push(createLine("output", "Host is up (0.0045s latency)."));
        lines.push(createLine("output", "PORT     STATE SERVICE"));
        lines.push(createLine("output", "22/tcp   open  ssh"));
        lines.push(createLine("output", "80/tcp   open  http"));
        lines.push(createLine("output", "443/tcp  open  https"));
      }
      break;
      
    case "msfconsole":
      lines.push(createLine("info", "Tip: Use 'open metasploit' to launch the Metasploit GUI"));
      break;
      
    case "exit":
      lines.push(createLine("info", "Use the close button to close this terminal window."));
      break;
      
    default:
      lines.push(createLine("error", `${command}: command not found`));
      lines.push(createLine("info", "Type 'help' for available commands"));
  }
  
  return lines;
}

function resolvePath(path: string, currentPath: string): string {
  if (path.startsWith("/")) {
    return normalizePath(path);
  }
  if (path === "~") {
    return "/root";
  }
  if (path.startsWith("~/")) {
    return normalizePath("/root/" + path.slice(2));
  }
  return normalizePath(currentPath + "/" + path);
}

function normalizePath(path: string): string {
  const parts = path.split("/").filter(Boolean);
  const stack: string[] = [];
  
  for (const part of parts) {
    if (part === "..") {
      stack.pop();
    } else if (part !== ".") {
      stack.push(part);
    }
  }
  
  return "/" + stack.join("/");
}

function getFileContent(path: string): TerminalLine[] {
  const contents: Record<string, string[]> = {
    "/root/Desktop/nmap_scan.txt": [
      "# Nmap Scan Results",
      "# Target: 192.168.1.0/24",
      "# Date: 2024-12-05 10:30:15",
      "",
      "Nmap scan report for 192.168.1.1",
      "Host is up (0.0012s latency).",
      "PORT     STATE SERVICE",
      "22/tcp   open  ssh",
      "80/tcp   open  http",
      "443/tcp  open  https",
      "",
      "Nmap scan report for 192.168.1.105",
      "Host is up (0.00015s latency).",
      "PORT     STATE SERVICE",
      "22/tcp   open  ssh",
    ],
    "/root/Desktop/targets.txt": [
      "192.168.1.1",
      "192.168.1.50",
      "192.168.1.100",
      "10.0.0.1",
    ],
    "/root/Documents/pentest_notes.md": [
      "# Penetration Testing Notes",
      "",
      "## Phase 1: Reconnaissance",
      "- Passive information gathering",
      "- DNS enumeration",
      "- WHOIS lookups",
      "",
      "## Phase 2: Scanning",
      "- Port scanning with Nmap",
      "- Service detection",
      "- OS fingerprinting",
      "",
      "## Phase 3: Gaining Access",
      "- Vulnerability assessment",
      "- Exploit selection",
      "- Payload delivery",
    ],
    "/etc/passwd": [
      "root:x:0:0:root:/root:/bin/bash",
      "daemon:x:1:1:daemon:/usr/sbin:/usr/sbin/nologin",
      "bin:x:2:2:bin:/bin:/usr/sbin/nologin",
      "sys:x:3:3:sys:/dev:/usr/sbin/nologin",
      "www-data:x:33:33:www-data:/var/www:/usr/sbin/nologin",
      "nobody:x:65534:65534:nobody:/nonexistent:/usr/sbin/nologin",
    ],
    "/etc/hosts": [
      "127.0.0.1       localhost",
      "127.0.1.1       kali",
      "",
      "# The following lines are desirable for IPv6 capable hosts",
      "::1     localhost ip6-localhost ip6-loopback",
      "ff02::1 ip6-allnodes",
      "ff02::2 ip6-allrouters",
    ],
  };
  
  const fileContent = contents[path];
  if (fileContent) {
    return fileContent.map(line => createLine("output", line));
  }
  
  return [createLine("output", `[Binary file or content not available for: ${path}]`)];
}

export function getPrompt(windowId: string): string {
  const state = getTerminalState(windowId);
  const displayPath = state.currentPath === "/root" ? "~" : state.currentPath.replace("/root", "~");
  return `root@kali:${displayPath}# `;
}

export function getPreviousCommand(windowId: string): string | null {
  const state = getTerminalState(windowId);
  if (state.historyIndex > 0) {
    state.historyIndex--;
    return state.history[state.historyIndex];
  }
  return null;
}

export function getNextCommand(windowId: string): string | null {
  const state = getTerminalState(windowId);
  if (state.historyIndex < state.history.length - 1) {
    state.historyIndex++;
    return state.history[state.historyIndex];
  } else if (state.historyIndex === state.history.length - 1) {
    state.historyIndex = state.history.length;
    return "";
  }
  return null;
}
