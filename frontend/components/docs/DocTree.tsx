"use client";

import React, { useState, useMemo } from "react";
import { DocFile } from "@claude-code-desktop/types";
import { filterFileTree, getBreadcrumbPath } from "@/lib/file-tree-builder";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";

interface DocTreeProps {
  files: DocFile[];
  selectedFile: string | null;
  onSelectFile: (path: string) => void;
  loading?: boolean;
}

export function DocTree({
  files,
  selectedFile,
  onSelectFile,
  loading = false,
}: DocTreeProps) {
  const [expandedDirs, setExpandedDirs] = useState<Set<string>>(new Set());
  const [searchTerm, setSearchTerm] = useState("");

  const filteredFiles = useMemo(() => {
    return filterFileTree(files, searchTerm);
  }, [files, searchTerm]);

  const breadcrumbs = useMemo(() => {
    if (!selectedFile) return [];
    return getBreadcrumbPath(files, selectedFile);
  }, [files, selectedFile]);

  const toggleDirectory = (path: string) => {
    const newExpanded = new Set(expandedDirs);
    if (newExpanded.has(path)) {
      newExpanded.delete(path);
    } else {
      newExpanded.add(path);
    }
    setExpandedDirs(newExpanded);
  };

  const renderFileTree = (items: DocFile[], depth: number = 0) => {
    return items.map((item) => (
      <div key={item.path}>
        <div
          className={`flex items-center py-1 px-2 hover:bg-accent cursor-pointer rounded ${
            selectedFile === item.path ? "bg-accent" : ""
          }`}
          style={{ paddingLeft: `${depth * 1.25}rem` }}
          onClick={() => {
            if (item.isDirectory) {
              toggleDirectory(item.path);
            } else {
              onSelectFile(item.path);
            }
          }}
        >
          {item.isDirectory && (
            <span className="mr-1 text-xs">
              {expandedDirs.has(item.path) ? "▼" : "▶"}
            </span>
          )}
          {!item.isDirectory && <span className="mr-1 text-xs">📄</span>}
          {item.isDirectory && <span className="mr-1 text-xs">📁</span>}
          <span className="text-sm truncate">{item.name}</span>
        </div>

        {item.isDirectory &&
          item.children &&
          expandedDirs.has(item.path) &&
          renderFileTree(item.children, depth + 1)}
      </div>
    ));
  };

  return (
    <div className="flex flex-col h-full bg-muted/30 border-r">
      {/* Search Box */}
      <div className="p-3 border-b">
        <Input
          placeholder="Search files..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="h-8 text-sm"
        />
      </div>

      {/* Breadcrumb */}
      {breadcrumbs.length > 0 && (
        <div className="px-3 py-2 border-b text-xs text-muted-foreground overflow-x-auto whitespace-nowrap">
          <span className="text-xs">{breadcrumbs.join(" / ")}</span>
        </div>
      )}

      {/* File Tree */}
      <ScrollArea className="flex-1">
        <div className="p-2">
          {loading ? (
            <div className="text-center py-8">
              <p className="text-sm text-muted-foreground">Loading...</p>
            </div>
          ) : filteredFiles.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-sm text-muted-foreground">
                {searchTerm ? "No files found" : "No documentation files"}
              </p>
            </div>
          ) : (
            renderFileTree(filteredFiles)
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
