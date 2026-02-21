/**
 * Utility functions for resolving internal and external links
 */

export interface ResolvedLink {
  type: "internal" | "external" | "anchor";
  path?: string;
  anchor?: string;
  isValid: boolean;
}

/**
 * Parse a link and determine if it's internal or external
 */
export function resolveLink(
  link: string,
  currentPath?: string
): ResolvedLink {
  // Handle anchor links
  if (link.startsWith("#")) {
    return {
      type: "anchor",
      anchor: link.substring(1),
      isValid: true,
    };
  }

  // Handle external links
  if (link.startsWith("http://") || link.startsWith("https://")) {
    return {
      type: "external",
      path: link,
      isValid: true,
    };
  }

  // Handle relative internal links
  if (link.startsWith("./") || link.startsWith("../")) {
    const resolved = resolveRelativePath(link, currentPath);
    return {
      type: "internal",
      path: resolved,
      isValid: true,
    };
  }

  // Handle root-relative links
  if (link.startsWith("/")) {
    return {
      type: "internal",
      path: link,
      isValid: true,
    };
  }

  // Treat relative paths as internal
  if (!link.startsWith(".")) {
    return {
      type: "internal",
      path: link,
      isValid: true,
    };
  }

  return {
    type: "internal",
    isValid: false,
  };
}

/**
 * Resolve relative paths to absolute paths
 */
function resolveRelativePath(link: string, currentPath?: string): string {
  if (!currentPath) {
    return link;
  }

  const parts = currentPath.split("/");
  const linkParts = link.split("/");

  // Remove the current filename from the path
  parts.pop();

  for (const part of linkParts) {
    if (part === "..") {
      parts.pop();
    } else if (part !== ".") {
      parts.push(part);
    }
  }

  return parts.join("/").replace(/^\//, "");
}

/**
 * Extract anchor from a link (e.g., "file.md#section" -> "section")
 */
export function extractAnchor(link: string): string | null {
  const match = link.match(/#(.+)$/);
  return match ? match[1] : null;
}

/**
 * Remove anchor from a link
 */
export function removeAnchor(link: string): string {
  return link.split("#")[0];
}

/**
 * Generate an anchor ID from a heading title
 */
export function generateAnchorId(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

/**
 * Check if a link is external
 */
export function isExternalLink(link: string): boolean {
  return link.startsWith("http://") || link.startsWith("https://");
}

/**
 * Check if a link is an anchor
 */
export function isAnchorLink(link: string): boolean {
  return link.startsWith("#");
}
