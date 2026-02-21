import { enhancePrompt } from "./prompt-enhancer";
import { generatePlan } from "./plan-generator";
import type { WorkflowState } from "@claude-code-desktop/types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

export interface WorkflowOptions {
  enableEnhance?: boolean;
  projectId?: string;
  sessionId?: string;
  onStatusChange?: (status: WorkflowState) => void;
}

export interface ExecutionResult {
  success: boolean;
  prompt: string;
  enhancedPrompt?: string;
  plan?: string;
  error?: string;
}

export class ExecutionOrchestrator {
  private abortController: AbortController | null = null;

  async executeChainedWorkflow(
    prompt: string,
    options: WorkflowOptions = {}
  ): Promise<ExecutionResult> {
    const {
      enableEnhance = true,
      projectId = "workflow-session",
      sessionId = "workflow-session",
      onStatusChange,
    } = options;

    const result: ExecutionResult = {
      success: false,
      prompt,
    };

    try {
      this.abortController = new AbortController();

      // Step 1: Enhance prompt if enabled
      if (enableEnhance) {
        onStatusChange?.({
          prompt,
          status: "enhancing",
        });

        try {
          const enhanced = await enhancePrompt(prompt, projectId, sessionId);
          result.enhancedPrompt = enhanced.enhanced;
          onStatusChange?.({
            prompt,
            enhancedPrompt: result.enhancedPrompt,
            status: "planning",
          });
        } catch (error) {
          console.warn("Prompt enhancement failed, continuing with original:", error);
          result.enhancedPrompt = undefined;
          onStatusChange?.({
            prompt,
            status: "planning",
          });
        }
      } else {
        onStatusChange?.({
          prompt,
          status: "planning",
        });
      }

      // Step 2: Generate plan
      const promptToUse = result.enhancedPrompt || prompt;
      const plan = await generatePlan(promptToUse, projectId, sessionId);
      result.plan = plan.plan;

      onStatusChange?.({
        prompt,
        enhancedPrompt: result.enhancedPrompt,
        plan: result.plan,
        status: "executing",
      });

      // Step 3: Execute plan (optional - can be done separately)
      // For now, we just generate the plan and let the user decide to execute
      result.success = true;

      onStatusChange?.({
        prompt,
        enhancedPrompt: result.enhancedPrompt,
        plan: result.plan,
        status: "idle",
      });

      return result;
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error";
      result.error = errorMessage;

      onStatusChange?.({
        prompt,
        enhancedPrompt: result.enhancedPrompt,
        plan: result.plan,
        status: "idle",
        error: errorMessage,
      });

      throw error;
    }
  }

  async executePlan(
    plan: string,
    projectId: string,
    sessionId: string
  ): Promise<string> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/workflows/execute`, {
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
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = (await response.json()) as { data?: { taskId?: string } };
      return data.data?.taskId || "execution-started";
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error";
      throw new Error(`Failed to execute plan: ${errorMessage}`);
    }
  }

  cancel(): void {
    this.abortController?.abort();
    this.abortController = null;
  }

  isCancelled(): boolean {
    return this.abortController?.signal.aborted ?? false;
  }
}

export function createOrchestrator(): ExecutionOrchestrator {
  return new ExecutionOrchestrator();
}
