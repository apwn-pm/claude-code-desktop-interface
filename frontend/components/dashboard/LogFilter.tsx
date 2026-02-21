"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, X } from "lucide-react";

interface LogFilterProps {
  selectedLevels?: string[];
  onLevelChange?: (levels: string[]) => void;
  searchTerm?: string;
  onSearchChange?: (term: string) => void;
  onClear?: () => void;
}

const logLevels = [
  { level: "ERROR", color: "bg-red-100 text-red-800 border border-red-300" },
  { level: "WARN", color: "bg-yellow-100 text-yellow-800 border border-yellow-300" },
  { level: "INFO", color: "bg-blue-100 text-blue-800 border border-blue-300" },
  { level: "DEBUG", color: "bg-gray-100 text-gray-800 border border-gray-300" },
];

export function LogFilter({
  selectedLevels = [],
  onLevelChange,
  searchTerm = "",
  onSearchChange,
  onClear,
}: LogFilterProps) {
  const handleLevelToggle = (level: string) => {
    if (!onLevelChange) return;

    if (selectedLevels.includes(level)) {
      onLevelChange(selectedLevels.filter(l => l !== level));
    } else {
      onLevelChange([...selectedLevels, level]);
    }
  };

  return (
    <Card>
      <CardHeader className="pb-4">
        <CardTitle className="text-lg">Log Filters</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Search box */}
        <div>
          <label className="text-sm font-medium mb-2 block">Search Logs</label>
          <div className="relative">
            <Search className="absolute left-2 top-3 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search by message..."
              className="pl-8"
              value={searchTerm}
              onChange={e => onSearchChange?.(e.target.value)}
            />
          </div>
        </div>

        {/* Log level filters */}
        <div>
          <label className="text-sm font-medium mb-2 block">Log Levels</label>
          <div className="space-y-2">
            {logLevels.map(({ level, color }) => (
              <button
                key={level}
                onClick={() => handleLevelToggle(level)}
                className={`w-full px-3 py-2 rounded text-sm font-medium text-left transition-all ${
                  selectedLevels.includes(level)
                    ? color
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                }`}
              >
                [{level}]
              </button>
            ))}
          </div>
        </div>

        {/* Clear filters */}
        {(selectedLevels.length > 0 || searchTerm) && (
          <Button
            variant="outline"
            size="sm"
            className="w-full"
            onClick={() => {
              onLevelChange?.([]);
              onSearchChange?.("");
              onClear?.();
            }}
          >
            <X className="w-4 h-4 mr-2" />
            Clear All Filters
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
