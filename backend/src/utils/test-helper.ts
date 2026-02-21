import { readFileSync, writeFileSync, mkdirSync } from "fs";
import { join } from "path";
import { JsonlReader } from "../services/jsonl-reader";
import type { ChatMessage, JsonlEntry } from "@claude-code-desktop/types";

export class TestHelper {
  /**
   * Generate sample JSONL data for testing
   * @returns Array of JSONL entries
   */
  static generateSampleJsonlData(): JsonlEntry[] {
    return [
      {
        type: "user",
        message: {
          content: "What is TypeScript?",
          role: "user",
        },
        sessionId: "test-session-001",
        timestamp: "2026-02-20T22:00:00.000Z",
      },
      {
        type: "assistant",
        message: {
          content:
            "TypeScript is a programming language built on top of JavaScript that adds static type checking. It helps catch errors early and improve code quality.",
          role: "assistant",
          model: "claude-3-5-sonnet",
          id: "msg_001",
          usage: {
            input_tokens: 15,
            output_tokens: 30,
            cache_read_input_tokens: 100,
            cache_creation_input_tokens: 50,
          },
        },
        sessionId: "test-session-001",
        timestamp: "2026-02-20T22:00:05.000Z",
      },
      {
        type: "user",
        message: {
          content: "How do I use interfaces in TypeScript?",
          role: "user",
        },
        sessionId: "test-session-001",
        timestamp: "2026-02-20T22:00:10.000Z",
      },
      {
        type: "assistant",
        message: {
          content: `Interfaces in TypeScript define the structure of objects. Here's an example:

\`\`\`typescript
interface User {
  id: number;
  name: string;
  email?: string; // Optional property
}

const user: User = {
  id: 1,
  name: "John Doe"
};
\`\`\`

Interfaces can also extend other interfaces and define method signatures.`,
          role: "assistant",
          model: "claude-3-5-sonnet",
          id: "msg_002",
          usage: {
            input_tokens: 20,
            output_tokens: 85,
            cache_read_input_tokens: 200,
            cache_creation_input_tokens: 100,
          },
        },
        sessionId: "test-session-001",
        timestamp: "2026-02-20T22:00:20.000Z",
      },
    ];
  }

  /**
   * Create a temporary test JSONL file
   * @param outputPath - Path where to write the file
   * @returns Path to created file
   */
  static createTestJsonlFile(outputPath: string): string {
    const data = this.generateSampleJsonlData();
    const lines = data.map((entry) => JSON.stringify(entry)).join("\n");

    writeFileSync(outputPath, lines);
    return outputPath;
  }

  /**
   * Validate that a parsed JSONL file has correct structure
   * @param messages - Parsed messages from JSONL file
   * @returns true if valid, false otherwise
   */
  static validateParsedMessages(messages: ChatMessage[]): boolean {
    if (!Array.isArray(messages)) {
      return false;
    }

    for (const msg of messages) {
      if (
        !msg.id ||
        !msg.role ||
        !msg.content ||
        !msg.sessionId ||
        !msg.timestamp
      ) {
        return false;
      }

      if (!["user", "assistant"].includes(msg.role)) {
        return false;
      }
    }

    return true;
  }

  /**
   * Check if test JSONL file exists and is readable
   * @param filePath - Path to check
   * @returns true if file exists and is readable
   */
  static isFileReadable(filePath: string): boolean {
    try {
      readFileSync(filePath, "utf-8");
      return true;
    } catch {
      return false;
    }
  }
}
