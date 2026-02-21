"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Clock, Trash2, Search, ChevronDown, ChevronUp } from "lucide-react";
import type { WorkflowPrompt } from "@claude-code-desktop/types";

interface PromptHistoryProps {
  history: WorkflowPrompt[];
  onSelectPrompt: (prompt: WorkflowPrompt) => void;
  onDeletePrompt: (id: string) => void;
  onClearHistory: () => void;
  loading?: boolean;
}

export function PromptHistory({
  history,
  onSelectPrompt,
  onDeletePrompt,
  onClearHistory,
  loading = false,
}: PromptHistoryProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [expanded, setExpanded] = useState(true);

  const filteredHistory = history.filter(
    (p) =>
      p.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.enhanced?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;

    return date.toLocaleDateString();
  };

  const truncateText = (text: string, length: number = 50) => {
    return text.length > length ? text.substring(0, length) + "..." : text;
  };

  return (
    <Card className="flex flex-col h-full">
      <CardHeader
        className="pb-3 cursor-pointer hover:bg-muted/50 transition-colors flex-row items-center justify-between"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex-1">
          <CardTitle>Prompt History</CardTitle>
          <CardDescription>
            {history.length} saved prompts • {filteredHistory.length} match
          </CardDescription>
        </div>
        {expanded ? (
          <ChevronUp className="w-5 h-5" />
        ) : (
          <ChevronDown className="w-5 h-5" />
        )}
      </CardHeader>

      {expanded && (
        <CardContent className="flex-1 flex flex-col gap-3 overflow-hidden">
          <div className="relative">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search prompts..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8"
              disabled={loading}
            />
          </div>

          <div className="flex-1 overflow-y-auto space-y-2">
            {filteredHistory.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <p className="text-sm">
                  {searchQuery ? "No matching prompts found" : "No prompt history yet"}
                </p>
              </div>
            ) : (
              filteredHistory.map((prompt) => (
                <div
                  key={prompt.id}
                  className="group p-3 border rounded-md hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-start justify-between gap-2">
                    <button
                      onClick={() => onSelectPrompt(prompt)}
                      className="flex-1 text-left hover:underline"
                      disabled={loading}
                    >
                      <p className="font-medium text-sm line-clamp-2">
                        {truncateText(prompt.content, 60)}
                      </p>
                      <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                        <Clock className="w-3 h-3" />
                        {formatDate(prompt.createdAt)}
                      </div>
                    </button>

                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="opacity-0 group-hover:opacity-100 transition-opacity"
                          disabled={loading}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogTitle>Delete Prompt</AlertDialogTitle>
                        <AlertDialogDescription>
                          This action cannot be undone. The prompt will be
                          permanently removed from your history.
                        </AlertDialogDescription>
                        <div className="flex gap-2">
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => onDeletePrompt(prompt.id)}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          >
                            Delete
                          </AlertDialogAction>
                        </div>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>

                  {prompt.enhanced && (
                    <div className="mt-2 text-xs text-muted-foreground bg-blue-50 dark:bg-blue-950 p-2 rounded">
                      Enhanced version available
                    </div>
                  )}
                </div>
              ))
            )}
          </div>

          {history.length > 0 && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full"
                  disabled={loading}
                >
                  Clear History
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogTitle>Clear All History</AlertDialogTitle>
                <AlertDialogDescription>
                  This will permanently delete all {history.length} prompts in
                  your history. This action cannot be undone.
                </AlertDialogDescription>
                <div className="flex gap-2">
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={onClearHistory}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  >
                    Clear All
                  </AlertDialogAction>
                </div>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </CardContent>
      )}
    </Card>
  );
}
