import { Button } from "@/components/ui/button";
import { Play, Share2, Save, Undo2, Redo2, Sparkles, LayoutDashboard } from "lucide-react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

interface TopbarProps {
  projectName: string;
  onCompile: () => void;
  onShare: () => void;
  onAiAssist: () => void;
  isSaving?: boolean;
  lastSaved?: Date;
}

export const Topbar = ({
  projectName,
  onCompile,
  onShare,
  onAiAssist,
  isSaving = false,
  lastSaved,
}: TopbarProps) => {
  const navigate = useNavigate();
  
  const formatLastSaved = (date?: Date) => {
    if (!date) return "Not saved";
    const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
    if (seconds < 60) return "Saved just now";
    if (seconds < 3600) return `Saved ${Math.floor(seconds / 60)}m ago`;
    return `Saved ${Math.floor(seconds / 3600)}h ago`;
  };

  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="h-14 border-b border-border bg-topbar flex items-center justify-between px-4 gap-4"
    >
      <div className="flex items-center gap-4">
        <h1 className="text-lg font-semibold text-foreground">{projectName}</h1>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          {isSaving ? (
            <span className="flex items-center gap-1">
              <Save className="w-3 h-3 animate-pulse" />
              Saving...
            </span>
          ) : (
            <span className="flex items-center gap-1">
              <Save className="w-3 h-3" />
              {formatLastSaved(lastSaved)}
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="icon"
          title="Dashboard"
          onClick={() => navigate("/dashboard")}
        >
          <LayoutDashboard className="w-4 h-4" />
        </Button>
        
        <div className="w-px h-6 bg-border mx-1" />
        
        <Button variant="ghost" size="icon" title="Undo">
          <Undo2 className="w-4 h-4" />
        </Button>
        <Button variant="ghost" size="icon" title="Redo">
          <Redo2 className="w-4 h-4" />
        </Button>
        
        <div className="w-px h-6 bg-border mx-2" />
        
        <Button
          variant="outline"
          size="sm"
          onClick={onAiAssist}
          className="gap-2"
        >
          <Sparkles className="w-4 h-4 text-primary" />
          AI Assist
        </Button>
        
        <Button
          variant="outline"
          size="sm"
          onClick={onShare}
          className="gap-2"
        >
          <Share2 className="w-4 h-4" />
          Share
        </Button>
        
        <Button
          size="sm"
          onClick={onCompile}
          className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
        >
          <Play className="w-4 h-4" />
          Compile
        </Button>
      </div>
    </motion.header>
  );
};
