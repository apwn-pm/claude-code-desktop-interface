"use client";

import React, { useMemo } from "react";
import { MarkdownContent } from "@claude-code-desktop/types";
import { Button } from "@/components/ui/button";
import { Copy, Check } from "lucide-react";

interface MarkdownRendererProps {
  content: MarkdownContent;
  showFrontmatter?: boolean;
}

export function MarkdownRenderer({
  content,
  showFrontmatter = false,
}: MarkdownRendererProps) {
  const [copiedIndex, setCopiedIndex] = React.useState<number | null>(null);

  const copyCodeBlock = (code: string, index: number) => {
    navigator.clipboard.writeText(code);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const renderMarkdownContent = useMemo(() => {
    const lines = content.content.split("\n");
    const elements: React.ReactNode[] = [];
    let i = 0;
    let codeBlockIndex = 0;

    while (i < lines.length) {
      const line = lines[i];

      // Headings
      if (line.startsWith("# ")) {
        const title = line.replace(/^#+\s+/, "");
        const level = line.match(/^#+/)?.[0].length || 1;
        const className =
          level === 1
            ? "text-4xl font-bold mt-8 mb-4"
            : level === 2
            ? "text-3xl font-bold mt-6 mb-3"
            : level === 3
            ? "text-2xl font-bold mt-4 mb-2"
            : "text-xl font-bold mt-2 mb-1";
        elements.push(
          <div
            key={`h${level}-${i}`}
            className={`text-foreground ${className}`}
            id={title.toLowerCase().replace(/[^\w\s-]/g, "").replace(/\s+/g, "-")}
          >
            {title}
          </div>
        );
        i++;
        continue;
      }

      // Code blocks
      if (line.startsWith("```")) {
        const language = line.replace(/```/, "").trim() || "plaintext";
        const codeLines: string[] = [];
        i++;

        while (i < lines.length && !lines[i].startsWith("```")) {
          codeLines.push(lines[i]);
          i++;
        }

        const code = codeLines.join("\n");
        elements.push(
          <div
            key={`code-${codeBlockIndex}`}
            className="my-4 bg-slate-900 dark:bg-slate-950 rounded-lg overflow-hidden border border-slate-700"
          >
            <div className="flex items-center justify-between bg-slate-800 px-4 py-2 border-b border-slate-700">
              <span className="text-xs font-mono text-slate-400">
                {language}
              </span>
              <Button
                size="sm"
                variant="ghost"
                className="h-6 px-2"
                onClick={() => copyCodeBlock(code, codeBlockIndex)}
              >
                {copiedIndex === codeBlockIndex ? (
                  <Check className="h-4 w-4 text-green-500" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </Button>
            </div>
            <pre className="p-4 overflow-x-auto">
              <code className="text-sm font-mono text-slate-200">
                {code}
              </code>
            </pre>
          </div>
        );
        codeBlockIndex++;
        i++;
        continue;
      }

      // Lists
      if (line.match(/^\s*[-*+]\s/)) {
        const listItems: string[] = [];
        const isOrdered = false;

        while (
          i < lines.length &&
          lines[i].match(/^\s*[-*+]\s/)
        ) {
          const text = lines[i].replace(/^\s*[-*+]\s+/, "");
          listItems.push(text);
          i++;
        }

        elements.push(
          <ul
            key={`list-${i}`}
            className="list-disc list-inside mb-4 text-foreground"
          >
            {listItems.map((item, idx) => (
              <li key={idx} className="mb-1">
                {renderInlineMarkdown(item)}
              </li>
            ))}
          </ul>
        );
        continue;
      }

      // Blockquotes
      if (line.startsWith(">")) {
        const quoteLines: string[] = [];
        while (i < lines.length && lines[i].startsWith(">")) {
          quoteLines.push(lines[i].replace(/^\s*>\s*/, ""));
          i++;
        }

        elements.push(
          <blockquote
            key={`quote-${i}`}
            className="my-4 pl-4 border-l-4 border-blue-500 bg-blue-50 dark:bg-blue-950 text-foreground italic py-2 px-3 rounded"
          >
            {quoteLines.map((line, idx) => (
              <div key={idx}>{renderInlineMarkdown(line)}</div>
            ))}
          </blockquote>
        );
        continue;
      }

      // Horizontal rule
      if (line.match(/^\s*[-*_]{3,}\s*$/)) {
        elements.push(
          <hr
            key={`hr-${i}`}
            className="my-4 border-t border-border"
          />
        );
        i++;
        continue;
      }

      // Empty lines
      if (line.trim() === "") {
        i++;
        continue;
      }

      // Regular paragraphs
      const paragraphLines: string[] = [line];
      i++;
      while (
        i < lines.length &&
        lines[i].trim() !== "" &&
        !lines[i].startsWith("#") &&
        !lines[i].startsWith("```") &&
        !lines[i].match(/^\s*[-*+]\s/) &&
        !lines[i].startsWith(">")
      ) {
        paragraphLines.push(lines[i]);
        i++;
      }

      const paragraph = paragraphLines.join(" ");
      elements.push(
        <p
          key={`p-${i}`}
          className="mb-4 text-foreground leading-relaxed"
        >
          {renderInlineMarkdown(paragraph)}
        </p>
      );
    }

    return elements;
  }, [content.content, copiedIndex]);

  return (
    <div className="prose dark:prose-invert max-w-none">
      {/* Frontmatter */}
      {showFrontmatter && content.frontmatter && (
        <div className="mb-6 p-4 bg-slate-100 dark:bg-slate-900 rounded-lg border border-border">
          <h3 className="text-sm font-bold mb-3 text-foreground">
            Frontmatter
          </h3>
          <pre className="text-xs font-mono overflow-x-auto">
            <code className="text-muted-foreground">
              {JSON.stringify(content.frontmatter, null, 2)}
            </code>
          </pre>
        </div>
      )}

      {/* Main content */}
      <div className="text-foreground">{renderMarkdownContent}</div>

      {/* Table of contents */}
      {content.headings.length > 0 && (
        <div className="mt-8 pt-6 border-t">
          <h3 className="text-sm font-bold mb-3 text-muted-foreground">
            Table of Contents
          </h3>
          <nav className="text-sm space-y-2">
            {content.headings.map((heading) => (
              <a
                key={heading.id}
                href={`#${heading.id}`}
                className="block hover:text-blue-600 dark:hover:text-blue-400 text-muted-foreground hover:underline"
                style={{
                  marginLeft: `${(heading.level - 1) * 1}rem`,
                }}
              >
                {heading.title}
              </a>
            ))}
          </nav>
        </div>
      )}
    </div>
  );
}

/**
 * Render inline markdown (bold, italic, code, links)
 */
function renderInlineMarkdown(text: string): React.ReactNode {
  const parts: React.ReactNode[] = [];
  let currentIndex = 0;

  // Regex to match markdown formatting
  const regex = /(\*\*|__)(.*?)\1|(\*|_)(.*?)\3|`([^`]+)`|\[([^\]]+)\]\(([^)]+)\)/g;
  let match;

  while ((match = regex.exec(text)) !== null) {
    // Add text before match
    if (match.index > currentIndex) {
      parts.push(text.substring(currentIndex, match.index));
    }

    // Bold
    if (match[1] === "**" || match[1] === "__") {
      parts.push(
        <strong key={currentIndex} className="font-bold">
          {match[2]}
        </strong>
      );
    }
    // Italic
    else if (match[3] === "*" || match[3] === "_") {
      parts.push(
        <em key={currentIndex} className="italic">
          {match[4]}
        </em>
      );
    }
    // Inline code
    else if (match[5]) {
      parts.push(
        <code
          key={currentIndex}
          className="bg-slate-200 dark:bg-slate-800 px-1 rounded font-mono text-sm"
        >
          {match[5]}
        </code>
      );
    }
    // Links
    else if (match[6] && match[7]) {
      const isExternal = match[7].startsWith("http");
      parts.push(
        <a
          key={currentIndex}
          href={match[7]}
          target={isExternal ? "_blank" : undefined}
          rel={isExternal ? "noopener noreferrer" : undefined}
          className="text-blue-600 dark:text-blue-400 hover:underline"
        >
          {match[6]}
        </a>
      );
    }

    currentIndex = regex.lastIndex;
  }

  // Add remaining text
  if (currentIndex < text.length) {
    parts.push(text.substring(currentIndex));
  }

  return parts.length === 0 ? text : parts;
}
