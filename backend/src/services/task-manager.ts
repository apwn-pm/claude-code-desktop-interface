import type { Task, DashboardStats } from "@claude-code-desktop/types";

/**
 * TaskManager - Manages tasks from the platform's task system
 * In a real implementation, this would read from the task database/API
 * For now, we'll use mock data and could extend to read from actual sources
 */
class TaskManager {
  private tasks: Map<string, Task> = new Map();
  private initialized = false;

  async initialize(): Promise<void> {
    if (this.initialized) return;

    // Initialize with mock tasks for demonstration
    // In production, this would load from the actual task database
    this.loadMockTasks();
    this.initialized = true;
  }

  private loadMockTasks(): void {
    const mockTasks: Task[] = [
      {
        id: "1",
        subject: "Setup Project Foundation",
        description: "Initialize project structure, configure build tools, and set up development environment",
        status: "completed",
        priority: "high",
        assignee: "system",
        createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
        progress: 100,
      },
      {
        id: "2",
        subject: "Implement JSONL Parsing & Session Management",
        description: "Create JSONL parser and session tracking system",
        status: "completed",
        priority: "high",
        assignee: "system",
        createdAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        progress: 100,
      },
      {
        id: "3",
        subject: "Backend API Setup & Anthropic Integration",
        description: "Set up Express server and integrate with Anthropic API",
        status: "completed",
        priority: "high",
        assignee: "system",
        createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
        progress: 100,
      },
      {
        id: "4",
        subject: "Frontend Core Components & Layout",
        description: "Build core UI components and application layout",
        status: "completed",
        priority: "high",
        assignee: "system",
        createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        progress: 100,
      },
      {
        id: "5",
        subject: "Chat Interface Implementation",
        description: "Implement chat UI with message streaming and session management",
        status: "in_progress",
        priority: "high",
        assignee: "builder",
        createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
        progress: 75,
      },
      {
        id: "6",
        subject: "Development Workflow Tab",
        description: "Create development workflow visualization and task management UI",
        status: "pending",
        priority: "medium",
        assignee: undefined,
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: "7",
        subject: "Build Observability - Dashboard",
        description: "Implement task backlog board, log viewer with filtering, and real-time updates",
        status: "in_progress",
        priority: "high",
        assignee: "builder",
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
        progress: 50,
      },
      {
        id: "8",
        subject: "Execution Graph Visualization",
        description: "Visualize execution graph and task dependencies",
        status: "pending",
        priority: "medium",
        assignee: undefined,
        createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        dependsOn: ["7"],
      },
      {
        id: "9",
        subject: "Documentation Reader",
        description: "Implement documentation browsing and search functionality",
        status: "pending",
        priority: "low",
        assignee: undefined,
        createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: "10",
        subject: "Integration & Error Handling",
        description: "Integrate all components and implement comprehensive error handling",
        status: "pending",
        priority: "high",
        assignee: undefined,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        dependsOn: ["5", "6", "7", "8", "9"],
      },
    ];

    mockTasks.forEach(task => {
      this.tasks.set(task.id, task);
    });
  }

  async getAllTasks(): Promise<Task[]> {
    await this.initialize();
    return Array.from(this.tasks.values());
  }

  async getTask(taskId: string): Promise<Task | undefined> {
    await this.initialize();
    return this.tasks.get(taskId);
  }

  async getTaskStats(): Promise<DashboardStats> {
    await this.initialize();
    const tasks = Array.from(this.tasks.values());

    return {
      totalTasks: tasks.length,
      pendingTasks: tasks.filter(t => t.status === "pending").length,
      inProgressTasks: tasks.filter(t => t.status === "in_progress").length,
      completedTasks: tasks.filter(t => t.status === "completed").length,
      blockedTasks: tasks.filter(t => t.status === "blocked").length,
    };
  }

  async updateTaskStatus(taskId: string, status: string): Promise<Task | undefined> {
    await this.initialize();
    const task = this.tasks.get(taskId);

    if (!task) {
      return undefined;
    }

    const validStatuses = ["pending", "in_progress", "completed", "blocked"];
    if (!validStatuses.includes(status)) {
      throw new Error(`Invalid status: ${status}`);
    }

    task.status = status as any;
    task.updatedAt = new Date().toISOString();

    if (status === "completed") {
      task.progress = 100;
    } else if (status === "in_progress" && !task.progress) {
      task.progress = 0;
    }

    return task;
  }
}

let taskManager: TaskManager;

export function getTaskManager(): TaskManager {
  if (!taskManager) {
    taskManager = new TaskManager();
  }
  return taskManager;
}

export default TaskManager;
