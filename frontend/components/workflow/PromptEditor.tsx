"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface PromptEditorProps {
  value: string;
  onChange: (value: string) => void;
  onClear: () => void;
  onSave?: (prompt: string) => void;
  disabled?: boolean;
  placeholder?: string;
}

export function PromptEditor({
  value,
  onChange,
  onClear,
  onSave,
  disabled = false,
  placeholder = "Enter your development prompt here...",
}: PromptEditorProps) {
  const [charCount, setCharCount] = useState(0);
  const [wordCount, setWordCount] = useState(0);
  const [estimatedTokens, setEstimatedTokens] = useState(0);

  // Update counts when value changes
  useEffect(() => {
    setCharCount(value.length);

    const words = value
      .split(/\s+/)
      .filter((word) => word.length > 0).length;
    setWordCount(words);

    // Rough token estimation: ~4 characters per token
    const tokens = Math.ceil(value.length / 4);
    setEstimatedTokens(tokens);
  }, [value]);

  const handleClear = useCallback(() => {
    onClear();
  }, [onClear]);

  const handleSave = useCallback(() => {
    if (onSave) {
      onSave(value);
    }
  }, [value, onSave]);

  return (
    <Card className="flex flex-col h-full">
      <CardHeader>
        <CardTitle>Prompt Editor</CardTitle>
        <CardDescription>
          Write your development prompt with full markdown support
        </CardDescription>
      </CardHeader>

      <CardContent className="flex-1 flex flex-col gap-4">
        <Textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          disabled={disabled}
          className="flex-1 font-mono text-sm resize-none"
          rows={15}
        />

        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex gap-6">
            <span>Characters: {charCount}</span>
            <span>Words: {wordCount}</span>
            <span>Est. Tokens: {estimatedTokens}</span>
          </div>
        </div>

        <div className="flex gap-2">
          <Button
            onClick={handleSave}
            disabled={disabled || !value}
            variant="default"
            className="flex-1"
          >
            Save Prompt
          </Button>
          <Button
            onClick={handleClear}
            disabled={disabled || !value}
            variant="outline"
          >
            Clear
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
