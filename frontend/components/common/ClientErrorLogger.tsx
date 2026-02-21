"use client";

import { useErrorLogger } from "@/lib/error-logger";

/**
 * Client-side error logger component
 * Captures and sends all frontend errors to backend
 */
export function ClientErrorLogger() {
  useErrorLogger();
  return null; // This component doesn't render anything
}
