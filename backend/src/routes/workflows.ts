import { Router, Request, Response } from "express";
import type { ApiResponse, ChatRequest } from "@claude-code-desktop/types";
import { AnthropicClient } from '../services/anthropic';
import { logError, getErrorMessage } from '../utils/error-helpers';

const router = Router();

const ENHANCE_SYSTEM_PROMPT = `You are an expert at refining and improving user prompts for AI assistants.
Your task is to take a user's prompt and enhance it to be:
- More specific and detailed
- Better structured for clarity
- More likely to produce high-quality results
- Properly scoped and focused

Respond with ONLY the enhanced prompt, no explanation or preamble.`;

const PLAN_SYSTEM_PROMPT = `You are an expert development project planner.
Given a user's project description or request, generate a detailed, actionable plan with:

1. Project Overview - A concise summary of goals
2. Architecture Design - System structure and components
3. Implementation Steps - Specific, numbered tasks in order
4. Testing Strategy - How to validate the work
5. Documentation - What needs to be documented
6. Success Criteria - How to measure completion

Format your response as a structured markdown plan that can guide implementation.
Use clear headings, bullet points, and numbered lists for easy parsing.`;

/**
 * POST /api/workflows/enhance
 * Enhance a user prompt using Claude API
 */
router.post(
  "/enhance",
  async (
    req: Request<{}, {}, { prompt: string; projectId?: string; sessionId?: string }>,
    res: Response<ApiResponse>
  ): Promise<void> => {
    try {
      const { prompt, projectId = "workflow-session", sessionId = "workflow-session" } = req.body;

      if (!prompt || prompt.trim().length === 0) {
        res.status(400).json({
          success: false,
          error: "Prompt cannot be empty",
        });
        return;
      }

      if (!process.env.ANTHROPIC_API_KEY) {
        res.status(503).json({
          success: false,
          error: "ANTHROPIC_API_KEY is not configured on the server",
        });
        return;
      }

      const anthropic = new AnthropicClient();
      const messages: Array<{ role: "user" | "assistant"; content: string }> = [
        {
          role: "user",
          content: prompt,
        },
      ];

      let enhancedPrompt = "";

      // Use message streaming but collect the full response
      const stream = anthropic.streamMessage(messages, ENHANCE_SYSTEM_PROMPT);

      stream.on("data", (chunk: Buffer) => {
        const text = chunk.toString();
        const lines = text.split("\n");

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.type === "content_block_delta" && data.delta?.text) {
                enhancedPrompt += data.delta.text;
              }
            } catch {
              // Ignore parsing errors
            }
          }
        }
      });

      stream.on("end", () => {
        res.json({
          success: true,
          data: {
            original: prompt,
            enhanced: enhancedPrompt.trim(),
          },
        });
      });

      stream.on("error", (error: Error) => {
        logError(error, {
          context: "enhance_workflow",
          projectId,
        });

        res.status(500).json({
          success: false,
          error: getErrorMessage(error),
        });
      });
    } catch (error) {
      logError(error, {
        context: "enhance_endpoint",
      });

      res.status(500).json({
        success: false,
        error: getErrorMessage(error),
      });
    }
  }
);

/**
 * POST /api/workflows/plan
 * Generate a plan/spec from a prompt using Claude API
 */
router.post(
  "/plan",
  async (
    req: Request<{}, {}, { prompt: string; projectId?: string; sessionId?: string }>,
    res: Response<ApiResponse>
  ): Promise<void> => {
    try {
      const { prompt, projectId = "workflow-session", sessionId = "workflow-session" } = req.body;

      if (!prompt || prompt.trim().length === 0) {
        res.status(400).json({
          success: false,
          error: "Prompt cannot be empty",
        });
        return;
      }

      if (!process.env.ANTHROPIC_API_KEY) {
        res.status(503).json({
          success: false,
          error: "ANTHROPIC_API_KEY is not configured on the server",
        });
        return;
      }

      const anthropic = new AnthropicClient();
      const messages: Array<{ role: "user" | "assistant"; content: string }> = [
        {
          role: "user",
          content: `Generate a detailed implementation plan for the following:\n\n${prompt}`,
        },
      ];

      let plan = "";

      // Use message streaming but collect the full response
      const stream = anthropic.streamMessage(messages, PLAN_SYSTEM_PROMPT);

      stream.on("data", (chunk: Buffer) => {
        const text = chunk.toString();
        const lines = text.split("\n");

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.type === "content_block_delta" && data.delta?.text) {
                plan += data.delta.text;
              }
            } catch {
              // Ignore parsing errors
            }
          }
        }
      });

      stream.on("end", () => {
        // Parse sections from plan (headings)
        const sections: string[] = [];
        const lines = plan.split("\n");
        for (const line of lines) {
          if (line.startsWith("#")) {
            sections.push(line);
          }
        }

        res.json({
          success: true,
          data: {
            plan: plan.trim(),
            sections,
          },
        });
      });

      stream.on("error", (error: Error) => {
        logError(error, {
          context: "plan_workflow",
          projectId,
        });

        res.status(500).json({
          success: false,
          error: getErrorMessage(error),
        });
      });
    } catch (error) {
      logError(error, {
        context: "plan_endpoint",
      });

      res.status(500).json({
        success: false,
        error: getErrorMessage(error),
      });
    }
  }
);

/**
 * POST /api/workflows/execute
 * Execute a plan (creates a task for execution)
 */
router.post(
  "/execute",
  async (
    req: Request<{}, {}, { plan: string; projectId: string; sessionId: string }>,
    res: Response<ApiResponse>
  ): Promise<void> => {
    try {
      const { plan, projectId, sessionId } = req.body;

      if (!plan || plan.trim().length === 0) {
        res.status(400).json({
          success: false,
          error: "Plan cannot be empty",
        });
        return;
      }

      if (!projectId || !sessionId) {
        res.status(400).json({
          success: false,
          error: "projectId and sessionId are required",
        });
        return;
      }

      // Generate a task ID for the execution
      const taskId = `task-${Date.now()}`;

      // TODO: In a real implementation, this would:
      // 1. Create a task in the database
      // 2. Parse the plan into steps
      // 3. Queue the execution
      // 4. Return task ID for tracking

      res.json({
        success: true,
        data: {
          taskId,
          status: "queued",
        },
      });
    } catch (error) {
      logError(error, {
        context: "execute_endpoint",
      });

      res.status(500).json({
        success: false,
        error: getErrorMessage(error),
      });
    }
  }
);

export default router;
