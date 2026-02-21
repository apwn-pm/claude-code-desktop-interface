import { Request, Response, NextFunction } from "express";
import type { ApiResponse } from "@claude-code-desktop/types";
import { getErrorMessage } from '../utils/error-helpers';
import { logger } from '../utils/logger';

/**
 * Global error handling middleware
 * Should be registered last in middleware chain
 */
export function errorHandler(
  error: Error | unknown,
  req: Request,
  res: Response<ApiResponse>,
  next: NextFunction
): void {
  const errorMessage = getErrorMessage(error);
  const statusCode = getStatusCode(error);
  const errorCode = getErrorCode(error);

  // Log the error with structured context
  const requestLogger = req.logger || logger;
  requestLogger.error(`Request error: ${errorMessage}`, {
    statusCode,
    errorCode,
    method: req.method,
    path: req.path,
    error: error instanceof Error ? error : String(error),
  });

  // Send error response
  res.status(statusCode).json({
    success: false,
    error: errorMessage,
  });
}

/**
 * Determine HTTP status code from error
 */
function getStatusCode(error: unknown): number {
  if (error instanceof Error) {
    if ("statusCode" in error && typeof (error as { statusCode: unknown }).statusCode === "number") {
      return (error as { statusCode: number }).statusCode;
    }

    const message = error.message.toLowerCase();
    if (message.includes("not found")) return 404;
    if (message.includes("unauthorized") || message.includes("forbidden")) return 401;
    if (message.includes("invalid")) return 400;
  }

  return 500;
}

/**
 * Determine error code from error
 */
function getErrorCode(error: unknown): string {
  if (error instanceof Error) {
    if ("code" in error && typeof (error as { code: unknown }).code === "string") {
      return (error as { code: string }).code;
    }

    const message = error.message.toLowerCase();
    if (message.includes("not found")) return "NOT_FOUND";
    if (message.includes("unauthorized")) return "UNAUTHORIZED";
    if (message.includes("forbidden")) return "FORBIDDEN";
    if (message.includes("invalid")) return "INVALID_REQUEST";
  }

  return "INTERNAL_SERVER_ERROR";
}
