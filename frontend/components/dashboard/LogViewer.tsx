"use client";

import React, { useEffect, useRef } from "react";
import { LogEntry } from "@claude-code-desktop/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { formatTimestamp, getLevelBgColor } from "@/lib/log-formatter";
import { Download, Trash2, Copy } from "lucide-react";

interface LogViewerProps {
  logs: LogEntry[];
  loading?: boolean;
  onExport?: () => void;
  onClear?: () => void;
  autoScroll?: boolean;
}

export function LogViewer({
  logs,
  loading = false,
  onExport,
  onClear,
  autoScroll = true,
}: LogViewerProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new logs arrive
  useEffect(() => {
    if (autoScroll && contentRef.current) {
      setTimeout(() => {
        scrollRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
      }, 0);
    }
  }, [logs, autoScroll]);

  const copyLogsToClipboard = () => {
    const content = logs
      .map(log => `[${log.timestamp}] [${log.level}] ${log.message}`)
      .join("\n");
    navigator.clipboard.writeText(content);
  };

  return (
    <Card className="flex flex-col h-full">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">Live Logs</CardTitle>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={copyLogsToClipboard}
              disabled={logs.length === 0}
            >
              <Copy className="w-4 h-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={onExport}
              disabled={logs.length === 0}
            >
              <Download className="w-4 h-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={onClear}
              disabled={logs.length === 0}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </div>
        <div className="text-xs text-muted-foreground mt-1">
          {logs.length} log entries
        </div>
      </CardHeader>

      <CardContent className="flex-1 overflow-hidden flex flex-col">
        <ScrollArea className="flex-1 border rounded-md bg-black/50">
          <div
            ref={contentRef}
            className="p-4 font-mono text-xs space-y-1"
          >
            {logs.length === 0 ? (
              <div className="text-muted-foreground text-center py-8">
                {loading ? "Loading logs..." : "No logs yet"}
              </div>
            ) : (
              logs.map((log, index) => (
                <div
                  key={index}
                  className="flex gap-3 text-foreground/80 hover:text-foreground transition-colors"
                >
                  <span className="text-muted-foreground flex-shrink-0 w-8 text-right">
                    {index + 1}
                  </span>
                  <span className="text-muted-foreground flex-shrink-0 w-24">
                    {formatTimestamp(log.timestamp)}
                  </span>
                  <span className={`px-2 py-0 rounded flex-shrink-0 ${getLevelBgColor(log.level)}`}>
                    {log.level}
                  </span>
                  <span className="flex-1 break-words">{log.message}</span>
                </div>
              ))
            )}
            <div ref={scrollRef} />
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
