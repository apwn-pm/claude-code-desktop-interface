"use client";

import { useEffect, useCallback } from "react";
import { useAppContext } from "./useAppContext";
import { apiClient } from "@/lib/api-client";
import { logger } from "@/lib/logger";

const HEALTH_CHECK_INTERVAL = 5000; // 5 seconds

/**
 * Hook for monitoring backend connection status
 * Periodically pings the health endpoint and updates connection status
 */
export function useConnectionStatus(): void {
  // Only run on client side
  if (typeof window === "undefined") {
    return;
  }

  const { setConnectionStatus } = useAppContext();

  const checkHealth = useCallback(async () => {
    try {
      const isHealthy = await apiClient.healthCheck();

      if (isHealthy) {
        setConnectionStatus({
          status: "connected",
          lastChecked: new Date(),
        });
        logger.debug("useConnectionStatus", "Backend is healthy");
      } else {
        setConnectionStatus({
          status: "disconnected",
          lastChecked: new Date(),
        });
        logger.warn("useConnectionStatus", "Backend health check failed");
      }
    } catch (error) {
      setConnectionStatus({
        status: "disconnected",
        lastChecked: new Date(),
      });
      logger.warn(
        "useConnectionStatus",
        "Backend health check error",
        { error: String(error) }
      );
    }
  }, [setConnectionStatus]);

  // Initial check on mount
  useEffect(() => {
    checkHealth();
  }, [checkHealth]);

  // Set up periodic health checks
  useEffect(() => {
    const interval = setInterval(checkHealth, HEALTH_CHECK_INTERVAL);
    return () => clearInterval(interval);
  }, [checkHealth]);
}
