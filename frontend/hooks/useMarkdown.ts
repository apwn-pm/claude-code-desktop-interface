import { useMemo } from "react";
import { MarkdownContent } from "@claude-code-desktop/types";

export interface UseMarkdownState {
  showFrontmatter: boolean;
  visibleContexts: Set<"Agents" | "Skills" | "Hooks">;
  toggleFrontmatter: () => void;
  toggleContext: (context: "Agents" | "Skills" | "Hooks") => void;
  setVisibleContexts: (contexts: Set<"Agents" | "Skills" | "Hooks">) => void;
}

/**
 * Hook for managing markdown content display preferences
 */
export function useMarkdown(content: MarkdownContent | null) {
  const state = useMemo(
    () => ({
      showFrontmatter: false,
      visibleContexts: new Set<"Agents" | "Skills" | "Hooks">(["Agents", "Skills", "Hooks"]),
    }),
    []
  );

  return {
    content,
    ...state,
  };
}
