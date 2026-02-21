import type { SlashCommand } from "@claude-code-desktop/types";

/**
 * Common slash commands for the Claude Code interface
 */
const AVAILABLE_COMMANDS = [
  "chat",
  "setup",
  "commit",
  "docs",
  "debug",
  "test",
  "build",
  "help",
];

/**
 * Parse a slash command from input text
 * Returns the parsed command or null if no valid command found
 *
 * @param input The raw user input
 * @returns SlashCommand or null
 *
 * @example
 * parseCommand("/chat help me")
 * // Returns: { name: "chat", args: ["help", "me"], fullText: "/chat help me" }
 */
export function parseCommand(input: string): SlashCommand | null {
  const trimmed = input.trim();

  // Check if input starts with /
  if (!trimmed.startsWith("/")) {
    return null;
  }

  // Split into parts
  const parts = trimmed.split(/\s+/);
  const commandPart = parts[0].substring(1); // Remove the /

  // Check if it's a known command
  if (!AVAILABLE_COMMANDS.includes(commandPart.toLowerCase())) {
    return null;
  }

  // Extract arguments
  const args = parts.slice(1);

  return {
    name: commandPart.toLowerCase(),
    args,
    fullText: trimmed,
  };
}

/**
 * Check if input contains a command
 */
export function isCommand(input: string): boolean {
  return parseCommand(input) !== null;
}

/**
 * Get available commands for autocomplete
 */
export function getAvailableCommands(): string[] {
  return AVAILABLE_COMMANDS;
}

/**
 * Get command suggestions based on partial input
 *
 * @example
 * getCommandSuggestions("/ch")
 * // Returns: ["chat"]
 */
export function getCommandSuggestions(input: string): string[] {
  if (!input.startsWith("/")) {
    return [];
  }

  const partial = input.substring(1).toLowerCase();

  return AVAILABLE_COMMANDS.filter((cmd) => cmd.startsWith(partial));
}

/**
 * Get description for a command
 */
export function getCommandDescription(commandName: string): string {
  const descriptions: Record<string, string> = {
    chat: "Chat with Claude about your project",
    setup: "Setup and initialize the development environment",
    commit: "Create a git commit with Claude's help",
    docs: "Read and search documentation",
    debug: "Debug issues in your code",
    test: "Run and analyze tests",
    build: "Build your project",
    help: "Show help information",
  };

  return descriptions[commandName.toLowerCase()] || "Unknown command";
}
