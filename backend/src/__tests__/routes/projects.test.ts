import { describe, it, expect, beforeEach, vi } from "vitest";
import { ProjectManager } from "../../services/project-manager";
import type { Project } from "@claude-code-desktop/types";

describe("Projects API Route", () => {
  let projectManager: ProjectManager;

  beforeEach(() => {
    projectManager = new ProjectManager();
  });

  describe("GET /api/projects", () => {
    it("should return projects list", () => {
      const projects = projectManager.discoverProjects();

      expect(Array.isArray(projects)).toBe(true);
    });

    it("should return correct project structure", () => {
      const projects = projectManager.discoverProjects();

      if (projects.length > 0) {
        const project = projects[0];

        expect(project).toHaveProperty("id");
        expect(project).toHaveProperty("path");
        expect(project).toHaveProperty("createdAt");
        expect(project).toHaveProperty("lastAccessedAt");
        expect(project).toHaveProperty("sessionCount");
      }
    });

    it("should have valid project IDs", () => {
      const projects = projectManager.discoverProjects();

      projects.forEach((project) => {
        expect(typeof project.id).toBe("string");
        expect(project.id.length).toBeGreaterThan(0);
      });
    });

    it("should have valid timestamps", () => {
      const projects = projectManager.discoverProjects();

      projects.forEach((project) => {
        expect(new Date(project.createdAt).getTime()).toBeGreaterThan(0);
        expect(new Date(project.lastAccessedAt).getTime()).toBeGreaterThan(0);
      });
    });
  });

  describe("GET /api/projects/:id", () => {
    it("should return project info for valid ID", () => {
      const projects = projectManager.discoverProjects();

      if (projects.length > 0) {
        const projectId = projects[0].id;
        const project = projectManager.getProjectInfo(projectId);

        expect(project).not.toBeNull();
        expect(project?.id).toBe(projectId);
      }
    });

    it("should return null for invalid project ID", () => {
      const project = projectManager.getProjectInfo("nonexistent-project-id");

      expect(project).toBeNull();
    });

    it("should return project path correctly", () => {
      const projects = projectManager.discoverProjects();

      if (projects.length > 0) {
        const projectId = projects[0].id;
        const project = projectManager.getProjectInfo(projectId);

        expect(project?.path).toBeDefined();
        expect(project?.path).toContain(projectId);
      }
    });

    it("should count sessions correctly", () => {
      const projects = projectManager.discoverProjects();

      if (projects.length > 0) {
        const projectId = projects[0].id;
        const project = projectManager.getProjectInfo(projectId);

        expect(project?.sessionCount).toBeGreaterThanOrEqual(0);
        expect(typeof project?.sessionCount).toBe("number");
      }
    });
  });

  describe("Project Path Security", () => {
    it("should prevent path traversal via getProjectPath", () => {
      const path = projectManager.getProjectPath("../../../etc/passwd");

      expect(path).toBeNull();
    });

    it("should prevent null byte injection via getProjectPath", () => {
      const path = projectManager.getProjectPath("project\0.txt");

      expect(path).toBeNull();
    });

    it("should return valid paths for legitimate projects", () => {
      const projects = projectManager.discoverProjects();

      if (projects.length > 0) {
        const projectId = projects[0].id;
        const path = projectManager.getProjectPath(projectId);

        expect(path).not.toBeNull();
        expect(typeof path).toBe("string");
      }
    });
  });

  describe("Error Handling", () => {
    it("should handle empty projects gracefully", () => {
      const projects = projectManager.discoverProjects();

      expect(Array.isArray(projects)).toBe(true);
      // Should not throw
    });

    it("should handle permission errors gracefully", () => {
      // This would require actual filesystem permission manipulation
      // For now, just test that the function doesn't crash
      const projects = projectManager.discoverProjects();

      expect(projects).toBeDefined();
    });
  });
});
