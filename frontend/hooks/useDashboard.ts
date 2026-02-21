import { useState, useEffect, useCallback } from 'react';
import { Task, DashboardStats } from '@claude-code-desktop/types';
import { apiClient } from '@/lib/api-client';

interface DashboardFilters {
  status?: string;
  priority?: string;
  assignee?: string;
  search?: string;
}

interface DashboardSortOptions {
  field: 'date' | 'priority' | 'name';
  direction: 'asc' | 'desc';
}

export function useDashboard() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<DashboardFilters>({});
  const [sort, setSort] = useState<DashboardSortOptions>({
    field: 'date',
    direction: 'desc',
  });

  // Fetch tasks
  const fetchTasks = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams();
      if (filters.status) params.append('status', filters.status);
      if (filters.assignee) params.append('assignee', filters.assignee);
      if (filters.search) params.append('search', filters.search);

      const response = await apiClient.get(`/api/tasks?${params.toString()}`);
      if (response.success && response.data) {
        let filteredTasks = response.data as Task[];

        // Apply priority filter if set
        if (filters.priority) {
          filteredTasks = filteredTasks.filter(t => t.priority === filters.priority);
        }

        // Apply sorting
        filteredTasks.sort((a, b) => {
          let compareValue = 0;
          switch (sort.field) {
            case 'date':
              compareValue = new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
              break;
            case 'priority':
              const priorityOrder: Record<string, number> = { high: 0, medium: 1, low: 2 };
              compareValue = (priorityOrder[a.priority || 'low'] || 999) - (priorityOrder[b.priority || 'low'] || 999);
              break;
            case 'name':
              compareValue = a.subject.localeCompare(b.subject);
              break;
          }
          return sort.direction === 'asc' ? compareValue : -compareValue;
        });

        setTasks(filteredTasks);
      }
    } catch (err) {
      console.error('Error fetching tasks:', err);
      setError('Failed to fetch tasks');
    } finally {
      setLoading(false);
    }
  }, [filters, sort]);

  // Fetch stats
  const fetchStats = useCallback(async () => {
    try {
      const response = await apiClient.get('/api/tasks/stats');
      if (response.success && response.data) {
        setStats(response.data as DashboardStats);
      }
    } catch (err) {
      console.error('Error fetching stats:', err);
    }
  }, []);

  // Initial load
  useEffect(() => {
    fetchTasks();
    fetchStats();
  }, [fetchTasks, fetchStats]);

  // Update task status
  const updateTaskStatus = useCallback(
    async (taskId: string, status: string) => {
      try {
        const response = await apiClient.patch(`/api/tasks/${taskId}`, { status });
        if (response.success && response.data) {
          // Update local state
          setTasks(prev => prev.map(t => t.id === taskId ? (response.data as Task) : t));
          // Refresh stats
          await fetchStats();
          return response.data;
        }
      } catch (err) {
        console.error('Error updating task:', err);
        setError('Failed to update task');
      }
      return null;
    },
    [fetchStats]
  );

  return {
    tasks,
    stats,
    loading,
    error,
    filters,
    setFilters,
    sort,
    setSort,
    updateTaskStatus,
    refetch: () => {
      fetchTasks();
      fetchStats();
    },
  };
}
