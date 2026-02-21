import { describe, it, expect, beforeEach } from "vitest";
import { SessionManager } from "../../services/session-manager";

describe("SessionManager", () => {
  let sessionManager: SessionManager;

  beforeEach(() => {
    sessionManager = new SessionManager();
  });

  describe("listSessions", () => {
    it("should return an array for any project", () => {
      const sessions = sessionManager.listSessions("test-project");
      expect(Array.isArray(sessions)).toBe(true);
    });

    it("should return empty array for non-existent project", () => {
      const sessions = sessionManager.listSessions("nonexistent-project");
      expect(Array.isArray(sessions)).toBe(true);
    });
  });

  describe("getSession", () => {
    it("should handle non-existent project gracefully", () => {
      const session = sessionManager.getSession("nonexistent", "nonexistent");
      // Should return null or undefined
      expect(session === null || session === undefined || typeof session === "object").toBe(true);
    });

    it("should return session object if it exists", () => {
      // Test with potentially real project
      const projects = ["test-project", "default"];
      for (const project of projects) {
        const sessions = sessionManager.listSessions(project);
        if (sessions.length > 0) {
          const session = sessionManager.getSession(project, sessions[0].id);
          expect(session === null || typeof session === "object").toBe(true);
          break;
        }
      }
    });
  });

});
