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
import { Copy, Check, Download, Loader2 } from "lucide-react";
import ReactMarkdown from "react-markdown";

interface PlanPreviewProps {
  plan?: string;
  loading?: boolean;
  error?: string;
  onCopyPlan?: () => void;
  onSavePlan?: () => void;
  onExecutePlan?: () => void;
  tokenCount?: number;
}

export function PlanPreview({
  plan,
  loading = false,
  error,
  onCopyPlan,
  onSavePlan,
  onExecutePlan,
  tokenCount,
}: PlanPreviewProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (plan && onCopyPlan) {
      navigator.clipboard.writeText(plan);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const estimatedTokens = plan ? Math.ceil(plan.length / 4) : 0;

  if (loading) {
    return (
      <Card className="flex flex-col h-full">
        <CardHeader>
          <CardTitle>Plan Preview</CardTitle>
          <CardDescription>Generated plan and implementation steps</CardDescription>
        </CardHeader>
        <CardContent className="flex-1 flex items-center justify-center">
          <div className="flex flex-col items-center gap-2">
            <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
            <p className="text-sm text-muted-foreground">Generating plan...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="flex flex-col h-full">
        <CardHeader>
          <CardTitle>Plan Preview</CardTitle>
          <CardDescription>Generated plan and implementation steps</CardDescription>
        </CardHeader>
        <CardContent className="flex-1 flex flex-col gap-4">
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    );
  }

  if (!plan) {
    return (
      <Card className="flex flex-col h-full">
        <CardHeader>
          <CardTitle>Plan Preview</CardTitle>
          <CardDescription>Generated plan and implementation steps</CardDescription>
        </CardHeader>
        <CardContent className="flex-1 flex items-center justify-center text-muted-foreground">
          <p>No plan generated yet. Create one using the buttons below.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="flex flex-col h-full">
      <CardHeader className="flex-none">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle>Plan Preview</CardTitle>
            <CardDescription>
              Generated plan with {estimatedTokens} estimated tokens
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent className="flex-1 flex flex-col gap-4 overflow-hidden">
        <div className="flex-1 overflow-y-auto border rounded-md p-4 bg-muted/50">
          <div className="prose prose-sm dark:prose-invert max-w-none">
            <ReactMarkdown
              components={{
                h1: ({ node, ...props }) => (
                  <h1 className="text-2xl font-bold mt-4 mb-2" {...props} />
                ),
                h2: ({ node, ...props }) => (
                  <h2 className="text-xl font-bold mt-3 mb-2" {...props} />
                ),
                h3: ({ node, ...props }) => (
                  <h3 className="text-lg font-bold mt-2 mb-1" {...props} />
                ),
                ul: ({ node, ...props }) => (
                  <ul className="list-disc list-inside space-y-1" {...props} />
                ),
                ol: ({ node, ...props }) => (
                  <ol className="list-decimal list-inside space-y-1" {...props} />
                ),
                li: ({ node, ...props }) => (
                  <li className="ml-2" {...props} />
                ),
                p: ({ node, ...props }) => (
                  <p className="mb-2" {...props} />
                ),
                code: ({ node, inline, ...props }: any) =>
                  inline ? (
                    <code
                      className="bg-primary/10 px-2 py-1 rounded text-sm"
                      {...props}
                    />
                  ) : (
                    <pre className="bg-primary/5 p-3 rounded overflow-x-auto">
                      <code {...props} />
                    </pre>
                  ),
              }}
            >
              {plan}
            </ReactMarkdown>
          </div>
        </div>

        <div className="flex gap-2 flex-wrap">
          <Button
            onClick={handleCopy}
            variant="outline"
            size="sm"
            className="flex-1 min-w-fit"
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

          {onSavePlan && (
            <Button
              onClick={onSavePlan}
              variant="outline"
              size="sm"
              className="flex-1 min-w-fit"
            >
              <Download className="w-4 h-4 mr-1" />
              Save
            </Button>
          )}

          {onExecutePlan && (
            <Button
              onClick={onExecutePlan}
              variant="default"
              size="sm"
              className="flex-1 min-w-fit"
            >
              Execute Plan
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
