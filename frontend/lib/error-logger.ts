"use client";

import { useEffect } from "react";
import { apiClient } from "./api-client";

export interface FrontendError {
  message: string;
  stack?: string;
  type: "console" | "unhandled" | "promise";
  timestamp: string;
  url: string;
  userAgent: string;
}

/**
 * Hook to capture and log frontend errors
 * Sends errors to backend for centralized logging
 */
export function useErrorLogger() {
  useEffect(() => {
    // Capture console errors
    const originalError = console.error;
    console.error = (...args: any[]) => {
      originalError(...args);
      const errorMessage = args.map(arg => 
        typeof arg === 'object' ? JSON.stringify(arg) : String(arg)
      ).join(' ');
      
      sendErrorToBackend({
        message: errorMessage,
        type: "console",
      });
    };

    // Capture unhandled errors
    const handleError = (event: ErrorEvent) => {
      sendErrorToBackend({
        message: event.message,
        stack: event.error?.stack,
        type: "unhandled",
      });
    };

    // Capture unhandled promise rejections
    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      sendErrorToBackend({
        message: String(event.reason),
        type: "promise",
      });
    };

    window.addEventListener("error", handleError);
    window.addEventListener("unhandledrejection", handleUnhandledRejection);

    return () => {
      console.error = originalError;
      window.removeEventListener("error", handleError);
      window.removeEventListener("unhandledrejection", handleUnhandledRejection);
    };
  }, []);
}

/**
 * Send error to backend for logging
 */
export async function sendErrorToBackend(error: Partial<FrontendError>) {
  try {
    const errorLog: FrontendError = {
      message: error.message || "Unknown error",
      stack: error.stack,
      type: error.type || "console",
      timestamp: new Date().toISOString(),
      url: typeof window !== "undefined" ? window.location.href : "unknown",
      userAgent: typeof navigator !== "undefined" ? navigator.userAgent : "unknown",
    };

    await apiClient.logFrontendError(errorLog as unknown as Record<string, unknown>);
  } catch (err) {
    // Prevent infinite error loops
  }
}
