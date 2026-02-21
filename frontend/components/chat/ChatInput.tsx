"use client";

import React, { useState, useRef, useEffect } from "react";
import { getCommandSuggestions } from "@/lib/command-parser";
import { cn } from "@/lib/utils";

interface ChatInputProps {
  onSendMessage: (message: string) => void;
  isLoading?: boolean;
  placeholder?: string;
}

export function ChatInput({
  onSendMessage,
  isLoading = false,
  placeholder = "Type a message or /command...",
}: ChatInputProps) {
  const [value, setValue] = useState("");
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Update suggestions as user types
  useEffect(() => {
    if (value.startsWith("/")) {
      const sug = getCommandSuggestions(value.split(" ")[0]);
      setSuggestions(sug);
      setShowSuggestions(sug.length > 0);
    } else {
      setShowSuggestions(false);
      setSuggestions([]);
    }
  }, [value]);

  // Handle key press
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Enter to send (Shift+Enter for newline)
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }

    // Tab to autocomplete command
    if (e.key === "Tab" && showSuggestions && suggestions.length > 0) {
      e.preventDefault();
      const command = suggestions[0];
      const parts = value.split(" ");
      parts[0] = `/${command}`;
      setValue(parts.join(" "));
      setShowSuggestions(false);
    }

    // Escape to close suggestions
    if (e.key === "Escape") {
      setShowSuggestions(false);
    }
  };

  const handleSendMessage = () => {
    const trimmed = value.trim();
    if (trimmed && !isLoading) {
      onSendMessage(trimmed);
      setValue("");
      setShowSuggestions(false);

      // Reset textarea height
      if (textareaRef.current) {
        textareaRef.current.style.height = "auto";
      }
    }
  };

  // Auto-expand textarea
  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setValue(e.target.value);

    // Auto-expand height
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      const newHeight = Math.min(textareaRef.current.scrollHeight, 200);
      textareaRef.current.style.height = `${newHeight}px`;
    }
  };

  const selectSuggestion = (command: string) => {
    const parts = value.split(" ");
    parts[0] = `/${command}`;
    setValue(parts.join(" "));
    setShowSuggestions(false);
    textareaRef.current?.focus();
  };

  return (
    <div className="relative">
      <div className="border border-slate-300 dark:border-slate-600 rounded-lg overflow-hidden bg-white dark:bg-slate-800 shadow-sm">
        {/* Suggestions dropdown */}
        {showSuggestions && suggestions.length > 0 && (
          <div className="border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-700">
            <div className="p-2 space-y-1">
              {suggestions.map((command) => (
                <button
                  key={command}
                  onClick={() => selectSuggestion(command)}
                  className="w-full text-left px-3 py-2 rounded hover:bg-blue-100 dark:hover:bg-slate-600 text-sm font-mono text-slate-700 dark:text-slate-300 transition-colors"
                >
                  /{command}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input area */}
        <div className="flex gap-2 p-3">
          <textarea
            ref={textareaRef}
            value={value}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            disabled={isLoading}
            placeholder={placeholder}
            className={cn(
              "flex-1 resize-none border-0 outline-none bg-transparent text-slate-900 dark:text-slate-100 placeholder-slate-500 dark:placeholder-slate-400 text-sm",
              "min-h-12 max-h-48 p-0",
              isLoading && "opacity-50 cursor-not-allowed"
            )}
            rows={1}
          />

          <button
            onClick={handleSendMessage}
            disabled={isLoading || !value.trim()}
            className={cn(
              "flex-shrink-0 w-10 h-10 flex items-center justify-center rounded-md transition-colors text-lg",
              "border border-slate-300 dark:border-slate-600",
              isLoading || !value.trim()
                ? "bg-slate-100 dark:bg-slate-700 text-slate-400 dark:text-slate-500 cursor-not-allowed"
                : "bg-blue-500 text-white hover:bg-blue-600 active:bg-blue-700"
            )}
            title="Send message (Enter) or cancel (Escape)"
          >
            ➤
          </button>
        </div>

        {/* Character count */}
        {value.length > 0 && (
          <div className="px-3 py-1 text-xs text-slate-500 dark:text-slate-400 border-t border-slate-200 dark:border-slate-700">
            {value.length} characters
          </div>
        )}

        {/* Help text */}
        <div className="px-3 py-2 text-xs text-slate-500 dark:text-slate-400 border-t border-slate-200 dark:border-slate-700 space-y-1">
          <div>Enter to send • Shift+Enter for newline • Tab to autocomplete</div>
        </div>
      </div>
    </div>
  );
}
