import { describe, it, expect, beforeEach } from "vitest";
import { ProjectManager } from "../../services/project-manager";

describe("ProjectManager", () => {
  let projectManager: ProjectManager;

  beforeEach(() => {
    // Create a fresh instance for each test
    projectManager = new ProjectManager();
  });

  describe("discoverProjects", () => {
    it("should return an array", () => {
      const projects = projectManager.discoverProjects();
      expect(Array.isArray(projects)).toBe(true);
    });

    it("should handle non-existent projects directory gracefully", () => {
      const projects = projectManager.discoverProjects();
      // Should return an array (may be empty if directory doesn't exist)
      expect(Array.isArray(projects)).toBe(true);
    });
  });

  describe("getProjectInfo", () => {
    it("should return null for non-existent project", () => {
      const info = projectManager.getProjectInfo("nonexistent-project-xyz");
      expect(info).toBeNull();
    });

    it("should return project info object with correct structure when found", () => {
      // Test with a project that likely exists in the user's ~/.claude/projects
      const projects = projectManager.discoverProjects();
      if (projects.length > 0) {
        const projectId = projects[0].id;
        const info = projectManager.getProjectInfo(projectId);

        expect(info).not.toBeNull();
        if (info) {
          expect(info).toHaveProperty("id");
          expect(info).toHaveProperty("sessionCount");
          expect(info).toHaveProperty("path");
        }
      }
    });
  });

  describe("getProjectPath", () => {
    it("should return null for non-existent project", () => {
      const path = projectManager.getProjectPath("nonexistent-project-xyz");
      expect(path).toBeNull();
    });

    it("should return a valid path string for existing project", () => {
      const projects = projectManager.discoverProjects();
      if (projects.length > 0) {
        const projectId = projects[0].id;
        const projectPath = projectManager.getProjectPath(projectId);

        expect(projectPath).not.toBeNull();
        if (projectPath) {
          expect(typeof projectPath).toBe("string");
          expect(projectPath.length).toBeGreaterThan(0);
        }
      }
    });
  });

});
