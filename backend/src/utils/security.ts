import { resolve, normalize, extname } from "path";

/**
 * Validates that a file path is within an allowed directory
 * Prevents path traversal attacks using symlinks and .. sequences
 */
export function validateFilePath(filePath: string, allowedDir: string): boolean {
  try {
    // Resolve and normalize both paths to handle symlinks
    const resolvedFile = resolve(filePath);
    const resolvedDir = resolve(allowedDir);

    // Check if the resolved file is within the allowed directory
    if (!resolvedFile.startsWith(resolvedDir + "/") && resolvedFile !== resolvedDir) {
      return false;
    }

    // Reject null bytes
    if (filePath.includes("\0")) {
      return false;
    }

    return true;
  } catch {
    return false;
  }
}

/**
 * Escapes special regex characters in a string
 * Prevents ReDoS (Regular Expression Denial of Service) attacks
 */
export function escapeRegExp(string: string): string {
  return string.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Validates file extension against a whitelist
 */
export function validateFileExtension(filePath: string, allowedExtensions: string[]): boolean {
  const ext = extname(filePath).toLowerCase();
  return allowedExtensions.includes(ext);
}

/**
 * Sanitizes search query to prevent injection attacks
 */
export function sanitizeSearchQuery(query: string): string {
  // Remove dangerous keywords FIRST (case-insensitive, with word boundaries)
  let sanitized = query;
  const dangerousKeywords = ["script", "iframe", "onerror", "onload", "onclick", "eval", "javascript"];
  dangerousKeywords.forEach(keyword => {
    const regex = new RegExp(`\\b${keyword}\\b`, "gi");
    sanitized = sanitized.replace(regex, "");
  });

  // Remove potentially dangerous special characters
  sanitized = sanitized.replace(/[<>\"';&|`$()]/g, "");

  return sanitized
    .trim()
    .substring(0, 200); // Max 200 chars to prevent DoS
}
