/**
 * Dependency Injection Middleware
 *
 * Injects the service container into Express requests,
 * making services available to route handlers.
 */

import { Request, Response, NextFunction } from "express";
import { getGlobalContainer, ServiceContainer } from "../di/container";

/**
 * Extend Express Request type to include container
 */
declare global {
  namespace Express {
    interface Request {
      container: ServiceContainer;
    }
  }
}

/**
 * DI middleware - attaches the service container to each request
 */
export function diMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  req.container = getGlobalContainer();
  next();
}

/**
 * Helper to get a service from the request container
 */
export function getService<T>(req: Request, name: string): T {
  if (!req.container) {
    throw new Error("Container not available in request");
  }
  return req.container.resolve<T>(name);
}
