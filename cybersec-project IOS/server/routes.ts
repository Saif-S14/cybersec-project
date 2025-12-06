import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.get("/api/filesystem", (_req, res) => {
    try {
      const fs = storage.getFileSystem();
      res.json(fs);
    } catch (error) {
      res.status(500).json({ error: "Failed to retrieve file system" });
    }
  });

  app.get("/api/health", (_req, res) => {
    res.json({ 
      status: "ok", 
      message: "CyberSec Virtual Desktop API is running",
      timestamp: new Date().toISOString()
    });
  });

  return httpServer;
}
