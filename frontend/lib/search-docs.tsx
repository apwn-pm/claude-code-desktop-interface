"use client";

import React from "react";
import { SearchResult } from "@claude-code-desktop/types";

/**
 * Highlight search terms in text
 */
export function highlightSearchTerm(
  text: string,
  term: string
): React.ReactNode[] {
  if (!term.trim()) {
    return [text];
  }

  const parts: React.ReactNode[] = [];
  const regex = new RegExp(`(${escapeRegex(term)})`, "gi");
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.substring(lastIndex, match.index));
    }
    parts.push(
      <mark key={`${match.index}-${match[0]}`} className="bg-yellow-200 dark:bg-yellow-700">
        {match[0]}
      </mark>
    );
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(text.substring(lastIndex));
  }

  return parts;
}

/**
 * Escape special regex characters
 */
function escapeRegex(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Sort search results by relevance
 */
export function sortSearchResults(results: SearchResult[]): SearchResult[] {
  return [...results].sort((a, b) => {
    // Sort by match count (descending)
    if (a.matchCount !== b.matchCount) {
      return b.matchCount - a.matchCount;
    }
    // Then by filename (ascending)
    return a.filename.localeCompare(b.filename);
  });
}

/**
 * Group search results by directory
 */
export function groupSearchResultsByDirectory(
  results: SearchResult[]
): Map<string, SearchResult[]> {
  const grouped = new Map<string, SearchResult[]>();

  for (const result of results) {
    const dir = result.path.substring(0, result.path.lastIndexOf("/")) || "root";
    if (!grouped.has(dir)) {
      grouped.set(dir, []);
    }
    grouped.get(dir)!.push(result);
  }

  return grouped;
}

/**
 * Extract context around a search term in the content
 */
export function extractContext(
  content: string,
  term: string,
  contextLength: number = 100
): string {
  const lowerContent = content.toLowerCase();
  const lowerTerm = term.toLowerCase();
  const index = lowerContent.indexOf(lowerTerm);

  if (index === -1) {
    return content.substring(0, contextLength);
  }

  const start = Math.max(0, index - Math.floor(contextLength / 2));
  const end = Math.min(
    content.length,
    index + term.length + Math.floor(contextLength / 2)
  );

  let context = content.substring(start, end);
  if (start > 0) context = "..." + context;
  if (end < content.length) context = context + "...";

  return context;
}

/**
 * Format search statistics
 */
export function formatSearchStats(
  results: SearchResult[]
): { fileCount: number; totalMatches: number } {
  return {
    fileCount: results.length,
    totalMatches: results.reduce((sum, r) => sum + r.matchCount, 0),
  };
}
