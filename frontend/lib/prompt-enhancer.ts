import type { EnhancePromptResponse } from "@claude-code-desktop/types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

const ENHANCE_SYSTEM_PROMPT = `You are an expert at refining and improving user prompts for AI assistants.
Your task is to take a user's prompt and enhance it to be:
- More specific and detailed
- Better structured for clarity
- More likely to produce high-quality results
- Properly scoped and focused

Respond with ONLY the enhanced prompt, no explanation or preamble.`;

export async function enhancePrompt(
  prompt: string,
  projectId?: string,
  sessionId?: string
): Promise<EnhancePromptResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/workflows/enhance`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        prompt,
        projectId: projectId || "workflow-session",
        sessionId: sessionId || "workflow-session",
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const data = (await response.json()) as { data?: EnhancePromptResponse };
    if (!data.data) {
      throw new Error("Invalid response format");
    }

    return data.data;
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";
    throw new Error(`Failed to enhance prompt: ${errorMessage}`);
  }
}

export function getEnhanceSystemPrompt(): string {
  return ENHANCE_SYSTEM_PROMPT;
}
