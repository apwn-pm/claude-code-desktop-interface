import { describe, it, expect, beforeEach } from "vitest";
import { getTaskManager } from "../../services/task-manager";
import type { Task } from "@claude-code-desktop/types";

describe("TaskManager", () => {
  let taskManager: ReturnType<typeof getTaskManager>;

  beforeEach(async () => {
    taskManager = getTaskManager();
    await taskManager.initialize();
  });

  describe("getAllTasks", () => {
    it("should return array of tasks", async () => {
      const tasks = await taskManager.getAllTasks();

      expect(Array.isArray(tasks)).toBe(true);
      expect(tasks.length).toBeGreaterThan(0);
    });

    it("should include required task fields", async () => {
      const tasks = await taskManager.getAllTasks();

      tasks.forEach((task) => {
        expect(task).toHaveProperty("id");
        expect(task).toHaveProperty("subject");
        expect(task).toHaveProperty("description");
        expect(task).toHaveProperty("status");
        expect(task).toHaveProperty("priority");
        expect(task).toHaveProperty("createdAt");
        expect(task).toHaveProperty("updatedAt");
      });
    });

    it("should have valid task statuses", async () => {
      const tasks = await taskManager.getAllTasks();
      const validStatuses = ["pending", "in_progress", "completed", "blocked"];

      tasks.forEach((task) => {
        expect(validStatuses).toContain(task.status);
      });
    });

    it("should have valid task priorities", async () => {
      const tasks = await taskManager.getAllTasks();
      const validPriorities = ["low", "medium", "high"];

      tasks.forEach((task) => {
        expect(validPriorities).toContain(task.priority);
      });
    });
  });

  describe("getTask", () => {
    it("should return specific task by ID", async () => {
      const tasks = await taskManager.getAllTasks();
      const firstTask = tasks[0];

      const task = await taskManager.getTask(firstTask.id);

      expect(task).not.toBeUndefined();
      expect(task?.id).toBe(firstTask.id);
    });

    it("should return undefined for non-existent task", async () => {
      const task = await taskManager.getTask("nonexistent-id");

      expect(task).toBeUndefined();
    });

    it("should return complete task data", async () => {
      const tasks = await taskManager.getAllTasks();
      const task = await taskManager.getTask(tasks[0].id);

      expect(task?.subject).toBeDefined();
      expect(task?.description).toBeDefined();
      expect(task?.status).toBeDefined();
    });
  });

  describe("getTaskStats", () => {
    it("should return dashboard statistics", async () => {
      const stats = await taskManager.getTaskStats();

      expect(stats).toHaveProperty("totalTasks");
      expect(stats).toHaveProperty("pendingTasks");
      expect(stats).toHaveProperty("inProgressTasks");
      expect(stats).toHaveProperty("completedTasks");
      expect(stats).toHaveProperty("blockedTasks");
    });

    it("should have correct task counts", async () => {
      const stats = await taskManager.getTaskStats();
      const tasks = await taskManager.getAllTasks();

      const pendingCount = tasks.filter((t) => t.status === "pending").length;
      const inProgressCount = tasks.filter(
        (t) => t.status === "in_progress"
      ).length;
      const completedCount = tasks.filter((t) => t.status === "completed").length;
      const blockedCount = tasks.filter((t) => t.status === "blocked").length;

      expect(stats.totalTasks).toBe(tasks.length);
      expect(stats.pendingTasks).toBe(pendingCount);
      expect(stats.inProgressTasks).toBe(inProgressCount);
      expect(stats.completedTasks).toBe(completedCount);
      expect(stats.blockedTasks).toBe(blockedCount);
    });

    it("should return non-negative counts", async () => {
      const stats = await taskManager.getTaskStats();

      expect(stats.totalTasks).toBeGreaterThanOrEqual(0);
      expect(stats.pendingTasks).toBeGreaterThanOrEqual(0);
      expect(stats.inProgressTasks).toBeGreaterThanOrEqual(0);
      expect(stats.completedTasks).toBeGreaterThanOrEqual(0);
      expect(stats.blockedTasks).toBeGreaterThanOrEqual(0);
    });
  });

  describe("updateTaskStatus", () => {
    it("should update task status for valid task", async () => {
      const tasks = await taskManager.getAllTasks();
      const taskId = tasks[0].id;
      const originalStatus = tasks[0].status;
      const originalUpdatedAt = tasks[0].updatedAt;

      // Add small delay to ensure timestamp difference
      await new Promise(resolve => setTimeout(resolve, 1));

      const updatedTask = await taskManager.updateTaskStatus(
        taskId,
        "in_progress"
      );

      expect(updatedTask?.status).toBe("in_progress");
      expect(updatedTask?.updatedAt).not.toBe(originalUpdatedAt);
    });

    it("should return undefined for non-existent task", async () => {
      const result = await taskManager.updateTaskStatus("nonexistent", "completed");

      expect(result).toBeUndefined();
    });

    it("should throw error for invalid status", async () => {
      const tasks = await taskManager.getAllTasks();

      expect(async () => {
        await taskManager.updateTaskStatus(tasks[0].id, "invalid_status");
      }).rejects.toThrow();
    });

    it("should set progress to 100 for completed tasks", async () => {
      const tasks = await taskManager.getAllTasks();
      const taskId = tasks[0].id;

      const completedTask = await taskManager.updateTaskStatus(
        taskId,
        "completed"
      );

      expect(completedTask?.progress).toBe(100);
    });

    it("should update timestamp when status changes", async () => {
      const tasks = await taskManager.getAllTasks();
      const taskId = tasks[0].id;
      const originalTask = await taskManager.getTask(taskId);
      const originalTime = originalTask?.updatedAt;

      // Add small delay to ensure timestamp difference
      await new Promise(resolve => setTimeout(resolve, 1));

      await taskManager.updateTaskStatus(taskId, "in_progress");
      const updatedTask = await taskManager.getTask(taskId);

      expect(updatedTask?.updatedAt).not.toBe(originalTime);
    });

    it("should accept valid status values", async () => {
      const tasks = await taskManager.getAllTasks();
      const taskId = tasks[0].id;
      const validStatuses = ["pending", "in_progress", "completed", "blocked"];

      for (const status of validStatuses) {
        const result = await taskManager.updateTaskStatus(taskId, status);
        expect(result?.status).toBe(status);
      }
    });
  });

  describe("initialization", () => {
    it("should initialize with mock tasks", async () => {
      const tasks = await taskManager.getAllTasks();

      expect(tasks.length).toBeGreaterThan(0);
      tasks.forEach((task) => {
        expect(task.id).toBeDefined();
        expect(typeof task.id).toBe("string");
      });
    });

    it("should not reinitialize on second call", async () => {
      const firstCall = await taskManager.getAllTasks();
      const secondCall = await taskManager.getAllTasks();

      expect(firstCall.length).toBe(secondCall.length);
      firstCall.forEach((task, idx) => {
        expect(task.id).toBe(secondCall[idx].id);
      });
    });
  });
});
