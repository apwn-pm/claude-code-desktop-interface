import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { JsonlReader } from "../../services/jsonl-reader";
import * as fs from "fs";
import * as path from "path";

describe("JsonlReader", () => {
  const testDir = path.join(__dirname, "test-data");
  const testFile = path.join(testDir, "test.jsonl");

  beforeEach(() => {
    // Create test directory if it doesn't exist
    if (!fs.existsSync(testDir)) {
      fs.mkdirSync(testDir, { recursive: true });
    }
  });

  afterEach(() => {
    // Clean up test files
    if (fs.existsSync(testFile)) {
      fs.unlinkSync(testFile);
    }
  });

  describe("parseJsonlFile", () => {
    it("should parse valid JSONL with string content", () => {
      const jsonlContent = `{"message":{"role":"user","content":"Hello"},"sessionId":"session1","timestamp":"2024-01-01T00:00:00Z"}
{"message":{"role":"assistant","content":"Hi there"},"sessionId":"session1","timestamp":"2024-01-01T00:01:00Z"}`;

      fs.writeFileSync(testFile, jsonlContent);
      const messages = JsonlReader.parseJsonlFile(testFile);

      expect(messages).toHaveLength(2);
      expect(messages[0].role).toBe("user");
      expect(messages[0].content).toBe("Hello");
      expect(messages[1].role).toBe("assistant");
      expect(messages[1].content).toBe("Hi there");
    });

    it("should parse JSONL with array content", () => {
      const jsonlContent = `{"message":{"role":"user","content":[{"text":"Hello"},{"text":" world"}]},"sessionId":"session1"}`;

      fs.writeFileSync(testFile, jsonlContent);
      const messages = JsonlReader.parseJsonlFile(testFile);

      expect(messages).toHaveLength(1);
      expect(messages[0].content).toBe("Hello\n world");
    });

    it("should extract token usage when present", () => {
      const jsonlContent = `{"message":{"role":"assistant","content":"Hello","usage":{"input_tokens":10,"output_tokens":5}},"sessionId":"session1"}`;

      fs.writeFileSync(testFile, jsonlContent);
      const messages = JsonlReader.parseJsonlFile(testFile);

      expect(messages[0].tokens).toEqual({ input: 10, output: 5 });
    });

    it("should handle empty file", () => {
      fs.writeFileSync(testFile, "");
      const messages = JsonlReader.parseJsonlFile(testFile);

      expect(messages).toHaveLength(0);
    });

    it("should skip invalid JSON lines and continue processing", () => {
      const jsonlContent = `{"message":{"role":"user","content":"Valid"},"sessionId":"session1"}
this is not json
{"message":{"role":"assistant","content":"Also valid"},"sessionId":"session1"}`;

      fs.writeFileSync(testFile, jsonlContent);
      const messages = JsonlReader.parseJsonlFile(testFile);

      expect(messages).toHaveLength(2);
      expect(messages[0].content).toBe("Valid");
      expect(messages[1].content).toBe("Also valid");
    });

    it("should handle lines with only whitespace", () => {
      const jsonlContent = `{"message":{"role":"user","content":"Test"},"sessionId":"session1"}


{"message":{"role":"assistant","content":"OK"},"sessionId":"session1"}`;

      fs.writeFileSync(testFile, jsonlContent);
      const messages = JsonlReader.parseJsonlFile(testFile);

      expect(messages).toHaveLength(2);
    });

    it("should throw error for non-existent file", () => {
      const nonExistentFile = path.join(testDir, "nonexistent.jsonl");

      expect(() => {
        JsonlReader.parseJsonlFile(nonExistentFile);
      }).toThrow();
    });

    it("should use default values for missing fields", () => {
      const jsonlContent = `{"message":{"role":"user","content":"Test"}}`;

      fs.writeFileSync(testFile, jsonlContent);
      const messages = JsonlReader.parseJsonlFile(testFile);

      expect(messages[0].sessionId).toBe("unknown");
      expect(messages[0].timestamp).toBeDefined();
      expect(messages[0].id).toBeDefined();
    });

    it("should handle complex content arrays", () => {
      const jsonlContent = `{"message":{"role":"assistant","content":[{"type":"text","text":"Hello"},{"type":"text","text":"World"}]},"sessionId":"session1"}`;

      fs.writeFileSync(testFile, jsonlContent);
      const messages = JsonlReader.parseJsonlFile(testFile);

      expect(messages[0].content).toBe("Hello\nWorld");
    });

    it("should ignore entries without message.role", () => {
      const jsonlContent = `{"message":{"content":"No role"},"sessionId":"session1"}
{"message":{"role":"user","content":"Has role"},"sessionId":"session1"}`;

      fs.writeFileSync(testFile, jsonlContent);
      const messages = JsonlReader.parseJsonlFile(testFile);

      expect(messages).toHaveLength(1);
      expect(messages[0].content).toBe("Has role");
    });
  });

  describe("extractTokenUsage", () => {
    it("should extract token counts from JSONL", () => {
      const jsonlContent = `{"message":{"usage":{"input_tokens":100,"output_tokens":50}},"sessionId":"session1"}
{"message":{"usage":{"input_tokens":75,"output_tokens":25}},"sessionId":"session1"}`;

      fs.writeFileSync(testFile, jsonlContent);
      const usage = JsonlReader.extractTokenUsage(testFile);

      expect(usage.input).toBe(175);
      expect(usage.output).toBe(75);
    });

    it("should extract cache tokens when present", () => {
      const jsonlContent = `{"message":{"usage":{"input_tokens":100,"output_tokens":50,"cache_read_input_tokens":20,"cache_creation_input_tokens":30}}}`;

      fs.writeFileSync(testFile, jsonlContent);
      const usage = JsonlReader.extractTokenUsage(testFile);

      expect(usage.input).toBe(100);
      expect(usage.output).toBe(50);
      expect(usage.cacheRead).toBe(20);
      expect(usage.cacheCreation).toBe(30);
    });

    it("should return zero counts for empty file", () => {
      fs.writeFileSync(testFile, "");
      const usage = JsonlReader.extractTokenUsage(testFile);

      expect(usage.input).toBe(0);
      expect(usage.output).toBe(0);
      expect(usage.cacheRead).toBe(0);
      expect(usage.cacheCreation).toBe(0);
    });

    it("should skip entries without usage data", () => {
      const jsonlContent = `{"message":{"content":"No usage"}}
{"message":{"usage":{"input_tokens":50,"output_tokens":25}}}`;

      fs.writeFileSync(testFile, jsonlContent);
      const usage = JsonlReader.extractTokenUsage(testFile);

      expect(usage.input).toBe(50);
      expect(usage.output).toBe(25);
    });

    it("should handle missing token fields gracefully", () => {
      const jsonlContent = `{"message":{"usage":{"input_tokens":100}}}
{"message":{"usage":{"output_tokens":50}}}`;

      fs.writeFileSync(testFile, jsonlContent);
      const usage = JsonlReader.extractTokenUsage(testFile);

      expect(usage.input).toBe(100);
      expect(usage.output).toBe(50);
    });

    it("should not throw on malformed lines", () => {
      const jsonlContent = `{"message":{"usage":{"input_tokens":100,"output_tokens":50}}}
invalid json line
{"message":{"usage":{"input_tokens":25,"output_tokens":10}}}`;

      fs.writeFileSync(testFile, jsonlContent);

      expect(() => {
        JsonlReader.extractTokenUsage(testFile);
      }).not.toThrow();

      const usage = JsonlReader.extractTokenUsage(testFile);
      expect(usage.input).toBe(125);
      expect(usage.output).toBe(60);
    });

    it("should handle non-existent file gracefully", () => {
      const nonExistentFile = path.join(testDir, "nonexistent.jsonl");

      const usage = JsonlReader.extractTokenUsage(nonExistentFile);

      expect(usage.input).toBe(0);
      expect(usage.output).toBe(0);
    });
  });
});
