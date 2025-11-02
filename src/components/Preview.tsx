import { useEffect, useState, useMemo } from "react";
import { motion } from "framer-motion";
import { BlockMath, InlineMath } from "react-katex";
import "katex/dist/katex.min.css";
import { Eye, AlertCircle } from "lucide-react";

interface PreviewProps {
  latexContent: string;
}

interface ParsedElement {
  type: "text" | "block-math" | "inline-math" | "section" | "subsection" | "title" | "author" | "date" | "item";
  content: string;
  key: string;
}

const parseLatexDocument = (content: string): ParsedElement[] => {
  const elements: ParsedElement[] = [];
  let key = 0;

  // Extract document body (between \begin{document} and \end{document})
  const documentMatch = content.match(/\\begin\{document\}([\s\S]*?)\\end\{document\}/);
  const documentBody = documentMatch ? documentMatch[1] : content;

  // Extract title, author, date from preamble
  const titleMatch = content.match(/\\title\{([^}]+)\}/);
  const authorMatch = content.match(/\\author\{([^}]+)\}/);
  const dateMatch = content.match(/\\date\{([^}]+)\}/);

  if (titleMatch) {
    elements.push({ type: "title", content: titleMatch[1], key: `title-${key++}` });
  }
  if (authorMatch) {
    elements.push({ type: "author", content: authorMatch[1], key: `author-${key++}` });
  }
  if (dateMatch) {
    elements.push({ type: "date", content: dateMatch[1], key: `date-${key++}` });
  }

  // Split into lines and process
  const lines = documentBody.split("\n");
  let inMathMode = false;
  let mathBuffer = "";
  let inItemize = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();

    // Skip empty lines and comments
    if (!line || line.startsWith("%")) continue;

    // Handle display math modes
    if (line.includes("\\[") || line.includes("\\begin{equation")) {
      inMathMode = true;
      mathBuffer = "";
      continue;
    }

    if (line.includes("\\]") || line.includes("\\end{equation")) {
      inMathMode = false;
      if (mathBuffer.trim()) {
        elements.push({ type: "block-math", content: mathBuffer.trim(), key: `math-${key++}` });
      }
      mathBuffer = "";
      continue;
    }

    if (inMathMode) {
      mathBuffer += line + " ";
      continue;
    }

    // Handle sections
    const sectionMatch = line.match(/\\section\{([^}]+)\}/);
    if (sectionMatch) {
      elements.push({ type: "section", content: sectionMatch[1], key: `section-${key++}` });
      continue;
    }

    const subsectionMatch = line.match(/\\subsection\{([^}]+)\}/);
    if (subsectionMatch) {
      elements.push({ type: "subsection", content: subsectionMatch[1], key: `subsection-${key++}` });
      continue;
    }

    // Handle itemize
    if (line.includes("\\begin{itemize}")) {
      inItemize = true;
      continue;
    }
    if (line.includes("\\end{itemize}")) {
      inItemize = false;
      continue;
    }

    // Handle items
    const itemMatch = line.match(/\\item\s+(.+)/);
    if (itemMatch && inItemize) {
      elements.push({ type: "item", content: itemMatch[1], key: `item-${key++}` });
      continue;
    }

    // Handle maketitle
    if (line.includes("\\maketitle")) {
      continue; // Already handled title/author/date above
    }

    // Handle regular text with inline math
    if (line && !line.startsWith("\\")) {
      // Check for inline math
      if (line.includes("$")) {
        const parts = line.split(/(\$[^$]+\$)/g);
        parts.forEach((part) => {
          if (part.startsWith("$") && part.endsWith("$")) {
            const math = part.slice(1, -1);
            elements.push({ type: "inline-math", content: math, key: `inline-${key++}` });
          } else if (part.trim()) {
            elements.push({ type: "text", content: part, key: `text-${key++}` });
          }
        });
      } else {
        elements.push({ type: "text", content: line, key: `text-${key++}` });
      }
    }
  }

  return elements;
};

const RenderElement = ({ element }: { element: ParsedElement }) => {
  try {
    switch (element.type) {
      case "title":
        return (
          <h1 className="text-3xl font-bold text-center mb-2 text-gray-100">
            {element.content}
          </h1>
        );
      case "author":
        return (
          <p className="text-center text-gray-400 mb-1">
            {element.content}
          </p>
        );
      case "date":
        return (
          <p className="text-center text-gray-400 mb-6">
            {element.content}
          </p>
        );
      case "section":
        return (
          <h2 className="text-2xl font-bold mt-6 mb-3 text-gray-100">
            {element.content}
          </h2>
        );
      case "subsection":
        return (
          <h3 className="text-xl font-semibold mt-4 mb-2 text-gray-200">
            {element.content}
          </h3>
        );
      case "block-math":
        return (
          <div className="my-6 overflow-x-auto">
            <BlockMath math={element.content} />
          </div>
        );
      case "inline-math":
        return <InlineMath math={element.content} />;
      case "item":
        return (
          <li className="ml-6 mb-2 text-gray-200">
            {element.content.includes("$") ? (
              element.content.split(/(\$[^$]+\$)/g).map((part, i) => {
                if (part.startsWith("$") && part.endsWith("$")) {
                  return <InlineMath key={i} math={part.slice(1, -1)} />;
                }
                return <span key={i}>{part}</span>;
              })
            ) : (
              element.content
            )}
          </li>
        );
      case "text":
        return <p className="mb-3 text-gray-200">{element.content}</p>;
      default:
        return null;
    }
  } catch (error) {
    return (
      <div className="text-destructive text-sm p-2 bg-destructive/10 rounded my-2 flex items-start gap-2">
        <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
        <span>Error rendering: {element.content.substring(0, 50)}...</span>
      </div>
    );
  }
};

export const Preview = ({ latexContent }: PreviewProps) => {
  const [error, setError] = useState<string | null>(null);

  const parsedElements = useMemo(() => {
    try {
      setError(null);
      return parseLatexDocument(latexContent);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to parse LaTeX");
      return [];
    }
  }, [latexContent]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.3 }}
      className="h-full w-full overflow-y-auto bg-[#1A1A1A]"
    >
      <div className="h-full">
        <div className="border-b border-border px-4 py-3 flex items-center gap-2 bg-[#111111]">
          <Eye className="w-4 h-4 text-muted-foreground" />
          <h3 className="text-sm font-semibold text-gray-100">Live Preview</h3>
        </div>

        <div className="p-8 max-w-4xl mx-auto">
          {error && (
            <div className="mb-4 p-4 bg-destructive/10 border border-destructive/20 rounded-lg flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-destructive mb-1">Parse Error</p>
                <p className="text-sm text-gray-300">{error}</p>
              </div>
            </div>
          )}

          {parsedElements.length > 0 ? (
            <div className="space-y-2">
              {parsedElements.map((element) => (
                <RenderElement key={element.key} element={element} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Eye className="w-12 h-12 text-gray-600 mx-auto mb-3" />
              <p className="text-gray-400 text-sm">
                Start typing LaTeX to see a live preview...
              </p>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};
