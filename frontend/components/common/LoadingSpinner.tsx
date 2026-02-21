"use client";

import React from "react";

interface LoadingSpinnerProps {
  size?: "sm" | "md" | "lg";
  color?: "blue" | "slate" | "white";
  message?: string;
  fullScreen?: boolean;
  className?: string;
}

/**
 * Loading Spinner Component
 * Shows animated spinner with optional message
 */
export function LoadingSpinner({
  size = "md",
  color = "blue",
  message,
  fullScreen = false,
  className = "",
}: LoadingSpinnerProps): React.ReactElement {
  const sizeClass = {
    sm: "h-4 w-4",
    md: "h-6 w-6",
    lg: "h-8 w-8",
  }[size];

  const colorClass = {
    blue: "text-blue-500",
    slate: "text-slate-500",
    white: "text-white",
  }[color];

  const spinner = (
    <div className={`flex flex-col items-center justify-center gap-3 ${className}`}>
      <svg
        className={`${sizeClass} ${colorClass} animate-spin`}
        fill="none"
        viewBox="0 0 24 24"
        aria-label="Loading"
      >
        <circle
          className="opacity-25"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          strokeWidth="4"
        />
        <path
          className="opacity-75"
          fill="currentColor"
          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
        />
      </svg>
      {message && (
        <p className="text-sm text-slate-600 dark:text-slate-400">{message}</p>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 bg-slate-50 dark:bg-slate-950 flex items-center justify-center z-50">
        {spinner}
      </div>
    );
  }

  return spinner;
}
