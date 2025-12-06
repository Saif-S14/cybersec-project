import type { NmapScanResult, MetasploitModule, WiresharkPacket } from "@shared/schema";

export function simulateNmapScan(target: string, scanType: string): Promise<NmapScanResult[]> {
  return new Promise((resolve) => {
    setTimeout(() => {
      const results: NmapScanResult[] = [];
      
      if (target.includes("/24") || target.includes("/16")) {
        const baseIp = target.split("/")[0].split(".").slice(0, 3).join(".");
        const hostCount = target.includes("/24") ? 5 : 10;
        
        for (let i = 1; i <= hostCount; i++) {
          const ip = `${baseIp}.${i}`;
          results.push(generateHostResult(ip, scanType));
        }
      } else {
        results.push(generateHostResult(target, scanType));
      }
      
      resolve(results);
    }, 2000 + Math.random() * 2000);
  });
}

function generateHostResult(ip: string, scanType: string): NmapScanResult {
  const commonPorts = [
    { port: 22, service: "ssh", probability: 0.7 },
    { port: 80, service: "http", probability: 0.8 },
    { port: 443, service: "https", probability: 0.6 },
    { port: 21, service: "ftp", probability: 0.3 },
    { port: 25, service: "smtp", probability: 0.2 },
    { port: 53, service: "domain", probability: 0.4 },
    { port: 3306, service: "mysql", probability: 0.3 },
    { port: 5432, service: "postgresql", probability: 0.2 },
    { port: 8080, service: "http-proxy", probability: 0.4 },
    { port: 3389, service: "ms-wbt-server", probability: 0.3 },
  ];
  
  const ports = commonPorts
    .filter(() => Math.random() < 0.5)
    .map(p => ({
      port: p.port,
      state: Math.random() > 0.1 ? "open" : "filtered",
      service: p.service,
    }));
  
  if (ports.length === 0) {
    ports.push({ port: 22, state: "open", service: "ssh" });
  }
  
  const osGuesses = [
    "Linux 4.15 - 5.6",
    "Linux 5.0 - 5.4",
    "Ubuntu 20.04",
    "Debian 10/11",
    "Windows 10 1903",
    "Windows Server 2019",
    "FreeBSD 12.1",
  ];
  
  return {
    host: ip,
    status: "up",
    ports: ports.sort((a, b) => a.port - b.port),
    osGuess: scanType.includes("-O") ? osGuesses[Math.floor(Math.random() * osGuesses.length)] : undefined,
  };
}

export function getMetasploitModules(search?: string): MetasploitModule[] {
  const modules: MetasploitModule[] = [
    { name: "exploit/multi/http/apache_mod_cgi_bash_env_exec", type: "exploit", description: "Apache mod_cgi Bash Environment Variable Code Injection (Shellshock)", rank: "excellent" },
    { name: "exploit/unix/ftp/vsftpd_234_backdoor", type: "exploit", description: "VSFTPD v2.3.4 Backdoor Command Execution", rank: "excellent" },
    { name: "exploit/multi/samba/usermap_script", type: "exploit", description: "Samba username map script Command Execution", rank: "excellent" },
    { name: "exploit/windows/smb/ms17_010_eternalblue", type: "exploit", description: "MS17-010 EternalBlue SMB Remote Windows Kernel Pool Corruption", rank: "great" },
    { name: "exploit/windows/smb/ms08_067_netapi", type: "exploit", description: "MS08-067 Microsoft Server Service Relative Path Stack Corruption", rank: "great" },
    { name: "auxiliary/scanner/ssh/ssh_login", type: "auxiliary", description: "SSH Login Check Scanner", rank: "normal" },
    { name: "auxiliary/scanner/http/http_version", type: "auxiliary", description: "HTTP Version Detection", rank: "normal" },
    { name: "auxiliary/scanner/portscan/tcp", type: "auxiliary", description: "TCP Port Scanner", rank: "normal" },
    { name: "auxiliary/scanner/smb/smb_version", type: "auxiliary", description: "SMB Version Detection", rank: "normal" },
    { name: "payload/linux/x86/meterpreter/reverse_tcp", type: "payload", description: "Linux Meterpreter, Reverse TCP Stager", rank: "normal" },
    { name: "payload/windows/meterpreter/reverse_tcp", type: "payload", description: "Windows Meterpreter, Reverse TCP Stager", rank: "normal" },
    { name: "payload/cmd/unix/reverse_bash", type: "payload", description: "Unix Command Shell, Reverse TCP (/dev/tcp)", rank: "normal" },
  ];
  
  if (!search) return modules;
  
  const searchLower = search.toLowerCase();
  return modules.filter(m => 
    m.name.toLowerCase().includes(searchLower) || 
    m.description.toLowerCase().includes(searchLower)
  );
}

export function simulateMetasploitCommand(command: string): string[] {
  const parts = command.trim().split(/\s+/);
  const cmd = parts[0];
  const args = parts.slice(1);
  
  switch (cmd) {
    case "help":
      return [
        "Core Commands",
        "=============",
        "",
        "    Command       Description",
        "    -------       -----------",
        "    search        Searches module names and descriptions",
        "    use           Interact with a module by name",
        "    show          Display modules of a given type",
        "    set           Sets a context-specific variable",
        "    run/exploit   Run the selected module",
        "    back          Move back from the current context",
        "    info          Display information about a module",
        "    exit          Exit the console",
      ];
      
    case "search":
      const searchTerm = args.join(" ");
      const results = getMetasploitModules(searchTerm);
      if (results.length === 0) {
        return [`No results found for: ${searchTerm}`];
      }
      const lines = [
        "Matching Modules",
        "================",
        "",
        "   #  Name                                                 Disclosure Date  Rank       Description",
        "   -  ----                                                 ---------------  ----       -----------",
      ];
      results.forEach((m, i) => {
        const paddedName = m.name.padEnd(52);
        const paddedRank = (m.rank || "normal").padEnd(10);
        lines.push(`   ${i}  ${paddedName}  2023-01-01       ${paddedRank} ${m.description}`);
      });
      return lines;
      
    case "show":
      if (args[0] === "exploits") {
        return getMetasploitModules().filter(m => m.type === "exploit").map(m => `  ${m.name}`);
      }
      if (args[0] === "payloads") {
        return getMetasploitModules().filter(m => m.type === "payload").map(m => `  ${m.name}`);
      }
      if (args[0] === "auxiliary") {
        return getMetasploitModules().filter(m => m.type === "auxiliary").map(m => `  ${m.name}`);
      }
      return ["Usage: show [exploits|payloads|auxiliary|options]"];
      
    case "use":
      if (args[0]) {
        return [`Using module: ${args[0]}`];
      }
      return ["Usage: use <module_name>"];
      
    case "set":
      if (args.length >= 2) {
        return [`${args[0]} => ${args.slice(1).join(" ")}`];
      }
      return ["Usage: set <option> <value>"];
      
    case "run":
    case "exploit":
      return [
        "[*] Started reverse TCP handler on 0.0.0.0:4444",
        "[*] Sending stage (175174 bytes) to target...",
        "[*] This is a simulation - no actual exploit was executed",
        "[!] Educational purposes only",
      ];
      
    case "back":
      return ["Returning to main context..."];
      
    case "exit":
      return ["Use the close button to exit Metasploit"];
      
    default:
      return [`Unknown command: ${cmd}. Type 'help' for available commands.`];
  }
}

let packetId = 1;

export function generateWiresharkPackets(count: number = 20): WiresharkPacket[] {
  const protocols = ["TCP", "UDP", "HTTP", "HTTPS", "DNS", "ARP", "ICMP", "SSH"];
  const packets: WiresharkPacket[] = [];
  
  const localIp = "192.168.1.105";
  const remoteIps = ["93.184.216.34", "142.250.190.78", "151.101.1.140", "192.168.1.1", "8.8.8.8"];
  
  for (let i = 0; i < count; i++) {
    const protocol = protocols[Math.floor(Math.random() * protocols.length)];
    const isOutgoing = Math.random() > 0.5;
    const source = isOutgoing ? localIp : remoteIps[Math.floor(Math.random() * remoteIps.length)];
    const destination = isOutgoing ? remoteIps[Math.floor(Math.random() * remoteIps.length)] : localIp;
    
    packets.push({
      id: packetId++,
      time: (packetId * 0.001234).toFixed(6),
      source,
      destination,
      protocol,
      length: Math.floor(Math.random() * 1400) + 60,
      info: getPacketInfo(protocol, source, destination),
    });
  }
  
  return packets;
}

function getPacketInfo(protocol: string, source: string, destination: string): string {
  const infos: Record<string, string[]> = {
    TCP: [
      "80 -> 54321 [SYN] Seq=0 Win=64240 Len=0 MSS=1460",
      "443 -> 54322 [SYN, ACK] Seq=0 Ack=1 Win=65535 Len=0",
      "22 -> 54323 [ACK] Seq=1 Ack=1 Win=65535 Len=0",
      "80 -> 54324 [PSH, ACK] Seq=1 Ack=1 Win=65535 Len=1380",
      "54325 -> 443 [FIN, ACK] Seq=1234 Ack=5678 Win=65535",
    ],
    UDP: [
      "53 -> 54326 Standard query response A www.example.com",
      "123 -> 123 NTP Version 4, client",
      "67 -> 68 DHCP Offer - Transaction ID 0x12345678",
    ],
    HTTP: [
      "GET /index.html HTTP/1.1",
      "HTTP/1.1 200 OK (text/html)",
      "POST /api/data HTTP/1.1",
      "GET /favicon.ico HTTP/1.1",
    ],
    HTTPS: [
      "Client Hello",
      "Server Hello, Certificate, Server Key Exchange",
      "Application Data",
      "Change Cipher Spec, Encrypted Handshake Message",
    ],
    DNS: [
      "Standard query A www.google.com",
      "Standard query response A 142.250.190.78",
      "Standard query AAAA www.example.com",
    ],
    ARP: [
      `Who has ${destination}? Tell ${source}`,
      `${source} is at 08:00:27:8e:8a:a8`,
    ],
    ICMP: [
      "Echo (ping) request id=0x0001, seq=1/256, ttl=64",
      "Echo (ping) reply id=0x0001, seq=1/256, ttl=64",
      "Destination unreachable (Host unreachable)",
    ],
    SSH: [
      "Client: Protocol (SSH-2.0-OpenSSH_8.4)",
      "Server: Protocol (SSH-2.0-OpenSSH_8.9)",
      "Client: Key Exchange Init",
      "Encrypted packet len=36",
    ],
  };
  
  const options = infos[protocol] || ["Data"];
  return options[Math.floor(Math.random() * options.length)];
}

export function getProtocolColor(protocol: string): string {
  const colors: Record<string, string> = {
    TCP: "text-terminal-blue",
    UDP: "text-terminal-cyan",
    HTTP: "text-terminal-green",
    HTTPS: "text-terminal-green",
    DNS: "text-terminal-yellow",
    ARP: "text-terminal-purple",
    ICMP: "text-terminal-orange",
    SSH: "text-terminal-cyan",
  };
  return colors[protocol] || "text-foreground";
}
