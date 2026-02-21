// Shared types for Claude Code Desktop Interface

export interface TokenUsage {
  inputTokens: number;
  outputTokens: number;
  cacheReadTokens: number;
  cacheCreationTokens: number;
}

export interface Session {
  id: string;
  projectId: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  messageCount: number;
  tokenUsage: TokenUsage;
}

export interface ChatMessage {
  id: string;
  sessionId: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  model?: string;
  tokens?: {
    input: number;
    output: number;
  };
}

export interface Project {
  id: string;
  path: string;
  createdAt: string;
  lastAccessedAt: string;
  sessionCount: number;
}

export interface JsonlEntry {
  type: string;
  messageId?: string;
  parentUuid?: string;
  message?: {
    id?: string;
    type?: string;
    role?: string;
    model?: string;
    content?: unknown;
    usage?: {
      input_tokens?: number;
      output_tokens?: number;
      cache_read_input_tokens?: number;
      cache_creation_input_tokens?: number;
    };
  };
  [key: string]: unknown;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface ChatRequest {
  projectId: string;
  sessionId: string;
  messages: Array<{
    role: "user" | "assistant";
    content: string;
  }>;
  systemPrompt?: string;
}

export interface StreamDelta {
  type: "content_block_start" | "content_block_delta" | "message_stop" | "error";
  data?: unknown;
}

export interface ApiError {
  error: string;
  code: string;
  statusCode: number;
}

export interface SlashCommand {
  name: string;
  args: string[];
  fullText: string;
}

export interface UIMessage extends ChatMessage {
  streaming?: boolean;
  error?: string;
}

export interface Task {
  id: string;
  subject: string;
  description: string;
  status: 'pending' | 'in_progress' | 'completed' | 'blocked';
  priority?: 'high' | 'medium' | 'low';
  assignee?: string;
  createdAt: string;
  updatedAt: string;
  dependsOn?: string[];
  blocks?: string[];
  progress?: number;
}

export interface LogEntry {
  timestamp: string;
  level: 'ERROR' | 'WARN' | 'INFO' | 'DEBUG';
  message: string;
  source?: string;
}

export interface DashboardStats {
  totalTasks: number;
  pendingTasks: number;
  inProgressTasks: number;
  completedTasks: number;
  blockedTasks: number;
}

export interface DocFile {
  path: string;
  name: string;
  isDirectory: boolean;
  children?: DocFile[];
}

export interface MarkdownContent {
  frontmatter?: Record<string, unknown>;
  content: string;
  headings: Array<{
    level: number;
    title: string;
    id: string;
  }>;
}

export interface SearchResult {
  path: string;
  filename: string;
  preview: string;
  matchCount: number;
}

export interface WorkflowPrompt {
  id: string;
  content: string;
  createdAt: string;
  enhanced?: string;
  plan?: string;
}

export interface WorkflowState {
  prompt: string;
  enhancedPrompt?: string;
  plan?: string;
  status: "idle" | "enhancing" | "planning" | "building" | "executing";
  error?: string;
}

export interface EnhancePromptRequest {
  prompt: string;
}

export interface EnhancePromptResponse {
  original: string;
  enhanced: string;
}

export interface GeneratePlanRequest {
  prompt: string;
}

export interface GeneratePlanResponse {
  plan: string;
  sections: string[];
}

export interface ExecutePlanRequest {
  plan: string;
  projectId: string;
  sessionId: string;
}

export interface ExecutePlanResponse {
  taskId: string;
  status: string;
}

export interface GraphNode {
  id: string;
  label: string;
  status: Task['status'];
  progress?: number;
  assignee?: string;
  x?: number;
  y?: number;
}

export interface GraphEdge {
  source: string;
  target: string;
  type: 'depends' | 'blocks';
}

export interface TaskGraph {
  nodes: GraphNode[];
  edges: GraphEdge[];
}
