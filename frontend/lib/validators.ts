/**
 * Input Validators
 * Validates user input before API calls
 */

import { ValidationError } from "./error-handler";

// Constants
const MAX_MESSAGE_LENGTH = 10000;
const MAX_PROMPT_LENGTH = 50000;
const MAX_SESSION_NAME_LENGTH = 100;
const MIN_SESSION_NAME_LENGTH = 1;
const SESSION_NAME_REGEX = /^[a-zA-Z0-9\s\-_]+$/;

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

/**
 * Validate chat message
 */
export function validateChatMessage(
  message: string
): ValidationResult {
  const errors: Record<string, string> = {};

  if (!message || message.trim().length === 0) {
    errors.message = "Message cannot be empty";
  } else if (message.length > MAX_MESSAGE_LENGTH) {
    errors.message = `Message cannot exceed ${MAX_MESSAGE_LENGTH} characters`;
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Validate prompt/query
 */
export function validatePrompt(prompt: string): ValidationResult {
  const errors: Record<string, string> = {};

  if (!prompt || prompt.trim().length === 0) {
    errors.prompt = "Prompt cannot be empty";
  } else if (prompt.length > MAX_PROMPT_LENGTH) {
    errors.prompt = `Prompt cannot exceed ${MAX_PROMPT_LENGTH} characters`;
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Validate session name
 */
export function validateSessionName(name: string): ValidationResult {
  const errors: Record<string, string> = {};

  if (!name || name.trim().length === 0) {
    errors.name = "Session name cannot be empty";
  } else if (name.length < MIN_SESSION_NAME_LENGTH) {
    errors.name = `Session name must be at least ${MIN_SESSION_NAME_LENGTH} character`;
  } else if (name.length > MAX_SESSION_NAME_LENGTH) {
    errors.name = `Session name cannot exceed ${MAX_SESSION_NAME_LENGTH} characters`;
  } else if (!SESSION_NAME_REGEX.test(name)) {
    errors.name = "Session name can only contain letters, numbers, spaces, hyphens, and underscores";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Validate project ID
 */
export function validateProjectId(projectId: string): ValidationResult {
  const errors: Record<string, string> = {};

  if (!projectId || projectId.trim().length === 0) {
    errors.projectId = "Project ID is required";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Validate session ID
 */
export function validateSessionId(sessionId: string): ValidationResult {
  const errors: Record<string, string> = {};

  if (!sessionId || sessionId.trim().length === 0) {
    errors.sessionId = "Session ID is required";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Validate file path
 */
export function validateFilePath(filePath: string): ValidationResult {
  const errors: Record<string, string> = {};

  if (!filePath || filePath.trim().length === 0) {
    errors.filePath = "File path is required";
  } else if (filePath.includes("..")) {
    errors.filePath = "File path cannot contain ..";
  } else if (!filePath.startsWith("/") && filePath !== ".") {
    errors.filePath = "File path must start with /";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Validate search query
 */
export function validateSearchQuery(query: string): ValidationResult {
  const errors: Record<string, string> = {};

  if (!query || query.trim().length === 0) {
    errors.query = "Search query cannot be empty";
  } else if (query.length > 1000) {
    errors.query = "Search query cannot exceed 1000 characters";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Throw validation error if validation fails
 */
export function throwIfInvalid(
  result: ValidationResult,
  fieldName: string = "input"
): void {
  if (!result.valid) {
    const firstError = Object.values(result.errors)[0];
    throw new ValidationError(fieldName, firstError || "Validation failed");
  }
}

/**
 * Validate multiple fields at once
 */
export function validateMultiple(
  validations: { field: string; result: ValidationResult }[]
): ValidationResult {
  const allErrors: Record<string, string> = {};

  for (const { field, result } of validations) {
    if (!result.valid) {
      allErrors[field] = Object.values(result.errors)[0];
    }
  }

  return {
    valid: Object.keys(allErrors).length === 0,
    errors: allErrors,
  };
}
