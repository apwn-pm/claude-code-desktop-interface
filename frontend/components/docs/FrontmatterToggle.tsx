"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { ChevronDown } from "lucide-react";

interface FrontmatterToggleProps {
  showFrontmatter: boolean;
  onToggle: () => void;
  frontmatter?: Record<string, unknown>;
  disabled?: boolean;
}

export function FrontmatterToggle({
  showFrontmatter,
  onToggle,
  frontmatter,
  disabled = false,
}: FrontmatterToggleProps) {
  if (!frontmatter || Object.keys(frontmatter).length === 0) {
    return null;
  }

  return (
    <div className="mb-4 border-b">
      <Button
        variant="ghost"
        size="sm"
        onClick={onToggle}
        disabled={disabled}
        className="w-full justify-between"
      >
        <span className="text-sm font-medium">Frontmatter</span>
        <ChevronDown
          className={`h-4 w-4 transition-transform ${
            showFrontmatter ? "rotate-180" : ""
          }`}
        />
      </Button>

      {showFrontmatter && (
        <div className="p-4 bg-slate-100 dark:bg-slate-900 rounded-lg border border-border m-2">
          <pre className="text-xs font-mono overflow-x-auto text-muted-foreground">
            <code>{JSON.stringify(frontmatter, null, 2)}</code>
          </pre>
        </div>
      )}
    </div>
  );
}
