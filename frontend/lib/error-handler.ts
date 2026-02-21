/**
 * Error Handler
 * Categorizes, formats, and manages errors throughout the application
 */

export interface ApiError {
  status: number;
  message: string;
  code: string;
  retryable: boolean;
  details?: Record<string, unknown>;
}

export enum ErrorCode {
  NETWORK_ERROR = "NETWORK_ERROR",
  TIMEOUT_ERROR = "TIMEOUT_ERROR",
  INVALID_REQUEST = "INVALID_REQUEST",
  UNAUTHORIZED = "UNAUTHORIZED",
  FORBIDDEN = "FORBIDDEN",
  NOT_FOUND = "NOT_FOUND",
  CONFLICT = "CONFLICT",
  SERVER_ERROR = "SERVER_ERROR",
  UNKNOWN_ERROR = "UNKNOWN_ERROR",
  STREAM_ERROR = "STREAM_ERROR",
  VALIDATION_ERROR = "VALIDATION_ERROR",
}

/**
 * Categorize an error and determine if it's retryable
 */
export function categorizeError(error: unknown): ApiError {
  // Network errors
  if (error instanceof TypeError && error.message === "Failed to fetch") {
    return {
      status: 0,
      message: "Network connection failed. Please check your internet connection.",
      code: ErrorCode.NETWORK_ERROR,
      retryable: true,
    };
  }

  // Timeout errors
  if (error instanceof Error && error.name === "AbortError") {
    return {
      status: 0,
      message: "Request timed out. Please try again.",
      code: ErrorCode.TIMEOUT_ERROR,
      retryable: true,
    };
  }

  // HTTP errors
  if (error instanceof HttpError) {
    const status = error.status;

    if (status === 400) {
      return {
        status,
        message: error.message || "Invalid request. Please check your input.",
        code: ErrorCode.INVALID_REQUEST,
        retryable: false,
      };
    }

    if (status === 401) {
      return {
        status,
        message: "Unauthorized. Please log in again.",
        code: ErrorCode.UNAUTHORIZED,
        retryable: false,
      };
    }

    if (status === 403) {
      return {
        status,
        message: "You do not have permission to perform this action.",
        code: ErrorCode.FORBIDDEN,
        retryable: false,
      };
    }

    if (status === 404) {
      return {
        status,
        message: "Resource not found.",
        code: ErrorCode.NOT_FOUND,
        retryable: false,
      };
    }

    if (status === 409) {
      return {
        status,
        message: "Conflict: This resource was modified by another user.",
        code: ErrorCode.CONFLICT,
        retryable: false,
      };
    }

    if (status >= 500) {
      return {
        status,
        message: "Server error. Please try again later.",
        code: ErrorCode.SERVER_ERROR,
        retryable: true,
      };
    }

    return {
      status,
      message: error.message || "An error occurred.",
      code: ErrorCode.UNKNOWN_ERROR,
      retryable: true,
    };
  }

  // Generic errors
  if (error instanceof Error) {
    return {
      status: 0,
      message: error.message || "An unexpected error occurred.",
      code: ErrorCode.UNKNOWN_ERROR,
      retryable: false,
    };
  }

  // Unknown errors
  return {
    status: 0,
    message: "An unknown error occurred.",
    code: ErrorCode.UNKNOWN_ERROR,
    retryable: false,
  };
}

/**
 * Format error for display to user
 */
export function formatErrorMessage(error: unknown): string {
  const apiError = categorizeError(error);
  return apiError.message;
}

/**
 * Determine if error should be retried
 */
export function isRetryable(error: unknown): boolean {
  const apiError = categorizeError(error);
  return apiError.retryable;
}

/**
 * Log error with context
 */
export function logError(
  error: unknown,
  context: {
    component?: string;
    operation?: string;
    timestamp?: Date;
    userId?: string;
    [key: string]: unknown;
  } = {}
): void {
  const apiError = categorizeError(error);
  const timestamp = context.timestamp || new Date();

  const logEntry = {
    timestamp: timestamp.toISOString(),
    ...context,
    error: {
      code: apiError.code,
      message: apiError.message,
      status: apiError.status,
      stack: error instanceof Error ? error.stack : undefined,
    },
  };

  if (process.env.NODE_ENV === "development") {
    console.error("[ERROR]", logEntry);
  }

  // In production, could send to error tracking service
  // sendToErrorTracking(logEntry);
}

/**
 * Custom HTTP Error class
 */
export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
    public details?: Record<string, unknown>
  ) {
    super(message);
    this.name = "HttpError";
  }
}

/**
 * Custom validation error class
 */
export class ValidationError extends Error {
  constructor(
    public field: string,
    message: string,
    public details?: Record<string, unknown>
  ) {
    super(message);
    this.name = "ValidationError";
  }
}

/**
 * Custom stream error class
 */
export class StreamError extends Error {
  constructor(
    message: string,
    public code: string = ErrorCode.STREAM_ERROR,
    public recoverable: boolean = true
  ) {
    super(message);
    this.name = "StreamError";
  }
}
