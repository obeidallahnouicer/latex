import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, X, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface AiOrbProps {
  onPrompt?: (prompt: string) => void;
  isOpen?: boolean;
  onToggle?: () => void;
}

type OrbState = "idle" | "thinking" | "ready" | "error";

export const AiOrb = ({ onPrompt, isOpen = false, onToggle }: AiOrbProps) => {
  const [prompt, setPrompt] = useState("");
  const [state, setState] = useState<OrbState>("idle");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    
    setState("thinking");
    onPrompt?.(prompt);
    
    // Simulate response
    setTimeout(() => {
      setState("ready");
      setTimeout(() => setState("idle"), 2000);
    }, 1500);
    
    setPrompt("");
  };

  const orbVariants = {
    idle: {
      scale: 1,
      boxShadow: "0 0 20px rgba(158, 230, 196, 0.3)",
    },
    thinking: {
      scale: [1, 1.1, 1],
      boxShadow: [
        "0 0 20px rgba(158, 230, 196, 0.3)",
        "0 0 40px rgba(158, 230, 196, 0.6)",
        "0 0 20px rgba(158, 230, 196, 0.3)",
      ],
      transition: {
        duration: 1.5,
        repeat: Infinity,
      },
    },
    ready: {
      scale: 1.05,
      boxShadow: "0 0 30px rgba(158, 230, 196, 0.5)",
    },
    error: {
      scale: 1,
      boxShadow: "0 0 20px rgba(239, 68, 68, 0.5)",
    },
  };

  return (
    <>
      <motion.div
        className="fixed bottom-6 right-6 z-50"
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.5, type: "spring" }}
      >
        <motion.button
          variants={orbVariants}
          animate={state}
          className={cn(
            "w-14 h-14 rounded-full glass-orb flex items-center justify-center cursor-pointer transition-colors",
            "border-2 border-primary/30 hover:border-primary/60"
          )}
          onClick={onToggle}
          title="AI Assistant (Ctrl+Shift+A)"
        >
          <Sparkles className="w-6 h-6 text-primary" />
        </motion.button>
      </motion.div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            transition={{ type: "spring", damping: 20 }}
            className="fixed bottom-24 right-6 w-96 bg-[#1A1A1A] rounded-lg border border-border z-50 shadow-2xl"
          >
            <div className="p-4 border-b border-border flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-primary" />
                <h3 className="font-semibold">AI Assistant</h3>
              </div>
              <Button variant="ghost" size="icon" onClick={onToggle}>
                <X className="w-4 h-4" />
              </Button>
            </div>

            <div className="p-4 max-h-96 overflow-y-auto">
              <div className="space-y-4">
                <div className="text-sm text-muted-foreground">
                  <p className="mb-3">Ask me to:</p>
                  <ul className="space-y-2">
                    <li className="flex items-start gap-2">
                      <span className="text-primary">•</span>
                      <span>Complete or correct LaTeX syntax</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-secondary">•</span>
                      <span>Explain errors or suggest improvements</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-primary">•</span>
                      <span>Generate document structures</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="p-4 border-t border-border">
              <div className="flex gap-2">
                <Input
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Ask the AI..."
                  className="flex-1"
                  disabled={state === "thinking"}
                />
                <Button
                  type="submit"
                  size="icon"
                  disabled={!prompt.trim() || state === "thinking"}
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
