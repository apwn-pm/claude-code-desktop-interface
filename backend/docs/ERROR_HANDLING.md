# Error Handling Strategy

## Overview

The backend uses a unified error handling approach with a global middleware to catch and process all errors consistently.

## Key Components

### 1. Error Handler Middleware
**File**: `src/middleware/errorHandler.ts`

- Global error handler (must be last in middleware chain)
- Determines HTTP status codes from error messages
- Logs errors with request context (ID, method, path)
- Returns structured error responses

### 2. Error Helpers
**File**: `src/utils/error-helpers.ts`

- `logError()` - Logs with context
- `getErrorMessage()` - Extracts error message

### 3. Async Handler
**File**: `src/utils/async-handler.ts`

- `asyncHandler()` - Wraps async route handlers
- `asyncMiddleware()` - Wraps async middleware functions
- Automatically catches errors and passes to error handler

## Usage Patterns

### Route Handler (Recommended Pattern)

```typescript
import { Router } from 'express';
import { asyncHandler } from '../utils/async-handler';

const router = Router();

// ✅ GOOD: Uses asyncHandler to catch errors
router.get('/endpoint', asyncHandler(async (req, res) => {
  const data = await someAsyncOperation();
  res.json({ success: true, data });
}));

// ❌ BAD: No error handling
router.get('/endpoint', (req, res) => {
  const data = someSync Operation(); // Errors not caught!
  res.json({ success: true, data });
});

// ❌ BAD: Manual try/catch (use asyncHandler instead)
router.get('/endpoint', (req, res) => {
  try {
    const data = someSync Operation();
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});
```

## HTTP Status Codes

The error handler automatically detects status codes from error messages:

| Pattern | Status Code | Error Code |
|---------|------------|-----------|
| "not found" | 404 | NOT_FOUND |
| "unauthorized"/"forbidden" | 401 | UNAUTHORIZED |
| "invalid" | 400 | INVALID_REQUEST |
| default | 500 | INTERNAL_SERVER_ERROR |

Custom status codes can be set by adding `statusCode` property:

```typescript
const error = new Error('Resource not found');
(error as any).statusCode = 404;
throw error;
```

## Error Logging

All errors are logged with:
- Request ID
- HTTP method
- Request path
- Status code
- Error code
- Timestamp

Example log entry:
```
[ERROR] GET /api/projects/123 - 404 NOT_FOUND - (request-id-123)
```

## Best Practices

1. **Use asyncHandler for all async routes**
   - Ensures errors are caught and logged
   - Provides consistent error responses

2. **Throw errors with meaningful messages**
   - Include context: "Project not found: 123"
   - Keep messages concise and user-friendly

3. **Let errors bubble up**
   - Don't swallow errors with generic try/catch
   - Let the global handler process them

4. **Set custom status codes when needed**
   ```typescript
   if (!resource) {
     const err = new Error(`Resource ${id} not found`);
     (err as any).statusCode = 404;
     throw err;
   }
   ```

5. **Validate input at boundaries**
   - Use middleware for request validation
   - Throw errors for invalid data early

## Error Response Format

All errors follow a consistent format:

```json
{
  "success": false,
  "error": "Descriptive error message"
}
```

Success responses:
```json
{
  "success": true,
  "data": { ... }
}
```

## Testing Errors

Test error handling with:

```typescript
it('should return 404 for missing resource', async () => {
  const res = await request(app)
    .get('/api/projects/nonexistent');

  expect(res.status).toBe(404);
  expect(res.body.success).toBe(false);
  expect(res.body.error).toContain('not found');
});
```

---

**Summary**: Use `asyncHandler` for all async routes, let errors bubble up to the global handler, and provide meaningful error messages.
