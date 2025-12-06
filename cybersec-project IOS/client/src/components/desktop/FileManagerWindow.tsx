import { useState } from "react";
import type { FileSystemNode } from "@shared/schema";
import { fileSystem, getNodeByPath, getParentPath } from "@/lib/simulatedFileSystem";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  Folder,
  FolderOpen,
  File,
  FileText,
  FileCode,
  FileImage,
  FileArchive,
  ChevronRight,
  ChevronDown,
  ArrowUp,
  Home,
  RefreshCw,
} from "lucide-react";

interface FileManagerWindowProps {
  windowId: string;
}

interface TreeNodeProps {
  node: FileSystemNode;
  level: number;
  expandedPaths: Set<string>;
  onToggle: (path: string) => void;
  onNavigate: (path: string) => void;
  currentPath: string;
}

function getFileIcon(name: string, isDirectory: boolean) {
  if (isDirectory) return Folder;
  
  const ext = name.split(".").pop()?.toLowerCase();
  switch (ext) {
    case "txt":
    case "md":
    case "log":
      return FileText;
    case "py":
    case "js":
    case "ts":
    case "sh":
    case "bash":
      return FileCode;
    case "png":
    case "jpg":
    case "jpeg":
    case "gif":
    case "svg":
      return FileImage;
    case "zip":
    case "tar":
    case "gz":
    case "rar":
      return FileArchive;
    default:
      return File;
  }
}

function TreeNode({ node, level, expandedPaths, onToggle, onNavigate, currentPath }: TreeNodeProps) {
  const isExpanded = expandedPaths.has(node.path);
  const isDirectory = node.type === "directory";
  const isSelected = currentPath === node.path;
  const Icon = isDirectory ? (isExpanded ? FolderOpen : Folder) : getFileIcon(node.name, false);

  return (
    <div>
      <div
        className={cn(
          "flex items-center gap-1 py-1 px-2 cursor-pointer rounded-sm text-sm",
          isSelected && "bg-primary/20",
          !isSelected && "hover:bg-muted/50"
        )}
        style={{ paddingLeft: `${level * 12 + 8}px` }}
        onClick={() => {
          if (isDirectory) {
            onToggle(node.path);
            onNavigate(node.path);
          }
        }}
      >
        {isDirectory && (
          <span className="w-4 h-4 flex items-center justify-center">
            {node.children && node.children.length > 0 ? (
              isExpanded ? (
                <ChevronDown className="w-3 h-3 text-muted-foreground" />
              ) : (
                <ChevronRight className="w-3 h-3 text-muted-foreground" />
              )
            ) : null}
          </span>
        )}
        {!isDirectory && <span className="w-4" />}
        <Icon
          className={cn(
            "w-4 h-4 shrink-0",
            isDirectory ? "text-terminal-yellow" : "text-muted-foreground"
          )}
        />
        <span className="truncate">{node.name}</span>
      </div>
      
      {isDirectory && isExpanded && node.children && (
        <div>
          {node.children.map((child) => (
            <TreeNode
              key={child.path}
              node={child}
              level={level + 1}
              expandedPaths={expandedPaths}
              onToggle={onToggle}
              onNavigate={onNavigate}
              currentPath={currentPath}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function FileManagerWindow({ windowId }: FileManagerWindowProps) {
  const [currentPath, setCurrentPath] = useState("/root");
  const [expandedPaths, setExpandedPaths] = useState<Set<string>>(
    new Set(["/", "/root"])
  );
  const [selectedFile, setSelectedFile] = useState<FileSystemNode | null>(null);

  const currentNode = getNodeByPath(currentPath);
  const parentPath = getParentPath(currentPath);

  const togglePath = (path: string) => {
    setExpandedPaths((prev) => {
      const next = new Set(prev);
      if (next.has(path)) {
        next.delete(path);
      } else {
        next.add(path);
      }
      return next;
    });
  };

  const navigateTo = (path: string) => {
    setCurrentPath(path);
    setSelectedFile(null);
    const parts = path.split("/").filter(Boolean);
    const pathsToExpand: string[] = ["/"];
    let accumulated = "";
    for (const part of parts) {
      accumulated += "/" + part;
      pathsToExpand.push(accumulated);
    }
    setExpandedPaths((prev) => {
      const next = new Set(prev);
      pathsToExpand.forEach((p) => next.add(p));
      return next;
    });
  };

  const handleFileClick = (node: FileSystemNode) => {
    if (node.type === "directory") {
      navigateTo(node.path);
    } else {
      setSelectedFile(node);
    }
  };

  const handleFileDoubleClick = (node: FileSystemNode) => {
    if (node.type === "directory") {
      navigateTo(node.path);
    }
  };

  return (
    <div className="h-full flex flex-col bg-window-bg" data-testid="filemanager-content">
      <div className="p-2 border-b border-border bg-window-header flex items-center gap-2">
        <Button
          size="icon"
          variant="ghost"
          onClick={() => navigateTo(parentPath)}
          disabled={currentPath === "/"}
          data-testid="button-fm-up"
        >
          <ArrowUp className="w-4 h-4" />
        </Button>
        <Button
          size="icon"
          variant="ghost"
          onClick={() => navigateTo("/root")}
          data-testid="button-fm-home"
        >
          <Home className="w-4 h-4" />
        </Button>
        <Button
          size="icon"
          variant="ghost"
          onClick={() => setSelectedFile(null)}
          data-testid="button-fm-refresh"
        >
          <RefreshCw className="w-4 h-4" />
        </Button>
        
        <div className="flex-1 px-3 py-1.5 bg-background/50 rounded-md font-mono text-sm border border-border/50">
          {currentPath}
        </div>
      </div>
      
      <div className="flex-1 flex overflow-hidden">
        <div className="w-48 border-r border-border bg-card/30 overflow-hidden">
          <ScrollArea className="h-full">
            <div className="py-2">
              <TreeNode
                node={fileSystem}
                level={0}
                expandedPaths={expandedPaths}
                onToggle={togglePath}
                onNavigate={navigateTo}
                currentPath={currentPath}
              />
            </div>
          </ScrollArea>
        </div>
        
        <div className="flex-1 flex flex-col overflow-hidden">
          <ScrollArea className="flex-1">
            <div className="p-3">
              {currentNode?.type === "directory" && currentNode.children ? (
                <div className="grid grid-cols-4 gap-3">
                  {currentNode.children.map((child) => {
                    const Icon = child.type === "directory" 
                      ? Folder 
                      : getFileIcon(child.name, false);
                    const isSelected = selectedFile?.path === child.path;
                    
                    return (
                      <div
                        key={child.path}
                        className={cn(
                          "flex flex-col items-center p-3 rounded-md cursor-pointer gap-2",
                          isSelected ? "bg-primary/20" : "hover:bg-muted/30"
                        )}
                        onClick={() => handleFileClick(child)}
                        onDoubleClick={() => handleFileDoubleClick(child)}
                        data-testid={`file-item-${child.name}`}
                      >
                        <Icon
                          className={cn(
                            "w-10 h-10",
                            child.type === "directory"
                              ? "text-terminal-yellow"
                              : "text-muted-foreground"
                          )}
                        />
                        <span className="text-xs text-center break-all line-clamp-2">
                          {child.name}
                        </span>
                      </div>
                    );
                  })}
                  {currentNode.children.length === 0 && (
                    <div className="col-span-4 text-center text-muted-foreground py-8">
                      Empty directory
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center text-muted-foreground py-8">
                  Unable to load directory contents
                </div>
              )}
            </div>
          </ScrollArea>
          
          {selectedFile && (
            <div className="h-24 border-t border-border bg-card/30 p-3">
              <div className="flex items-start gap-3">
                {(() => {
                  const Icon = getFileIcon(selectedFile.name, false);
                  return <Icon className="w-8 h-8 text-muted-foreground shrink-0" />;
                })()}
                <div className="flex-1 text-sm space-y-1">
                  <div className="font-medium">{selectedFile.name}</div>
                  <div className="text-muted-foreground text-xs space-y-0.5">
                    <div>Size: {selectedFile.size || "Unknown"}</div>
                    <div>Modified: {selectedFile.modified || "Unknown"}</div>
                    <div className="font-mono">{selectedFile.permissions || "-rw-r--r--"}</div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
