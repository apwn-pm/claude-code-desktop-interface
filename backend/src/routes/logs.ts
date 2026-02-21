import { Router, Request, Response } from "express";
import type { ApiResponse } from "@claude-code-desktop/types";
import { logger } from '../lib/logger';

const router = Router();

/**
 * POST /api/logs/frontend-error
 * Receive and log frontend errors
 */
router.post("/frontend-error", (req: Request, res: Response) => {
  const { message, stack, type, timestamp, url, userAgent } = req.body;

  // Log the frontend error
  logger.error(
    "FrontendError",
    `${type.toUpperCase()}: ${message}`,
    { stack, url, userAgent, timestamp }
  );

  const response: ApiResponse = {
    success: true,
    data: { logged: true },
  };

  res.json(response);
});

export default router;
