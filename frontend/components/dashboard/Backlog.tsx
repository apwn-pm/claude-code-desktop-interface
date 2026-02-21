"use client";

import React from "react";
import { Task } from "@claude-code-desktop/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { TaskCard } from "./TaskCard";
import { groupTasksByStatus, getTaskDependents } from "@/lib/task-sorter";
import { Search, Sliders } from "lucide-react";

interface BacklogProps {
  tasks: Task[];
  onTaskStatusChange?: (taskId: string, newStatus: string) => void;
  filters: {
    status?: string;
    priority?: string;
    assignee?: string;
    search?: string;
  };
  onFiltersChange: (filters: any) => void;
  sortBy: "date" | "priority" | "name";
  onSortChange: (field: "date" | "priority" | "name") => void;
  loading?: boolean;
}

const statusLabels: Record<string, string> = {
  pending: "Pending",
  in_progress: "In Progress",
  completed: "Completed",
  blocked: "Blocked",
};

const priorityOptions = [
  { value: "high", label: "High" },
  { value: "medium", label: "Medium" },
  { value: "low", label: "Low" },
];

export function Backlog({
  tasks,
  onTaskStatusChange,
  filters,
  onFiltersChange,
  sortBy,
  onSortChange,
  loading = false,
}: BacklogProps) {
  const grouped = groupTasksByStatus(tasks);

  // Get unique assignees
  const assignees = Array.from(new Set(tasks.map(t => t.assignee).filter(Boolean)));

  return (
    <div className="space-y-4">
      {/* Filters */}
      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="text-lg flex items-center gap-2">
            <Sliders className="w-5 h-5" />
            Filters & Search
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-2 top-3 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search by name or description..."
              className="pl-8"
              value={filters.search || ""}
              onChange={e => onFiltersChange({ ...filters, search: e.target.value })}
            />
          </div>

          {/* Status filter */}
          <div>
            <label className="text-sm font-medium mb-2 block">Status</label>
            <div className="flex flex-wrap gap-2">
              <Button
                variant={!filters.status ? "default" : "outline"}
                size="sm"
                onClick={() => onFiltersChange({ ...filters, status: undefined })}
              >
                All
              </Button>
              {Object.keys(statusLabels).map(status => (
                <Button
                  key={status}
                  variant={filters.status === status ? "default" : "outline"}
                  size="sm"
                  onClick={() => onFiltersChange({ ...filters, status })}
                >
                  {statusLabels[status]}
                </Button>
              ))}
            </div>
          </div>

          {/* Priority filter */}
          <div>
            <label className="text-sm font-medium mb-2 block">Priority</label>
            <div className="flex flex-wrap gap-2">
              <Button
                variant={!filters.priority ? "default" : "outline"}
                size="sm"
                onClick={() => onFiltersChange({ ...filters, priority: undefined })}
              >
                All
              </Button>
              {priorityOptions.map(({ value, label }) => (
                <Button
                  key={value}
                  variant={filters.priority === value ? "default" : "outline"}
                  size="sm"
                  onClick={() => onFiltersChange({ ...filters, priority: value })}
                >
                  {label}
                </Button>
              ))}
            </div>
          </div>

          {/* Assignee filter */}
          {assignees.length > 0 && (
            <div>
              <label className="text-sm font-medium mb-2 block">Assignee</label>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant={!filters.assignee ? "default" : "outline"}
                  size="sm"
                  onClick={() => onFiltersChange({ ...filters, assignee: undefined })}
                >
                  All
                </Button>
                {assignees.map(assignee => (
                  <Button
                    key={assignee}
                    variant={filters.assignee === assignee ? "default" : "outline"}
                    size="sm"
                    onClick={() => onFiltersChange({ ...filters, assignee })}
                  >
                    {assignee}
                  </Button>
                ))}
              </div>
            </div>
          )}

          {/* Sort options */}
          <div>
            <label className="text-sm font-medium mb-2 block">Sort By</label>
            <div className="flex flex-wrap gap-2">
              {(["date", "priority", "name"] as const).map(field => (
                <Button
                  key={field}
                  variant={sortBy === field ? "default" : "outline"}
                  size="sm"
                  onClick={() => onSortChange(field)}
                >
                  {field.charAt(0).toUpperCase() + field.slice(1)}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tasks list or column view */}
      {tasks.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center">
            <p className="text-muted-foreground">
              {loading ? "Loading tasks..." : "No tasks found"}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {Object.entries(grouped).map(([status, statusTasks]) => (
            statusTasks.length > 0 && (
              <Card key={status}>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">
                    {statusLabels[status]} ({statusTasks.length})
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {statusTasks.map(task => {
                    const dependentCount = getTaskDependents(task.id, tasks).length;
                    return (
                      <TaskCard
                        key={task.id}
                        task={task}
                        onStatusChange={onTaskStatusChange}
                        showDependencies={true}
                        dependentCount={dependentCount}
                      />
                    );
                  })}
                </CardContent>
              </Card>
            )
          ))}
        </div>
      )}
    </div>
  );
}
