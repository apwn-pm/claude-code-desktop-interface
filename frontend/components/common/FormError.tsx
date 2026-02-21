"use client";

import React, { useEffect, useState } from "react";

interface FormErrorProps {
  message?: string;
  errors?: Record<string, string>;
  field?: string;
  severity?: "error" | "warning" | "info";
  dismissible?: boolean;
  onDismiss?: () => void;
  className?: string;
}

/**
 * Form Error Display Component
 * Shows form validation errors with optional auto-dismiss
 */
export function FormError({
  message,
  errors,
  field,
  severity = "error",
  dismissible = true,
  onDismiss,
  className = "",
}: FormErrorProps): React.ReactElement | null {
  const [isVisible, setIsVisible] = useState(true);

  // Auto-dismiss info messages after 5 seconds
  useEffect(() => {
    if (severity === "info" && dismissible) {
      const timer = setTimeout(() => setIsVisible(false), 5000);
      return () => clearTimeout(timer);
    }
  }, [severity, dismissible]);

  const handleDismiss = (): void => {
    setIsVisible(false);
    onDismiss?.();
  };

  if (!isVisible) return null;

  // Show field-specific error
  if (field && errors && errors[field]) {
    return (
      <div
        className={`text-sm text-red-600 dark:text-red-400 flex items-start gap-2 ${className}`}
      >
        <svg
          className="h-5 w-5 flex-shrink-0 mt-0.5"
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path
            fillRule="evenodd"
            d="M18.101 12.93a1 1 0 00-1.101-1.018 7.002 7.002 0 11-13.8 0 1 1 0 11.101 1.018 8.002 8.002 0 0014.9 0 1 1 0 00-.099.009zM9 14a1 1 0 112 0 1 1 0 01-2 0z"
            clipRule="evenodd"
          />
        </svg>
        <div className="flex-1">
          <p>{errors[field]}</p>
          {dismissible && (
            <button
              onClick={handleDismiss}
              className="mt-1 text-xs underline hover:no-underline text-red-600 dark:text-red-400"
            >
              Dismiss
            </button>
          )}
        </div>
      </div>
    );
  }

  // Show message
  if (message) {
    const bgColor =
      severity === "error"
        ? "bg-red-50 dark:bg-red-950"
        : severity === "warning"
          ? "bg-amber-50 dark:bg-amber-950"
          : "bg-blue-50 dark:bg-blue-950";

    const borderColor =
      severity === "error"
        ? "border-red-200 dark:border-red-800"
        : severity === "warning"
          ? "border-amber-200 dark:border-amber-800"
          : "border-blue-200 dark:border-blue-800";

    const textColor =
      severity === "error"
        ? "text-red-800 dark:text-red-100"
        : severity === "warning"
          ? "text-amber-800 dark:text-amber-100"
          : "text-blue-800 dark:text-blue-100";

    const iconColor =
      severity === "error"
        ? "text-red-600 dark:text-red-400"
        : severity === "warning"
          ? "text-amber-600 dark:text-amber-400"
          : "text-blue-600 dark:text-blue-400";

    return (
      <div
        className={`rounded-lg border ${bgColor} ${borderColor} p-4 ${className}`}
      >
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0">
            <svg
              className={`h-5 w-5 ${iconColor}`}
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                clipRule="evenodd"
              />
            </svg>
          </div>
          <div className="flex-1">
            <p className={`text-sm font-medium ${textColor}`}>{message}</p>
          </div>
          {dismissible && (
            <button
              onClick={handleDismiss}
              className={`flex-shrink-0 ${iconColor} hover:opacity-75 transition-opacity`}
              aria-label="Dismiss"
            >
              <svg
                className="h-5 w-5"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                  clipRule="evenodd"
                />
              </svg>
            </button>
          )}
        </div>
      </div>
    );
  }

  // Show multiple field errors
  if (errors && Object.keys(errors).length > 0) {
    return (
      <div className="bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0">
            <svg
              className="h-5 w-5 text-red-600 dark:text-red-400"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                clipRule="evenodd"
              />
            </svg>
          </div>
          <div className="flex-1">
            <h3 className="text-sm font-medium text-red-800 dark:text-red-100 mb-2">
              Please fix the following errors:
            </h3>
            <ul className="list-disc list-inside space-y-1 text-sm text-red-700 dark:text-red-200">
              {Object.entries(errors).map(([key, value]) => (
                <li key={key}>{value}</li>
              ))}
            </ul>
            {dismissible && (
              <button
                onClick={handleDismiss}
                className="mt-3 text-xs underline hover:no-underline text-red-600 dark:text-red-400"
              >
                Dismiss
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return null;
}
