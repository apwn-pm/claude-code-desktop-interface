import { Request, Response, NextFunction } from "express";
import { randomUUID } from "crypto";
import { Logger } from "../utils/logger";

declare global {
  namespace Express {
    interface Request {
      id: string;
      startTime: number;
      logger: Logger;
    }
  }
}

/**
 * Middleware to add request ID, logging, and logger context
 */
export function requestLogger(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  // Generate unique request ID
  req.id = generateRequestId();
  req.startTime = Date.now();

  // Create a logger instance with request context
  req.logger = Logger.create("http", { requestId: req.id });

  // Log incoming request
  req.logger.debug("Incoming request", {
    method: req.method,
    path: req.path,
    query: req.query,
    ip: req.ip,
  });

  // Log response when it's sent
  const originalJson = res.json;
  res.json = function (data) {
    const duration = Date.now() - req.startTime;

    req.logger.info("Request completed", {
      method: req.method,
      path: req.path,
      statusCode: res.statusCode,
      durationMs: duration,
    });

    // Add request ID to response headers for tracing
    res.setHeader("X-Request-ID", req.id);

    return originalJson.call(this, data);
  };

  next();
}

/**
 * Generate a unique request ID
 */
function generateRequestId(): string {
  return randomUUID();
}
