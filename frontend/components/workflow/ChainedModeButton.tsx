"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, Link2, CheckCircle, AlertCircle } from "lucide-react";

interface ChainedModeButtonProps {
  prompt: string;
  loading?: boolean;
  error?: string;
  onStartChainedMode: () => Promise<void>;
  onCancel?: () => void;
  disabled?: boolean;
}

type Stage = "idle" | "enhancing" | "planning" | "executing" | "complete";

export function ChainedModeButton({
  prompt,
  loading = false,
  error,
  onStartChainedMode,
  onCancel,
  disabled = false,
}: ChainedModeButtonProps) {
  const [stage, setStage] = useState<Stage>("idle");
  const [stageError, setStageError] = useState<string>("");

  const handleStart = async () => {
    setStage("enhancing");
    setStageError("");

    try {
      await onStartChainedMode();
      setStage("complete");

      setTimeout(() => {
        setStage("idle");
      }, 3000);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      setStageError(message);
      setStage("idle");
    }
  };

  const handleCancel = () => {
    setStage("idle");
    setStageError("");
    onCancel?.();
  };

  const stageDescriptions: Record<Stage, string> = {
    idle: "Plan → Build",
    enhancing: "Enhancing prompt...",
    planning: "Generating plan...",
    executing: "Executing plan...",
    complete: "Workflow complete!",
  };

  return (
    <div className="space-y-2">
      {stageError && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{stageError}</AlertDescription>
        </Alert>
      )}

      {stage === "complete" && (
        <Alert className="bg-green-50 border-green-200 dark:bg-green-950 dark:border-green-800">
          <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400" />
          <AlertDescription className="text-green-800 dark:text-green-200">
            Workflow completed successfully!
          </AlertDescription>
        </Alert>
      )}

      <div className="flex gap-2">
        {loading || stage !== "idle" ? (
          <>
            <Button disabled className="flex-1" variant="default">
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              {stageDescriptions[stage]}
            </Button>
            <Button
              onClick={handleCancel}
              variant="outline"
              disabled={stage === "complete"}
            >
              Cancel
            </Button>
          </>
        ) : (
          <Button
            onClick={handleStart}
            disabled={disabled || !prompt}
            className="w-full"
            variant="default"
          >
            <Link2 className="w-4 h-4 mr-2" />
            Chained Mode: {stageDescriptions[stage]}
          </Button>
        )}
      </div>
    </div>
  );
}
