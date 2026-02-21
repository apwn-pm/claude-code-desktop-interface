/**
 * Performance Monitoring
 * Tracks performance metrics and identifies bottlenecks
 */

import { logger } from "./logger";

interface PerformanceMetric {
  name: string;
  duration: number;
  timestamp: number;
  metadata?: Record<string, unknown>;
}

const metrics: PerformanceMetric[] = [];
const MAX_METRICS = 100;
const SLOW_THRESHOLD = 2000; // 2 seconds for API calls

/**
 * Measure execution time of a function
 */
export async function measureAsync<T>(
  name: string,
  fn: () => Promise<T>,
  metadata?: Record<string, unknown>
): Promise<T> {
  const startTime = performance.now();
  let error: unknown;

  try {
    return await fn();
  } catch (e) {
    error = e;
    throw e;
  } finally {
    const duration = performance.now() - startTime;
    recordMetric(name, duration, metadata);

    // Log slow operations
    if (duration > SLOW_THRESHOLD && !error) {
      logger.warn("performance", `Slow API call detected: ${name}`, {
        duration: `${duration.toFixed(2)}ms`,
        ...metadata,
      });
    }
  }
}

/**
 * Measure execution time of a synchronous function
 */
export function measure<T>(
  name: string,
  fn: () => T,
  metadata?: Record<string, unknown>
): T {
  const startTime = performance.now();

  try {
    return fn();
  } finally {
    const duration = performance.now() - startTime;
    recordMetric(name, duration, metadata);
  }
}

/**
 * Record a custom metric
 */
export function recordMetric(
  name: string,
  duration: number,
  metadata?: Record<string, unknown>
): void {
  const metric: PerformanceMetric = {
    name,
    duration,
    timestamp: Date.now(),
    metadata,
  };

  metrics.push(metric);

  // Keep metrics array bounded
  if (metrics.length > MAX_METRICS) {
    metrics.shift();
  }

  // Log in development
  if (process.env.NODE_ENV === "development" && duration > 100) {
    console.debug(`[PERF] ${name}: ${duration.toFixed(2)}ms`, metadata);
  }
}

/**
 * Get all recorded metrics
 */
export function getMetrics(): PerformanceMetric[] {
  return [...metrics];
}

/**
 * Get average duration for a metric name
 */
export function getAverageDuration(name: string): number {
  const matching = metrics.filter((m) => m.name === name);
  if (matching.length === 0) return 0;

  const sum = matching.reduce((acc, m) => acc + m.duration, 0);
  return sum / matching.length;
}

/**
 * Get slowest operations
 */
export function getSlowest(limit: number = 10): PerformanceMetric[] {
  return [...metrics]
    .sort((a, b) => b.duration - a.duration)
    .slice(0, limit);
}

/**
 * Clear all metrics
 */
export function clearMetrics(): void {
  metrics.length = 0;
}

/**
 * Export metrics for analysis
 */
export function exportMetrics(): string {
  return JSON.stringify(metrics, null, 2);
}

/**
 * Monitor React component render time
 * Use in development to identify slow renders
 */
export function createRenderTimer(componentName: string): () => void {
  const startTime = performance.now();

  return () => {
    const duration = performance.now() - startTime;

    if (duration > 16.67) {
      // Longer than one frame at 60fps
      logger.warn("performance", `Slow component render: ${componentName}`, {
        duration: `${duration.toFixed(2)}ms`,
      });
    }

    recordMetric(`render:${componentName}`, duration);
  };
}

/**
 * Web Vitals tracking (LCP, FID, CLS)
 */
export function initializeWebVitals(): void {
  if (typeof window === "undefined") return;

  // Largest Contentful Paint (LCP)
  if ("PerformanceObserver" in window) {
    try {
      const observer = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const lastEntry = entries[entries.length - 1] as unknown as {renderTime?: number; loadTime?: number; element?: {tagName?: string}};
        recordMetric("web-vital:lcp", lastEntry.renderTime || lastEntry.loadTime || 0, {
          element: lastEntry.element?.tagName,
        });
      });

      observer.observe({ entryTypes: ["largest-contentful-paint"] });
    } catch (e) {
      // PerformanceObserver might not be available
    }
  }

  // Cumulative Layout Shift (CLS)
  if ("PerformanceObserver" in window) {
    try {
      let clsValue = 0;
      const observer = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if ((entry as unknown as {hadRecentInput?: boolean}).hadRecentInput) {
            continue;
          }
          clsValue += (entry as unknown as {value?: number}).value || 0;
          recordMetric("web-vital:cls", clsValue);
        }
      });

      observer.observe({ entryTypes: ["layout-shift"] });
    } catch (e) {
      // PerformanceObserver might not be available
    }
  }
}
