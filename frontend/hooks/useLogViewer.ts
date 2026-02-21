import { useState, useEffect, useCallback, useRef } from 'react';
import { LogEntry } from '@claude-code-desktop/types';
import { apiClient } from '@/lib/api-client';

interface LogFilter {
  level?: string[];
  search?: string;
}

const MAX_LOGS = 1000;

export function useLogViewer(sessionId?: string) {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [filteredLogs, setFilteredLogs] = useState<LogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<LogFilter>({});
  const autoScrollRef = useRef(true);
  const pollIntervalRef = useRef<NodeJS.Timeout>();

  // Parse log lines
  const parseLogs = useCallback((text: string): LogEntry[] => {
    const lines = text.split('\n');
    return lines
      .filter(line => line.trim())
      .map(line => {
        // Try to match: [TIMESTAMP] [LEVEL] message
        const match = line.match(/\[([\d\-T:\.Z]+)\]\s+\[(\w+)\]\s+(.*)/);
        if (match) {
          return {
            timestamp: match[1],
            level: match[2].toUpperCase() as any,
            message: match[3],
          };
        }
        // Fallback format
        return {
          timestamp: new Date().toISOString(),
          level: 'INFO',
          message: line,
        };
      });
  }, []);

  // Fetch logs
  const fetchLogs = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Simulate fetching logs - in production this would call /api/logs/:sessionId
      const mockLogText = `[${new Date().toISOString()}] [INFO] Application started
[${new Date().toISOString()}] [DEBUG] Loading configuration
[${new Date().toISOString()}] [INFO] Database connection established
[${new Date(Date.now() - 1000).toISOString()}] [WARN] High memory usage detected
[${new Date(Date.now() - 2000).toISOString()}] [DEBUG] Processing task #7
[${new Date(Date.now() - 3000).toISOString()}] [INFO] Build started
[${new Date(Date.now() - 4000).toISOString()}] [DEBUG] Compiling TypeScript
[${new Date(Date.now() - 5000).toISOString()}] [INFO] Components compiled successfully`;

      const parsed = parseLogs(mockLogText);
      setLogs(parsed.slice(-MAX_LOGS));
    } catch (err) {
      console.error('Error fetching logs:', err);
      setError('Failed to fetch logs');
    } finally {
      setLoading(false);
    }
  }, [parseLogs]);

  // Apply filters to logs
  useEffect(() => {
    let result = [...logs];

    // Filter by level
    if (filters.level && filters.level.length > 0) {
      result = result.filter(log =>
        filters.level!.includes(log.level)
      );
    }

    // Filter by search text
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      result = result.filter(log =>
        log.message.toLowerCase().includes(searchLower) ||
        log.level.toLowerCase().includes(searchLower)
      );
    }

    setFilteredLogs(result);
  }, [logs, filters]);

  // Initial load
  useEffect(() => {
    fetchLogs();

    // Poll for new logs every 2 seconds
    pollIntervalRef.current = setInterval(() => {
      fetchLogs();
    }, 2000);

    return () => {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
      }
    };
  }, [fetchLogs]);

  // Add log entry
  const addLog = useCallback((entry: LogEntry) => {
    setLogs(prev => {
      const updated = [...prev, entry];
      if (updated.length > MAX_LOGS) {
        return updated.slice(-MAX_LOGS);
      }
      return updated;
    });
  }, []);

  // Clear logs
  const clearLogs = useCallback(() => {
    setLogs([]);
    setFilteredLogs([]);
  }, []);

  // Export logs
  const exportLogs = useCallback(() => {
    const content = filteredLogs
      .map(log => `[${log.timestamp}] [${log.level}] ${log.message}`)
      .join('\n');

    const element = document.createElement('a');
    element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(content));
    element.setAttribute('download', `logs-${Date.now()}.txt`);
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  }, [filteredLogs]);

  return {
    logs: filteredLogs,
    allLogs: logs,
    loading,
    error,
    filters,
    setFilters,
    addLog,
    clearLogs,
    exportLogs,
    autoScroll: autoScrollRef.current,
    setAutoScroll: (value: boolean) => {
      autoScrollRef.current = value;
    },
    refetch: fetchLogs,
  };
}
