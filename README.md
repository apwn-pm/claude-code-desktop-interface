# Claude Code Desktop Interface

A modern SaaS-like desktop application for Claude Code with a React 19 + Next.js 15 frontend and Node.js Express backend.

## Overview

Claude Code Desktop Interface is a comprehensive development interface providing:

**Chat Interface**: Real-time conversations with Claude, with streaming responses and session management

**Development Workflow**: Tools for prompt engineering, execution planning, and chained execution of complex tasks

**Build Observability Dashboard**: Real-time task tracking, log viewing, and dependency graph visualization

**Documentation Reader**: Browse and search project documentation with full-text search

**Local-First Architecture**: All data stored locally (~/.claude/), no external databases or cloud dependencies

**Type-Safe**: Full TypeScript implementation with strict mode for reliability

## Features

- Real-time chat with streaming responses
- Session management and history
- Prompt enhancement using Claude
- Execution plan generation
- Task tracking with dependency graphs
- Real-time log streaming
- Full-text documentation search
- Dark/light mode
- Keyboard shortcuts
- Offline capability (with cached data)

## Quick Start (5 minutes)

### Prerequisites
- Node.js 20+
- npm 9+
- Anthropic API key (get one at https://console.anthropic.com)

### Installation

```bash
# Clone repository
git clone <repository-url>
cd claude-code-desktop-interface

# Run quick start script
./scripts/quickstart.sh

# Or manually:
npm install
cp .env.sample .env.local
# Edit .env.local and add your ANTHROPIC_API_KEY
npm run dev
```

**Access the application**:
- Frontend: http://localhost:3000
- Backend API: http://localhost:3001

## Project Structure

```
claude-code-desktop-interface/
├── frontend/                  # Next.js React app
│   ├── app/                  # Pages: chat, workflow, dashboard, docs
│   ├── components/           # React components (40+ components)
│   ├── context/              # Global state
│   └── lib/                  # Utilities
├── backend/                   # Express TypeScript API
│   ├── src/
│   │   ├── routes/          # API endpoints (8 route files)
│   │   ├── services/        # Business logic (7 services)
│   │   └── server.ts        # Express app
│   └── dist/                # Compiled JavaScript
├── packages/types/           # Shared TypeScript types
├── docs/                     # Comprehensive documentation
│   ├── SETUP.md             # Developer setup guide
│   ├── ARCHITECTURE.md      # System design
│   ├── API.md               # API reference
│   ├── COMPONENTS.md        # Component library
│   ├── DEPLOYMENT.md        # Production deployment
│   ├── TROUBLESHOOTING.md   # FAQ and fixes
│   └── FEATURES.md          # Feature descriptions
├── scripts/                  # Setup and deployment scripts
├── Dockerfile               # Container configuration
├── docker-compose.yml       # Docker Compose setup
└── CONTRIBUTING.md          # Contribution guidelines
```

## Documentation

Comprehensive documentation is available in the `docs/` directory:

| Document | Purpose |
|----------|---------|
| [SETUP.md](docs/SETUP.md) | Developer setup and installation |
| [ARCHITECTURE.md](docs/ARCHITECTURE.md) | System design and component hierarchy |
| [API.md](docs/API.md) | Complete API endpoint reference |
| [COMPONENTS.md](docs/COMPONENTS.md) | UI component documentation |
| [DEPLOYMENT.md](docs/DEPLOYMENT.md) | Production deployment guide |
| [TROUBLESHOOTING.md](docs/TROUBLESHOOTING.md) | Common issues and solutions |
| [FEATURES.md](docs/FEATURES.md) | Feature descriptions and usage |

## Available Scripts

### Development
```bash
npm run dev              # Start frontend and backend (Port 3000 & 3001)
npm run dev --workspace=frontend  # Frontend only
npm run dev --workspace=backend   # Backend only
```

### Building
```bash
npm run build            # Build all workspaces
npm run build --workspace=frontend
npm run build --workspace=backend
```

### Quality
```bash
npm run lint            # TypeScript and ESLint checks
npm run test            # Run tests
npm run clean           # Remove build artifacts
```

### Docker
```bash
docker-compose up       # Run with Docker Compose
npm run docker:build    # Build Docker image
npm run docker:run      # Run Docker container
```

## Tech Stack

### Frontend
- **Framework**: React 19 + Next.js 15
- **Language**: TypeScript 5.3 (strict mode)
- **Styling**: Tailwind CSS 3.4
- **UI Components**: shadcn/ui + Radix UI
- **Icons**: Lucide React
- **Markdown**: react-markdown

### Backend
- **Runtime**: Node.js 20+
- **Framework**: Express 4.18
- **Language**: TypeScript 5.3 (strict mode)
- **API Client**: Anthropic SDK
- **Development**: Nodemon, ts-node

### Infrastructure
- **Container**: Docker with multi-stage build
- **Compose**: Docker Compose for local development
- **Package Manager**: npm workspaces (monorepo)

## Configuration

### Environment Variables

Required:
```bash
ANTHROPIC_API_KEY=sk-ant-...        # Your Anthropic API key
```

Optional:
```bash
ANTHROPIC_MODEL=claude-3-5-sonnet-20241022  # Claude model to use
NEXT_PUBLIC_API_URL=http://localhost:3001   # Backend API URL
PORT=3001                            # Backend port
FRONTEND_URL=http://localhost:3000   # Frontend URL (for CORS)
NODE_ENV=development                 # Environment
LOG_LEVEL=info                       # Logging level
CLAUDE_HOME=~/.claude                # Claude home directory
```

Create `.env.local` from `.env.sample`:
```bash
cp .env.sample .env.local
# Edit with your settings
```

## Deployment

### Docker Deployment

```bash
# Build image
npm run docker:build

# Run container
npm run docker:run

# Or with Docker Compose
docker-compose up -d
```

### Cloud Deployment

See [DEPLOYMENT.md](docs/DEPLOYMENT.md) for detailed instructions for:
- Heroku
- Railway
- Fly.io
- AWS (EC2, ECS, CloudRun)
- GCP Cloud Run
- DigitalOcean

Quick example:
```bash
# Heroku
heroku create claude-code-desktop
heroku config:set ANTHROPIC_API_KEY=sk-ant-...
git push heroku main
```

## Development

### Getting Started

1. See [SETUP.md](docs/SETUP.md) for detailed setup instructions
2. See [ARCHITECTURE.md](docs/ARCHITECTURE.md) for system design
3. See [CONTRIBUTING.md](CONTRIBUTING.md) for contribution guidelines

### Making Changes

```bash
# Start dev servers
npm run dev

# Make changes to code
# Frontend hot-reloads automatically
# Backend restarts via nodemon

# Check for errors
npm run lint

# Run tests
npm run test
```

### Before Committing

```bash
npm run lint     # Fix any TypeScript errors
npm run test     # Run tests
npm run build    # Test production build
git add .
git commit -m "type(scope): description"
```

## Troubleshooting

Common issues and solutions are documented in [TROUBLESHOOTING.md](docs/TROUBLESHOOTING.md).

Quick checklist:
- [ ] Node.js 20+ installed
- [ ] .env.local created with API key
- [ ] Ports 3000 and 3001 available
- [ ] npm install completed
- [ ] npm run lint passes
- [ ] npm run dev starts both servers

## Contributing

We welcome contributions! See [CONTRIBUTING.md](CONTRIBUTING.md) for:
- Code style guidelines
- Git workflow
- Pull request process
- How to add features

## Architecture

This is a **monorepo** using npm workspaces:

- **frontend**: Next.js 15 React application
- **backend**: Express TypeScript API server
- **packages/types**: Shared TypeScript type definitions

Both frontend and backend are built with TypeScript in strict mode for type safety throughout the stack.

## Performance

- Frontend code splitting by route (Next.js)
- Backend response streaming (no buffering)
- In-memory caching for frequently accessed data
- Optimized bundle size
- Lazy loading of documentation

## Security

- API keys never exposed to frontend
- CORS properly configured
- Input validation and sanitization
- Read-only access to ~/.claude/
- Environment-based secrets

## FAQ

**Q: Can I use this without an Anthropic API key?**
A: No, you need a valid API key to chat with Claude.

**Q: What data is stored?**
A: All data is stored locally in ~/.claude/ on your machine.

**Q: Can I self-host this?**
A: Yes, see [DEPLOYMENT.md](docs/DEPLOYMENT.md) for cloud options.

**Q: Is this open source?**
A: Not currently. See LICENSE file.

**Q: What browsers are supported?**
A: Chrome, Firefox, Safari, Edge (recent versions).

**Q: Can I access this from a different machine?**
A: Yes, configure FRONTEND_URL and NEXT_PUBLIC_API_URL for your network.

## License

See [LICENSE](LICENSE) file for license details.

## Support

- Check [TROUBLESHOOTING.md](docs/TROUBLESHOOTING.md) for common issues
- See [SETUP.md](docs/SETUP.md) for installation help
- Review [ARCHITECTURE.md](docs/ARCHITECTURE.md) for technical details
- Read [CONTRIBUTING.md](CONTRIBUTING.md) to contribute

## Changelog

See git history for changes across versions.

---

Built with Next.js, React, Express, and TypeScript.
Powered by Anthropic's Claude API.
