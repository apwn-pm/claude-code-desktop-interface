import { LogEntry } from '@claude-code-desktop/types';

export interface FormattedLogLine {
  lineNumber: number;
  timestamp: string;
  level: string;
  message: string;
  rawLine: string;
  levelColor: string;
}

/**
 * Parse a log line and extract timestamp, level, and message
 */
export function parseLogLine(line: string, lineNumber: number): FormattedLogLine {
  const match = line.match(/\[([\d\-T:\.Z]+)\]\s+\[(\w+)\]\s+(.*)/);

  if (match) {
    const timestamp = match[1];
    const level = match[2].toUpperCase();
    const message = match[3];

    return {
      lineNumber,
      timestamp,
      level,
      message,
      rawLine: line,
      levelColor: getLevelColor(level),
    };
  }

  // Fallback for unmatched lines
  return {
    lineNumber,
    timestamp: new Date().toISOString(),
    level: 'INFO',
    message: line,
    rawLine: line,
    levelColor: '#3b82f6', // blue
  };
}

/**
 * Get color for log level
 */
export function getLevelColor(level: string): string {
  switch (level.toUpperCase()) {
    case 'ERROR':
      return '#ef4444'; // red
    case 'WARN':
    case 'WARNING':
      return '#eab308'; // yellow
    case 'INFO':
      return '#3b82f6'; // blue
    case 'DEBUG':
      return '#6b7280'; // gray
    default:
      return '#6b7280'; // gray
  }
}

/**
 * Get background color for log level badge
 */
export function getLevelBgColor(level: string): string {
  switch (level.toUpperCase()) {
    case 'ERROR':
      return 'bg-red-100 text-red-800';
    case 'WARN':
    case 'WARNING':
      return 'bg-yellow-100 text-yellow-800';
    case 'INFO':
      return 'bg-blue-100 text-blue-800';
    case 'DEBUG':
      return 'bg-gray-100 text-gray-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
}

/**
 * Format timestamp for display
 */
export function formatTimestamp(timestamp: string): string {
  try {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
  } catch {
    return timestamp;
  }
}

/**
 * Highlight search term in message
 */
export function highlightSearchTerm(message: string, searchTerm: string): string {
  if (!searchTerm) return message;

  const regex = new RegExp(`(${searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
  return message.replace(regex, '<mark>$1</mark>');
}
