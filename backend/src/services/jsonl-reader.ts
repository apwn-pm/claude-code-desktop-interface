import { readFileSync } from "fs";
import type { JsonlEntry, ChatMessage } from "@claude-code-desktop/types";

export class JsonlReader {
  /**
   * Parse a JSONL file and extract messages
   * @param filePath - Path to the JSONL file
   * @returns Array of chat messages
   */
  static parseJsonlFile(filePath: string): ChatMessage[] {
    const messages: ChatMessage[] = [];
    let messageCounter = 0;

    try {
      const content = readFileSync(filePath, "utf-8");
      const lines = content.split("\n").filter((line) => line.trim());

      for (const line of lines) {
        try {
          const entry: JsonlEntry = JSON.parse(line);

          // Look for message entries with role information
          if (entry.message && entry.message.role) {
            const message = entry.message;

            // Extract content - handle both string and array formats
            let contentStr = "";
            if (typeof message.content === "string") {
              contentStr = message.content;
            } else if (Array.isArray(message.content)) {
              // Extract text from content array
              contentStr = (message.content as unknown[])
                .map((item: unknown) => {
                  if (typeof item === "string") return item;
                  if (
                    typeof item === "object" &&
                    item !== null &&
                    "text" in item
                  ) {
                    return (item as { text: string }).text;
                  }
                  return "";
                })
                .join("\n");
            }

            if (contentStr) {
              const chatMessage: ChatMessage = {
                id: message.id || `msg_${messageCounter++}`,
                sessionId: (entry.sessionId as string) || "unknown",
                role: (message.role as "user" | "assistant") || "assistant",
                content: contentStr,
                timestamp:
                  (entry.timestamp as string) || new Date().toISOString(),
                model: (message.model as string) || undefined,
              };

              // Extract token usage if available
              if (message.usage) {
                chatMessage.tokens = {
                  input: message.usage.input_tokens || 0,
                  output: message.usage.output_tokens || 0,
                };
              }

              messages.push(chatMessage);
            }
          }
        } catch (lineError) {
          // Log but continue processing other lines
          console.warn(`Warning: Could not parse JSONL line:`, lineError);
        }
      }
    } catch (error) {
      console.error(`Error reading JSONL file ${filePath}:`, error);
      throw error;
    }

    return messages;
  }

  /**
   * Extract token usage statistics from a JSONL file
   * @param filePath - Path to the JSONL file
   * @returns Token usage totals
   */
  static extractTokenUsage(
    filePath: string
  ): { input: number; output: number; cacheRead: number; cacheCreation: number } {
    let inputTokens = 0;
    let outputTokens = 0;
    let cacheReadTokens = 0;
    let cacheCreationTokens = 0;

    try {
      const content = readFileSync(filePath, "utf-8");
      const lines = content.split("\n").filter((line) => line.trim());

      for (const line of lines) {
        try {
          const entry: JsonlEntry = JSON.parse(line);

          if (entry.message && entry.message.usage) {
            const usage = entry.message.usage;
            inputTokens += usage.input_tokens || 0;
            outputTokens += usage.output_tokens || 0;
            cacheReadTokens += usage.cache_read_input_tokens || 0;
            cacheCreationTokens += usage.cache_creation_input_tokens || 0;
          }
        } catch {
          // Skip malformed lines
        }
      }
    } catch (error) {
      console.error(`Error extracting tokens from ${filePath}:`, error);
    }

    return {
      input: inputTokens,
      output: outputTokens,
      cacheRead: cacheReadTokens,
      cacheCreation: cacheCreationTokens,
    };
  }
}
