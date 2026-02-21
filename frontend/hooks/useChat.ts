"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import type { ChatMessage, UIMessage } from "@claude-code-desktop/types";
import { streamFetch, StreamChunk } from "@/lib/stream-handler";

interface UseChatOptions {
  projectId: string;
  sessionId: string;
  onMessageAdded?: (message: UIMessage) => void;
}

export function useChat({ projectId, sessionId, onMessageAdded }: UseChatOptions) {
  const [messages, setMessages] = useState<UIMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  /**
   * Load message history from the session
   */
  const loadHistory = useCallback(async () => {
    if (!projectId || !sessionId) {
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      const response = await fetch(
        `http://localhost:3001/api/projects/${projectId}/sessions/${sessionId}/messages`
      );

      if (!response.ok) {
        throw new Error("Failed to load message history");
      }

      const data = await response.json();
      const chatMessages = (data.data || []) as ChatMessage[];

      // Convert to UIMessage format
      const uiMessages: UIMessage[] = chatMessages.map((msg) => ({
        ...msg,
        streaming: false,
      }));

      setMessages(uiMessages);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to load history";
      setError(message);
      console.error("Error loading message history:", err);
    } finally {
      setIsLoading(false);
    }
  }, [projectId, sessionId]);

  /**
   * Send a message to Claude and stream the response
   */
  const sendMessage = useCallback(
    async (content: string) => {
      if (!projectId || !sessionId || !content.trim()) {
        return;
      }

      try {
        setError(null);

        // Add user message
        const userMessage: UIMessage = {
          id: `msg-${Date.now()}`,
          sessionId,
          role: "user",
          content,
          timestamp: new Date().toISOString(),
          streaming: false,
        };

        setMessages((prev) => [...prev, userMessage]);
        onMessageAdded?.(userMessage);

        // Create assistant message placeholder
        const assistantMessageId = `msg-${Date.now() + 1}`;
        const assistantMessage: UIMessage = {
          id: assistantMessageId,
          sessionId,
          role: "assistant",
          content: "",
          timestamp: new Date().toISOString(),
          streaming: true,
        };

        setMessages((prev) => [...prev, assistantMessage]);

        // Stream response
        setIsLoading(true);
        abortControllerRef.current = new AbortController();

        const allMessages = [
          ...messages,
          userMessage,
          assistantMessage,
        ];

        const chatMessages = allMessages.map((m) => ({
          role: m.role,
          content: m.content,
        }));

        let fullResponse = "";

        await streamFetch({
          url: "http://localhost:3001/api/chat",
          method: "POST",
          body: JSON.stringify({
            projectId,
            sessionId,
            messages: chatMessages,
          }),
          signal: abortControllerRef.current.signal,
          onChunk: (chunk: StreamChunk) => {
            if (chunk.type === "content_block_delta" && chunk.delta?.text) {
              fullResponse += chunk.delta.text;

              // Update assistant message with streaming content
              setMessages((prev) => {
                const updated = [...prev];
                const lastIdx = updated.length - 1;
                if (lastIdx >= 0 && updated[lastIdx].id === assistantMessageId) {
                  updated[lastIdx] = {
                    ...updated[lastIdx],
                    content: fullResponse,
                    streaming: true,
                  };
                }
                return updated;
              });
            }
          },
          onComplete: () => {
            // Mark message as complete
            setMessages((prev) => {
              const updated = [...prev];
              const lastIdx = updated.length - 1;
              if (lastIdx >= 0 && updated[lastIdx].id === assistantMessageId) {
                updated[lastIdx] = {
                  ...updated[lastIdx],
                  streaming: false,
                };
              }
              return updated;
            });

            setIsLoading(false);
          },
          onError: (err: Error) => {
            setError(err.message);
            setMessages((prev) => {
              const updated = [...prev];
              const lastIdx = updated.length - 1;
              if (lastIdx >= 0 && updated[lastIdx].id === assistantMessageId) {
                updated[lastIdx] = {
                  ...updated[lastIdx],
                  error: err.message,
                  streaming: false,
                };
              }
              return updated;
            });
            setIsLoading(false);
          },
        });
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to send message";
        setError(message);
        setIsLoading(false);
        console.error("Error sending message:", err);
      }
    },
    [projectId, sessionId, messages, onMessageAdded]
  );

  /**
   * Clear all messages
   */
  const clearChat = useCallback(() => {
    setMessages([]);
    setError(null);
  }, []);

  /**
   * Cancel current streaming
   */
  const cancelStream = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      setIsLoading(false);
    }
  }, []);

  // Load history on mount or when projectId/sessionId changes
  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  return {
    messages,
    isLoading,
    error,
    sendMessage,
    loadHistory,
    clearChat,
    cancelStream,
  };
}
