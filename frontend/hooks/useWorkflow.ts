"use client";

import { useState, useCallback } from "react";
import {
  enhancePrompt,
  getEnhanceSystemPrompt,
} from "@/lib/prompt-enhancer";
import {
  generatePlan,
  getPlanSystemPrompt,
} from "@/lib/plan-generator";
import {
  createOrchestrator,
  type WorkflowOptions,
} from "@/lib/execution-orchestrator";
import type {
  WorkflowState,
  EnhancePromptResponse,
  GeneratePlanResponse,
} from "@claude-code-desktop/types";

export function useWorkflow() {
  const [state, setState] = useState<WorkflowState>({
    prompt: "",
    status: "idle",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | undefined>();

  // Enhance prompt
  const enhance = useCallback(async (prompt: string) => {
    setLoading(true);
    setError(undefined);
    setState((prev) => ({
      ...prev,
      prompt,
      status: "enhancing",
    }));

    try {
      const result = await enhancePrompt(prompt);
      setState((prev) => ({
        ...prev,
        enhancedPrompt: result.enhanced,
        status: "idle",
      }));
      return result;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to enhance prompt";
      setError(message);
      setState((prev) => ({
        ...prev,
        status: "idle",
        error: message,
      }));
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Generate plan
  const plan = useCallback(async (prompt: string) => {
    setLoading(true);
    setError(undefined);
    setState((prev) => ({
      ...prev,
      prompt,
      status: "planning",
    }));

    try {
      const result = await generatePlan(prompt);
      setState((prev) => ({
        ...prev,
        plan: result.plan,
        status: "idle",
      }));
      return result;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to generate plan";
      setError(message);
      setState((prev) => ({
        ...prev,
        status: "idle",
        error: message,
      }));
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Execute build from plan
  const executeBuild = useCallback(
    async (plan: string, projectId: string, sessionId: string) => {
      setLoading(true);
      setError(undefined);
      setState((prev) => ({
        ...prev,
        status: "building",
      }));

      try {
        const response = await fetch(`/api/workflows/execute`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            plan,
            projectId,
            sessionId,
          }),
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const result = await response.json();
        setState((prev) => ({
          ...prev,
          status: "idle",
        }));
        return result;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to execute build";
        setError(message);
        setState((prev) => ({
          ...prev,
          status: "idle",
          error: message,
        }));
        throw err;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  // Chained mode - enhance, plan, optionally build
  const chainedMode = useCallback(
    async (prompt: string, options: WorkflowOptions = {}) => {
      const orchestrator = createOrchestrator();

      const handleStatusChange = (newState: WorkflowState) => {
        setState(newState);
      };

      try {
        const result = await orchestrator.executeChainedWorkflow(prompt, {
          ...options,
          onStatusChange: handleStatusChange,
        });
        return result;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Workflow execution failed";
        setError(message);
        throw err;
      }
    },
    []
  );

  // Clear state
  const clearState = useCallback(() => {
    setState({
      prompt: "",
      status: "idle",
    });
    setError(undefined);
  }, []);

  // Update prompt
  const updatePrompt = useCallback((prompt: string) => {
    setState((prev) => ({
      ...prev,
      prompt,
    }));
  }, []);

  return {
    state,
    loading,
    error,
    enhance,
    plan,
    executeBuild,
    chainedMode,
    clearState,
    updatePrompt,
  };
}
