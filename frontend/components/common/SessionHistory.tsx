"use client";

import React, { useState } from "react";
import { useAppContext } from "@/hooks/useAppContext";
import { apiClient } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";

export function SessionHistory() {
  const {
    selectedProject,
    sessions,
    selectedSession,
    setSelectedSession,
    loadingSessions,
    refreshSessions,
  } = useAppContext();

  const [creatingSession, setCreatingSession] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const handleCreateSession = async () => {
    if (!selectedProject) return;

    setCreatingSession(true);
    try {
      const timestamp = new Date().toLocaleString();
      const response = await apiClient.createSession(
        selectedProject.id,
        `Session ${timestamp}`
      );

      if (response.data) {
        setSelectedSession(response.data);
        await refreshSessions();
      }
    } catch (error) {
      console.error("Error creating session:", error);
    } finally {
      setCreatingSession(false);
    }
  };

  if (!selectedProject) {
    return (
      <Card className="p-4">
        <p className="text-xs text-muted-foreground">
          Select a project to view sessions
        </p>
      </Card>
    );
  }

  return (
    <Card className="p-4">
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="text-sm font-semibold text-foreground hover:text-primary transition-colors flex items-center gap-1"
          >
            <span>{collapsed ? "▶" : "▼"}</span>
            Sessions
          </button>
          <Button
            size="sm"
            variant="ghost"
            onClick={handleCreateSession}
            disabled={creatingSession || !selectedProject}
            className="text-xs h-6"
          >
            +
          </Button>
        </div>

        {!collapsed && (
          <ScrollArea className="h-48">
            <div className="space-y-2 pr-4">
              {loadingSessions && sessions.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                  Loading sessions...
                </p>
              ) : sessions.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                  No sessions yet
                </p>
              ) : (
                sessions.map((session) => (
                  <Button
                    key={session.id}
                    variant={
                      selectedSession?.id === session.id
                        ? "default"
                        : "outline"
                    }
                    size="sm"
                    onClick={() => setSelectedSession(session)}
                    className="w-full justify-start text-left text-xs"
                  >
                    <div className="truncate flex-1">
                      <div className="font-medium truncate">
                        {session.name}
                      </div>
                      <div className="text-xs opacity-70">
                        {new Date(session.updatedAt).toLocaleDateString()}
                      </div>
                    </div>
                  </Button>
                ))
              )}
            </div>
          </ScrollArea>
        )}
      </div>
    </Card>
  );
}
