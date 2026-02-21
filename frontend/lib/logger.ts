/**
 * Structured Logger
 * Provides structured logging with multiple levels
 */

export enum LogLevel {
  DEBUG = "DEBUG",
  INFO = "INFO",
  WARN = "WARN",
  ERROR = "ERROR",
}

export interface LogEntry {
  timestamp: string;
  level: LogLevel;
  source: string;
  message: string;
  context?: Record<string, unknown>;
  stack?: string;
}

const MAX_LOGS_STORAGE = 1000;

class Logger {
  private logs: LogEntry[] = [];

  constructor() {
    // Load logs from localStorage on creation
    this.loadFromStorage();
  }

  /**
   * Log at DEBUG level
   */
  debug(
    source: string,
    message: string,
    context?: Record<string, unknown>
  ): void {
    this.log(LogLevel.DEBUG, source, message, context);
  }

  /**
   * Log at INFO level
   */
  info(
    source: string,
    message: string,
    context?: Record<string, unknown>
  ): void {
    this.log(LogLevel.INFO, source, message, context);
  }

  /**
   * Log at WARN level
   */
  warn(
    source: string,
    message: string,
    context?: Record<string, unknown>
  ): void {
    this.log(LogLevel.WARN, source, message, context);
  }

  /**
   * Log at ERROR level
   */
  error(
    source: string,
    message: string,
    error?: Error | unknown,
    context?: Record<string, unknown>
  ): void {
    const stack = error instanceof Error ? error.stack : undefined;
    this.log(LogLevel.ERROR, source, message, { ...context, errorMessage: String(error) }, stack);
  }

  /**
   * Internal log method
   */
  private log(
    level: LogLevel,
    source: string,
    message: string,
    context?: Record<string, unknown>,
    stack?: string
  ): void {
    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      source,
      message,
      context,
      stack,
    };

    this.logs.push(entry);

    // Keep logs under max size
    if (this.logs.length > MAX_LOGS_STORAGE) {
      this.logs = this.logs.slice(-MAX_LOGS_STORAGE);
    }

    // Persist to storage
    this.saveToStorage();

    // Console output in development
    if (process.env.NODE_ENV === "development") {
      this.consoleLog(entry);
    }
  }

  /**
   * Console logging with colors and formatting
   */
  private consoleLog(entry: LogEntry): void {
    const prefix = `[${entry.timestamp}] [${entry.level}] [${entry.source}]`;

    switch (entry.level) {
      case LogLevel.DEBUG:
        console.debug(prefix, entry.message, entry.context);
        break;
      case LogLevel.INFO:
        console.info(prefix, entry.message, entry.context);
        break;
      case LogLevel.WARN:
        console.warn(prefix, entry.message, entry.context);
        break;
      case LogLevel.ERROR:
        console.error(prefix, entry.message, entry.context);
        if (entry.stack) {
          console.error(entry.stack);
        }
        break;
    }
  }

  /**
   * Get all logs
   */
  getLogs(filter?: { level?: LogLevel; source?: string; limit?: number }): LogEntry[] {
    let filtered = [...this.logs];

    if (filter?.level) {
      filtered = filtered.filter((log) => log.level === filter.level);
    }

    if (filter?.source) {
      filtered = filtered.filter((log) => log.source === filter.source);
    }

    if (filter?.limit) {
      filtered = filtered.slice(-filter.limit);
    }

    return filtered;
  }

  /**
   * Clear all logs
   */
  clearLogs(): void {
    this.logs = [];
    this.saveToStorage();
  }

  /**
   * Export logs as JSON string
   */
  exportLogs(): string {
    return JSON.stringify(this.logs, null, 2);
  }

  /**
   * Export logs as CSV
   */
  exportLogsAsCSV(): string {
    if (this.logs.length === 0) {
      return "timestamp,level,source,message\n";
    }

    const headers = ["timestamp", "level", "source", "message"];
    const rows = this.logs.map((log) => [
      log.timestamp,
      log.level,
      log.source,
      `"${log.message.replace(/"/g, '""')}"`,
    ]);

    const csv = [headers, ...rows].map((row) => row.join(",")).join("\n");
    return csv;
  }

  /**
   * Download logs as file
   */
  downloadLogs(filename: string = "logs.json"): void {
    const content = this.exportLogs();
    const blob = new Blob([content], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  /**
   * Save logs to localStorage (client-only)
   */
  private saveToStorage(): void {
    // Only run on client side
    if (typeof window === "undefined") {
      return;
    }

    try {
      localStorage.setItem("app_logs", JSON.stringify(this.logs));
    } catch (e) {
      // localStorage might be full, silently fail
      if (process.env.NODE_ENV === "development") {
        console.warn("Failed to save logs to localStorage", e);
      }
    }
  }

  /**
   * Load logs from localStorage (client-only)
   */
  private loadFromStorage(): void {
    // Only run on client side
    if (typeof window === "undefined") {
      return;
    }

    try {
      const stored = localStorage.getItem("app_logs");
      if (stored) {
        this.logs = JSON.parse(stored);
      }
    } catch (e) {
      if (process.env.NODE_ENV === "development") {
        console.warn("Failed to load logs from localStorage", e);
      }
    }
  }
}

export const logger = new Logger();
