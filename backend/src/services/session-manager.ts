import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync, statSync } from "fs";
import { join } from "path";
import type { Session, ChatMessage, TokenUsage } from "@claude-code-desktop/types";
import { ProjectManager } from './project-manager';
import { JsonlReader } from './jsonl-reader';

interface SessionState {
  [key: string]: unknown;
}

export class SessionManager {
  private projectManager: ProjectManager;

  constructor() {
    this.projectManager = new ProjectManager();
  }

  /**
   * List all sessions for a project
   * @param projectId - The project ID
   * @returns Array of sessions
   */
  listSessions(projectId: string): Session[] {
    const sessions: Session[] = [];
    const projectPath = this.projectManager.getProjectPath(projectId);

    if (!projectPath) {
      console.warn(`Project not found: ${projectId}`);
      return sessions;
    }

    try {
      const files = readdirSync(projectPath);
      const jsonlFiles = files.filter((f) => f.endsWith(".jsonl"));

      for (const file of jsonlFiles) {
        const sessionId = file.replace(".jsonl", "");
        const session = this.getSession(projectId, sessionId);

        if (session) {
          sessions.push(session);
        }
      }
    } catch (error) {
      console.error(`Error listing sessions for project ${projectId}:`, error);
    }

    return sessions.sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  }

  /**
   * Get detailed information about a specific session
   * @param projectId - The project ID
   * @param sessionId - The session ID
   * @returns Session details or null if not found
   */
  getSession(projectId: string, sessionId: string): Session | null {
    const projectPath = this.projectManager.getProjectPath(projectId);

    if (!projectPath) {
      return null;
    }

    try {
      const sessionFile = join(projectPath, `${sessionId}.jsonl`);
      const stats = statSync(sessionFile);

      // Parse the JSONL file to get messages
      const messages = JsonlReader.parseJsonlFile(sessionFile);
      const tokenUsage = JsonlReader.extractTokenUsage(sessionFile);

      // Try to load session metadata if it exists
      const metadataFile = join(
        projectPath,
        ".sessions",
        `${sessionId}.json`
      );
      let sessionName = sessionId;

      if (existsSync(metadataFile)) {
        try {
          const metadata = JSON.parse(readFileSync(metadataFile, "utf-8"));
          sessionName = metadata.name || sessionId;
        } catch {
          // Use default name
        }
      }

      const session: Session = {
        id: sessionId,
        projectId,
        name: sessionName,
        createdAt: stats.birthtime.toISOString(),
        updatedAt: stats.mtime.toISOString(),
        messageCount: messages.length,
        tokenUsage: {
          inputTokens: tokenUsage.input,
          outputTokens: tokenUsage.output,
          cacheReadTokens: tokenUsage.cacheRead,
          cacheCreationTokens: tokenUsage.cacheCreation,
        },
      };

      return session;
    } catch (error) {
      console.error(
        `Error getting session ${sessionId} for project ${projectId}:`,
        error
      );
      return null;
    }
  }

  /**
   * Create a new session
   * @param projectId - The project ID
   * @param name - Session name
   * @returns The created session
   */
  createSession(projectId: string, name: string): Session | null {
    const projectPath = this.projectManager.getProjectPath(projectId);

    if (!projectPath) {
      console.warn(`Project not found: ${projectId}`);
      return null;
    }

    try {
      // Generate a simple UUID-like session ID
      const sessionId = this.generateSessionId();
      const now = new Date().toISOString();

      // Create session metadata
      const sessionsDir = join(projectPath, ".sessions");
      if (!existsSync(sessionsDir)) {
        mkdirSync(sessionsDir, { recursive: true });
      }

      const metadata = {
        id: sessionId,
        name,
        createdAt: now,
        updatedAt: now,
      };

      const metadataFile = join(sessionsDir, `${sessionId}.json`);
      writeFileSync(metadataFile, JSON.stringify(metadata, null, 2));

      const session: Session = {
        id: sessionId,
        projectId,
        name,
        createdAt: now,
        updatedAt: now,
        messageCount: 0,
        tokenUsage: {
          inputTokens: 0,
          outputTokens: 0,
          cacheReadTokens: 0,
          cacheCreationTokens: 0,
        },
      };

      return session;
    } catch (error) {
      console.error(`Error creating session for project ${projectId}:`, error);
      return null;
    }
  }

  /**
   * Save session state to disk
   * @param projectId - The project ID
   * @param sessionId - The session ID
   * @param state - Session state object
   * @returns true if successful
   */
  saveSessionState(
    projectId: string,
    sessionId: string,
    state: SessionState
  ): boolean {
    const projectPath = this.projectManager.getProjectPath(projectId);

    if (!projectPath) {
      console.warn(`Project not found: ${projectId}`);
      return false;
    }

    try {
      const sessionsDir = join(projectPath, ".sessions");
      if (!existsSync(sessionsDir)) {
        mkdirSync(sessionsDir, { recursive: true });
      }

      const stateFile = join(sessionsDir, `${sessionId}.state.json`);
      const stateWithTimestamp = {
        ...state,
        updatedAt: new Date().toISOString(),
      };

      writeFileSync(stateFile, JSON.stringify(stateWithTimestamp, null, 2));
      return true;
    } catch (error) {
      console.error(
        `Error saving session state for ${sessionId} in project ${projectId}:`,
        error
      );
      return false;
    }
  }

  /**
   * Get full chat history for a session
   * @param projectId - The project ID
   * @param sessionId - The session ID
   * @returns Array of chat messages
   */
  getSessionHistory(projectId: string, sessionId: string): ChatMessage[] {
    const projectPath = this.projectManager.getProjectPath(projectId);

    if (!projectPath) {
      return [];
    }

    try {
      const sessionFile = join(projectPath, `${sessionId}.jsonl`);
      return JsonlReader.parseJsonlFile(sessionFile);
    } catch (error) {
      console.error(
        `Error getting session history for ${sessionId}:`,
        error
      );
      return [];
    }
  }

  /**
   * Generate a simple session ID
   * @returns Generated session ID
   */
  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}
