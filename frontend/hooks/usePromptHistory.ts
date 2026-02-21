"use client";

import { useState, useEffect, useCallback } from "react";
import type { WorkflowPrompt } from "@claude-code-desktop/types";

const STORAGE_KEY = "workflow-prompt-history";
const MAX_HISTORY = 20;

export function usePromptHistory() {
  const [history, setHistory] = useState<WorkflowPrompt[]>([]);
  const [loading, setLoading] = useState(true);

  // Load history from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as WorkflowPrompt[];
        setHistory(parsed);
      }
    } catch (error) {
      console.error("Failed to load prompt history:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Save history to localStorage
  const saveToStorage = useCallback((prompts: WorkflowPrompt[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prompts));
    } catch (error) {
      console.error("Failed to save prompt history:", error);
    }
  }, []);

  // Add prompt to history
  const addPrompt = useCallback(
    (content: string, enhanced?: string, plan?: string) => {
      const newPrompt: WorkflowPrompt = {
        id: Date.now().toString(),
        content,
        createdAt: new Date().toISOString(),
        enhanced,
        plan,
      };

      const updated = [newPrompt, ...history].slice(0, MAX_HISTORY);
      setHistory(updated);
      saveToStorage(updated);
      return newPrompt;
    },
    [history, saveToStorage]
  );

  // Get prompt by ID
  const getPrompt = useCallback(
    (id: string): WorkflowPrompt | undefined => {
      return history.find((p) => p.id === id);
    },
    [history]
  );

  // Delete prompt
  const deletePrompt = useCallback(
    (id: string) => {
      const updated = history.filter((p) => p.id !== id);
      setHistory(updated);
      saveToStorage(updated);
    },
    [history, saveToStorage]
  );

  // Search prompts
  const searchPrompts = useCallback(
    (query: string): WorkflowPrompt[] => {
      if (!query) return history;

      const lowerQuery = query.toLowerCase();
      return history.filter(
        (p) =>
          p.content.toLowerCase().includes(lowerQuery) ||
          p.enhanced?.toLowerCase().includes(lowerQuery)
      );
    },
    [history]
  );

  // Clear all history
  const clearHistory = useCallback(() => {
    setHistory([]);
    saveToStorage([]);
  }, [saveToStorage]);

  // Update prompt
  const updatePrompt = useCallback(
    (id: string, updated: Partial<WorkflowPrompt>) => {
      const newHistory = history.map((p) =>
        p.id === id ? { ...p, ...updated } : p
      );
      setHistory(newHistory);
      saveToStorage(newHistory);
    },
    [history, saveToStorage]
  );

  return {
    history,
    loading,
    addPrompt,
    getPrompt,
    deletePrompt,
    searchPrompts,
    clearHistory,
    updatePrompt,
  };
}
