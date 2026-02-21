"use client";

import React from "react";
import { useAppContext } from "@/hooks/useAppContext";

export function StatusBar() {
  const { selectedProject, selectedSession, connectionStatus, darkMode, setDarkMode } =
    useAppContext();

  const statusIcon =
    connectionStatus.status === "connected"
      ? "✓"
      : connectionStatus.status === "disconnected"
      ? "✗"
      : "●";

  const statusColor =
    connectionStatus.status === "connected"
      ? "text-green-500"
      : connectionStatus.status === "disconnected"
      ? "text-red-500"
      : "text-yellow-500";

  return (
    <div className="h-10 bg-card border-t border-border flex items-center px-4 text-xs text-muted-foreground gap-4">
      <div className="flex-1 flex gap-4">
        <span>
          Project:{" "}
          <span className="text-foreground">
            {selectedProject ? selectedProject.path.split("/").pop() : "None"}
          </span>
        </span>
        <span>
          Session:{" "}
          <span className="text-foreground">
            {selectedSession ? selectedSession.name : "None"}
          </span>
        </span>
      </div>

      <div className="flex items-center gap-2">
        <span className={statusColor}>{statusIcon}</span>
        <span>
          {connectionStatus.status === "connected"
            ? "Connected"
            : connectionStatus.status === "disconnected"
            ? "Disconnected"
            : "Connecting"}
        </span>
      </div>

      <button
        onClick={() => setDarkMode(!darkMode)}
        className="text-muted-foreground hover:text-foreground transition-colors"
        title={darkMode ? "Light mode" : "Dark mode"}
      >
        {darkMode ? "🌙" : "☀️"}
      </button>
    </div>
  );
}
