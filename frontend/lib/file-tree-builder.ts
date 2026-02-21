import { DocFile } from "@claude-code-desktop/types";

export interface FlattenedDocFile extends DocFile {
  depth: number;
  parentPath?: string;
}

/**
 * Flatten a nested file tree for easier rendering
 */
export function flattenFileTree(
  files: DocFile[],
  depth: number = 0,
  parentPath?: string
): FlattenedDocFile[] {
  const flattened: FlattenedDocFile[] = [];

  for (const file of files) {
    flattened.push({
      ...file,
      depth,
      parentPath,
    });

    if (file.isDirectory && file.children) {
      flattened.push(
        ...flattenFileTree(file.children, depth + 1, file.path)
      );
    }
  }

  return flattened;
}

/**
 * Filter file tree to only show files matching a search term
 */
export function filterFileTree(
  files: DocFile[],
  searchTerm: string
): DocFile[] {
  const lowerSearchTerm = searchTerm.toLowerCase();

  return files
    .map((file) => {
      const matchesSearch =
        file.name.toLowerCase().includes(lowerSearchTerm);

      if (file.isDirectory && file.children) {
        const filteredChildren = filterFileTree(
          file.children,
          searchTerm
        );
        if (filteredChildren.length > 0) {
          return {
            ...file,
            children: filteredChildren,
          };
        }
      }

      return matchesSearch ? file : null;
    })
    .filter((file) => file !== null) as DocFile[];
}

/**
 * Find a file in the tree by path
 */
export function findFileInTree(
  files: DocFile[],
  targetPath: string
): DocFile | null {
  for (const file of files) {
    if (file.path === targetPath) {
      return file;
    }

    if (file.isDirectory && file.children) {
      const found = findFileInTree(file.children, targetPath);
      if (found) {
        return found;
      }
    }
  }

  return null;
}

/**
 * Get breadcrumb path for a file
 */
export function getBreadcrumbPath(
  files: DocFile[],
  targetPath: string
): string[] {
  const parts = targetPath.split("/");
  const breadcrumbs: string[] = [];
  let currentPath = "";

  for (let i = 0; i < parts.length; i++) {
    currentPath = parts.slice(0, i + 1).join("/");
    const file = findFileInTree(files, currentPath);
    if (file) {
      breadcrumbs.push(file.name);
    }
  }

  return breadcrumbs;
}

/**
 * Get all markdown files from the tree as a flat list
 */
export function getAllMarkdownFiles(files: DocFile[]): DocFile[] {
  const allFiles: DocFile[] = [];

  for (const file of files) {
    if (file.isDirectory && file.children) {
      allFiles.push(...getAllMarkdownFiles(file.children));
    } else if (!file.isDirectory) {
      allFiles.push(file);
    }
  }

  return allFiles;
}

/**
 * Sort files by name, directories first
 */
export function sortFiles(files: DocFile[]): DocFile[] {
  return [...files].sort((a, b) => {
    if (a.isDirectory === b.isDirectory) {
      return a.name.localeCompare(b.name);
    }
    return a.isDirectory ? -1 : 1;
  });
}
