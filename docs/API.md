# Backend API Reference

Complete documentation of all backend API endpoints for the Claude Code Desktop Interface.

## Base URL

```
http://localhost:3001
```

## Common Response Format

All responses are JSON:

```json
{
  "success": true,
  "data": {},
  "error": null
}
```

Errors:
```json
{
  "success": false,
  "error": "Error message",
  "details": {}
}
```

## Health Check

### GET /health

Check if backend is running.

**Response**: 200 OK
```json
{
  "status": "ok",
  "timestamp": "2024-02-21T10:00:00Z"
}
```

**Curl**:
```bash
curl http://localhost:3001/health
```

## Projects

### GET /api/projects

List all available Claude Code projects.

**Response**: 200 OK
```json
{
  "data": [
    {
      "id": "project-1",
      "name": "Project Name",
      "path": "/Users/user/.claude/projects/project-1",
      "createdAt": "2024-02-21T10:00:00Z",
      "lastActivity": "2024-02-21T15:30:00Z"
    }
  ]
}
```

**Curl**:
```bash
curl http://localhost:3001/api/projects
```

### GET /api/projects/:id

Get details for a specific project.

**Parameters**:
- `:id` - Project ID

**Response**: 200 OK
```json
{
  "data": {
    "id": "project-1",
    "name": "Project Name",
    "path": "/Users/user/.claude/projects/project-1",
    "sessionCount": 42,
    "totalTokens": 150000,
    "createdAt": "2024-02-21T10:00:00Z"
  }
}
```

**Curl**:
```bash
curl http://localhost:3001/api/projects/project-1
```

## Sessions

### GET /api/sessions

List sessions for the current project.

**Query Parameters**:
- `projectId` (optional) - Filter by project

**Response**: 200 OK
```json
{
  "data": [
    {
      "id": "session-1",
      "projectId": "project-1",
      "name": "Session 1",
      "messageCount": 10,
      "tokenCount": 5000,
      "createdAt": "2024-02-21T10:00:00Z",
      "lastMessageAt": "2024-02-21T10:30:00Z"
    }
  ]
}
```

**Curl**:
```bash
curl http://localhost:3001/api/sessions
curl "http://localhost:3001/api/sessions?projectId=project-1"
```

### POST /api/sessions

Create a new session.

**Request Body**:
```json
{
  "projectId": "project-1",
  "name": "New Session"
}
```

**Response**: 201 Created
```json
{
  "data": {
    "id": "session-new",
    "projectId": "project-1",
    "name": "New Session",
    "messageCount": 0,
    "tokenCount": 0,
    "createdAt": "2024-02-21T10:00:00Z",
    "lastMessageAt": null
  }
}
```

**Curl**:
```bash
curl -X POST http://localhost:3001/api/sessions \
  -H "Content-Type: application/json" \
  -d '{
    "projectId": "project-1",
    "name": "New Session"
  }'
```

### GET /api/sessions/:id

Get session details including messages.

**Parameters**:
- `:id` - Session ID

**Response**: 200 OK
```json
{
  "data": {
    "id": "session-1",
    "projectId": "project-1",
    "name": "Session 1",
    "messages": [
      {
        "id": "msg-1",
        "role": "user",
        "content": "Hello Claude",
        "timestamp": "2024-02-21T10:00:00Z"
      },
      {
        "id": "msg-2",
        "role": "assistant",
        "content": "Hello! How can I help?",
        "timestamp": "2024-02-21T10:00:30Z"
      }
    ],
    "tokenCount": 500,
    "createdAt": "2024-02-21T10:00:00Z"
  }
}
```

**Curl**:
```bash
curl http://localhost:3001/api/sessions/session-1
```

### PATCH /api/sessions/:id

Update session (e.g., rename).

**Parameters**:
- `:id` - Session ID

**Request Body**:
```json
{
  "name": "Updated Session Name"
}
```

**Response**: 200 OK
```json
{
  "data": {
    "id": "session-1",
    "name": "Updated Session Name",
    "updatedAt": "2024-02-21T10:05:00Z"
  }
}
```

**Curl**:
```bash
curl -X PATCH http://localhost:3001/api/sessions/session-1 \
  -H "Content-Type: application/json" \
  -d '{"name": "Updated Name"}'
```

## Chat

### POST /api/chat

Stream a chat response from Claude.

**Request Body**:
```json
{
  "sessionId": "session-1",
  "message": "What is the capital of France?",
  "model": "claude-3-5-sonnet-20241022"
}
```

**Response**: 200 OK (Streaming)
```
data: Hello
data: , the capital of France is Paris.
data: [DONE]
```

**Response Headers**:
```
Content-Type: text/event-stream
Transfer-Encoding: chunked
```

**Curl** (streaming):
```bash
curl -X POST http://localhost:3001/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "sessionId": "session-1",
    "message": "Hello Claude"
  }'
```

**JavaScript** (streaming):
```javascript
async function* streamChat(message) {
  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      sessionId: 'session-1',
      message: message
    })
  });

  const reader = response.body.getReader();
  const decoder = new TextDecoder();

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    yield decoder.decode(value);
  }
}
```

## Tasks

### GET /api/tasks

List all tasks from current project.

**Query Parameters**:
- `projectId` (optional) - Filter by project
- `status` (optional) - Filter by status (pending, in_progress, completed)

**Response**: 200 OK
```json
{
  "data": [
    {
      "id": "task-1",
      "title": "Implement authentication",
      "description": "Add user auth to API",
      "status": "in_progress",
      "priority": "high",
      "createdAt": "2024-02-21T10:00:00Z",
      "updatedAt": "2024-02-21T10:30:00Z",
      "dependencies": ["task-2"]
    }
  ]
}
```

**Curl**:
```bash
curl http://localhost:3001/api/tasks
curl "http://localhost:3001/api/tasks?status=in_progress"
```

### GET /api/tasks/stats

Get task statistics for dashboard.

**Response**: 200 OK
```json
{
  "data": {
    "total": 50,
    "pending": 20,
    "in_progress": 15,
    "completed": 15,
    "byPriority": {
      "high": 10,
      "medium": 25,
      "low": 15
    },
    "averageCompletionTime": 3600000
  }
}
```

**Curl**:
```bash
curl http://localhost:3001/api/tasks/stats
```

### PATCH /api/tasks/:id

Update task status or details.

**Parameters**:
- `:id` - Task ID

**Request Body**:
```json
{
  "status": "completed",
  "progress": 100
}
```

**Response**: 200 OK
```json
{
  "data": {
    "id": "task-1",
    "status": "completed",
    "progress": 100,
    "updatedAt": "2024-02-21T10:35:00Z"
  }
}
```

**Curl**:
```bash
curl -X PATCH http://localhost:3001/api/tasks/task-1 \
  -H "Content-Type: application/json" \
  -d '{"status": "completed"}'
```

## Workflows

### POST /api/workflows/enhance

Enhance a prompt using Claude.

**Request Body**:
```json
{
  "prompt": "Build a web server",
  "style": "technical"
}
```

**Response**: 200 OK
```json
{
  "data": {
    "original": "Build a web server",
    "enhanced": "Create a production-ready web server with...",
    "improvements": [
      "Added specific requirements",
      "Included performance considerations"
    ]
  }
}
```

**Curl**:
```bash
curl -X POST http://localhost:3001/api/workflows/enhance \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "Build a web server",
    "style": "technical"
  }'
```

### POST /api/workflows/plan

Generate an execution plan for a prompt.

**Request Body**:
```json
{
  "prompt": "Build a chat application",
  "complexity": "high"
}
```

**Response**: 200 OK
```json
{
  "data": {
    "prompt": "Build a chat application",
    "steps": [
      {
        "id": 1,
        "title": "Setup backend",
        "description": "Create Express server",
        "estimatedTime": "2 hours"
      },
      {
        "id": 2,
        "title": "Setup frontend",
        "description": "Create React app",
        "estimatedTime": "3 hours",
        "dependsOn": [1]
      }
    ],
    "totalEstimatedTime": "5 hours"
  }
}
```

**Curl**:
```bash
curl -X POST http://localhost:3001/api/workflows/plan \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "Build a chat application",
    "complexity": "high"
  }'
```

### POST /api/workflows/execute

Execute a workflow plan (returns streaming updates).

**Request Body**:
```json
{
  "planId": "plan-1",
  "sessionId": "session-1"
}
```

**Response**: 200 OK (Streaming)
```
data: Starting step 1...
data: Step 1 complete. Starting step 2...
data: All steps completed!
```

**Curl**:
```bash
curl -X POST http://localhost:3001/api/workflows/execute \
  -H "Content-Type: application/json" \
  -d '{
    "planId": "plan-1",
    "sessionId": "session-1"
  }'
```

## Documentation

### GET /api/docs

List all documentation files.

**Response**: 200 OK
```json
{
  "data": [
    {
      "path": "README.md",
      "title": "README",
      "size": 1024,
      "lastModified": "2024-02-21T10:00:00Z"
    },
    {
      "path": "docs/SETUP.md",
      "title": "Setup Guide",
      "size": 5120,
      "lastModified": "2024-02-21T10:00:00Z"
    }
  ]
}
```

**Curl**:
```bash
curl http://localhost:3001/api/docs
```

### GET /api/docs/:path

Get content of a documentation file.

**Parameters**:
- `:path` - File path (e.g., "SETUP.md")

**Response**: 200 OK
```json
{
  "data": {
    "path": "SETUP.md",
    "title": "Setup Guide",
    "content": "# Setup Guide\n\n...",
    "frontmatter": {
      "order": 1,
      "tags": ["setup", "installation"]
    }
  }
}
```

**Curl**:
```bash
curl http://localhost:3001/api/docs/SETUP.md
```

### GET /api/docs/search

Search documentation files.

**Query Parameters**:
- `q` - Search query (required)
- `limit` (optional, default: 10) - Max results

**Response**: 200 OK
```json
{
  "data": [
    {
      "path": "docs/SETUP.md",
      "title": "Setup Guide",
      "snippet": "Install dependencies with npm install. Prerequisites include Node.js 18+...",
      "relevance": 0.95
    }
  ]
}
```

**Curl**:
```bash
curl "http://localhost:3001/api/docs/search?q=setup"
curl "http://localhost:3001/api/docs/search?q=deployment&limit=5"
```

## Logs

### GET /api/logs/:sessionId

Stream logs for a session (JSONL formatted).

**Parameters**:
- `:sessionId` - Session ID

**Query Parameters**:
- `level` (optional) - Filter by log level (DEBUG, INFO, WARN, ERROR)
- `since` (optional) - ISO timestamp to start from

**Response**: 200 OK (Streaming)
```
data: {"timestamp":"2024-02-21T10:00:00Z","level":"INFO","message":"Session started"}
data: {"timestamp":"2024-02-21T10:00:30Z","level":"DEBUG","message":"Processing message"}
data: [DONE]
```

**Curl**:
```bash
curl http://localhost:3001/api/logs/session-1
curl "http://localhost:3001/api/logs/session-1?level=ERROR"
```

## Error Handling

### Standard Error Codes

| Code | Status | Description |
|------|--------|-------------|
| 200 | OK | Request successful |
| 201 | Created | Resource created |
| 400 | Bad Request | Invalid input |
| 401 | Unauthorized | Missing API key |
| 404 | Not Found | Resource not found |
| 409 | Conflict | Resource conflict |
| 500 | Server Error | Internal error |
| 503 | Service Unavailable | Service down |

### Error Response Format

```json
{
  "error": "Session not found",
  "code": "SESSION_NOT_FOUND",
  "statusCode": 404,
  "details": {
    "sessionId": "session-999"
  }
}
```

## Authentication

Currently, the API requires no authentication for local development. In production:

```bash
curl -H "Authorization: Bearer YOUR_API_KEY" \
  http://api.example.com/api/projects
```

## Rate Limiting

No rate limiting in development. In production, consider implementing:
- Per-IP rate limits (100 requests/minute)
- Per-user rate limits (1000 requests/hour)
- Backoff strategies for Anthropic API

## CORS

Cross-Origin Resource Sharing is enabled for the configured frontend URL:

```
Access-Control-Allow-Origin: http://localhost:3000
Access-Control-Allow-Methods: GET, POST, PATCH, DELETE, OPTIONS
Access-Control-Allow-Headers: Content-Type, Authorization
```

## Pagination

Endpoints returning lists support pagination:

```
GET /api/projects?page=1&limit=10
GET /api/sessions?page=2&limit=20
```

Response includes:
```json
{
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 42,
    "pages": 5
  }
}
```

## Timestamps

All timestamps are ISO 8601 format with UTC timezone:
```
2024-02-21T10:30:45.123Z
```

## Versioning

API version is in URL: `/api/v1/...` (current: v1, implicit)

Future versions would use:
```
/api/v2/projects
/api/v2/sessions
```
