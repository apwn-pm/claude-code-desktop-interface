import { Router, Request, Response } from "express";
import { SessionManager } from '../services/session-manager';
import type { ApiResponse, Session, ChatMessage } from "@claude-code-desktop/types";

const router = Router({ mergeParams: true });
const sessionManager = new SessionManager();

/**
 * GET /api/projects/:projectId/sessions
 * Returns all sessions for a project
 */
router.get(
  "/",
  (
    req: Request<{ projectId: string }>,
    res: Response<ApiResponse<Session[]>>
  ) => {
    try {
      const { projectId } = req.params;
      const sessions = sessionManager.listSessions(projectId);

      res.json({
        success: true,
        data: sessions,
      });
    } catch (error) {
      console.error("Error fetching sessions:", error);
      res.status(500).json({
        success: false,
        error: "Failed to fetch sessions",
      });
    }
  }
);

/**
 * POST /api/projects/:projectId/sessions
 * Create a new session
 */
router.post(
  "/",
  (
    req: Request<{ projectId: string }, unknown, { name: string }>,
    res: Response<ApiResponse<Session>>
  ) => {
    try {
      const { projectId } = req.params;
      const { name } = req.body;

      if (!name) {
        res.status(400).json({
          success: false,
          error: "Session name is required",
        });
        return;
      }

      const session = sessionManager.createSession(projectId, name);

      if (!session) {
        res.status(500).json({
          success: false,
          error: "Failed to create session",
        });
        return;
      }

      res.status(201).json({
        success: true,
        data: session,
      });
    } catch (error) {
      console.error("Error creating session:", error);
      res.status(500).json({
        success: false,
        error: "Failed to create session",
      });
    }
  }
);

/**
 * GET /api/projects/:projectId/sessions/:sessionId
 * Returns details for a specific session
 */
router.get(
  "/:sessionId",
  (
    req: Request<{ projectId: string; sessionId: string }>,
    res: Response<ApiResponse<Session>>
  ) => {
    try {
      const { projectId, sessionId } = req.params;
      const session = sessionManager.getSession(projectId, sessionId);

      if (!session) {
        res.status(404).json({
          success: false,
          error: `Session not found: ${sessionId}`,
        });
        return;
      }

      res.json({
        success: true,
        data: session,
      });
    } catch (error) {
      console.error("Error fetching session:", error);
      res.status(500).json({
        success: false,
        error: "Failed to fetch session",
      });
    }
  }
);

/**
 * GET /api/projects/:projectId/sessions/:sessionId/messages
 * Returns message history for a specific session
 */
router.get(
  "/:sessionId/messages",
  (
    req: Request<{ projectId: string; sessionId: string }>,
    res: Response<ApiResponse<ChatMessage[]>>
  ) => {
    try {
      const { projectId, sessionId } = req.params;
      const messages = sessionManager.getSessionHistory(projectId, sessionId);

      res.json({
        success: true,
        data: messages,
      });
    } catch (error) {
      console.error("Error fetching session history:", error);
      res.status(500).json({
        success: false,
        error: "Failed to fetch session history",
      });
    }
  }
);

export default router;
