import { Router, Request, Response } from "express";
import { ProjectManager } from '../services/project-manager';
import type { ApiResponse, Project } from "@claude-code-desktop/types";

const router = Router();
const projectManager = new ProjectManager();

/**
 * GET /api/projects
 * Returns all available projects in ~/.claude/projects/
 */
router.get("/", (req: Request, res: Response<ApiResponse<Project[]>>) => {
  try {
    const projects = projectManager.discoverProjects();
    res.json({
      success: true,
      data: projects,
    });
  } catch (error) {
    console.error("Error fetching projects:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch projects",
    });
  }
});

/**
 * GET /api/projects/:projectId
 * Returns details for a specific project
 */
router.get(
  "/:projectId",
  (req: Request<{ projectId: string }>, res: Response<ApiResponse<Project>>) => {
    try {
      const { projectId } = req.params;
      const project = projectManager.getProjectInfo(projectId);

      if (!project) {
        res.status(404).json({
          success: false,
          error: `Project not found: ${projectId}`,
        });
        return;
      }

      res.json({
        success: true,
        data: project,
      });
    } catch (error) {
      console.error("Error fetching project:", error);
      res.status(500).json({
        success: false,
        error: "Failed to fetch project",
      });
    }
  }
);

export default router;
