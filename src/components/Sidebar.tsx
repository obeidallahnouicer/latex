import { useState } from "react";
import { File, Folder, Plus, ChevronRight, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

interface FileNode {
  id: string;
  name: string;
  type: "file" | "folder";
  children?: FileNode[];
}

interface SidebarProps {
  files: FileNode[];
  activeFile?: string;
  onFileSelect: (fileId: string) => void;
  onNewFile: () => void;
}

const FileTreeItem = ({
  node,
  level = 0,
  isActive,
  onSelect,
}: {
  node: FileNode;
  level?: number;
  isActive: boolean;
  onSelect: () => void;
}) => {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <div>
      <motion.div
        whileHover={{ backgroundColor: "hsl(var(--muted))" }}
        className={cn(
          "flex items-center gap-2 px-2 py-1.5 rounded-md cursor-pointer transition-colors",
          isActive && "bg-muted text-primary font-medium"
        )}
        style={{ paddingLeft: `${level * 16 + 8}px` }}
        onClick={() => {
          if (node.type === "folder") {
            setIsOpen(!isOpen);
          } else {
            onSelect();
          }
        }}
      >
        {node.type === "folder" && (
          <span className="text-muted-foreground">
            {isOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </span>
        )}
        {node.type === "folder" ? (
          <Folder className="w-4 h-4 text-secondary" />
        ) : (
          <File className="w-4 h-4 text-muted-foreground" />
        )}
        <span className="text-sm flex-1 truncate">{node.name}</span>
      </motion.div>

      <AnimatePresence>
        {node.type === "folder" && isOpen && node.children && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            {node.children.map((child) => (
              <FileTreeItem
                key={child.id}
                node={child}
                level={level + 1}
                isActive={isActive}
                onSelect={onSelect}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export const Sidebar = ({ files, activeFile, onFileSelect, onNewFile }: SidebarProps) => {
  return (
    <motion.aside
      initial={{ x: -20, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ delay: 0.1 }}
      className="w-64 border-r border-border bg-sidebar flex flex-col"
    >
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-foreground">Files</h2>
          <Button
            variant="ghost"
            size="icon"
            onClick={onNewFile}
            className="h-8 w-8"
            title="New File"
          >
            <Plus className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-2">
        {files.map((file) => (
          <FileTreeItem
            key={file.id}
            node={file}
            isActive={activeFile === file.id}
            onSelect={() => onFileSelect(file.id)}
          />
        ))}
      </div>
    </motion.aside>
  );
};
