"use client";

import React, { useState } from "react";
import type { Session } from "@claude-code-desktop/types";
import { cn } from "@/lib/utils";

interface SessionSelectorProps {
  sessions: Session[];
  selectedSession: Session | null;
  onSelectSession: (session: Session) => void;
  onCreateSession: (name: string) => Promise<void>;
  isLoading?: boolean;
}

export function SessionSelector({
  sessions,
  selectedSession,
  onSelectSession,
  onCreateSession,
  isLoading = false,
}: SessionSelectorProps) {
  const [isCreating, setIsCreating] = useState(false);
  const [newSessionName, setNewSessionName] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleCreateSession = async () => {
    const trimmed = newSessionName.trim();
    if (!trimmed) {
      setError("Session name is required");
      return;
    }

    try {
      setError(null);
      await onCreateSession(trimmed);
      setNewSessionName("");
      setIsCreating(false);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to create session";
      setError(message);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleCreateSession();
    } else if (e.key === "Escape") {
      setIsCreating(false);
      setNewSessionName("");
      setError(null);
    }
  };

  // Sort sessions by last accessed
  const sortedSessions = [...sessions].sort(
    (a, b) =>
      new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );

  return (
    <div className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700">
      <div className="p-4 space-y-3">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Sessions
          </h3>
          <button
            onClick={() => setIsCreating(!isCreating)}
            disabled={isLoading}
            className={cn(
              "inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium transition-colors",
              "border border-slate-300 dark:border-slate-600",
              isLoading
                ? "opacity-50 cursor-not-allowed"
                : "hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300"
            )}
            title="Create new session"
          >
            <span>+</span>
            <span>New</span>
          </button>
        </div>

        {/* Create session input */}
        {isCreating && (
          <div className="space-y-2">
            <input
              autoFocus
              type="text"
              value={newSessionName}
              onChange={(e) => setNewSessionName(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Session name..."
              className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-600 rounded bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder-slate-500 dark:placeholder-slate-400 outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-600"
            />
            {error && (
              <p className="text-xs text-red-600 dark:text-red-400">{error}</p>
            )}
            <div className="flex gap-2">
              <button
                onClick={handleCreateSession}
                disabled={!newSessionName.trim() || isLoading}
                className="flex-1 px-3 py-2 text-xs font-medium bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Create
              </button>
              <button
                onClick={() => {
                  setIsCreating(false);
                  setNewSessionName("");
                  setError(null);
                }}
                className="flex-1 px-3 py-2 text-xs font-medium border border-slate-300 dark:border-slate-600 rounded hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Sessions list */}
        {sortedSessions.length > 0 ? (
          <div className="space-y-1 max-h-48 overflow-y-auto">
            {sortedSessions.map((session) => (
              <button
                key={session.id}
                onClick={() => onSelectSession(session)}
                className={cn(
                  "w-full text-left px-3 py-2 rounded text-sm transition-colors truncate flex items-center justify-between",
                  selectedSession?.id === session.id
                    ? "bg-blue-100 dark:bg-blue-900 text-blue-900 dark:text-blue-100 font-medium"
                    : "hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300"
                )}
              >
                <span className="truncate">{session.name}</span>
                {selectedSession?.id === session.id && (
                  <span className="w-4 h-4 flex-shrink-0 ml-2">✓</span>
                )}
              </button>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-500 dark:text-slate-400 text-center py-2">
            {isLoading ? "Loading sessions..." : "No sessions yet"}
          </p>
        )}
      </div>
    </div>
  );
}
