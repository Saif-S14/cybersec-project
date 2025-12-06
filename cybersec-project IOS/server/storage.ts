import type { User, InsertUser, FileSystemNode } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getFileSystem(): FileSystemNode;
}

const fileSystem: FileSystemNode = {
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

export class MemStorage implements IStorage {
  private users: Map<string, User>;

  constructor() {
    this.users = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  getFileSystem(): FileSystemNode {
    return fileSystem;
  }
}

export const storage = new MemStorage();
