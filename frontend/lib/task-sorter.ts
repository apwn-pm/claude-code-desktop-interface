import { Task, DashboardStats } from '@claude-code-desktop/types';

export interface TaskFilterOptions {
  status?: string | string[];
  priority?: string | string[];
  assignee?: string | string[];
  search?: string;
}

export type TaskSortField = 'date' | 'priority' | 'name' | 'status' | 'assignee';

/**
 * Filter tasks based on various criteria
 */
export function filterTasks(tasks: Task[], filters: TaskFilterOptions): Task[] {
  let result = [...tasks];

  // Filter by status
  if (filters.status) {
    const statuses = Array.isArray(filters.status) ? filters.status : [filters.status];
    result = result.filter(t => statuses.includes(t.status));
  }

  // Filter by priority
  if (filters.priority) {
    const priorities = Array.isArray(filters.priority) ? filters.priority : [filters.priority];
    result = result.filter(t => t.priority && priorities.includes(t.priority));
  }

  // Filter by assignee
  if (filters.assignee) {
    const assignees = Array.isArray(filters.assignee) ? filters.assignee : [filters.assignee];
    result = result.filter(t => t.assignee && assignees.includes(t.assignee));
  }

  // Filter by search text
  if (filters.search) {
    const searchLower = filters.search.toLowerCase();
    result = result.filter(t =>
      t.subject.toLowerCase().includes(searchLower) ||
      t.description.toLowerCase().includes(searchLower) ||
      t.id.toLowerCase().includes(searchLower)
    );
  }

  return result;
}

/**
 * Sort tasks by specified field
 */
export function sortTasks(
  tasks: Task[],
  field: TaskSortField,
  direction: 'asc' | 'desc' = 'asc'
): Task[] {
  const result = [...tasks];

  result.sort((a, b) => {
    let compareValue = 0;

    switch (field) {
      case 'date':
        compareValue = new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
        break;

      case 'priority': {
        const priorityOrder: Record<string, number> = { high: 0, medium: 1, low: 2 };
        const aPriority = priorityOrder[a.priority || 'low'] || 999;
        const bPriority = priorityOrder[b.priority || 'low'] || 999;
        compareValue = aPriority - bPriority;
        break;
      }

      case 'name':
        compareValue = a.subject.localeCompare(b.subject);
        break;

      case 'status': {
        const statusOrder: Record<string, number> = {
          in_progress: 0,
          pending: 1,
          blocked: 2,
          completed: 3,
        };
        const aStatus = statusOrder[a.status] || 999;
        const bStatus = statusOrder[b.status] || 999;
        compareValue = aStatus - bStatus;
        break;
      }

      case 'assignee':
        compareValue = (a.assignee || '').localeCompare(b.assignee || '');
        break;
    }

    return direction === 'asc' ? compareValue : -compareValue;
  });

  return result;
}

/**
 * Get status badge color
 */
export function getStatusColor(status: string): string {
  switch (status) {
    case 'completed':
      return 'bg-green-100 text-green-800 border border-green-300';
    case 'in_progress':
      return 'bg-blue-100 text-blue-800 border border-blue-300';
    case 'pending':
      return 'bg-gray-100 text-gray-800 border border-gray-300';
    case 'blocked':
      return 'bg-red-100 text-red-800 border border-red-300';
    default:
      return 'bg-gray-100 text-gray-800 border border-gray-300';
  }
}

/**
 * Get priority badge color
 */
export function getPriorityColor(priority?: string): string {
  switch (priority) {
    case 'high':
      return 'bg-red-100 text-red-800';
    case 'medium':
      return 'bg-yellow-100 text-yellow-800';
    case 'low':
      return 'bg-blue-100 text-blue-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
}

/**
 * Calculate dashboard statistics from tasks
 */
export function calculateStats(tasks: Task[]): DashboardStats {
  return {
    totalTasks: tasks.length,
    pendingTasks: tasks.filter(t => t.status === 'pending').length,
    inProgressTasks: tasks.filter(t => t.status === 'in_progress').length,
    completedTasks: tasks.filter(t => t.status === 'completed').length,
    blockedTasks: tasks.filter(t => t.status === 'blocked').length,
  };
}

/**
 * Group tasks by status
 */
export function groupTasksByStatus(tasks: Task[]): Record<string, Task[]> {
  const groups: Record<string, Task[]> = {
    pending: [],
    in_progress: [],
    completed: [],
    blocked: [],
  };

  tasks.forEach(task => {
    if (groups[task.status]) {
      groups[task.status].push(task);
    }
  });

  return groups;
}

/**
 * Get dependent tasks
 */
export function getTaskDependents(taskId: string, tasks: Task[]): Task[] {
  return tasks.filter(t => t.dependsOn?.includes(taskId));
}

/**
 * Check if task is blocked by other tasks
 */
export function isTaskBlocked(task: Task, allTasks: Task[]): boolean {
  if (!task.dependsOn || task.dependsOn.length === 0) {
    return false;
  }

  return task.dependsOn.some(depId => {
    const depTask = allTasks.find(t => t.id === depId);
    return depTask && depTask.status !== 'completed';
  });
}
