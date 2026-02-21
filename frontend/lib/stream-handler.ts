/**
 * Utility functions for handling Server-Sent Events (SSE) streaming
 * with comprehensive error handling and recovery
 */

import { StreamError } from "./error-handler";
import { logger } from "./logger";

export interface StreamChunk {
  type: "content_block_delta" | "content_block_start" | "message_stop" | "message_delta" | "message_start" | "error";
  text?: string;
  error?: string;
  delta?: {
    type?: string;
    text?: string;
  };
  [key: string]: unknown;
}

const STREAM_TIMEOUT = 30000; // 30 seconds without data
const STREAM_MAX_BUFFER = 1024 * 1024; // 1MB max buffer

/**
 * Parse a single SSE event line
 */
function parseSSELine(line: string): StreamChunk | null {
  if (!line.startsWith("data: ")) {
    return null;
  }

  try {
    const jsonStr = line.substring("data: ".length);
    const data = JSON.parse(jsonStr);
    return data as StreamChunk;
  } catch (error) {
    logger.warn("stream-handler", "Failed to parse SSE line", {
      line: line.substring(0, 100),
      error: String(error),
    });
    return null;
  }
}

/**
 * Stream response from fetch with event handling
 * Calls onChunk for each content chunk received
 * Calls onComplete when stream ends
 * Calls onError if stream fails
 */
export async function streamFetch({
  url,
  method = "POST",
  body,
  headers = {},
  onChunk,
  onComplete,
  onError,
  signal,
}: {
  url: string;
  method?: string;
  body?: BodyInit;
  headers?: HeadersInit;
  onChunk?: (chunk: StreamChunk) => void;
  onComplete?: () => void;
  onError?: (error: Error) => void;
  signal?: AbortSignal;
}): Promise<void> {
  let reader: ReadableStreamDefaultReader<Uint8Array> | null = null;
  let timeoutHandle: ReturnType<typeof setTimeout> | null = null;
  let isCompleted = false;

  try {
    const response = await fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...headers,
      },
      body,
      signal,
    });

    if (!response.ok) {
      const error = new StreamError(
        `Stream failed: ${response.status} ${response.statusText}`,
        "HTTP_ERROR",
        false
      );
      logger.error("stream-handler", "Stream HTTP error", error, {
        status: response.status,
        url,
      });
      throw error;
    }

    reader = response.body?.getReader() ?? null;
    if (!reader) {
      const error = new StreamError("Response body is not readable", "NO_BODY", false);
      logger.error("stream-handler", "No readable body", error);
      throw error;
    }

    const decoder = new TextDecoder();
    let buffer = "";
    let bufferSize = 0;

    const resetTimeout = () => {
      if (timeoutHandle) clearTimeout(timeoutHandle);
      timeoutHandle = setTimeout(() => {
        const error = new StreamError(
          "Stream timeout: No data received for 30 seconds",
          "TIMEOUT",
          true
        );
        logger.error("stream-handler", "Stream timeout", error);
        onError?.(error);
        reader?.cancel();
      }, STREAM_TIMEOUT);
    };

    resetTimeout();

    while (true) {
      const { done, value } = await reader.read();

      if (done) {
        break;
      }

      resetTimeout();

      // Check buffer size
      bufferSize += value.byteLength;
      if (bufferSize > STREAM_MAX_BUFFER) {
        const error = new StreamError(
          "Stream buffer exceeded maximum size",
          "BUFFER_OVERFLOW",
          false
        );
        logger.error("stream-handler", "Buffer overflow", error);
        throw error;
      }

      buffer += decoder.decode(value, { stream: true });

      // Process complete lines
      const lines = buffer.split("\n");
      buffer = lines[lines.length - 1]; // Keep incomplete line in buffer

      for (let i = 0; i < lines.length - 1; i++) {
        const line = lines[i].trim();

        if (line === "") {
          continue; // Skip empty lines
        }

        const chunk = parseSSELine(line);
        if (chunk) {
          if (chunk.type === "error") {
            const error = new StreamError(
              chunk.error || "Unknown stream error",
              "SERVER_ERROR",
              false
            );
            logger.error("stream-handler", "Stream server error", error);
            onError?.(error);
            return;
          }
          onChunk?.(chunk);
        }
      }
    }

    // Process any remaining buffer
    if (buffer.trim()) {
      const chunk = parseSSELine(buffer.trim());
      if (chunk) {
        onChunk?.(chunk);
      }
    }

    isCompleted = true;
    onComplete?.();
    logger.info("stream-handler", "Stream completed successfully");
  } catch (error) {
    if (!isCompleted) {
      const streamError = error instanceof StreamError
        ? error
        : error instanceof Error
          ? new StreamError(error.message, "UNKNOWN", true)
          : new StreamError(String(error), "UNKNOWN", true);

      logger.error("stream-handler", "Stream error", streamError, { url });
      onError?.(streamError);
    }
  } finally {
    // Cleanup
    if (timeoutHandle) clearTimeout(timeoutHandle);
    if (reader) {
      reader.cancel().catch((e) => {
        logger.debug("stream-handler", "Error canceling reader", { error: String(e) });
      });
    }
  }
}

/**
 * Create an abort controller for stream cancellation
 */
export function createStreamAbort(): AbortController {
  return new AbortController();
}

/**
 * Parse Anthropic API response format
 * Expects events with content_block_delta containing delta.text
 */
export function extractTextFromChunk(chunk: StreamChunk): string {
  if (chunk.type === "content_block_delta" && chunk.delta?.text) {
    return chunk.delta.text;
  }
  return "";
}

/**
 * Format chunks into complete text
 */
export function formatChunksToText(chunks: StreamChunk[]): string {
  return chunks
    .filter((c) => c.type === "content_block_delta" && c.delta?.text)
    .map((c) => c.delta?.text || "")
    .join("");
}
