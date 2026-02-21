import { readdirSync, statSync } from "fs";
import { join } from "path";
import { homedir } from "os";
import type { Project } from "@claude-code-desktop/types";

export class ProjectManager {
  private projectsDir: string;

  constructor() {
    this.projectsDir = join(homedir(), ".claude", "projects");
  }

  /**
   * Discover all available projects in ~/.claude/projects/
   * @returns Array of projects
   */
  discoverProjects(): Project[] {
    const projects: Project[] = [];

    try {
      const entries = readdirSync(this.projectsDir, { withFileTypes: true });

      for (const entry of entries) {
        // Skip hidden files and . or ..
        if (entry.name.startsWith(".")) {
          continue;
        }

        if (entry.isDirectory()) {
          const projectPath = join(this.projectsDir, entry.name);
          const stats = statSync(projectPath);

          // Count JSONL files as sessions
          const files = readdirSync(projectPath);
          const jsonlCount = files.filter((f) => f.endsWith(".jsonl")).length;

          const project: Project = {
            id: entry.name,
            path: projectPath,
            createdAt: stats.birthtime.toISOString(),
            lastAccessedAt: stats.mtime.toISOString(),
            sessionCount: jsonlCount,
          };

          projects.push(project);
        }
      }
    } catch (error) {
      console.error("Error discovering projects:", error);
    }

    return projects;
  }

  /**
   * Get information about a specific project
   * @param projectId - The project ID (directory name)
   * @returns Project information or null if not found
   */
  getProjectInfo(projectId: string): Project | null {
    try {
      const projectPath = join(this.projectsDir, projectId);
      const stats = statSync(projectPath);

      // Count JSONL files as sessions
      const files = readdirSync(projectPath);
      const jsonlCount = files.filter((f) => f.endsWith(".jsonl")).length;

      return {
        id: projectId,
        path: projectPath,
        createdAt: stats.birthtime.toISOString(),
        lastAccessedAt: stats.mtime.toISOString(),
        sessionCount: jsonlCount,
      };
    } catch (error) {
      console.error(`Error getting project info for ${projectId}:`, error);
      return null;
    }
  }

  /**
   * Get full path to a project
   * @param projectId - The project ID
   * @returns Full path or null if not found
   */
  getProjectPath(projectId: string): string | null {
    try {
      const projectPath = join(this.projectsDir, projectId);
      statSync(projectPath); // Verify it exists
      return projectPath;
    } catch {
      return null;
    }
  }
}
