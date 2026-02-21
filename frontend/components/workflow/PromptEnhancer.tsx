"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Sparkles, Copy, Check } from "lucide-react";

interface PromptEnhancerProps {
  prompt: string;
  enhancedPrompt?: string;
  loading?: boolean;
  error?: string;
  onEnhance: () => Promise<void>;
  onAccept: (enhanced: string) => void;
  onReject: () => void;
  disabled?: boolean;
}

export function PromptEnhancer({
  prompt,
  enhancedPrompt,
  loading = false,
  error,
  onEnhance,
  onAccept,
  onReject,
  disabled = false,
}: PromptEnhancerProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyToClipboard = () => {
    if (enhancedPrompt) {
      navigator.clipboard.writeText(enhancedPrompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleAccept = () => {
    if (enhancedPrompt) {
      onAccept(enhancedPrompt);
    }
  };

  if (!enhancedPrompt && !loading && !error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5" />
            Enhance Prompt
          </CardTitle>
          <CardDescription>
            Use AI to improve your prompt for better results
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            onClick={onEnhance}
            disabled={disabled || !prompt || loading}
            className="w-full"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Enhancing...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 mr-2" />
                Enhance Prompt
              </>
            )}
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="w-5 h-5" />
          Enhance Prompt
        </CardTitle>
        <CardDescription>AI-suggested improvement for your prompt</CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {loading && (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
          </div>
        )}

        {enhancedPrompt && (
          <>
            <div className="space-y-2">
              <label className="text-sm font-medium">Enhanced Version</label>
              <Textarea
                value={enhancedPrompt}
                readOnly
                className="font-mono text-sm resize-none bg-muted"
                rows={10}
              />
            </div>

            <div className="flex gap-2 flex-wrap">
              <Button
                onClick={handleCopyToClipboard}
                variant="outline"
                size="sm"
                className="flex-1"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 mr-1" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 mr-1" />
                    Copy
                  </>
                )}
              </Button>
              <Button
                onClick={handleAccept}
                variant="default"
                size="sm"
                className="flex-1"
              >
                <Sparkles className="w-4 h-4 mr-1" />
                Accept
              </Button>
              <Button
                onClick={onReject}
                variant="outline"
                size="sm"
                className="flex-1"
              >
                Reject
              </Button>
            </div>
          </>
        )}

        {!enhancedPrompt && !loading && !error && (
          <Button
            onClick={onEnhance}
            disabled={disabled || !prompt}
            className="w-full"
          >
            <Sparkles className="w-4 h-4 mr-2" />
            Enhance Prompt
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
