import { useState, useCallback, useEffect, useRef } from 'react';
import { Task, TaskGraph } from '@claude-code-desktop/types';
import { calculateGraphLayout, layoutNeedsUpdate } from '@/lib/graph-layout';

interface RecentChange {
  taskId: string;
  timestamp: number;
  changeType: 'status' | 'progress' | 'new' | 'deleted';
}

/**
 * Hook for managing real-time graph updates
 */
export function useGraphUpdates(tasks: Task[], initialGraph?: TaskGraph) {
  const [graph, setGraph] = useState<TaskGraph | null>(initialGraph || null);
  const [recentChanges, setRecentChanges] = useState<Map<string, RecentChange>>(new Map());
  const previousTasksRef = useRef<Task[]>([]);
  const changeTimeoutRef = useRef<Map<string, NodeJS.Timeout>>(new Map());

  // Detect task changes and update graph
  useEffect(() => {
    const detectChanges = () => {
      const changes: RecentChange[] = [];
      const now = Date.now();

      // Check for new or modified tasks
      tasks.forEach(task => {
        const previousTask = previousTasksRef.current.find(t => t.id === task.id);

        if (!previousTask) {
          // New task
          changes.push({
            taskId: task.id,
            timestamp: now,
            changeType: 'new',
          });
        } else {
          // Check for status change
          if (previousTask.status !== task.status) {
            changes.push({
              taskId: task.id,
              timestamp: now,
              changeType: 'status',
            });
          }
          // Check for progress change
          if (previousTask.progress !== task.progress) {
            changes.push({
              taskId: task.id,
              timestamp: now,
              changeType: 'progress',
            });
          }
        }
      });

      // Check for deleted tasks
      previousTasksRef.current.forEach(previousTask => {
        if (!tasks.find(t => t.id === previousTask.id)) {
          changes.push({
            taskId: previousTask.id,
            timestamp: now,
            changeType: 'deleted',
          });
        }
      });

      // Update changes map and clear old ones
      const newChanges = new Map(recentChanges);

      changes.forEach(change => {
        // Clear any existing timeout for this task
        const existingTimeout = changeTimeoutRef.current.get(change.taskId);
        if (existingTimeout) {
          clearTimeout(existingTimeout);
        }

        // Update the change
        newChanges.set(change.taskId, change);

        // Set timeout to remove the change highlight after 2 seconds
        const timeout = setTimeout(() => {
          setRecentChanges(prev => {
            const updated = new Map(prev);
            updated.delete(change.taskId);
            return updated;
          });
          changeTimeoutRef.current.delete(change.taskId);
        }, 2000);

        changeTimeoutRef.current.set(change.taskId, timeout);
      });

      setRecentChanges(newChanges);

      // Update graph if needed
      if (tasks.length === 0) {
        setGraph(null);
      } else if (!graph || layoutNeedsUpdate(graph, tasks)) {
        const newGraph = calculateGraphLayout(tasks);
        setGraph(newGraph);
      } else {
        // Just update node properties without recalculating layout
        const updatedGraph = { ...graph };
        updatedGraph.nodes = updatedGraph.nodes.map(node => {
          const task = tasks.find(t => t.id === node.id);
          if (task) {
            return {
              ...node,
              status: task.status,
              progress: task.progress,
              assignee: task.assignee,
            };
          }
          return node;
        });
        setGraph(updatedGraph);
      }

      previousTasksRef.current = tasks;
    };

    detectChanges();

    return () => {
      // Cleanup timeouts on unmount
      changeTimeoutRef.current.forEach(timeout => clearTimeout(timeout));
    };
  }, [tasks, graph]);

  // Get recently changed tasks
  const getRecentlyChanged = useCallback((changeType?: RecentChange['changeType']): string[] => {
    const changed: string[] = [];
    recentChanges.forEach(change => {
      if (!changeType || change.changeType === changeType) {
        changed.push(change.taskId);
      }
    });
    return changed;
  }, [recentChanges]);

  // Check if a task was recently changed
  const isRecentlyChanged = useCallback((taskId: string): boolean => {
    return recentChanges.has(taskId);
  }, [recentChanges]);

  // Get change type for a task
  const getChangeType = useCallback((taskId: string): RecentChange['changeType'] | null => {
    return recentChanges.get(taskId)?.changeType || null;
  }, [recentChanges]);

  // Manually trigger graph recalculation
  const refreshGraph = useCallback(() => {
    if (tasks.length === 0) {
      setGraph(null);
    } else {
      const newGraph = calculateGraphLayout(tasks);
      setGraph(newGraph);
    }
  }, [tasks]);

  return {
    graph,
    recentChanges: new Map(recentChanges),
    getRecentlyChanged,
    isRecentlyChanged,
    getChangeType,
    refreshGraph,
  };
}
