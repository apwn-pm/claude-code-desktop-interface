# System Architecture

Complete overview of the Claude Code Desktop Interface architecture, design decisions, and implementation details.

## System Overview

Claude Code Desktop Interface is a modern SaaS-like desktop application combining:
- **Frontend**: Next.js 15 + React 19 (Port 3000)
- **Backend**: Express + TypeScript (Port 3001)
- **Storage**: Local file system (~/.claude/)
- **AI Integration**: Anthropic Claude API

## System Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                    Client Browser                            │
├─────────────────────────────────────────────────────────────┤
│  ┌──────────────────────────────────────────────────────┐   │
│  │     Next.js 15 React Frontend (Port 3000)            │   │
│  │  ┌────────────────────────────────────────────────┐  │   │
│  │  │  Chat │ Workflow │ Dashboard │ Docs            │  │   │
│  │  └────────────────────────────────────────────────┘  │   │
│  │  ┌────────────────────────────────────────────────┐  │   │
│  │  │  React Context (AppContext)                    │  │   │
│  │  │  State: Projects, Sessions, Tasks, Settings   │  │   │
│  │  └────────────────────────────────────────────────┘  │   │
│  │  ┌────────────────────────────────────────────────┐  │   │
│  │  │  API Client Layer                              │  │   │
│  │  │  - HTTP requests to backend                    │  │   │
│  │  │  - Streaming response handling                 │  │   │
│  │  └────────────────────────────────────────────────┘  │   │
│  └──────────────────────────────────────────────────────┘   │
└────────────────────────────↓────────────────────────────────┘
                             │
                    Network Layer (HTTP)
                             │
┌────────────────────────────↓────────────────────────────────┐
│  ┌──────────────────────────────────────────────────────┐   │
│  │   Express.js Backend (TypeScript, Port 3001)         │   │
│  │  ┌────────────────────────────────────────────────┐  │   │
│  │  │  Middleware: CORS, Error Handling, Logging     │  │   │
│  │  └────────────────────────────────────────────────┘  │   │
│  │  ┌────────────────────────────────────────────────┐  │   │
│  │  │  Route Handlers                                │  │   │
│  │  │  - /api/chat, /api/projects, /api/sessions     │  │   │
│  │  │  - /api/tasks, /api/workflows, /api/docs       │  │   │
│  │  │  - /api/logs, /health                          │  │   │
│  │  └────────────────────────────────────────────────┘  │   │
│  │  ┌────────────────────────────────────────────────┐  │   │
│  │  │  Service Layer                                 │  │   │
│  │  │  - ProjectManager, SessionManager              │  │   │
│  │  │  - TaskManager, JSONLReader                    │  │   │
│  │  │  - MarkdownReader, DocIndexer                  │  │   │
│  │  │  - AnthropicClient (Claude API)                │  │   │
│  │  └────────────────────────────────────────────────┘  │   │
│  │  ┌────────────────────────────────────────────────┐  │   │
│  │  │  Data Sources                                  │  │   │
│  │  │  - ~/.claude/projects/         (JSONL)         │  │   │
│  │  │  - ~/.claude/*/sessions        (Session data)  │  │   │
│  │  │  - ~/.claude/*/docs/           (Markdown)      │  │   │
│  │  │  - Anthropic API (Claude)                      │  │   │
│  │  └────────────────────────────────────────────────┘  │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

## Frontend Architecture

### Component Hierarchy

```
App Layout
├── Sidebar
│   ├── ProjectSelector
│   ├── TabNavigation
│   ├── SessionHistory
│   └── ThemeToggle
├── Main Layout
│   └── [Current Tab]
├── Chat Page
│   ├── SessionSelector
│   ├── ChatInterface
│   │   ├── ChatMessage (multiple)
│   │   └── ChatInput
│   └── StatusBar
├── Workflow Page
│   ├── PromptEditor
│   ├── PromptEnhancer
│   ├── PlanPreview
│   ├── ChainedModeButton
│   └── PromptHistory
├── Dashboard Page
│   ├── Backlog (TaskCard rows)
│   ├── LogViewer
│   │   └── LogFilter
│   └── ExecutionGraph
└── Docs Page
    ├── DocTree
    ├── MarkdownRenderer
    ├── FrontmatterToggle
    └── ContextualToggles
```

### State Management (React Context)

Global state in AppContext:
- **projects**: List of Claude Code projects
- **currentProject**: Active project
- **sessions**: Chat sessions for current project
- **currentSession**: Active chat session
- **tasks**: Build tasks with metadata
- **theme**: Light/dark mode preference
- **apiUrl**: Backend API URL

### Page Routes

- `/` - Welcome page
- `/chat` - Real-time chat interface with streaming
- `/workflow` - Prompt enhancement and execution planning
- `/dashboard` - Task tracking, logs, dependency graph
- `/docs` - Documentation reader with full-text search

### API Integration Patterns

**Streaming** (for chat and logs):
```
POST /api/chat → ReadableStream
GET /api/logs/:sessionId → ReadableStream
```

**Standard HTTP**:
```
GET /api/projects → Project[]
GET /api/sessions → Session[]
POST /api/sessions → Session
PATCH /api/tasks/:id → Task
```

## Backend Architecture

### Route Handlers

```
GET /health                    - Health check
GET /api/projects              - List projects
GET /api/projects/:id          - Get project details
GET /api/sessions              - List sessions
POST /api/sessions             - Create session
GET /api/sessions/:id          - Get session details
PATCH /api/sessions/:id        - Update session
POST /api/chat                 - Stream chat response
GET /api/tasks                 - List tasks
GET /api/tasks/stats           - Task statistics
PATCH /api/tasks/:id           - Update task
POST /api/workflows/enhance    - Enhance prompt
POST /api/workflows/plan       - Generate plan
POST /api/workflows/execute    - Execute plan
GET /api/docs                  - List docs
GET /api/docs/:path            - Get doc content
GET /api/docs/search           - Search docs
GET /api/logs/:sessionId       - Stream session logs
```

### Service Layer

**ProjectManager**
- Scans ~/.claude/projects/ directory
- Extracts project metadata
- Returns list of available projects

**SessionManager**
- Parses JSONL session files
- Extracts chat messages and metadata
- Maintains session cache
- Updates session state

**TaskManager**
- Extracts tasks from JSONL logs
- Builds dependency graph (DAG)
- Calculates task statistics
- Computes graph layout positions

**AnthropicClient**
- Wraps Anthropic SDK
- Handles streaming responses
- Manages token counting
- Error handling and retries

**JSONLReader**
- Parses JSONL format
- Extracts message content
- Reads token usage data
- Handles large files efficiently

**MarkdownReader**
- Parses markdown files
- Extracts frontmatter metadata
- Handles code blocks and formatting
- Returns structured content

**DocIndexer**
- Indexes documentation files
- Implements full-text search
- Supports fuzzy matching
- Caches index in memory

### Middleware Stack

```
Request
  ↓
[CORS] Allow frontend requests
  ↓
[Error Handler] Catch all exceptions
  ↓
[Logger] Log requests/responses
  ↓
[Route Handler] Process request
  ↓
[Service Layer] Business logic
  ↓
[Data Layer] Files, APIs
  ↓
Response
```

## Data Flow Examples

### Chat Message Streaming

```
1. User types message in ChatInput
2. Frontend: POST /api/chat with message
3. Backend: Validate input
4. Backend: Call AnthropicClient.stream()
5. Backend: Stream response chunks to frontend
6. Frontend: ChatMessage renders streaming text in real-time
7. User sees Claude's response appear word-by-word
```

### Loading Sessions from JSONL

```
1. Backend starts up
2. SessionManager.initialize()
3. Scan ~/.claude/projects/*/ for .jsonl files
4. For each session file:
   - Parse JSONL format
   - Extract messages and metadata
   - Count tokens (input, output, cache)
   - Build session object
5. Cache sessions in memory
6. Frontend: GET /api/sessions
7. Return cached session list (fast)
8. Frontend: Display sessions in sidebar
```

### Task Dashboard with Dependency Graph

```
1. User opens Dashboard tab
2. Frontend: GET /api/tasks
3. Backend: TaskManager.getTasks()
4. TaskManager reads JSONL files
5. Extract task-related messages
6. Build dependency graph (DAG)
7. Compute layout positions using dagre
8. Return task tree with coordinates
9. Frontend: ExecutionGraph renders with D3/Canvas
10. User sees visual dependency graph with tasks
```

### Documentation Search

```
1. User types search query
2. Frontend: GET /api/docs/search?q=query
3. Backend: DocIndexer.search(query)
4. Fuzzy match against pre-indexed docs
5. Return matching files with snippets
6. Frontend: SearchResults displays results
7. User clicks result
8. Frontend: GET /api/docs/:path
9. Backend: Return markdown content with frontmatter
10. Frontend: MarkdownRenderer displays formatted doc
```

## Deployment Architecture

### Docker Multi-Stage Build

```
Stage 1: Frontend Builder
├── Base: node:20-alpine
├── npm ci (install dependencies)
└── next build → .next/ (optimized bundle)

Stage 2: Backend Builder
├── Base: node:20-alpine
├── npm ci (install dependencies)
└── tsc (compile TypeScript)

Stage 3: Runtime
├── Base: node:20-alpine
├── Copy frontend .next/ (static files)
├── Copy backend dist/ (compiled JS)
├── npm ci --omit=dev (production only)
├── EXPOSE 3000, 3001
├── HEALTHCHECK /health
└── CMD start services
```

### Services

- **Frontend**: Next.js server on :3000
- **Backend**: Express server on :3001
- **Volume**: ~/.claude/ mounted read-only
- **Health**: Monitored via /health endpoint

## Design Decisions

### 1. Monorepo Architecture
**Why**: Shared types, unified CI/CD, coordinated versioning
**Alternative**: Separate repos (rejected - harder to sync types)

### 2. React Context for State
**Why**: Simple for moderate complexity, built-in, no dependencies
**Alternative**: Redux/Zustand (rejected - overkill)

### 3. Local File System Storage
**Why**: Desktop-first, no server dependencies, easy inspection
**Alternative**: PostgreSQL (rejected - adds complexity)

### 4. HTTP Streaming Responses
**Why**: Real-time UX, efficient for large responses
**Alternative**: WebSockets (rejected - simpler with HTTP)

### 5. TypeScript Everywhere
**Why**: Type safety, better IDE support, catches errors early
**Alternative**: JavaScript (rejected - loses benefits)

### 6. Next.js App Router
**Why**: Modern React patterns, file-based routing
**Alternative**: Vite (rejected - less integrated)

### 7. Express Backend
**Why**: Stable, familiar, lightweight, sufficient for needs
**Alternative**: Fastify/NestJS (rejected - overkill)

## Performance Optimizations

### Frontend
- **Code Splitting**: Automatic per-route (Next.js)
- **CSS**: Tailwind purged for production
- **Images**: Next.js Image optimization
- **State**: Efficient context re-renders

### Backend
- **Caching**: In-memory project/session cache
- **Streaming**: Large responses never buffered
- **Parsing**: Efficient JSONL streaming parser
- **Search**: Pre-indexed documentation

### Network
- **Compression**: gzip enabled
- **Persistence**: HTTP keep-alive
- **API URL**: Configurable for CDN/proxy
- **CORS**: Restricted to frontend URL

## Security Considerations

### Frontend
- **API Keys**: Never exposed (backend proxy)
- **XSS**: React sanitizes by default
- **Local Storage**: Theme only (no sensitive data)

### Backend
- **Secrets**: Environment variables (not in code)
- **CORS**: Restricted origin checking
- **Input**: Validated and sanitized
- **File Access**: Read-only ~/.claude/

### Docker
- **Base Image**: Alpine Linux (minimal)
- **Dependencies**: Production-only
- **Secrets**: Environment variables at runtime

## Monitoring & Observability

### Logging
- **Levels**: DEBUG, INFO, WARN, ERROR
- **Format**: Structured (could be JSON)
- **Output**: stdout (Docker captures)

### Health Checks
- **Endpoint**: GET /health
- **Docker**: Automatic restarts on failure
- **Interval**: 30s checks with 3 retries

### Metrics (Future)
- **Response Times**: Per endpoint
- **Error Rates**: Tracked in logs
- **Token Usage**: Extracted from API
- **Cache Hit Ratio**: Session performance

## File Structure

```
claude-code-desktop-interface/
├── frontend/                    # Next.js React app
│   ├── app/                    # Next.js App Router
│   │   ├── (main)/            # Main layout group
│   │   │   ├── chat/page.tsx
│   │   │   ├── workflow/page.tsx
│   │   │   ├── dashboard/page.tsx
│   │   │   └── docs/page.tsx
│   │   └── layout.tsx
│   └── components/             # React components
│       ├── chat/              # Chat interface
│       ├── workflow/          # Workflow tools
│       ├── dashboard/         # Dashboard
│       ├── docs/              # Documentation
│       ├── common/            # Shared components
│       └── ui/                # Base UI
├── backend/                    # Express API
│   ├── src/
│   │   ├── routes/           # API handlers
│   │   ├── services/         # Business logic
│   │   └── server.ts         # Entry point
│   └── dist/                 # Compiled JS
├── packages/types/            # Shared types
├── docs/                      # Documentation
├── scripts/                   # Build scripts
├── Dockerfile                 # Container image
├── docker-compose.yml         # Docker services
└── package.json              # Monorepo config
```

## Related Documentation

- [SETUP.md](./SETUP.md) - Developer setup guide
- [API.md](./API.md) - API endpoint reference
- [COMPONENTS.md](./COMPONENTS.md) - UI component library
- [DEPLOYMENT.md](./DEPLOYMENT.md) - Production deployment
- [TROUBLESHOOTING.md](./TROUBLESHOOTING.md) - Common issues
- [README.md](../README.md) - Project overview
