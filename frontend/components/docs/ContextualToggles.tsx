"use client";

import React from "react";
import { Button } from "@/components/ui/button";

interface ContextualTogglesProps {
  visibleContexts: Set<"Agents" | "Skills" | "Hooks">;
  onToggleContext: (context: "Agents" | "Skills" | "Hooks") => void;
  availableContexts: ("Agents" | "Skills" | "Hooks")[];
}

const contextColors: Record<"Agents" | "Skills" | "Hooks", string> = {
  Agents: "bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200",
  Skills: "bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200",
  Hooks: "bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200",
};

export function ContextualToggles({
  visibleContexts,
  onToggleContext,
  availableContexts,
}: ContextualTogglesProps) {
  if (availableContexts.length === 0) {
    return null;
  }

  return (
    <div className="mb-4 p-3 bg-muted rounded-lg border border-border">
      <p className="text-xs font-medium text-muted-foreground mb-2">
        Show sections:
      </p>
      <div className="flex gap-2 flex-wrap">
        {availableContexts.map((context) => (
          <Button
            key={context}
            variant={
              visibleContexts.has(context) ? "default" : "outline"
            }
            size="sm"
            onClick={() => onToggleContext(context)}
            className={`text-xs ${
              visibleContexts.has(context) ? "" : contextColors[context]
            }`}
          >
            [{context}]
          </Button>
        ))}
      </div>
    </div>
  );
}
