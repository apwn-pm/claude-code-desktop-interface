import { Task, GraphNode, GraphEdge, TaskGraph } from '@claude-code-desktop/types';

/**
 * Build task graph from task list
 */
export function buildTaskGraph(
  tasks: Task[],
  filters?: {
    status?: string[];
    assignee?: string[];
  }
): TaskGraph {
  // Filter tasks if needed
  let filteredTasks = tasks;
  if (filters) {
    if (filters.status && filters.status.length > 0) {
      filteredTasks = filteredTasks.filter(t => filters.status?.includes(t.status));
    }
    if (filters.assignee && filters.assignee.length > 0) {
      filteredTasks = filteredTasks.filter(t => filters.assignee?.includes(t.assignee || ''));
    }
  }

  // Create nodes
  const nodes: GraphNode[] = filteredTasks.map(task => ({
    id: task.id,
    label: task.subject,
    status: task.status,
    progress: task.progress,
    assignee: task.assignee,
  }));

  // Create edges - only include edges where both source and target are in filtered tasks
  const filteredTaskIds = new Set(filteredTasks.map(t => t.id));
  const edges: GraphEdge[] = [];

  filteredTasks.forEach(task => {
    if (task.dependsOn && task.dependsOn.length > 0) {
      task.dependsOn.forEach(depId => {
        // Only add edge if both tasks are in the filtered set
        if (filteredTaskIds.has(depId)) {
          edges.push({
            source: depId,
            target: task.id,
            type: 'depends',
          });
        }
      });
    }
  });

  return { nodes, edges };
}

/**
 * Count dependencies for a task
 */
export function countDependencies(task: Task): number {
  return task.dependsOn?.length || 0;
}

/**
 * Count dependents for a task (how many tasks depend on this one)
 */
export function countDependents(taskId: string, tasks: Task[]): number {
  return tasks.filter(t => t.dependsOn?.includes(taskId)).length;
}

/**
 * Check if task is critical (on critical path)
 */
export function isCriticalTask(taskId: string, tasks: Task[]): boolean {
  // Find the critical path
  const startNodes = tasks.filter(t => !t.dependsOn || t.dependsOn.length === 0);
  let maxDependentDepth = 0;

  const getMaxDepth = (id: string, depth: number = 0): number => {
    const task = tasks.find(t => t.id === id);
    const dependents = tasks.filter(t => t.dependsOn?.includes(id));

    if (dependents.length === 0) {
      return depth;
    }

    return Math.max(...dependents.map(d => getMaxDepth(d.id, depth + 1)));
  };

  if (!startNodes.some(n => n.id === taskId)) {
    // Check if this task is on a critical path
    const depth = getMaxDepth(taskId);
    const maxPossibleDepth = Math.max(...startNodes.map(n => getMaxDepth(n.id)));

    return depth >= maxPossibleDepth - 1; // Simplified heuristic
  }

  return false;
}

/**
 * Get task chain (all tasks leading to a specific task)
 */
export function getTaskChain(taskId: string, tasks: Task[]): Task[] {
  const chain: Task[] = [];
  const visited = new Set<string>();

  const traverse = (id: string) => {
    if (visited.has(id)) return;
    visited.add(id);

    const task = tasks.find(t => t.id === id);
    if (!task) return;

    chain.push(task);

    if (task.dependsOn) {
      task.dependsOn.forEach(depId => traverse(depId));
    }
  };

  traverse(taskId);
  return chain;
}

/**
 * Get tasks that depend on a specific task
 */
export function getDependentTasks(taskId: string, tasks: Task[]): Task[] {
  const dependents: Task[] = [];
  const visited = new Set<string>();

  const traverse = (id: string) => {
    if (visited.has(id)) return;
    visited.add(id);

    tasks.forEach(task => {
      if (task.dependsOn?.includes(id)) {
        dependents.push(task);
        traverse(task.id);
      }
    });
  };

  traverse(taskId);
  return dependents;
}

/**
 * Calculate completion percentage for a task group
 */
export function calculateGroupCompletion(tasks: Task[]): number {
  if (tasks.length === 0) return 0;
  const completed = tasks.filter(t => t.status === 'completed').length;
  return Math.round((completed / tasks.length) * 100);
}

/**
 * Find tasks that are blocking others
 */
export function findBlockingTasks(tasks: Task[]): Task[] {
  return tasks.filter(task => {
    if (task.status !== 'in_progress' && task.status !== 'pending') {
      return false;
    }
    // Check if any other task depends on this one
    return tasks.some(t => t.dependsOn?.includes(task.id));
  });
}

/**
 * Find bottleneck tasks (many tasks depend on them)
 */
export function findBottlenecks(tasks: Task[]): Array<{
  task: Task;
  dependentCount: number;
}> {
  return tasks
    .map(task => ({
      task,
      dependentCount: countDependents(task.id, tasks),
    }))
    .filter(item => item.dependentCount > 1)
    .sort((a, b) => b.dependentCount - a.dependentCount);
}
