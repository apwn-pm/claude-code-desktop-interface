"use client";

import React from "react";
import { SearchResult } from "@claude-code-desktop/types";
import { formatSearchStats } from "@/lib/search-docs";

interface SearchResultsProps {
  results: SearchResult[];
  query: string;
  onSelectResult: (path: string) => void;
  loading?: boolean;
}

export function SearchResults({
  results,
  query,
  onSelectResult,
  loading = false,
}: SearchResultsProps) {
  const stats = formatSearchStats(results);

  return (
    <div className="space-y-3">
      {query && (
        <div className="px-3 py-2 bg-muted rounded border border-border">
          <p className="text-xs text-muted-foreground">
            Found <strong>{stats.fileCount}</strong> file
            {stats.fileCount !== 1 ? "s" : ""} with{" "}
            <strong>{stats.totalMatches}</strong> match
            {stats.totalMatches !== 1 ? "es" : ""} for &quot;{query}&quot;
          </p>
        </div>
      )}

      <div className="space-y-2">
        {loading ? (
          <div className="text-center py-4">
            <p className="text-sm text-muted-foreground">Searching...</p>
          </div>
        ) : results.length === 0 && query ? (
          <div className="text-center py-4">
            <p className="text-sm text-muted-foreground">No results found</p>
          </div>
        ) : (
          results.map((result, index) => (
            <div
              key={`${result.path}-${index}`}
              onClick={() => onSelectResult(result.path)}
              className="p-3 bg-card border border-border rounded-lg hover:bg-accent cursor-pointer transition-colors"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm text-foreground truncate">
                    {result.filename}
                  </p>
                  <p className="text-xs text-muted-foreground truncate mt-1">
                    {result.path}
                  </p>
                  <p className="text-xs text-muted-foreground mt-2 line-clamp-2">
                    {result.preview}
                  </p>
                </div>
                <span className="ml-2 text-xs font-mono bg-muted px-2 py-1 rounded text-muted-foreground">
                  {result.matchCount}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
