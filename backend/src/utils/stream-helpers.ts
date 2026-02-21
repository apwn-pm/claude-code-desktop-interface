/**
 * Format data as Server-Sent Events (SSE) format
 * @param data - The data object to format
 * @returns Formatted SSE string
 */
export function formatSSE(data: unknown): string {
  return `data: ${JSON.stringify(data)}\n\n`;
}

/**
 * Parse streaming response and emit events
 * @param stream - The response stream
 * @param onData - Callback for each data event
 * @param onError - Callback for errors
 */
export async function parseStreamResponse(
  stream: AsyncIterable<unknown>,
  onData: (data: unknown) => void,
  onError: (error: Error) => void
): Promise<void> {
  try {
    for await (const event of stream) {
      onData(event);
    }
  } catch (error) {
    onError(error instanceof Error ? error : new Error(String(error)));
  }
}

/**
 * Create an abort controller for request cancellation
 * @param timeoutMs - Timeout in milliseconds (default: 300000 = 5 minutes)
 * @returns AbortController instance
 */
export function createAbortController(timeoutMs: number = 300000): AbortController {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  // Store the timeout ID for cleanup
  (controller as unknown as { _timeoutId: NodeJS.Timeout })._timeoutId = timeoutId;

  return controller;
}

/**
 * Clean up abort controller resources
 * @param controller - AbortController instance
 */
export function cleanupAbortController(controller: AbortController): void {
  const timeoutId = (controller as unknown as { _timeoutId?: NodeJS.Timeout })._timeoutId;
  if (timeoutId) {
    clearTimeout(timeoutId);
  }
}
