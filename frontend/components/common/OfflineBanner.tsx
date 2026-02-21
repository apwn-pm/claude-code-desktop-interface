"use client";

import React, { useState, useCallback, useEffect } from "react";
import { useAppContext } from "@/hooks/useAppContext";
import { apiClient } from "@/lib/api-client";

/**
 * Offline Banner Component
 * Displays when backend connection is lost and allows manual reconnection
 */
export function OfflineBanner(): React.ReactElement | null {
  const { connectionStatus, setConnectionStatus } = useAppContext();
  const [isRetrying, setIsRetrying] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Ensure time is only rendered on client after hydration
  useEffect(() => {
    setMounted(true);
  }, []);

  const handleRetry = useCallback(async () => {
    setIsRetrying(true);
    try {
      const isHealthy = await apiClient.healthCheck();
      if (isHealthy) {
        setConnectionStatus({
          status: "connected",
          lastChecked: new Date(),
        });
      }
    } catch {
      // Retry failed, stay offline
    } finally {
      setIsRetrying(false);
    }
  }, [setConnectionStatus]);

  if (connectionStatus.status === "connected") {
    return null;
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-yellow-50 dark:bg-yellow-950 border-t border-yellow-200 dark:border-yellow-800 p-4 shadow-lg">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-1">
          <div className="flex-shrink-0">
            <svg
              className="h-5 w-5 text-yellow-600 dark:text-yellow-400 animate-pulse"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path d="M10.5 1.5H9.5A8.5 8.5 0 1 0 18 10v-2.5" />
            </svg>
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-yellow-900 dark:text-yellow-100">
              {connectionStatus.status === "connecting"
                ? "Connecting..."
                : "Offline - Check your internet connection"}
            </p>
            {mounted && (
              <p className="text-xs text-yellow-700 dark:text-yellow-300 mt-0.5">
                Last checked: {connectionStatus.lastChecked.toLocaleTimeString()}
              </p>
            )}
          </div>
        </div>

        <button
          onClick={handleRetry}
          disabled={isRetrying}
          className="flex-shrink-0 px-4 py-2 bg-yellow-600 hover:bg-yellow-700 disabled:bg-yellow-500 text-white text-sm font-medium rounded transition-colors"
        >
          {isRetrying ? (
            <span className="flex items-center gap-2">
              <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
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
              Retrying...
            </span>
          ) : (
            "Reconnect"
          )}
        </button>
      </div>
    </div>
  );
}
