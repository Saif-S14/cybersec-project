# CyberSec Virtual Desktop

## Overview
An educational browser-based virtual desktop environment with simulated cybersecurity tools. This application provides a safe, interactive learning environment for exploring security tools without any real system access.

## Current State
- **Status**: MVP Complete
- **Last Updated**: December 5, 2025

## Key Features
- **Virtual Desktop Environment**: Full desktop experience with draggable, resizable windows
- **Terminal**: Simulated Linux terminal with common commands (ls, cd, cat, pwd, etc.)
- **Nmap Scanner**: Simulated port scanning with realistic output
- **Metasploit Framework**: Simulated exploit framework console
- **Wireshark**: Simulated packet capture and analysis
- **File Manager**: Browse a simulated Linux file system
- **Taskbar**: Bottom dock with active window management

## Project Architecture

### Frontend (client/)
- **Framework**: React with TypeScript
- **Styling**: Tailwind CSS with Kali Linux-inspired dark theme
- **State Management**: React useState/useCallback hooks
- **Routing**: Wouter

### Key Components
- `client/src/components/desktop/Desktop.tsx` - Main desktop container and window manager
- `client/src/components/desktop/DesktopWindow.tsx` - Draggable/resizable window component
- `client/src/components/desktop/Taskbar.tsx` - Bottom taskbar with tool buttons
- `client/src/components/desktop/TerminalWindow.tsx` - Linux terminal emulator
- `client/src/components/desktop/NmapWindow.tsx` - Network scanner simulation
- `client/src/components/desktop/MetasploitWindow.tsx` - Exploit framework simulation
- `client/src/components/desktop/WiresharkWindow.tsx` - Packet capture simulation
- `client/src/components/desktop/FileManagerWindow.tsx` - File browser

### Libraries
- `client/src/lib/terminalCommands.ts` - Terminal command processing
- `client/src/lib/simulatedTools.ts` - Nmap, Metasploit, Wireshark simulations
- `client/src/lib/simulatedFileSystem.ts` - Virtual file system structure
- `client/src/lib/windowManager.ts` - Window creation and configuration

### Backend (server/)
- **Framework**: Express.js
- **Storage**: In-memory storage (MemStorage)
- **API**: RESTful endpoints for file system data

### Shared Types (shared/)
- `shared/schema.ts` - TypeScript interfaces for WindowState, TerminalLine, FileSystemNode, etc.

## Design System
- **Theme**: Kali Linux-inspired dark theme
- **Primary Color**: Green (#22c55e / hsl 142 76% 42%)
- **Terminal Colors**: Green, red, yellow, blue, purple, cyan, orange
- **Fonts**: JetBrains Mono for terminal, Inter for UI

## Terminal Commands
Available simulated commands:
- `help` - Show available commands
- `clear` - Clear terminal
- `ls [path]` - List directory contents
- `cd <path>` - Change directory
- `pwd` - Print working directory
- `cat <file>` - Display file contents
- `whoami` - Display current user
- `hostname` - Display hostname
- `date` - Display date/time
- `uname -a` - System information
- `ifconfig` - Network interfaces
- `netstat` - Network connections
- `ps aux` - Running processes
- `echo <text>` - Echo text
- `open nmap|metasploit|wireshark|files` - Open tool windows

## Running the Application
```bash
npm run dev
```
The application runs on port 5000.

## User Preferences
- Dark mode only (Kali Linux aesthetic)
- Educational/safe simulation focus
- No real system access or network calls
