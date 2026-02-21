/**
 * Unified Structured Logging Utility
 *
 * Provides consistent, structured logging across the backend.
 * Uses pino for high-performance JSON logging.
 * Supports multiple log levels: debug, info, warn, error, fatal
 */

import pino from "pino";

interface LogContext {
  requestId?: string;
  userId?: string;
  module?: string;
  [key: string]: any;
}

/**
 * Create a pino logger instance
 * Configuration varies by environment:
 * - Development: Pretty-printed console output with all levels
 * - Production: JSON-formatted output to stdout, file streaming available
 */
const createLogger = () => {
  const isDev = process.env.NODE_ENV !== "production";

  if (isDev) {
    // Development: Pretty-printed output for readability
    return pino({
      level: process.env.LOG_LEVEL || "debug",
      transport: {
        target: "pino-pretty",
        options: {
          colorize: true,
          translateTime: "SYS:standard",
          ignore: "pid,hostname",
          singleLine: false,
        },
      },
    });
  }

  // Production: Structured JSON logging
  return pino({
    level: process.env.LOG_LEVEL || "info",
    base: {
      env: process.env.NODE_ENV,
      version: process.env.VERSION || "0.1.0",
    },
  });
};

const pinoLogger = createLogger();

/**
 * Structured logger with context support
 */
export class Logger {
  private context: LogContext;

  constructor(module: string, context: LogContext = {}) {
    this.context = { module, ...context };
  }

  /**
   * Create a new logger instance with additional context
   */
  static create(module: string, context?: LogContext): Logger {
    return new Logger(module, context);
  }

  /**
   * Create a child logger with inherited context
   */
  child(additionalContext: LogContext): Logger {
    return new Logger(this.context.module || "unknown", {
      ...this.context,
      ...additionalContext,
    });
  }

  /**
   * Log at debug level (detailed diagnostic information)
   */
  debug(message: string, data?: Record<string, any>) {
    pinoLogger.debug({ ...this.context, ...data }, message);
  }

  /**
   * Log at info level (general informational messages)
   */
  info(message: string, data?: Record<string, any>) {
    pinoLogger.info({ ...this.context, ...data }, message);
  }

  /**
   * Log at warn level (warning messages for potentially problematic situations)
   */
  warn(message: string, data?: Record<string, any>) {
    pinoLogger.warn({ ...this.context, ...data }, message);
  }

  /**
   * Log at error level (error conditions)
   */
  error(message: string, error?: Error | Record<string, any>) {
    if (error instanceof Error) {
      pinoLogger.error(
        {
          ...this.context,
          error: {
            message: error.message,
            stack: error.stack,
            name: error.name,
          },
        },
        message
      );
    } else {
      pinoLogger.error({ ...this.context, ...error }, message);
    }
  }

  /**
   * Log at fatal level (fatal errors that cause application shutdown)
   */
  fatal(message: string, error?: Error | Record<string, any>) {
    if (error instanceof Error) {
      pinoLogger.fatal(
        {
          ...this.context,
          error: {
            message: error.message,
            stack: error.stack,
            name: error.name,
          },
        },
        message
      );
    } else {
      pinoLogger.fatal({ ...this.context, ...error }, message);
    }
  }

  /**
   * Get the underlying pino logger instance (for advanced usage)
   */
  static getPinoLogger() {
    return pinoLogger;
  }
}

/**
 * Global logger instance for general application logs
 */
export const logger = Logger.create("app");

/**
 * Export pino for any direct usage needs
 */
export const pLogger = pinoLogger;
