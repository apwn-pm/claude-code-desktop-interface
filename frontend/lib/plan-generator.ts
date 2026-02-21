import type { GeneratePlanResponse } from "@claude-code-desktop/types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

const PLAN_SYSTEM_PROMPT = `You are an expert development project planner.
Given a user's project description or request, generate a detailed, actionable plan with:

1. Project Overview - A concise summary of goals
2. Architecture Design - System structure and components
3. Implementation Steps - Specific, numbered tasks in order
4. Testing Strategy - How to validate the work
5. Documentation - What needs to be documented
6. Success Criteria - How to measure completion

Format your response as a structured markdown plan that can guide implementation.
Use clear headings, bullet points, and numbered lists for easy parsing.`;

export async function generatePlan(
  prompt: string,
  projectId?: string,
  sessionId?: string
): Promise<GeneratePlanResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/workflows/plan`, {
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

    const data = (await response.json()) as { data?: GeneratePlanResponse };
    if (!data.data) {
      throw new Error("Invalid response format");
    }

    return data.data;
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";
    throw new Error(`Failed to generate plan: ${errorMessage}`);
  }
}

export function getPlanSystemPrompt(): string {
  return PLAN_SYSTEM_PROMPT;
}

export function parsePlanSections(plan: string): string[] {
  const sections: string[] = [];
  const lines = plan.split("\n");
  let currentSection = "";

  for (const line of lines) {
    if (line.startsWith("#")) {
      if (currentSection) {
        sections.push(currentSection.trim());
      }
      currentSection = line;
    } else {
      currentSection += "\n" + line;
    }
  }

  if (currentSection) {
    sections.push(currentSection.trim());
  }

  return sections.filter((s) => s.length > 0);
}
