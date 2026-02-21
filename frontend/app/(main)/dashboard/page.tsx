"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useDashboard } from "@/hooks/useDashboard";
import { useLogViewer } from "@/hooks/useLogViewer";
import { Backlog } from "@/components/dashboard/Backlog";
import { LogViewer } from "@/components/dashboard/LogViewer";
import { LogFilter } from "@/components/dashboard/LogFilter";
import { ExecutionGraph } from "@/components/dashboard/ExecutionGraph";
import { BarChart3, Activity, Grid3X3, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default function DashboardPage() {
  const {
    tasks,
    stats,
    loading: tasksLoading,
    error: tasksError,
    filters,
    setFilters,
    sort,
    setSort,
    updateTaskStatus,
  } = useDashboard();

  const {
    logs,
    loading: logsLoading,
    filters: logFilters,
    setFilters: setLogFilters,
    exportLogs,
    clearLogs,
  } = useLogViewer();

  const [sortField, setSortField] = useState<"date" | "priority" | "name">("date");
  const [viewMode, setViewMode] = useState<"board" | "graph">("board");
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
          <BarChart3 className="w-8 h-8" />
          Build Observability Dashboard
        </h1>
        <p className="text-muted-foreground">
          Monitor tasks, track progress, and view build logs in real-time
        </p>
      </div>

      {/* Statistics Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Tasks
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalTasks}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Pending
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-600">
                {stats.pendingTasks}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                In Progress
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">
                {stats.inProgressTasks}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Completed
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {stats.completedTasks}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Blocked
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">
                {stats.blockedTasks}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* View Mode Toggle */}
      <div className="flex gap-2 items-center">
        <Button
          variant={viewMode === "board" ? "default" : "outline"}
          size="sm"
          onClick={() => setViewMode("board")}
          className="flex items-center gap-2"
        >
          <Grid3X3 className="w-4 h-4" />
          Board View
        </Button>
        <Button
          variant={viewMode === "graph" ? "default" : "outline"}
          size="sm"
          onClick={() => setViewMode("graph")}
          className="flex items-center gap-2"
        >
          <Zap className="w-4 h-4" />
          Execution Graph
        </Button>
      </div>

      {/* Main Content */}
      {viewMode === "board" ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: Backlog */}
          <div className="lg:col-span-2">
            <Backlog
              tasks={tasks}
              onTaskStatusChange={updateTaskStatus}
              filters={filters}
              onFiltersChange={setFilters}
              sortBy={sortField}
              onSortChange={setSortField}
              loading={tasksLoading}
            />
            {tasksError && (
              <Card className="mt-4 border-red-300 bg-red-50">
                <CardContent className="pt-6">
                  <p className="text-sm text-red-800">{tasksError}</p>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Right Column: Logs */}
          <div className="flex flex-col gap-6">
            <LogFilter
              selectedLevels={logFilters.level || []}
              onLevelChange={(levels) =>
                setLogFilters({ ...logFilters, level: levels })
              }
              searchTerm={logFilters.search || ""}
              onSearchChange={(search) =>
                setLogFilters({ ...logFilters, search })
              }
              onClear={clearLogs}
            />

            <div className="flex-1 min-h-96">
              <LogViewer
                logs={logs}
                loading={logsLoading}
                onExport={exportLogs}
                onClear={clearLogs}
              />
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Left: Graph */}
          <div className="lg:col-span-3">
            <ExecutionGraph
              tasks={tasks}
              onTaskSelect={setSelectedTaskId}
              selectedTaskId={selectedTaskId || undefined}
              loading={tasksLoading}
            />
          </div>

          {/* Right: Task Details */}
          <div className="flex flex-col gap-6">
            {selectedTaskId ? (
              (() => {
                const selectedTask = tasks.find(t => t.id === selectedTaskId);
                return selectedTask ? (
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base">{selectedTask.subject}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <p className="text-xs text-muted-foreground">Status</p>
                        <p className="text-sm font-medium capitalize">
                          {selectedTask.status.replace(/_/g, " ")}
                        </p>
                      </div>
                      {selectedTask.priority && (
                        <div>
                          <p className="text-xs text-muted-foreground">Priority</p>
                          <p className="text-sm font-medium capitalize">
                            {selectedTask.priority}
                          </p>
                        </div>
                      )}
                      {selectedTask.assignee && (
                        <div>
                          <p className="text-xs text-muted-foreground">Assigned To</p>
                          <p className="text-sm font-medium">{selectedTask.assignee}</p>
                        </div>
                      )}
                      {selectedTask.progress !== undefined && (
                        <div>
                          <p className="text-xs text-muted-foreground">Progress</p>
                          <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                            <div
                              className="bg-green-600 h-2 rounded-full"
                              style={{ width: `${selectedTask.progress}%` }}
                            />
                          </div>
                          <p className="text-xs text-muted-foreground mt-1">
                            {selectedTask.progress}%
                          </p>
                        </div>
                      )}
                      {selectedTask.dependsOn && selectedTask.dependsOn.length > 0 && (
                        <div>
                          <p className="text-xs text-muted-foreground">Depends On</p>
                          <ul className="text-sm space-y-1">
                            {selectedTask.dependsOn.map(depId => {
                              const depTask = tasks.find(t => t.id === depId);
                              return (
                                <li key={depId} className="text-blue-600 hover:underline cursor-pointer">
                                  {depTask?.subject || depId}
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      )}
                      <div>
                        <p className="text-xs text-muted-foreground">Description</p>
                        <p className="text-sm mt-1 text-foreground">
                          {selectedTask.description}
                        </p>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full"
                        onClick={() => updateTaskStatus(selectedTaskId, selectedTask.status === 'completed' ? 'pending' : 'completed')}
                      >
                        {selectedTask.status === 'completed' ? 'Mark Incomplete' : 'Mark Complete'}
                      </Button>
                    </CardContent>
                  </Card>
                ) : null;
              })()
            ) : (
              <Card>
                <CardContent className="py-8 text-center">
                  <p className="text-sm text-muted-foreground">
                    Click a task node to view details
                  </p>
                </CardContent>
              </Card>
            )}

            <LogFilter
              selectedLevels={logFilters.level || []}
              onLevelChange={(levels) =>
                setLogFilters({ ...logFilters, level: levels })
              }
              searchTerm={logFilters.search || ""}
              onSearchChange={(search) =>
                setLogFilters({ ...logFilters, search })
              }
              onClear={clearLogs}
            />

            <div className="flex-1 min-h-96">
              <LogViewer
                logs={logs}
                loading={logsLoading}
                onExport={exportLogs}
                onClear={clearLogs}
              />
            </div>
          </div>
        </div>
      )}

      {/* Activity Info */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="w-5 h-5" />
            Build Status
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                Success Rate
              </p>
              <p className="text-2xl font-bold">
                {stats && stats.completedTasks > 0
                  ? Math.round(
                      (stats.completedTasks / stats.totalTasks) * 100
                    )
                  : 0}
                %
              </p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                Active Work
              </p>
              <p className="text-2xl font-bold">
                {stats?.inProgressTasks || 0} task(s)
              </p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                Blocked Tasks
              </p>
              <p className="text-2xl font-bold text-red-600">
                {stats?.blockedTasks || 0}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
