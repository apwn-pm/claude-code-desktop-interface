import { Router, Request, Response } from "express";
import type { ChatRequest, ApiResponse } from "@claude-code-desktop/types";
import { AnthropicClient } from '../services/anthropic';
import { validateChatRequest } from '../middleware/auth';
import { logError, getErrorMessage } from '../utils/error-helpers';

const router = Router();

/**
 * POST /api/chat
 * Stream a chat response from Claude API
 *
 * Request body:
 * {
 *   projectId: string;
 *   sessionId: string;
 *   messages: Array<{ role: "user" | "assistant"; content: string }>;
 *   systemPrompt?: string;
 * }
 *
 * Response: Server-Sent Events stream with chat tokens and metadata
 */
router.post(
  "/",
  validateChatRequest,
  async (req: Request<{}, {}, ChatRequest>, res: Response): Promise<void> => {
    const { projectId, sessionId, messages, systemPrompt } = req.body;

    // Set SSE headers
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("Access-Control-Allow-Origin", "*");

    try {
      // Log chat request
      console.log(
        `[${new Date().toISOString()}] Chat request - Project: ${projectId}, Session: ${sessionId}, Messages: ${messages.length}`
      );

      // Validate Anthropic API key
      if (!process.env.ANTHROPIC_API_KEY) {
        const errorMsg =
          "ANTHROPIC_API_KEY is not configured on the server";
        console.error(errorMsg);
        res.status(503);
        res.write(
          `data: ${JSON.stringify({
            type: "error",
            error: errorMsg,
            code: "API_KEY_NOT_CONFIGURED",
          })}\n\n`
        );
        res.end();
        return;
      }

      // Initialize Anthropic client and stream response
      const anthropic = new AnthropicClient();
      const stream = anthropic.streamMessage(messages, systemPrompt);

      // Pipe the stream to the response
      stream.pipe(res);

      // Handle stream errors
      stream.on("error", (error: Error) => {
        logError(error, {
          context: "chat_stream",
          projectId,
          sessionId,
        });

        const errorMessage = getErrorMessage(error);
        res.write(
          `data: ${JSON.stringify({
            type: "error",
            error: errorMessage,
            code: "STREAM_ERROR",
          })}\n\n`
        );
        res.end();
      });

      // Handle client disconnect
      req.on("close", () => {
        stream.destroy();
        console.log(
          `[${new Date().toISOString()}] Client disconnected from chat stream - Session: ${sessionId}`
        );
      });
    } catch (error) {
      logError(error, {
        context: "chat_endpoint",
        projectId,
        sessionId,
      });

      const errorMessage = getErrorMessage(error);
      const statusCode = 500;

      res.status(statusCode).json({
        success: false,
        error: errorMessage,
      } as ApiResponse);
    }
  }
);

export default router;
