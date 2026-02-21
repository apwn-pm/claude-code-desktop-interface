# Setup Guide

## Prerequisites

Before setting up the project, ensure you have:
- Node.js 18 or higher ([download](https://nodejs.org/))
- npm 9 or higher (comes with Node.js)
- Git
- A valid Anthropic API key

## Installation

### 1. Clone the Repository

```bash
cd /Users/adm/Documents/Code/TAC
git clone <repository-url> claude-code-desktop-interface
cd claude-code-desktop-interface
```

### 2. Install Dependencies

#### Option A: Using the setup script (Recommended)

```bash
./scripts/setup-dev.sh
```

This script will:
- Verify Node.js and npm are installed
- Install root dependencies
- Install backend dependencies
- Install frontend dependencies

#### Option B: Manual installation

```bash
# Install root workspace dependencies
npm install

# Install each workspace
npm install --workspace=backend
npm install --workspace=frontend
npm install --workspace=packages/types
```

### 3. Configure Environment Variables

1. Copy the sample environment file:
```bash
cp .env.sample .env.local
```

2. Edit `.env.local` and add your Anthropic API key:
```
ANTHROPIC_API_KEY=your-actual-api-key-here
NEXT_PUBLIC_API_URL=http://localhost:3001
PORT=3001
FRONTEND_URL=http://localhost:3000
CLAUDE_HOME=~/.claude
```

## Development

### Starting the Development Server

Start both frontend and backend concurrently:

```bash
npm run dev
```

You should see output like:
```
> frontend@0.1.0 dev
> next dev

> backend@0.1.0 dev
> nodemon --exec ts-node src/server.ts

Backend server running on port 3001
▲ Next.js 15.0.0
- Local:        http://localhost:3000
```

### Accessing the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001
- **API Health Check**: http://localhost:3001/health

### Development Workflow

1. **Frontend changes**: Auto-reload thanks to Next.js hot module replacement
2. **Backend changes**: Auto-reload thanks to nodemon
3. **Type changes**: Rebuild with `npm run build --workspace=packages/types`

## Troubleshooting

### Port already in use

If port 3000 or 3001 is already in use:

**For frontend (port 3000):**
```bash
npm run dev --workspace=frontend -- -p 3001
```

**For backend (port 3001):**
Create `.env.local`:
```
PORT=3002
```

### Node modules issues

If you encounter dependency issues:

```bash
# Clean install
npm run clean
npm install
```

### TypeScript errors

Ensure strict mode is enabled in all tsconfig.json files:

```json
{
  "compilerOptions": {
    "strict": true
  }
}
```

## Building for Production

```bash
# Build all workspaces
npm run build

# Or build specific workspace
npm run build --workspace=frontend
npm run build --workspace=backend
```

## Testing

```bash
# Run tests in all workspaces
npm run test

# Or test specific workspace
npm run test --workspace=frontend
```

## Linting

```bash
# Lint all workspaces
npm run lint

# Or lint specific workspace
npm run lint --workspace=frontend
```

## Next Steps

1. Review the [Architecture](ARCHITECTURE.md) document
2. Start building features in the appropriate workspace
3. Refer to the main [README.md](../README.md) for overview

## Support

For issues and questions:
1. Check the troubleshooting section above
2. Review the Architecture documentation
3. Create an issue with detailed reproduction steps
