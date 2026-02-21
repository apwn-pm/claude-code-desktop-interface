"use client";

import React, { useState } from "react";
import type { UIMessage } from "@claude-code-desktop/types";
import { cn } from "@/lib/utils";

interface ChatMessageProps {
  message: UIMessage;
  isStreaming?: boolean;
}

export function ChatMessage({ message, isStreaming }: ChatMessageProps) {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === "user";

  // Format timestamp
  const formatTime = (timestamp: string) => {
    try {
      const date = new Date(timestamp);
      return date.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return "";
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error("Failed to copy:", error);
    }
  };

  // Simple markdown-like rendering for code blocks
  const renderContent = (content: string) => {
    const parts = content.split(/```[\w]*\n/);

    return parts.map((part, idx) => {
      if (idx === 0) {
        // Regular markdown text
        return (
          <div key={idx} className="whitespace-pre-wrap">
            {part.split("\n").map((line, lineIdx) => (
              <div key={lineIdx}>{renderLine(line)}</div>
            ))}
          </div>
        );
      }

      // Code block
      const codeLines = part.split("```")[0].split("\n");
      return (
        <div
          key={idx}
          className="bg-slate-900 rounded p-3 my-2 overflow-x-auto font-mono text-sm text-slate-100"
        >
          {codeLines.map((line, lineIdx) => (
            <div key={lineIdx}>{line}</div>
          ))}
        </div>
      );
    });
  };

  // Render inline formatting (bold, italic, inline code)
  const renderLine = (line: string) => {
    const parts = [];
    let lastIndex = 0;

    // Bold pattern
    const boldRegex = /\*\*(.+?)\*\*/g;
    let match;

    while ((match = boldRegex.exec(line)) !== null) {
      if (match.index > lastIndex) {
        parts.push(line.substring(lastIndex, match.index));
      }
      parts.push(
        <strong key={`bold-${match.index}`}>{match[1]}</strong>
      );
      lastIndex = boldRegex.lastIndex;
    }

    if (lastIndex < line.length) {
      parts.push(line.substring(lastIndex));
    }

    return parts.length > 0 ? parts : line;
  };

  return (
    <div
      className={cn(
        "flex gap-3 py-4 px-4 rounded-lg",
        isUser
          ? "bg-blue-50 dark:bg-blue-950"
          : "bg-slate-50 dark:bg-slate-900",
        message.error && "bg-red-50 dark:bg-red-950"
      )}
    >
      {/* Avatar/Icon */}
      <div
        className={cn(
          "flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-bold",
          isUser ? "bg-blue-500" : "bg-slate-600"
        )}
      >
        {isUser ? "U" : "A"}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        {/* Header with role and time */}
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">
            {isUser ? "You" : "Claude"}
          </span>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {formatTime(message.timestamp)}
            </span>
          </div>
        </div>

        {/* Message body */}
        {message.error ? (
          <div className="text-red-600 dark:text-red-400 text-sm">
            Error: {message.error}
          </div>
        ) : (
          <div className="text-slate-700 dark:text-slate-300 text-sm leading-relaxed">
            {renderContent(message.content)}
            {isStreaming && (
              <span className="inline-block ml-1 w-2 h-4 bg-slate-400 dark:bg-slate-500 animate-pulse" />
            )}
          </div>
        )}

        {/* Copy button */}
        {!message.error && message.content && (
          <div className="mt-2 flex justify-end">
            <button
              onClick={handleCopy}
              className="inline-flex items-center gap-1 px-2 py-1 text-xs rounded hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
              title="Copy message"
            >
              {copied ? (
                <>
                  <span>✓</span>
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <span>📋</span>
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
