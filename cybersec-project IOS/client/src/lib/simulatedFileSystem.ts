import type { FileSystemNode } from "@shared/schema";

export const fileSystem: FileSystemNode = {
  name: "/",
  type: "directory",
  path: "/",
  children: [
    {
      name: "root",
      type: "directory",
      path: "/root",
      children: [
        {
          name: "Desktop",
          type: "directory",
          path: "/root/Desktop",
          children: [
            { name: "nmap_scan.txt", type: "file", path: "/root/Desktop/nmap_scan.txt", size: "2.4 KB", modified: "Dec 5 10:30", permissions: "-rw-r--r--" },
            { name: "targets.txt", type: "file", path: "/root/Desktop/targets.txt", size: "512 B", modified: "Dec 4 15:22", permissions: "-rw-r--r--" },
          ],
        },
        {
          name: "Documents",
          type: "directory",
          path: "/root/Documents",
          children: [
            { name: "pentest_notes.md", type: "file", path: "/root/Documents/pentest_notes.md", size: "8.1 KB", modified: "Dec 3 09:15", permissions: "-rw-r--r--" },
            { name: "network_diagram.png", type: "file", path: "/root/Documents/network_diagram.png", size: "156 KB", modified: "Nov 28 14:00", permissions: "-rw-r--r--" },
          ],
        },
        {
          name: "Downloads",
          type: "directory",
          path: "/root/Downloads",
          children: [
            { name: "exploit_db.zip", type: "file", path: "/root/Downloads/exploit_db.zip", size: "45.2 MB", modified: "Dec 1 11:45", permissions: "-rw-r--r--" },
            { name: "wordlist.txt", type: "file", path: "/root/Downloads/wordlist.txt", size: "14.3 MB", modified: "Nov 30 16:30", permissions: "-rw-r--r--" },
          ],
        },
        {
          name: ".bashrc",
          type: "file",
          path: "/root/.bashrc",
          size: "3.5 KB",
          modified: "Nov 15 08:00",
          permissions: "-rw-r--r--",
        },
        {
          name: ".bash_history",
          type: "file",
          path: "/root/.bash_history",
          size: "12.8 KB",
          modified: "Dec 5 12:00",
          permissions: "-rw-------",
        },
      ],
    },
    {
      name: "etc",
      type: "directory",
      path: "/etc",
      children: [
        { name: "passwd", type: "file", path: "/etc/passwd", size: "2.1 KB", modified: "Nov 10 00:00", permissions: "-rw-r--r--" },
        { name: "shadow", type: "file", path: "/etc/shadow", size: "1.8 KB", modified: "Nov 10 00:00", permissions: "-rw-r-----" },
        { name: "hosts", type: "file", path: "/etc/hosts", size: "256 B", modified: "Nov 10 00:00", permissions: "-rw-r--r--" },
      ],
    },
    {
      name: "usr",
      type: "directory",
      path: "/usr",
      children: [
        {
          name: "share",
          type: "directory",
          path: "/usr/share",
          children: [
            {
              name: "wordlists",
              type: "directory",
              path: "/usr/share/wordlists",
              children: [
                { name: "rockyou.txt", type: "file", path: "/usr/share/wordlists/rockyou.txt", size: "139 MB", modified: "Nov 01 00:00", permissions: "-rw-r--r--" },
                { name: "dirb", type: "directory", path: "/usr/share/wordlists/dirb", children: [] },
              ],
            },
            {
              name: "nmap",
              type: "directory",
              path: "/usr/share/nmap",
              children: [
                { name: "scripts", type: "directory", path: "/usr/share/nmap/scripts", children: [] },
                { name: "nmap-services", type: "file", path: "/usr/share/nmap/nmap-services", size: "408 KB", modified: "Oct 15 00:00", permissions: "-rw-r--r--" },
              ],
            },
          ],
        },
      ],
    },
    {
      name: "var",
      type: "directory",
      path: "/var",
      children: [
        {
          name: "log",
          type: "directory",
          path: "/var/log",
          children: [
            { name: "auth.log", type: "file", path: "/var/log/auth.log", size: "524 KB", modified: "Dec 5 12:00", permissions: "-rw-r-----" },
            { name: "syslog", type: "file", path: "/var/log/syslog", size: "2.1 MB", modified: "Dec 5 12:00", permissions: "-rw-r-----" },
          ],
        },
      ],
    },
    {
      name: "tmp",
      type: "directory",
      path: "/tmp",
      children: [
        { name: "session_data.tmp", type: "file", path: "/tmp/session_data.tmp", size: "128 B", modified: "Dec 5 11:00", permissions: "-rw-rw-rw-" },
      ],
    },
  ],
};

export function getNodeByPath(path: string): FileSystemNode | null {
  if (path === "/") return fileSystem;
  
  const parts = path.split("/").filter(Boolean);
  let current: FileSystemNode | undefined = fileSystem;
  
  for (const part of parts) {
    if (!current.children) return null;
    current = current.children.find(child => child.name === part);
    if (!current) return null;
  }
  
  return current;
}

export function getParentPath(path: string): string {
  if (path === "/") return "/";
  const parts = path.split("/").filter(Boolean);
  parts.pop();
  return parts.length === 0 ? "/" : "/" + parts.join("/");
}

export function formatFileSize(size: string): string {
  return size;
}
