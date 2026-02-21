import type {
  Project,
  Session,
  ChatRequest,
  ApiResponse,
  DocFile,
  MarkdownContent,
  SearchResult,
} from "@claude-code-desktop/types";

import { HttpError, logError } from "./error-handler";
import { logger } from "./logger";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";
const DEFAULT_TIMEOUT = 10000; // 10 seconds
const MAX_RETRIES = 3;
const INITIAL_RETRY_DELAY = 1000; // 1 second

/**
 * Exponential backoff with jitter
 */
function getBackoffDelay(attempt: number): number {
  const baseDelay = INITIAL_RETRY_DELAY * Math.pow(2, attempt - 1);
  const jitter = Math.random() * 0.1 * baseDelay; // 0-10% jitter
  return baseDelay + jitter;
}

/**
 * Create abort controller with timeout
 */
function createTimeoutController(timeout: number = DEFAULT_TIMEOUT): AbortController {
  const controller = new AbortController();
  setTimeout(() => controller.abort(), timeout);
  return controller;
}

/**
 * Handle API response with error categorization
 */
async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    let errorData: Record<string, unknown> = { error: "Unknown error" };
    try {
      errorData = await response.json();
    } catch {
      // Response is not JSON, that's okay
    }

    const error = new HttpError(
      response.status,
      (errorData.error as string) || `HTTP ${response.status}`,
      errorData
    );

    logger.error("api-client", `API error: ${response.status}`, error, {
      status: response.status,
      errorData,
    });

    throw error;
  }

  return response.json();
}

/**
 * Retry logic with exponential backoff
 */
async function withRetry<T>(
  fn: () => Promise<T>,
  operation: string = "operation"
): Promise<T> {
  let lastError: unknown;

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;

      const isRetryable = isTransientError(error);
      const isLastAttempt = attempt === MAX_RETRIES;

      logger.warn("api-client", `${operation} failed (attempt ${attempt}/${MAX_RETRIES})`, {
        error: String(error),
        retryable: isRetryable,
      });

      if (!isRetryable || isLastAttempt) {
        logError(error, {
          operation,
          attempt,
          component: "api-client",
        });
        throw error;
      }

      // Wait before retrying
      const delay = getBackoffDelay(attempt);
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }

  throw lastError;
}

/**
 * Check if error is transient and retryable
 */
function isTransientError(error: unknown): boolean {
  // Network errors are retryable
  if (error instanceof TypeError && error.message === "Failed to fetch") {
    return true;
  }

  // Timeout errors are retryable
  if (error instanceof Error && error.name === "AbortError") {
    return true;
  }

  // HTTP 5xx errors are retryable
  if (error instanceof HttpError) {
    return error.status >= 500;
  }

  return false;
}

export const apiClient = {
  /**
   * Health check for backend connectivity
   */
  async healthCheck(): Promise<boolean> {
    try {
      const controller = createTimeoutController(5000);
      const response = await fetch(`${API_BASE_URL}/health`, {
        signal: controller.signal,
      });
      return response.ok;
    } catch {
      return false;
    }
  },

  async get<T = unknown>(path: string): Promise<ApiResponse<T>> {
    return withRetry(async () => {
      const controller = createTimeoutController();
      const response = await fetch(`${API_BASE_URL}${path}`, {
        signal: controller.signal,
      });
      return handleResponse<ApiResponse<T>>(response);
    }, `GET ${path}`);
  },

  async patch<T = unknown>(path: string, data?: unknown): Promise<ApiResponse<T>> {
    return withRetry(async () => {
      const controller = createTimeoutController();
      const response = await fetch(`${API_BASE_URL}${path}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data || {}),
        signal: controller.signal,
      });
      return handleResponse<ApiResponse<T>>(response);
    }, `PATCH ${path}`);
  },

  async fetchProjects(): Promise<ApiResponse<Project[]>> {
    return withRetry(async () => {
      const controller = createTimeoutController();
      const response = await fetch(`${API_BASE_URL}/api/projects`, {
        signal: controller.signal,
      });
      return handleResponse(response);
    }, "fetchProjects");
  },

  async fetchSessions(projectId: string): Promise<ApiResponse<Session[]>> {
    return withRetry(async () => {
      const controller = createTimeoutController();
      const response = await fetch(
        `${API_BASE_URL}/api/projects/${projectId}/sessions`,
        { signal: controller.signal }
      );
      return handleResponse(response);
    }, `fetchSessions for project ${projectId}`);
  },

  async fetchSession(
    projectId: string,
    sessionId: string
  ): Promise<ApiResponse<Session>> {
    return withRetry(async () => {
      const controller = createTimeoutController();
      const response = await fetch(
        `${API_BASE_URL}/api/projects/${projectId}/sessions/${sessionId}`,
        { signal: controller.signal }
      );
      return handleResponse(response);
    }, `fetchSession ${projectId}/${sessionId}`);
  },

  async createSession(
    projectId: string,
    name: string
  ): Promise<ApiResponse<Session>> {
    return withRetry(async () => {
      const controller = createTimeoutController();
      const response = await fetch(
        `${API_BASE_URL}/api/projects/${projectId}/sessions`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name }),
          signal: controller.signal,
        }
      );
      return handleResponse(response);
    }, `createSession in project ${projectId}`);
  },

  async streamChat(
    projectId: string,
    sessionId: string,
    messages: Array<{ role: "user" | "assistant"; content: string }>
  ): Promise<ReadableStream<Uint8Array>> {
    const controller = createTimeoutController(60000); // 60 second timeout for streaming

    const response = await fetch(
      `${API_BASE_URL}/api/chat/stream`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId,
          sessionId,
          messages,
        }),
        signal: controller.signal,
      }
    );

    if (!response.ok) {
      const error = new HttpError(
        response.status,
        `Failed to start stream: HTTP ${response.status}`
      );
      logger.error("api-client", "streamChat failed", error, {
        projectId,
        sessionId,
      });
      throw error;
    }

    if (!response.body) {
      const error = new HttpError(500, "No response body for streaming");
      logger.error("api-client", "streamChat no body", error);
      throw error;
    }

    return response.body;
  },

  async fetchDocTree(projectId: string): Promise<ApiResponse<DocFile[]>> {
    return withRetry(async () => {
      const controller = createTimeoutController();
      const response = await fetch(
        `${API_BASE_URL}/api/projects/${projectId}/docs`,
        { signal: controller.signal }
      );
      return handleResponse(response);
    }, `fetchDocTree for project ${projectId}`);
  },

  async fetchMarkdownFile(
    projectId: string,
    filePath: string
  ): Promise<ApiResponse<MarkdownContent>> {
    return withRetry(async () => {
      const controller = createTimeoutController();
      const response = await fetch(
        `${API_BASE_URL}/api/projects/${projectId}/docs/${filePath}`,
        { signal: controller.signal }
      );
      return handleResponse(response);
    }, `fetchMarkdownFile ${projectId}/${filePath}`);
  },

  async searchDocs(
    projectId: string,
    query: string
  ): Promise<ApiResponse<SearchResult[]>> {
    return withRetry(async () => {
      const controller = createTimeoutController();
      const response = await fetch(
        `${API_BASE_URL}/api/projects/${projectId}/docs/search?q=${encodeURIComponent(query)}`,
        { signal: controller.signal }
      );
      return handleResponse(response);
    }, `searchDocs in project ${projectId}`);
  },

  async logFrontendError(errorLog: Record<string, unknown>): Promise<void> {
    try {
      const controller = createTimeoutController(5000);
      await fetch(`${API_BASE_URL}/api/logs/frontend-error`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(errorLog),
        signal: controller.signal,
      });
    } catch {
      // Silently fail if backend is unavailable
    }
  },
};
