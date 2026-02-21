/**
 * Async Handler Wrapper
 *
 * Wraps async route handlers to catch errors and pass them to the error handler middleware.
 * This eliminates the need for try/catch blocks in every route handler.
 */

import { Request, Response, NextFunction } from "express";

/**
 * Async route handler type
 */
type AsyncRouteHandler = (
  req: Request,
  res: Response,
  next: NextFunction
) => Promise<void | any>;

/**
 * Wrapper function for async route handlers
 *
 * Catches any errors from the async handler and passes them to next(error)
 * which will be caught by the global error handler middleware.
 *
 * @example
 * router.get('/endpoint', asyncHandler(async (req, res) => {
 *   const data = await someAsyncOperation();
 *   res.json(data);
 * }));
 */
export function asyncHandler(handler: AsyncRouteHandler) {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}

/**
 * Async middleware handler type
 */
type AsyncMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
) => Promise<void>;

/**
 * Wrapper for async middleware
 */
export function asyncMiddleware(handler: AsyncMiddleware) {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}
