import { Router, Request, Response } from "express";
import { join, resolve, normalize } from "path";
import { existsSync } from "fs";
import { MarkdownReader } from "../services/markdown-reader";
import { DocIndexer } from "../services/doc-indexer";
import { ProjectManager } from "../services/project-manager";
import type { ApiResponse, DocFile, MarkdownContent, SearchResult } from "@claude-code-desktop/types";
import { validateFilePath } from "../utils/security";

const router = Router({ mergeParams: true });
const markdownReader = new MarkdownReader();
const docIndexer = new DocIndexer();
const projectManager = new ProjectManager();

/**
 * GET /api/projects/:projectId/docs
 * Get the file tree of all markdown files in the project
 */
router.get(
  "/",
  (
    req: Request<{ projectId: string }>,
    res: Response<ApiResponse<DocFile[]>>
  ) => {
    try {
      const { projectId } = req.params;

      // Get project path
      const projectPath = projectManager.getProjectPath(projectId);
      if (!projectPath) {
        res.status(404).json({
          success: false,
          error: `Project not found: ${projectId}`,
        });
        return;
      }

      // Build file tree
      const fileTree = markdownReader.buildFileTree(projectPath);

      // Initialize search index
      docIndexer.buildIndex(projectPath);

      res.json({
        success: true,
        data: fileTree,
      });
    } catch (error) {
      console.error("Error fetching docs tree:", error);
      res.status(500).json({
        success: false,
        error: "Failed to fetch documentation tree",
      });
    }
  }
);

/**
 * GET /api/projects/:projectId/docs/search?q=term
 * Search for a term across all markdown files
 */
router.get(
  "/search",
  (
    req: Request<{ projectId: string }, unknown, unknown, { q?: string }>,
    res: Response<ApiResponse<SearchResult[]>>
  ) => {
    try {
      const { projectId } = req.params;
      const { q } = req.query;

      if (!q || typeof q !== "string" || q.trim().length === 0) {
        res.status(400).json({
          success: false,
          error: "Search query is required",
        });
        return;
      }

      // Get project path
      const projectPath = projectManager.getProjectPath(projectId);
      if (!projectPath) {
        res.status(404).json({
          success: false,
          error: `Project not found: ${projectId}`,
        });
        return;
      }

      // Ensure index is built
      if (docIndexer["index"].length === 0) {
        docIndexer.buildIndex(projectPath);
      }

      // Perform search
      const results = docIndexer.search(q.trim(), 20);

      res.json({
        success: true,
        data: results,
      });
    } catch (error) {
      console.error("Error searching docs:", error);
      res.status(500).json({
        success: false,
        error: "Failed to search documentation",
      });
    }
  }
);

/**
 * GET /api/projects/:projectId/docs/*
 * Get the content of a specific markdown file
 * The * is a catch-all for the file path
 */
router.get(
  "/:filePath(*)",
  (
    req: Request<{ projectId: string; filePath: string }>,
    res: Response<ApiResponse<MarkdownContent>>
  ) => {
    try {
      const { projectId, filePath } = req.params;

      if (!filePath || filePath === "") {
        res.status(400).json({
          success: false,
          error: "File path is required",
        });
        return;
      }

      // Get project path
      const projectPath = projectManager.getProjectPath(projectId);
      if (!projectPath) {
        res.status(404).json({
          success: false,
          error: `Project not found: ${projectId}`,
        });
        return;
      }

      // Construct full file path (ensure it's within the project)
      const fullPath = resolve(join(projectPath, filePath));
      const resolvedProjectPath = resolve(projectPath);

      // Comprehensive security validation
      if (!validateFilePath(fullPath, resolvedProjectPath)) {
        res.status(403).json({
          success: false,
          error: "Access denied: path outside project directory",
        });
        return;
      }

      // Read the file
      const content = markdownReader.readMarkdownFile(fullPath);
      if (!content) {
        res.status(404).json({
          success: false,
          error: `File not found: ${filePath}`,
        });
        return;
      }

      res.json({
        success: true,
        data: content,
      });
    } catch (error) {
      console.error("Error reading markdown file:", error);
      res.status(500).json({
        success: false,
        error: "Failed to read markdown file",
      });
    }
  }
);

export default router;
