"use client";

import React from "react";
import { useAppContext } from "@/hooks/useAppContext";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";

export function ProjectSelector() {
  const {
    projects,
    selectedProject,
    setSelectedProject,
    loadingProjects,
  } = useAppContext();

  if (loadingProjects && projects.length === 0) {
    return (
      <Card className="p-4">
        <p className="text-sm text-muted-foreground">Loading projects...</p>
      </Card>
    );
  }

  return (
    <Card className="p-4">
      <div className="space-y-2">
        <h3 className="text-sm font-semibold text-foreground">Projects</h3>
        <ScrollArea className="h-48">
          <div className="space-y-2 pr-4">
            {projects.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                No projects found
              </p>
            ) : (
              projects.map((project) => (
                <Button
                  key={project.id}
                  variant={
                    selectedProject?.id === project.id ? "default" : "outline"
                  }
                  size="sm"
                  onClick={() => setSelectedProject(project)}
                  className="w-full justify-start text-left text-xs"
                >
                  <div className="truncate">
                    <div className="font-medium truncate">{project.path.split('/').pop()}</div>
                    <div className="text-xs opacity-70">
                      {project.sessionCount} sessions
                    </div>
                  </div>
                </Button>
              ))
            )}
          </div>
        </ScrollArea>
      </div>
    </Card>
  );
}
