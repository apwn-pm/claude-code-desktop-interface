"use client";

import React from "react";
import { useAppContext } from "@/hooks/useAppContext";
import { ProjectSelector } from "./ProjectSelector";
import { TabNavigation } from "./TabNavigation";
import { SessionHistory } from "./SessionHistory";
import { ThemeToggle } from "./ThemeToggle";
import { Button } from "@/components/ui/button";

export function Sidebar() {
  const { sidebarExpanded, setSidebarExpanded } = useAppContext();

  return (
    <div className="flex h-full flex-col bg-card border-r border-border transition-all duration-300">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        <h1 className={`font-bold text-lg text-foreground transition-all ${
          !sidebarExpanded && "hidden"
        }`}>
          Claude Code
        </h1>
        <div className="flex items-center gap-2">
          {sidebarExpanded && <ThemeToggle />}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSidebarExpanded(!sidebarExpanded)}
            className="h-8 w-8"
          >
            {sidebarExpanded ? "←" : "→"}
          </Button>
        </div>
      </div>

      {sidebarExpanded ? (
        <>
          {/* Project Selector */}
          <div className="px-4 py-3 border-b border-border">
            <ProjectSelector />
          </div>

          {/* Navigation */}
          <div className="px-4 py-3 border-b border-border">
            <p className="text-xs font-semibold text-muted-foreground mb-2">
              NAVIGATION
            </p>
            <TabNavigation />
          </div>

          {/* Session History */}
          <div className="flex-1 overflow-y-auto px-4 py-3">
            <p className="text-xs font-semibold text-muted-foreground mb-2">
              SESSIONS
            </p>
            <SessionHistory />
          </div>
        </>
      ) : (
        <div className="flex flex-col items-center justify-center flex-1 gap-4 py-4">
          <div className="text-2xl">💬</div>
          <div className="text-2xl">🔧</div>
          <div className="text-2xl">📊</div>
          <div className="text-2xl">📖</div>
        </div>
      )}
    </div>
  );
}
