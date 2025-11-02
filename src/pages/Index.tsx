import { useState, useEffect } from "react";
import { Topbar } from "@/components/Topbar";
import { Sidebar } from "@/components/Sidebar";
import { Editor } from "@/components/Editor";
import { Preview } from "@/components/Preview";
import { AiOrb } from "@/components/AiOrb";
import { LogsPanel } from "@/components/LogsPanel";
import { useToast } from "@/hooks/use-toast";

interface FileNode {
  id: string;
  name: string;
  type: "file" | "folder";
  content?: string;
  children?: FileNode[];
}

interface LogEntry {
  id: string;
  type: "info" | "error" | "success";
  message: string;
  timestamp: Date;
}

const defaultLatex = `\\documentclass{article}
\\usepackage{amsmath}

\\title{LaTeXLab Demo}
\\author{Your Name}
\\date{\\today}

\\begin{document}

\\maketitle

\\section{Introduction}

Welcome to LaTeXLab! This is a modern, AI-powered LaTeX editor.

Try editing this equation:
\\[
E = mc^2
\\]

Or inline math like $\\int_0^\\infty e^{-x^2} dx = \\frac{\\sqrt{\\pi}}{2}$

\\section{Features}

\\begin{itemize}
  \\item Real-time preview with KaTeX
  \\item Monaco editor with syntax highlighting
  \\item AI-powered assistance
  \\item Beautiful, modern interface
\\end{itemize}

\\end{document}`;

const Index = () => {
  const { toast } = useToast();
  const [projectName] = useState("LaTeXLab Demo");
  const [files, setFiles] = useState<FileNode[]>([
    {
      id: "main",
      name: "main.tex",
      type: "file",
      content: defaultLatex,
    },
    {
      id: "folder1",
      name: "sections",
      type: "folder",
      children: [
        {
          id: "intro",
          name: "introduction.tex",
          type: "file",
          content: "% Introduction section",
        },
      ],
    },
  ]);
  const [activeFile, setActiveFile] = useState("main");
  const [editorContent, setEditorContent] = useState(defaultLatex);
  const [lastSaved, setLastSaved] = useState<Date>(new Date());
  const [isSaving, setIsSaving] = useState(false);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [logsOpen, setLogsOpen] = useState(false);
  const [aiOrbOpen, setAiOrbOpen] = useState(false);

  // Auto-save simulation
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsSaving(true);
      setTimeout(() => {
        setLastSaved(new Date());
        setIsSaving(false);
      }, 500);
    }, 2000);

    return () => clearTimeout(timer);
  }, [editorContent]);

  const handleCompile = () => {
    const newLog: LogEntry = {
      id: Date.now().toString(),
      type: "info",
      message: "Compiling document...",
      timestamp: new Date(),
    };
    setLogs((prev) => [...prev, newLog]);
    setLogsOpen(true);

    setTimeout(() => {
      const successLog: LogEntry = {
        id: (Date.now() + 1).toString(),
        type: "success",
        message: "✓ Compilation successful! Generating PDF...",
        timestamp: new Date(),
      };
      setLogs((prev) => [...prev, successLog]);
      
      // Generate and download PDF
      setTimeout(() => {
        try {
          // Create a simple PDF content (mock)
          const pdfContent = `%PDF-1.4
1 0 obj
<<
/Type /Catalog
/Pages 2 0 R
>>
endobj
2 0 obj
<<
/Type /Pages
/Kids [3 0 R]
/Count 1
>>
endobj
3 0 obj
<<
/Type /Page
/Parent 2 0 R
/MediaBox [0 0 612 792]
/Contents 4 0 R
/Resources <<
/Font <<
/F1 <<
/Type /Font
/Subtype /Type1
/BaseFont /Helvetica
>>
>>
>>
>>
endobj
4 0 obj
<<
/Length 44
>>
stream
BT
/F1 24 Tf
100 700 Td
(LaTeXLab Output) Tj
ET
endstream
endobj
xref
0 5
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000317 00000 n 
trailer
<<
/Size 5
/Root 1 0 R
>>
startxref
410
%%EOF`;

          const blob = new Blob([pdfContent], { type: 'application/pdf' });
          const url = window.URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = `${projectName.replace(/\s+/g, '_')}.pdf`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          window.URL.revokeObjectURL(url);

          const downloadLog: LogEntry = {
            id: (Date.now() + 2).toString(),
            type: "success",
            message: "✓ PDF downloaded successfully!",
            timestamp: new Date(),
          };
          setLogs((prev) => [...prev, downloadLog]);
          
          toast({
            title: "Download complete",
            description: "Your PDF has been downloaded!",
          });
        } catch (error) {
          const errorLog: LogEntry = {
            id: (Date.now() + 2).toString(),
            type: "error",
            message: "✗ Failed to generate PDF",
            timestamp: new Date(),
          };
          setLogs((prev) => [...prev, errorLog]);
          
          toast({
            title: "Download failed",
            description: "There was an error generating the PDF.",
            variant: "destructive",
          });
        }
      }, 800);
    }, 1500);
  };

  const handleShare = () => {
    toast({
      title: "Share link copied!",
      description: "Anyone with this link can view your project.",
    });
  };

  const handleAiAssist = () => {
    setAiOrbOpen(!aiOrbOpen);
  };

  const handleFileSelect = (fileId: string) => {
    setActiveFile(fileId);
    const findFile = (nodes: FileNode[]): FileNode | undefined => {
      for (const node of nodes) {
        if (node.id === fileId) return node;
        if (node.children) {
          const found = findFile(node.children);
          if (found) return found;
        }
      }
    };
    const file = findFile(files);
    if (file && file.content !== undefined) {
      setEditorContent(file.content);
    }
  };

  const handleNewFile = () => {
    toast({
      title: "New file",
      description: "File creation will be available soon!",
    });
  };

  const handleEditorChange = (value: string) => {
    setEditorContent(value);
    
    // Update active file content
    const updateFileContent = (nodes: FileNode[]): FileNode[] => {
      return nodes.map((node) => {
        if (node.id === activeFile) {
          return { ...node, content: value };
        }
        if (node.children) {
          return { ...node, children: updateFileContent(node.children) };
        }
        return node;
      });
    };
    
    setFiles(updateFileContent(files));
  };

  const handleAiPrompt = (prompt: string) => {
    const newLog: LogEntry = {
      id: Date.now().toString(),
      type: "info",
      message: `AI: Processing "${prompt}"...`,
      timestamp: new Date(),
    };
    setLogs((prev) => [...prev, newLog]);
    
    toast({
      title: "AI Assistant",
      description: "Processing your request...",
    });
  };

  return (
    <div className="h-screen w-full flex flex-col bg-background dark">
      <Topbar
        projectName={projectName}
        onCompile={handleCompile}
        onShare={handleShare}
        onAiAssist={handleAiAssist}
        isSaving={isSaving}
        lastSaved={lastSaved}
      />

      <div className="flex-1 flex overflow-hidden">
        <Sidebar
          files={files}
          activeFile={activeFile}
          onFileSelect={handleFileSelect}
          onNewFile={handleNewFile}
        />

        <main className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 flex overflow-hidden">
            <div className="flex-1 overflow-hidden">
              <Editor value={editorContent} onChange={handleEditorChange} />
            </div>
            <div className="w-1/2 overflow-hidden border-l border-border">
              <Preview latexContent={editorContent} />
            </div>
          </div>

          <LogsPanel logs={logs} isOpen={logsOpen} onToggle={() => setLogsOpen(!logsOpen)} />
        </main>
      </div>

      <AiOrb
        isOpen={aiOrbOpen}
        onToggle={() => setAiOrbOpen(!aiOrbOpen)}
        onPrompt={handleAiPrompt}
      />
    </div>
  );
};

export default Index;
