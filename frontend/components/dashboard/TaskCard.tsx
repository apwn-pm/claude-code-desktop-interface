"use client";

import React, { useState } from "react";
import { Task } from "@claude-code-desktop/types";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getStatusColor, getPriorityColor } from "@/lib/task-sorter";
import { ChevronDown, ChevronUp, Calendar, User } from "lucide-react";

interface TaskCardProps {
  task: Task;
  onStatusChange?: (taskId: string, newStatus: string) => void;
  showDependencies?: boolean;
  dependentCount?: number;
}

export function TaskCard({
  task,
  onStatusChange,
  showDependencies = false,
  dependentCount = 0,
}: TaskCardProps) {
  const [expanded, setExpanded] = useState(false);

  const statusOptions = ["pending", "in_progress", "completed", "blocked"];

  return (
    <Card className="mb-3 hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-mono text-muted-foreground">#{task.id}</span>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(task.status)}`}>
                {task.status.replace("_", " ")}
              </span>
              {task.priority && (
                <span className={`px-2 py-1 rounded text-xs font-medium ${getPriorityColor(task.priority)}`}>
                  {task.priority}
                </span>
              )}
            </div>
            <h3 className="font-semibold text-sm leading-tight">{task.subject}</h3>
          </div>
          <button
            onClick={() => setExpanded(!expanded)}
            className="p-1 hover:bg-muted rounded"
          >
            {expanded ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </button>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        {/* Progress bar for in-progress tasks */}
        {task.status === "in_progress" && typeof task.progress === "number" && (
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all"
              style={{ width: `${task.progress}%` }}
            />
          </div>
        )}

        {/* Task metadata */}
        <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
          {task.assignee && (
            <div className="flex items-center gap-1">
              <User className="w-3 h-3" />
              <span>{task.assignee}</span>
            </div>
          )}
          <div className="flex items-center gap-1">
            <Calendar className="w-3 h-3" />
            <span>{new Date(task.updatedAt).toLocaleDateString()}</span>
          </div>
          {showDependencies && task.blocks && task.blocks.length > 0 && (
            <div className="flex items-center gap-1 text-orange-600">
              <span>Blocks {task.blocks.length} task(s)</span>
            </div>
          )}
          {showDependencies && dependentCount > 0 && (
            <div className="flex items-center gap-1 text-orange-600">
              <span>Blocked by {dependentCount} task(s)</span>
            </div>
          )}
        </div>

        {/* Description preview */}
        {expanded && (
          <div className="border-t pt-3">
            <p className="text-xs text-foreground mb-3">{task.description}</p>

            {/* Status change buttons */}
            {onStatusChange && (
              <div className="flex gap-1 flex-wrap">
                {statusOptions.map(status => (
                  <Button
                    key={status}
                    variant={task.status === status ? "default" : "outline"}
                    size="sm"
                    className="text-xs"
                    onClick={() => onStatusChange(task.id, status)}
                  >
                    {status.replace("_", " ")}
                  </Button>
                ))}
              </div>
            )}

            {/* Dependencies info */}
            {(task.dependsOn || task.blocks) && (
              <div className="text-xs text-muted-foreground mt-3">
                {task.dependsOn && task.dependsOn.length > 0 && (
                  <div>Depends on: {task.dependsOn.join(", ")}</div>
                )}
                {task.blocks && task.blocks.length > 0 && (
                  <div>Blocks: {task.blocks.join(", ")}</div>
                )}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
