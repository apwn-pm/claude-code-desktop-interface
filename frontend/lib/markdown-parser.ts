/**
 * Utility functions for parsing and processing markdown content
 */

export interface CodeBlock {
  language: string;
  code: string;
  startLine: number;
  endLine: number;
}

/**
 * Extract code blocks from markdown content
 */
export function extractCodeBlocks(content: string): CodeBlock[] {
  const codeBlockRegex = /```(\w+)?\n([\s\S]*?)```/g;
  const blocks: CodeBlock[] = [];
  let match;
  let lineCount = 0;

  // Reset regex state
  codeBlockRegex.lastIndex = 0;

  while ((match = codeBlockRegex.exec(content)) !== null) {
    const language = match[1] || "plaintext";
    const code = match[2];
    const startLine = content.substring(0, match.index).split("\n").length;
    const endLine = startLine + code.split("\n").length;

    blocks.push({
      language,
      code,
      startLine,
      endLine,
    });
  }

  return blocks;
}

/**
 * Check if content contains markdown code blocks
 */
export function hasCodeBlocks(content: string): boolean {
  return /```(\w+)?\n[\s\S]*?```/g.test(content);
}

/**
 * Extract inline code
 */
export function extractInlineCode(content: string): string[] {
  const inlineCodeRegex = /`([^`]+)`/g;
  const codes: string[] = [];
  let match;

  while ((match = inlineCodeRegex.exec(content)) !== null) {
    codes.push(match[1]);
  }

  return codes;
}

/**
 * Extract links from markdown
 */
export function extractLinks(content: string): Array<{ text: string; url: string }> {
  const linkRegex = /\[([^\]]+)\]\(([^)]+)\)/g;
  const links: Array<{ text: string; url: string }> = [];
  let match;

  while ((match = linkRegex.exec(content)) !== null) {
    links.push({
      text: match[1],
      url: match[2],
    });
  }

  return links;
}

/**
 * Check if content is likely a command (starts with /)
 */
export function isCommand(content: string): boolean {
  return /^\/\w+/.test(content.trim());
}

/**
 * Get markdown preview (first N characters with no formatting)
 */
export function getPreview(content: string, length: number = 100): string {
  // Remove markdown formatting
  let preview = content
    .replace(/[*_~`]/g, "") // Remove emphasis markers
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1") // Convert links to text
    .replace(/#+\s/g, ""); // Remove headers

  // Truncate
  if (preview.length > length) {
    preview = preview.substring(0, length) + "...";
  }

  return preview;
}
