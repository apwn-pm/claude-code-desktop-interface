"use client";

import React, { useState } from "react";
import { useAppContext } from "@/hooks/useAppContext";
import { ChatInterface } from "@/components/chat/ChatInterface";
import { SessionSelector } from "@/components/chat/SessionSelector";

export const dynamic = "force-dynamic";

export default function ChatPage() {
  const {
    selectedProject,
    selectedSession,
    setSelectedSession,
    sessions,
    loadingSessions,
  } = useAppContext();

  const [error, setError] = useState<string | null>(null);

  const handleCreateSession = async (name: string) => {
    if (!selectedProject) {
      throw new Error("No project selected");
    }

    try {
      const response = await fetch(
        `http://localhost:3001/api/projects/${selectedProject.id}/sessions`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ name }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to create session");
      }

      const data = await response.json();
      const newSession = data.data;
      setSelectedSession(newSession);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to create session";
      setError(message);
      throw err;
    }
  };

  if (!selectedProject) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4">⚠️</div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-2">
            No Project Selected
          </h2>
          <p className="text-slate-600 dark:text-slate-400">
            Please select a project from the sidebar to start chatting
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-slate-50 dark:bg-slate-950">
      {/* Error banner */}
      {error && (
        <div className="bg-red-50 dark:bg-red-950 border-b border-red-200 dark:border-red-800 px-4 py-3">
          <div className="flex items-start gap-3">
            <div className="text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5">⚠️</div>
            <div>
              <p className="font-medium text-red-900 dark:text-red-100">Error</p>
              <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
              <button
                onClick={() => setError(null)}
                className="text-xs mt-2 text-red-600 dark:text-red-400 hover:underline"
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex-1 flex flex-col min-h-0">
        {/* Session selector */}
        <SessionSelector
          sessions={sessions}
          selectedSession={selectedSession}
          onSelectSession={setSelectedSession}
          onCreateSession={handleCreateSession}
          isLoading={loadingSessions}
        />

        {/* Chat interface */}
        {selectedSession ? (
          <ChatInterface
            projectId={selectedProject.id}
            sessionId={selectedSession.id}
            onError={setError}
          />
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-2">
                {sessions.length === 0
                  ? "Create a Session to Start"
                  : "Select a Session"}
              </h2>
              <p className="text-slate-600 dark:text-slate-400">
                {sessions.length === 0
                  ? "Create a new session to start chatting with Claude"
                  : "Choose a session from the list above to continue"}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
