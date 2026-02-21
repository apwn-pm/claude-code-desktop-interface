"use client";

import React, { createContext, useState, useCallback, useEffect } from "react";
import type { Project, Session } from "@claude-code-desktop/types";
import { OfflineBanner } from "@/components/common/OfflineBanner";
import { useConnectionStatus } from "@/hooks/useConnectionStatus";
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";
import { logger } from "@/lib/logger";
import { apiClient } from "@/lib/api-client";

export interface ConnectionStatus {
  status: "connected" | "disconnected" | "connecting";
  lastChecked: Date;
}

export interface AppContextType {
  // Projects
  projects: Project[];
  selectedProject: Project | null;
  setSelectedProject: (project: Project | null) => void;
  loadingProjects: boolean;

  // Sessions
  sessions: Session[];
  selectedSession: Session | null;
  setSelectedSession: (session: Session | null) => void;
  loadingSessions: boolean;

  // UI State
  sidebarExpanded: boolean;
  setSidebarExpanded: (expanded: boolean) => void;
  darkMode: boolean;
  setDarkMode: (dark: boolean) => void;

  // Connection
  connectionStatus: ConnectionStatus;
  setConnectionStatus: (status: ConnectionStatus) => void;

  // Actions
  refreshProjects: () => Promise<void>;
  refreshSessions: () => Promise<void>;
}

export const AppContext = createContext<AppContextType | undefined>(undefined);

// Inner component that uses hooks requiring AppContext
function AppContent({ children }: { children: React.ReactNode }) {
  useConnectionStatus();
  useKeyboardShortcuts();

  return <>{children}</>;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [loadingProjects, setLoadingProjects] = useState(false);

  const [sessions, setSessions] = useState<Session[]>([]);
  const [selectedSession, setSelectedSession] = useState<Session | null>(null);
  const [loadingSessions, setLoadingSessions] = useState(false);

  const [sidebarExpanded, setSidebarExpanded] = useState(true);
  const [darkMode, setDarkMode] = useState(true);
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>({
    status: "connecting",
    lastChecked: new Date(),
  });

  // Initialize connection status monitoring and keyboard shortcuts (client-side only)
  useEffect(() => {
    logger.info("AppProvider", "Application initialized");
  }, []);

  // Load preferences from localStorage on mount
  useEffect(() => {
    const savedSidebar = localStorage.getItem("sidebarExpanded");
    if (savedSidebar !== null) {
      setSidebarExpanded(JSON.parse(savedSidebar));
    }

    const savedDarkMode = localStorage.getItem("darkMode");
    if (savedDarkMode !== null) {
      setDarkMode(JSON.parse(savedDarkMode));
    }

    const savedProject = localStorage.getItem("selectedProject");
    if (savedProject) {
      setSelectedProject(JSON.parse(savedProject));
    }

    const savedSession = localStorage.getItem("selectedSession");
    if (savedSession) {
      setSelectedSession(JSON.parse(savedSession));
    }
  }, []);

  // Save preferences to localStorage
  const handleSetSidebarExpanded = useCallback((expanded: boolean) => {
    setSidebarExpanded(expanded);
    localStorage.setItem("sidebarExpanded", JSON.stringify(expanded));
  }, []);

  const handleSetDarkMode = useCallback((dark: boolean) => {
    setDarkMode(dark);
    localStorage.setItem("darkMode", JSON.stringify(dark));
    // Apply dark mode to document
    if (dark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, []);

  const handleSetSelectedProject = useCallback((project: Project | null) => {
    setSelectedProject(project);
    if (project) {
      localStorage.setItem("selectedProject", JSON.stringify(project));
    } else {
      localStorage.removeItem("selectedProject");
    }
  }, []);

  const handleSetSelectedSession = useCallback((session: Session | null) => {
    setSelectedSession(session);
    if (session) {
      localStorage.setItem("selectedSession", JSON.stringify(session));
    } else {
      localStorage.removeItem("selectedSession");
    }
  }, []);

  const refreshProjects = useCallback(async () => {
    setLoadingProjects(true);
    try {
      const data = await apiClient.fetchProjects();
      setProjects(data.data || []);
      setConnectionStatus({
        status: "connected",
        lastChecked: new Date(),
      });
    } catch (error) {
      logger.error("AppContext", "Error fetching projects", error);
      setConnectionStatus({
        status: "disconnected",
        lastChecked: new Date(),
      });
    } finally {
      setLoadingProjects(false);
    }
  }, []);

  const refreshSessions = useCallback(async () => {
    if (!selectedProject) return;

    setLoadingSessions(true);
    try {
      const data = await apiClient.fetchSessions(selectedProject.id);
      setSessions(data.data || []);
    } catch (error) {
      logger.error("AppContext", "Error fetching sessions", error);
      setSessions([]);
    } finally {
      setLoadingSessions(false);
    }
  }, [selectedProject]);

  // Refresh projects on mount
  useEffect(() => {
    refreshProjects();
  }, [refreshProjects]);

  // Refresh sessions when project changes
  useEffect(() => {
    if (selectedProject) {
      refreshSessions();
    }
  }, [selectedProject, refreshSessions]);

  // Apply dark mode on mount
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, []);

  const value: AppContextType = {
    projects,
    selectedProject,
    setSelectedProject: handleSetSelectedProject,
    loadingProjects,
    sessions,
    selectedSession,
    setSelectedSession: handleSetSelectedSession,
    loadingSessions,
    sidebarExpanded,
    setSidebarExpanded: handleSetSidebarExpanded,
    darkMode,
    setDarkMode: handleSetDarkMode,
    connectionStatus,
    setConnectionStatus,
    refreshProjects,
    refreshSessions,
  };

  return (
    <AppContext.Provider value={value}>
      <AppContent>{children}</AppContent>
      <OfflineBanner />
    </AppContext.Provider>
  );
}
