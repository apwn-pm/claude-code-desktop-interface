import { Router, Request, Response } from "express";
import type { ApiResponse, Task, DashboardStats } from "@claude-code-desktop/types";
import { getTaskManager } from '../services/task-manager';

const router = Router();

/**
 * GET /api/tasks
 * Returns all tasks from the task list
 */
router.get(
  "/",
  async (
    req: Request<{}, {}, {}, { status?: string; assignee?: string; search?: string }>,
    res: Response<ApiResponse<Task[]>>
  ) => {
    try {
      const taskManager = getTaskManager();
      const { status, assignee, search } = req.query;

      let tasks = await taskManager.getAllTasks();

      // Apply filters
      if (status) {
        tasks = tasks.filter(t => t.status === status);
      }

      if (assignee) {
        tasks = tasks.filter(t => t.assignee === assignee);
      }

      if (search) {
        const searchLower = (search as string).toLowerCase();
        tasks = tasks.filter(t =>
          t.subject.toLowerCase().includes(searchLower) ||
          t.description.toLowerCase().includes(searchLower)
        );
      }

      res.json({
        success: true,
        data: tasks,
      });
    } catch (error) {
      console.error("Error fetching tasks:", error);
      res.status(500).json({
        success: false,
        error: "Failed to fetch tasks",
      });
    }
  }
);

/**
 * GET /api/tasks/stats
 * Returns dashboard statistics
 */
router.get(
  "/stats",
  async (
    req: Request,
    res: Response<ApiResponse<DashboardStats>>
  ) => {
    try {
      const taskManager = getTaskManager();
      const stats = await taskManager.getTaskStats();

      res.json({
        success: true,
        data: stats,
      });
    } catch (error) {
      console.error("Error fetching task stats:", error);
      res.status(500).json({
        success: false,
        error: "Failed to fetch task statistics",
      });
    }
  }
);

/**
 * GET /api/tasks/:taskId
 * Returns a specific task
 */
router.get(
  "/:taskId",
  async (
    req: Request<{ taskId: string }>,
    res: Response<ApiResponse<Task>>
  ) => {
    try {
      const { taskId } = req.params;
      const taskManager = getTaskManager();
      const task = await taskManager.getTask(taskId);

      if (!task) {
        res.status(404).json({
          success: false,
          error: `Task ${taskId} not found`,
        });
        return;
      }

      res.json({
        success: true,
        data: task,
      });
    } catch (error) {
      console.error("Error fetching task:", error);
      res.status(500).json({
        success: false,
        error: "Failed to fetch task",
      });
    }
  }
);

/**
 * PATCH /api/tasks/:taskId
 * Updates a task status
 */
router.patch(
  "/:taskId",
  async (
    req: Request<{ taskId: string }, {}, { status?: string }>,
    res: Response<ApiResponse<Task>>
  ) => {
    try {
      const { taskId } = req.params;
      const { status } = req.body;

      if (!status) {
        res.status(400).json({
          success: false,
          error: "Status is required",
        });
        return;
      }

      const taskManager = getTaskManager();
      const task = await taskManager.updateTaskStatus(taskId, status);

      if (!task) {
        res.status(404).json({
          success: false,
          error: `Task ${taskId} not found`,
        });
        return;
      }

      res.json({
        success: true,
        data: task,
      });
    } catch (error) {
      console.error("Error updating task:", error);
      res.status(500).json({
        success: false,
        error: "Failed to update task",
      });
    }
  }
);

export default router;
