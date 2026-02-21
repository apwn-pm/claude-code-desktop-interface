import { readFileSync, readdirSync, statSync, lstatSync } from "fs";
import { join, relative, extname } from "path";
import type { DocFile, MarkdownContent } from "@claude-code-desktop/types";

export class MarkdownReader {
  /**
   * Build a tree of markdown files starting from a given directory
   */
  buildFileTree(rootPath: string): DocFile[] {
    try {
      return this.recursiveBuildTree(rootPath, rootPath);
    } catch (error) {
      console.error("Error building file tree:", error);
      return [];
    }
  }

  /**
   * Recursively build file tree
   */
  private recursiveBuildTree(currentPath: string, rootPath: string): DocFile[] {
    const items: DocFile[] = [];

    try {
      const entries = readdirSync(currentPath, { withFileTypes: true });

      // Sort: directories first, then files
      entries.sort((a, b) => {
        if (a.isDirectory() === b.isDirectory()) {
          return a.name.localeCompare(b.name);
        }
        return a.isDirectory() ? -1 : 1;
      });

      for (const entry of entries) {
        // Skip hidden files and directories
        if (entry.name.startsWith(".")) {
          continue;
        }

        const fullPath = join(currentPath, entry.name);

        // Try to resolve symlinks
        let realPath = fullPath;
        try {
          const stats = lstatSync(fullPath);
          if (stats.isSymbolicLink()) {
            // For symlinks, skip them
            continue;
          }
        } catch {
          continue;
        }

        if (entry.isDirectory()) {
          // Recursively get children
          const children = this.recursiveBuildTree(fullPath, rootPath);

          // Only include directories that have markdown files
          if (children.length > 0) {
            items.push({
              path: relative(rootPath, fullPath),
              name: entry.name,
              isDirectory: true,
              children,
            });
          }
        } else if (extname(entry.name).toLowerCase() === ".md") {
          // Only include markdown files
          items.push({
            path: relative(rootPath, fullPath),
            name: entry.name,
            isDirectory: false,
          });
        }
      }
    } catch (error) {
      console.error(`Error reading directory ${currentPath}:`, error);
    }

    return items;
  }

  /**
   * Read a markdown file and extract its content and frontmatter
   */
  readMarkdownFile(filePath: string): MarkdownContent | null {
    try {
      const content = readFileSync(filePath, "utf-8");
      return this.parseMarkdown(content);
    } catch (error) {
      console.error(`Error reading markdown file ${filePath}:`, error);
      return null;
    }
  }

  /**
   * Parse markdown content to extract frontmatter and content
   */
  private parseMarkdown(content: string): MarkdownContent {
    let frontmatter: Record<string, unknown> = {};
    let markdownContent = content;

    // Check for YAML frontmatter
    const frontmatterMatch = content.match(/^---\n([\s\S]*?)\n---\n/);
    if (frontmatterMatch) {
      const frontmatterText = frontmatterMatch[1];
      frontmatter = this.parseYAML(frontmatterText);
      markdownContent = content.replace(frontmatterMatch[0], "");
    }

    // Extract headings
    const headings = this.extractHeadings(markdownContent);

    return {
      frontmatter: Object.keys(frontmatter).length > 0 ? frontmatter : undefined,
      content: markdownContent,
      headings,
    };
  }

  /**
   * Simple YAML parser for frontmatter
   */
  private parseYAML(yamlText: string): Record<string, unknown> {
    const result: Record<string, unknown> = {};

    const lines = yamlText.split("\n");
    for (const line of lines) {
      const match = line.match(/^(\w+):\s*(.+)$/);
      if (match) {
        const [, key, value] = match;

        // Try to parse as JSON for arrays/objects
        try {
          result[key] = JSON.parse(value);
        } catch {
          // Try to parse as boolean
          if (value.toLowerCase() === "true") {
            result[key] = true;
          } else if (value.toLowerCase() === "false") {
            result[key] = false;
          } else if (!isNaN(Number(value))) {
            // Parse as number
            result[key] = Number(value);
          } else {
            // Keep as string, remove quotes if present
            result[key] = value.replace(/^["']|["']$/g, "");
          }
        }
      }
    }

    return result;
  }

  /**
   * Extract headings from markdown content
   */
  private extractHeadings(
    content: string
  ): Array<{ level: number; title: string; id: string }> {
    const headings: Array<{ level: number; title: string; id: string }> = [];
    const headingRegex = /^(#{1,6})\s+(.+)$/gm;

    let match;
    while ((match = headingRegex.exec(content)) !== null) {
      const level = match[1].length;
      const title = match[2].trim();
      const id = title
        .toLowerCase()
        .replace(/[^\w\s-]/g, "")
        .replace(/\s+/g, "-");

      headings.push({ level, title, id });
    }

    return headings;
  }
}
