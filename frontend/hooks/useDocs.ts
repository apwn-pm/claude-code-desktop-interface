import { useState, useCallback, useEffect } from "react";
import { apiClient } from "@/lib/api-client";
import { DocFile, MarkdownContent, SearchResult } from "@claude-code-desktop/types";

export interface UseDocsState {
  fileTree: DocFile[];
  currentFile: string | null;
  currentContent: MarkdownContent | null;
  searchResults: SearchResult[];
  loading: boolean;
  error: string | null;
}

export function useDocs(projectId: string) {
  const [state, setState] = useState<UseDocsState>({
    fileTree: [],
    currentFile: null,
    currentContent: null,
    searchResults: [],
    loading: false,
    error: null,
  });

  const loadFileTree = useCallback(async () => {
    setState((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const response = await apiClient.fetchDocTree(projectId);
      if (response.success && response.data) {
        setState((prev) => ({
          ...prev,
          fileTree: response.data!,
          loading: false,
        }));
      } else {
        setState((prev) => ({
          ...prev,
          error: response.error || "Failed to load docs",
          loading: false,
        }));
      }
    } catch (error) {
      setState((prev) => ({
        ...prev,
        error: error instanceof Error ? error.message : "Failed to load docs",
        loading: false,
      }));
    }
  }, [projectId]);

  const selectFile = useCallback(async (filePath: string) => {
    setState((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const response = await apiClient.fetchMarkdownFile(projectId, filePath);
      if (response.success && response.data) {
        setState((prev) => ({
          ...prev,
          currentFile: filePath,
          currentContent: response.data!,
          loading: false,
        }));
      } else {
        setState((prev) => ({
          ...prev,
          error: response.error || "Failed to load file",
          loading: false,
        }));
      }
    } catch (error) {
      setState((prev) => ({
        ...prev,
        error: error instanceof Error ? error.message : "Failed to load file",
        loading: false,
      }));
    }
  }, [projectId]);

  const search = useCallback(async (query: string) => {
    if (!query.trim()) {
      setState((prev) => ({ ...prev, searchResults: [] }));
      return;
    }

    setState((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const response = await apiClient.searchDocs(projectId, query);
      if (response.success && response.data) {
        setState((prev) => ({
          ...prev,
          searchResults: response.data!,
          loading: false,
        }));
      } else {
        setState((prev) => ({
          ...prev,
          error: response.error || "Failed to search",
          loading: false,
        }));
      }
    } catch (error) {
      setState((prev) => ({
        ...prev,
        error: error instanceof Error ? error.message : "Failed to search",
        loading: false,
      }));
    }
  }, [projectId]);

  // Load file tree on mount
  useEffect(() => {
    loadFileTree();
  }, [loadFileTree]);

  return {
    ...state,
    loadFileTree,
    selectFile,
    search,
  };
}
