import { Request, Response, NextFunction } from "express";
import type { ApiResponse } from "@claude-code-desktop/types";

const BEARER_TOKEN = process.env.BEARER_TOKEN || "claude-desktop-default-token";

/**
 * Middleware to validate Bearer token authentication
 * Checks for Authorization header with Bearer token
 */
export function authenticateToken(
  req: Request,
  res: Response<ApiResponse>,
  next: NextFunction
): void {
  // Get token from Authorization header
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : null;

  if (!token || token !== BEARER_TOKEN) {
    res.status(401).json({
      success: false,
      error: "Unauthorized: Missing or invalid Bearer token",
    });
    return;
  }

  next();
}

/**
 * Middleware to validate that ANTHROPIC_API_KEY is configured
 */
export function validateApiKey(
  req: Request,
  res: Response<ApiResponse>,
  next: NextFunction
): void {
  if (!process.env.ANTHROPIC_API_KEY) {
    console.error("ANTHROPIC_API_KEY environment variable is not set");
    res.status(503).json({
      success: false,
      error: "API service is not properly configured. Please set ANTHROPIC_API_KEY environment variable.",
    });
    return;
  }

  next();
}

/**
 * Middleware to validate request has required headers for chat API
 */
export function validateChatRequest(
  req: Request,
  res: Response<ApiResponse>,
  next: NextFunction
): void {
  const { projectId, sessionId, messages } = req.body;

  if (!projectId || typeof projectId !== "string") {
    res.status(400).json({
      success: false,
      error: "Invalid or missing projectId in request body",
    });
    return;
  }

  if (!sessionId || typeof sessionId !== "string") {
    res.status(400).json({
      success: false,
      error: "Invalid or missing sessionId in request body",
    });
    return;
  }

  if (!Array.isArray(messages) || messages.length === 0) {
    res.status(400).json({
      success: false,
      error: "Invalid or empty messages array in request body",
    });
    return;
  }

  // Validate message structure
  for (const msg of messages) {
    if (!msg.role || !msg.content) {
      res.status(400).json({
        success: false,
        error: "Each message must have 'role' and 'content' fields",
      });
      return;
    }

    if (!["user", "assistant"].includes(msg.role)) {
      res.status(400).json({
        success: false,
        error: "Message role must be either 'user' or 'assistant'",
      });
      return;
    }
  }

  next();
}
