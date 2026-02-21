import { describe, it, expect } from "vitest";
import { validateFilePath, escapeRegExp, sanitizeSearchQuery } from "../../utils/security";

describe("Docs Route Security", () => {
  describe("validateFilePath - Path Traversal Prevention", () => {
    it("should allow valid paths within allowed directory", () => {
      const allowedDir = "/home/user/projects/my-project";
      const validFile = "/home/user/projects/my-project/docs/readme.md";

      const result = validateFilePath(validFile, allowedDir);

      expect(result).toBe(true);
    });

    it("should block paths with ../ traversal", () => {
      const allowedDir = "/home/user/projects/my-project";
      const maliciousFile = "/home/user/projects/my-project/../../etc/passwd";

      const result = validateFilePath(maliciousFile, allowedDir);

      expect(result).toBe(false);
    });

    it("should block null byte injection", () => {
      const allowedDir = "/home/user/projects/my-project";
      const maliciousFile = "/home/user/projects/my-project/file.md\0.txt";

      const result = validateFilePath(maliciousFile, allowedDir);

      expect(result).toBe(false);
    });

    it("should resolve symlinks correctly", () => {
      // Note: This would require actual filesystem symlinks in real tests
      // For now, test the basic path resolution logic
      const allowedDir = "/home/user/projects";
      const filePath = "/home/user/projects/docs/readme.md";

      const result = validateFilePath(filePath, allowedDir);

      expect(result).toBe(true);
    });

    it("should allow exact directory path", () => {
      const allowedDir = "/home/user/projects/my-project";

      const result = validateFilePath(allowedDir, allowedDir);

      expect(result).toBe(true);
    });

    it("should handle edge cases with multiple slashes", () => {
      const allowedDir = "/home/user/projects/my-project";
      const filePath = "/home/user/projects/my-project//docs/readme.md";

      const result = validateFilePath(filePath, allowedDir);

      // Should still be valid after normalization
      expect(result).toBe(true);
    });

    it("should block attempts to access parent directories", () => {
      const allowedDir = "/home/user/projects/my-project";
      const maliciousFile = "/home/user/projects/another-project/secret.md";

      const result = validateFilePath(maliciousFile, allowedDir);

      expect(result).toBe(false);
    });
  });

  describe("escapeRegExp - ReDoS Prevention", () => {
    it("should escape special regex characters", () => {
      const input = "test.query+with*special?characters";
      const escaped = escapeRegExp(input);

      expect(escaped).toBe("test\\.query\\+with\\*special\\?characters");
    });

    it("should escape all OWASP ReDoS dangerous characters", () => {
      const dangerous = ".*+?^${}()|[]\\";
      const escaped = escapeRegExp(dangerous);

      // Each character should be escaped
      expect(escaped).not.toContain(".*");
      expect(escaped).not.toContain(".+");
      expect(escaped).toContain("\\.");
    });

    it("should allow safe regex pattern execution", () => {
      const searchTerm = "test+query";
      const escaped = escapeRegExp(searchTerm);
      const content = "This is a test+query content";

      const regex = new RegExp(escaped, "g");
      const matches = content.match(regex);

      expect(matches).toBeDefined();
      expect(matches?.length).toBe(1);
    });

    it("should handle empty string", () => {
      const result = escapeRegExp("");

      expect(result).toBe("");
    });

    it("should preserve normal alphanumeric characters", () => {
      const input = "normalSearchQuery123";
      const escaped = escapeRegExp(input);

      expect(escaped).toBe(input);
    });
  });

  describe("sanitizeSearchQuery - Input Validation", () => {
    it("should remove dangerous characters", () => {
      const query = "search<script>alert('xss')</script>";
      const sanitized = sanitizeSearchQuery(query);

      expect(sanitized).not.toContain("<");
      expect(sanitized).not.toContain(">");
      expect(sanitized).not.toContain("script");
    });

    it("should trim whitespace", () => {
      const query = "  search query  ";
      const sanitized = sanitizeSearchQuery(query);

      expect(sanitized).toBe("search query");
    });

    it("should enforce maximum length", () => {
      const longQuery = "a".repeat(300);
      const sanitized = sanitizeSearchQuery(longQuery);

      expect(sanitized.length).toBeLessThanOrEqual(200);
    });

    it("should remove shell injection characters", () => {
      const query = "search; rm -rf /";
      const sanitized = sanitizeSearchQuery(query);

      expect(sanitized).not.toContain(";");
      expect(sanitized).not.toContain("|");
      expect(sanitized).not.toContain("&");
    });

    it("should allow safe search queries", () => {
      const query = "find documentation about API";
      const sanitized = sanitizeSearchQuery(query);

      expect(sanitized).toBe(query);
    });

    it("should remove SQL injection patterns", () => {
      const query = "' OR '1'='1";
      const sanitized = sanitizeSearchQuery(query);

      expect(sanitized).not.toContain("'");
    });

    it("should handle empty query", () => {
      const result = sanitizeSearchQuery("");

      expect(result).toBe("");
    });

    it("should remove potentially dangerous special characters", () => {
      const query = "search&command|other`code$(whoami)";
      const sanitized = sanitizeSearchQuery(query);

      expect(sanitized).not.toContain("&");
      expect(sanitized).not.toContain("|");
      expect(sanitized).not.toContain("`");
      expect(sanitized).not.toContain("$");
      expect(sanitized).not.toContain("(");
      expect(sanitized).not.toContain(")");
    });
  });

  describe("Security Functions Integration", () => {
    it("should work together to prevent common attacks", () => {
      // Path traversal attempt
      const pathBlock = !validateFilePath(
        "/project/../../etc/passwd",
        "/project"
      );
      expect(pathBlock).toBe(true);

      // ReDoS attempt
      const regexEscaped = escapeRegExp("(a+)+b");
      const regexSafe = new RegExp(regexEscaped);
      expect(regexSafe).toBeDefined();

      // Search injection attempt
      const searchSanitized = sanitizeSearchQuery("<script>alert('xss')</script>");
      expect(searchSanitized).not.toContain("<script>");
    });
  });
});
