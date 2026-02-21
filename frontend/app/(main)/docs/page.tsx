"use client";

import React, { useState, useMemo } from "react";
import { useAppContext } from "@/hooks/useAppContext";
import { useDocs } from "@/hooks/useDocs";
import { DocTree } from "@/components/docs/DocTree";
import { MarkdownRenderer } from "@/components/docs/MarkdownRenderer";
import { FrontmatterToggle } from "@/components/docs/FrontmatterToggle";
import { ContextualToggles } from "@/components/docs/ContextualToggles";
import { SearchResults } from "@/components/docs/SearchResults";

export const dynamic = "force-dynamic";
import { Input } from "@/components/ui/input";

export default function DocsPage() {
  const { selectedProject } = useAppContext();
  const [showFrontmatter, setShowFrontmatter] = useState(false);
  const [visibleContexts, setVisibleContexts] = useState<
    Set<"Agents" | "Skills" | "Hooks">
  >(new Set(["Agents", "Skills", "Hooks"]));
  const [searchQuery, setSearchQuery] = useState("");
  const [showSearchResults, setShowSearchResults] = useState(false);

  const {
    fileTree,
    currentFile,
    currentContent,
    searchResults,
    loading,
    error,
    selectFile,
    search,
  } = useDocs(selectedProject?.id || "");

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (query.trim()) {
      search(query);
      setShowSearchResults(true);
    } else {
      setShowSearchResults(false);
    }
  };

  const handleSelectSearchResult = (path: string) => {
    selectFile(path);
    setShowSearchResults(false);
    setSearchQuery("");
  };

  // Detect available contexts in the content
  const availableContexts = useMemo(() => {
    if (!currentContent) return [];
    const contexts = new Set<"Agents" | "Skills" | "Hooks">();
    const content = currentContent.content.toLowerCase();

    if (content.includes("[agents]")) contexts.add("Agents");
    if (content.includes("[skills]")) contexts.add("Skills");
    if (content.includes("[hooks]")) contexts.add("Hooks");

    return Array.from(contexts);
  }, [currentContent]);

  const toggleContext = (context: "Agents" | "Skills" | "Hooks") => {
    const newContexts = new Set(visibleContexts);
    if (newContexts.has(context)) {
      newContexts.delete(context);
    } else {
      newContexts.add(context);
    }
    setVisibleContexts(newContexts);
  };

  if (!selectedProject) {
    return (
      <div className="p-6">
        <p className="text-muted-foreground">No project selected</p>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-100px)] flex flex-col bg-background">
      {/* Header */}
      <div className="border-b bg-card px-6 py-4 space-y-3">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Documentation</h1>
          <p className="text-muted-foreground">
            Browse and search project documentation
          </p>
        </div>

        {/* Search box */}
        <div className="relative">
          <Input
            type="search"
            placeholder="Search documentation..."
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            className="pr-10"
          />
        </div>
      </div>

      {/* Main content area */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left sidebar - File tree */}
        <div className="w-80 border-r overflow-hidden flex-shrink-0">
          <DocTree
            files={fileTree}
            selectedFile={currentFile}
            onSelectFile={selectFile}
            loading={loading}
          />
        </div>

        {/* Right panel - Content or search results */}
        <div className="flex-1 overflow-auto">
          {error && (
            <div className="m-4 p-4 bg-destructive/10 border border-destructive text-destructive rounded">
              <p className="text-sm font-medium">{error}</p>
            </div>
          )}

          {showSearchResults ? (
            <div className="p-6 max-w-4xl mx-auto">
              <SearchResults
                results={searchResults}
                query={searchQuery}
                onSelectResult={handleSelectSearchResult}
                loading={loading}
              />
            </div>
          ) : currentContent ? (
            <div className="p-6 max-w-4xl mx-auto">
              <FrontmatterToggle
                showFrontmatter={showFrontmatter}
                onToggle={() => setShowFrontmatter(!showFrontmatter)}
                frontmatter={currentContent.frontmatter}
              />

              {availableContexts.length > 0 && (
                <ContextualToggles
                  visibleContexts={visibleContexts}
                  onToggleContext={toggleContext}
                  availableContexts={availableContexts}
                />
              )}

              <MarkdownRenderer
                content={currentContent}
                showFrontmatter={showFrontmatter}
              />
            </div>
          ) : (
            <div className="h-full flex items-center justify-center">
              <p className="text-muted-foreground">
                {loading
                  ? "Loading documentation..."
                  : "Select a file to view its content"}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
