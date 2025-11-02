import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronUp, ChevronDown, Terminal, CheckCircle2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

interface LogEntry {
  id: string;
  type: "info" | "error" | "success";
  message: string;
  timestamp: Date;
}

interface LogsPanelProps {
  logs: LogEntry[];
  isOpen?: boolean;
  onToggle?: () => void;
}

export const LogsPanel = ({ logs, isOpen = false, onToggle }: LogsPanelProps) => {
  const getIcon = (type: LogEntry["type"]) => {
    switch (type) {
      case "success":
        return <CheckCircle2 className="w-4 h-4 text-primary" />;
      case "error":
        return <XCircle className="w-4 h-4 text-destructive" />;
      default:
        return <Terminal className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  return (
    <motion.div
      initial={{ height: 0 }}
      animate={{ height: isOpen ? 240 : 40 }}
      transition={{ type: "spring", damping: 25 }}
      className="border-t border-border bg-[#0D0D0D]"
    >
      <div
        className="h-10 flex items-center justify-between px-4 cursor-pointer hover:bg-muted/50 transition-colors"
        onClick={onToggle}
      >
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm font-semibold">Output</span>
          {logs.length > 0 && (
            <span className="text-xs text-muted-foreground">
              ({logs.length} {logs.length === 1 ? "entry" : "entries"})
            </span>
          )}
        </div>
        <Button variant="ghost" size="icon" className="h-6 w-6">
          {isOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
        </Button>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="h-[200px]"
          >
            <ScrollArea className="h-full px-4 pb-4">
              {logs.length === 0 ? (
                <div className="text-sm text-gray-400 py-4">
                  No output yet. Compile your document to see results.
                </div>
              ) : (
                <div className="space-y-2">
                  {logs.map((log) => (
                    <motion.div
                      key={log.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className={cn(
                        "flex items-start gap-3 p-2 rounded-md font-mono text-xs bg-[#1A1A1A]",
                        log.type === "error" && "border-l-2 border-destructive",
                        log.type === "success" && "border-l-2 border-primary"
                      )}
                    >
                      {getIcon(log.type)}
                      <div className="flex-1 space-y-1">
                        <div className="text-gray-100">{log.message}</div>
                        <div className="text-gray-500 text-[10px]">
                          {formatTime(log.timestamp)}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
