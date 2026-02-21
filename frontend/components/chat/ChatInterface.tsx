"use client";

import React, { useEffect, useRef, useState } from "react";
import { useChat } from "@/hooks/useChat";
import { ChatMessage } from "./ChatMessage";
import { ChatInput } from "./ChatInput";
import { cn } from "@/lib/utils";

interface ChatInterfaceProps {
  projectId: string;
  sessionId: string;
  onError?: (error: string) => void;
}

export function ChatInterface({
  projectId,
  sessionId,
  onError,
}: ChatInterfaceProps) {
  const { messages, isLoading, error, sendMessage, clearChat } = useChat({
    projectId,
    sessionId,
  });

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const [isAutoScrolling, setIsAutoScrolling] = useState(true);

  // Auto-scroll to latest message
  useEffect(() => {
    if (isAutoScrolling && messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isAutoScrolling]);

  // Report errors to parent
  useEffect(() => {
    if (error) {
      onError?.(error);
    }
  }, [error, onError]);

  // Handle scroll to disable auto-scroll when user scrolls up
  const handleScroll = () => {
    if (messagesContainerRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = messagesContainerRef.current;
      const isAtBottom = scrollHeight - scrollTop - clientHeight < 50;
      setIsAutoScrolling(isAtBottom);
    }
  };

  if (!projectId || !sessionId) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <p className="text-slate-500 dark:text-slate-400">
            No project or session selected
          </p>
        </div>
      </div>
    );
  }

  const isEmpty = messages.length === 0;

  return (
    <div className="flex flex-col h-full bg-white dark:bg-slate-950">
      {/* Error banner */}
      {error && (
        <div className="bg-red-50 dark:bg-red-950 border-b border-red-200 dark:border-red-800 px-4 py-3">
          <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
        </div>
      )}

      {/* Messages container */}
      <div
        ref={messagesContainerRef}
        onScroll={handleScroll}
        className={cn(
          "flex-1 overflow-y-auto",
          "divide-y divide-slate-200 dark:divide-slate-800"
        )}
      >
        {isEmpty ? (
          <div className="h-full flex flex-col items-center justify-center gap-4 p-6">
            <div className="text-center">
              <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100 mb-2">
                Start a new conversation
              </h2>
              <p className="text-slate-600 dark:text-slate-400 mb-6">
                Chat with Claude about your project
              </p>

              <div className="space-y-2 text-left text-sm text-slate-600 dark:text-slate-400">
                <p className="font-semibold text-slate-900 dark:text-slate-100">
                  Try some examples:
                </p>
                <ul className="list-disc list-inside space-y-1">
                  <li>Explain what this code does</li>
                  <li>Help me fix this error</li>
                  <li>Write tests for this function</li>
                  <li>/help to see available commands</li>
                </ul>
              </div>
            </div>
          </div>
        ) : (
          <div className="p-4 space-y-4">
            {messages.map((message, idx) => (
              <ChatMessage
                key={message.id || idx}
                message={message}
                isStreaming={message.streaming}
              />
            ))}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Input area */}
      <div className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-4">
        {isLoading && !messages.some((m) => m.streaming) && (
          <div className="mb-3 flex items-center gap-2">
            <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
            <span className="text-sm text-slate-600 dark:text-slate-400">
              Loading...
            </span>
          </div>
        )}

        <ChatInput
          onSendMessage={sendMessage}
          isLoading={isLoading}
          placeholder="Type a message or /command..."
        />

        {/* Clear button */}
        {messages.length > 0 && (
          <button
            onClick={clearChat}
            disabled={isLoading}
            className="mt-2 text-xs text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Clear conversation
          </button>
        )}
      </div>
    </div>
  );
}
