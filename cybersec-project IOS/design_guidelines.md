# Design Guidelines: Cybersecurity Virtual Desktop

## Design Approach

**Reference-Based Approach**: Drawing inspiration from Kali Linux desktop environment and traditional OS window managers (Windows/macOS), combined with terminal/command-line aesthetics from security tools.

**Core Design Principles**:
- Authentic OS desktop experience with professional cybersecurity aesthetic
- Terminal-first interface with monospace typography prominence
- Window management following traditional desktop paradigms
- Educational clarity while maintaining technical authenticity

## Typography System

**Font Families**:
- Primary: "JetBrains Mono" or "Fira Code" (monospace) for terminal/tool content
- Secondary: "Inter" or "Roboto" for UI labels, buttons, window titles
- Use Google Fonts CDN for both families

**Type Scale**:
- Window titles: 14px, medium weight (500)
- Terminal/tool content: 13px, regular weight (400), monospace
- Taskbar labels: 13px, medium weight (500)
- Command output: 12px, regular weight (400), monospace
- System notifications: 11px, regular weight (400)

## Layout System

**Spacing Units**: Use Tailwind spacing primitives of 1, 2, 3, 4, 6, 8, 10 for consistent rhythm
- Window padding: p-3 or p-4
- Taskbar padding: px-4 py-2
- Window header padding: px-4 py-2
- Inter-element spacing: gap-2 or gap-4

**Desktop Layout**:
- Full viewport height (100vh) with fixed taskbar at bottom
- Taskbar height: 48px-52px (h-12)
- Desktop workspace: Remaining viewport space for windows
- Default window sizes: Terminal (600x400px), Tools (700x500px), File Manager (500x600px)
- Initial window positions: Cascade/stagger by 40px increments from top-left (starting ~80px from top, 80px from left)

## Component Library

### Taskbar/Dock
- Fixed position at bottom, full width
- Flex layout with items aligned left
- Each tool button: px-4 py-2, rounded corners (rounded-md), gap-2 between buttons
- Active window indicators: subtle bottom border or background treatment
- System tray area on right: time display, minimize-all button

### Window Structure
- **Window Container**: Absolute positioning, border treatment (border-2), rounded corners (rounded-lg)
- **Window Header**: 
  - Flex layout: title (left), controls (right)
  - Draggable area (cursor-move)
  - Height: h-10
  - Title with icon (16px) + text
  - Controls: minimize, maximize, close buttons (w-8 h-8 each)
- **Window Body**: 
  - Scrollable content area (overflow-y-auto)
  - Padding: p-4 for general tools, p-3 for terminal
  - Height: calc(100% - header height)

### Terminal Window
- Monospace font throughout
- Line height: leading-relaxed (1.625)
- Prompt structure: `user@hostname:~$` followed by cursor
- Input/output spacing: mb-1 between lines
- Cursor: Blinking underscore or block (animate-pulse)
- Command history visible above input line

### Tool Windows (Nmap/Metasploit/Wireshark)
- **Header Section**: Tool name + status indicator
- **Control Panel**: Input fields/buttons in top section (h-16 to h-20)
- **Output Area**: Scrollable results below, monospace font
- **Action Buttons**: Bottom-right corner, px-4 py-2
- Use preformatted text blocks for simulated output

### File Manager
- **Sidebar**: Left panel (w-48), directory tree structure
- **Main Panel**: File/folder grid or list view
- **Address Bar**: Top section showing current path (h-10)
- **File Items**: Flex items with icon (20px) + name, py-2 px-3
- **Breadcrumb Navigation**: Interactive path segments in address bar

## Window Interaction Patterns

**Dragging**:
- Only window header is draggable
- Cursor changes to move on header hover
- Windows stay within viewport bounds

**Resizing**:
- Resize handles on all corners and edges
- Minimum size constraints: 300x200px
- Cursor changes appropriately (nw-resize, ne-resize, etc.)

**Focus Management**:
- Clicked window comes to front (z-index increment)
- Active window: slightly brighter treatment
- Inactive windows: slight transparency or dimming

**Window Controls**:
- Close: Immediate removal/hide
- Minimize: Send to taskbar (window hidden)
- Maximize: Full desktop area (excluding taskbar)
- Buttons: Square, 28px x 28px, rounded-sm

## Icons

Use **Heroicons** (outline style) via CDN for:
- Window controls: X (close), minus (minimize), square (maximize)
- Tool icons: Terminal, shield (security tools), folder, etc.
- File types: Document, folder, file icons (16px in file manager)
- Taskbar: 20px icon size with text labels

## Desktop Background

Full viewport background with subtle texture or grid pattern (CSS background-image). Low opacity to maintain readability over it.

## Accessibility

- Keyboard shortcuts: Alt+Tab for window switching, Alt+F4 for close
- Focus indicators on interactive elements (outline on focus)
- ARIA labels for window controls and tool buttons
- Sufficient contrast for terminal text readability

## Educational Features

**Command Autocomplete**: Show available commands in help text
**Tooltips**: Hover states on unfamiliar tools/buttons explaining functionality
**Sample Scenarios**: Pre-populated commands or "Try this" suggestions in tools
**Status Messages**: Clear feedback for simulated actions ("Scanning ports...", "Exploit loaded")

## Animation Guidelines

**Minimal Animations Only**:
- Window open/close: 200ms fade + scale
- Window drag: No animation, immediate follow
- Terminal cursor: 1s blink cycle
- Avoid slide-ins, complex transitions, or decorative effects

---

**Key Differentiator**: This is not a marketing site—it's a functional application interface. Every pixel serves the desktop OS experience with professional cybersecurity aesthetics.