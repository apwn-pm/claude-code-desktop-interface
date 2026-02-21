import { readdirSync, readFileSync, statSync } from "fs";
import { join, extname, basename } from "path";
import type { SearchResult } from "@claude-code-desktop/types";
import { escapeRegExp, sanitizeSearchQuery } from "../utils/security";
import { caches } from "../utils/cache";

interface IndexedDoc {
  path: string;
  filename: string;
  content: string;
}

export class DocIndexer {
  private index: IndexedDoc[] = [];
  private projectPath: string = "";

  /**
   * Build a search index of all markdown files in a directory
   * Uses cache for subsequent requests to the same project
   */
  buildIndex(rootPath: string): void {
    // Check if we have a cached index for this project
    const cacheKey = `docindex:${rootPath}`;
    const cachedIndex = caches.docIndex.get(cacheKey);
    
    if (cachedIndex) {
      this.index = cachedIndex;
      this.projectPath = rootPath;
      return;
    }

    // Build fresh index
    this.index = [];
    this.projectPath = rootPath;
    this.indexDirectory(rootPath, rootPath);

    // Cache the index
    caches.docIndex.set(cacheKey, this.index);
  }

  /**
   * Recursively index markdown files
   */
  private indexDirectory(currentPath: string, rootPath: string): void {
    try {
      const entries = readdirSync(currentPath, { withFileTypes: true });

      for (const entry of entries) {
        // Skip hidden files and directories
        if (entry.name.startsWith(".")) {
          continue;
        }

        const fullPath = join(currentPath, entry.name);

        if (entry.isDirectory()) {
          this.indexDirectory(fullPath, rootPath);
        } else if (extname(entry.name).toLowerCase() === ".md") {
          try {
            const content = readFileSync(fullPath, "utf-8");
            this.index.push({
              path: fullPath,
              filename: entry.name,
              content,
            });
          } catch (error) {
            console.error(`Error reading file ${fullPath}:`, error);
          }
        }
      }
    } catch (error) {
      console.error(`Error indexing directory ${currentPath}:`, error);
    }
  }

  /**
   * Search for a term across all indexed documents
   * Results are cached to improve performance
   */
  search(query: string, maxResults: number = 10): SearchResult[] {
    const results: SearchResult[] = [];
    const searchTerm = sanitizeSearchQuery(query).toLowerCase();

    // Check search result cache
    const cacheKey = `search:${this.projectPath}:${searchTerm}:${maxResults}`;
    const cachedResults = caches.searchResults.get(cacheKey);
    
    if (cachedResults) {
      return cachedResults;
    }

    // Escape regex special characters to prevent ReDoS attacks
    const escapedSearchTerm = escapeRegExp(searchTerm);

    for (const doc of this.index) {
      const contentLower = doc.content.toLowerCase();
      const matchCount = (
        contentLower.match(new RegExp(escapedSearchTerm, "g")) || []
      ).length;

      if (matchCount > 0) {
        // Extract preview from content
        const preview = this.extractPreview(doc.content, searchTerm);

        results.push({
          path: doc.path,
          filename: doc.filename,
          preview,
          matchCount,
        });
      }
    }

    // Sort by match count (descending)
    results.sort((a, b) => b.matchCount - a.matchCount);

    const finalResults = results.slice(0, maxResults);

    // Cache the search results
    caches.searchResults.set(cacheKey, finalResults);

    return finalResults;
  }

  /**
   * Extract a preview of the content around the search term
   */
  private extractPreview(content: string, searchTerm: string): string {
    const contentLower = content.toLowerCase();
    const index = contentLower.indexOf(searchTerm);

    if (index === -1) {
      return content.substring(0, 100);
    }

    const start = Math.max(0, index - 30);
    const end = Math.min(content.length, index + searchTerm.length + 50);

    let preview = content.substring(start, end);

    if (start > 0) {
      preview = "..." + preview;
    }

    if (end < content.length) {
      preview = preview + "...";
    }

    return preview;
  }

  /**
   * Invalidate cache for a specific project
   * Call this when project files are modified
   */
  invalidateProjectCache(projectPath: string): void {
    const pattern = new RegExp(`^(docindex|search):${projectPath}`);
    const count = caches.docIndex.invalidatePattern(pattern) +
                  caches.searchResults.invalidatePattern(pattern);
    console.log(`Invalidated ${count} cache entries for project: ${projectPath}`);
  }

  /**
   * Get cache statistics
   */
  getCacheStats() {
    return {
      docIndex: caches.docIndex.stats(),
      searchResults: caches.searchResults.stats(),
    };
  }
}
