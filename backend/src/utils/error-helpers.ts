import type { ApiError } from "@claude-code-desktop/types";

/**
 * Create a formatted error response
 * @param message - Error message
 * @param code - Error code
 * @param statusCode - HTTP status code
 * @returns ApiError object
 */
export function createErrorResponse(
  message: string,
  code: string,
  statusCode: number = 500
): ApiError {
  return {
    error: message,
    code,
    statusCode,
  };
}

/**
 * Log error with context for debugging
 * @param error - The error object or string
 * @param context - Additional context about the error
 * @deprecated Use Logger.error() instead from utils/logger.ts
 */
export function logError(
  error: unknown,
  context: Record<string, unknown> = {}
): void {
  const { logger } = require('./logger');
  if (error instanceof Error) {
    logger.error(`Error: ${error.message}`, { ...context, error });
  } else {
    logger.error(`Error: ${String(error)}`, context);
  }
}

/**
 * Extract error message from various error types
 * @param error - The error object
 * @returns Error message string
 */
export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  if (typeof error === "string") {
    return error;
  }
  if (typeof error === "object" && error !== null) {
    if ("message" in error && typeof (error as { message: unknown }).message === "string") {
      return (error as { message: string }).message;
    }
  }
  return "An unknown error occurred";
}

/**
 * Check if error is a network error
 * @param error - The error object
 * @returns true if error appears to be network-related
 */
export function isNetworkError(error: unknown): boolean {
  if (error instanceof Error) {
    const message = error.message.toLowerCase();
    return (
      message.includes("econnrefused") ||
      message.includes("enotfound") ||
      message.includes("timeout") ||
      message.includes("network")
    );
  }
  return false;
}

/**
 * Check if error is a rate limit error
 * @param statusCode - HTTP status code
 * @returns true if status code indicates rate limiting
 */
export function isRateLimitError(statusCode: number): boolean {
  return statusCode === 429;
}

/**
 * Get retry delay in milliseconds
 * @param attemptNumber - Current attempt number (0-indexed)
 * @param maxDelay - Maximum delay in milliseconds
 * @returns Delay in milliseconds with exponential backoff
 */
export function getRetryDelay(
  attemptNumber: number,
  maxDelay: number = 30000
): number {
  // Exponential backoff: 100ms, 200ms, 400ms, 800ms, 1600ms, etc.
  const delay = Math.min(100 * Math.pow(2, attemptNumber), maxDelay);
  // Add jitter to prevent thundering herd
  const jitter = Math.random() * 0.1 * delay;
  return delay + jitter;
}
