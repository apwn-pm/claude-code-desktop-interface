# Install Multi-Agent Observability System

Install all dependencies required to run the Multi-Agent Observability System.

## Instructions

Follow these steps to install all dependencies:

### 1. Install Prerequisites

#### Install uv (Python package manager)

Check if uv is installed:

```bash
uv --version
```

If not installed, install it:

```bash
curl -LsSf https://astral.sh/uv/install.sh | sh
```

After installation, verify:

```bash
uv --version
```

#### Install bun (JavaScript runtime)

Check if bun is installed:

```bash
bun --version
```

If not installed, install it based on the OS:

**macOS/Linux:**
```bash
curl -fsSL https://bun.sh/install | bash
```

**Alternative with Homebrew (macOS):**
```bash
brew install bun
```

After installation, you may need to add bun to PATH:

```bash
# Add to shell profile if needed
export PATH="$HOME/.bun/bin:$PATH"
source ~/.bashrc  # or ~/.zshrc
```

Verify bun is installed:

```bash
bun --version
```

### 2. Install Server Dependencies

Run the following command to install server dependencies:

```bash
cd apps/server && bun install
```

This installs:
- TypeScript and type definitions
- SQLite database drivers (sqlite, sqlite3)
- WebSocket dependencies

### 3. Install Client Dependencies

Run the following command to install client dependencies:

```bash
cd apps/client && bun install
```

This installs:
- Vue 3 framework and TypeScript
- Vite build tools
- Tailwind CSS and PostCSS

### 4. Verify Installation

Check that installation was successful:

```bash
# Check server node_modules
ls apps/server/node_modules | head -5

# Check client node_modules
ls apps/client/node_modules | head -5
```

### 5. Check Environment Variables

Verify that required environment variables are set:

```bash
# Check for ANTHROPIC_API_KEY
echo $ANTHROPIC_API_KEY | head -c 20
```

If not set, remind the user to:
- Copy `.env.sample` to `.env`
- Add their `ANTHROPIC_API_KEY`
- Optionally add `OPENAI_API_KEY`, `ELEVENLABS_API_KEY`, `FIRECRAWL_API_KEY`

## Success Message

Once installation is complete, inform the user:

```
✅ Installation complete!

You can now start the system with:
- /start (runs in background)
- just start (interactive mode)
- ./scripts/start-system.sh (manual)

The system will:
1. Start the server on port 4000
2. Start the client on port 5173
3. Initialize the SQLite database
4. Open the dashboard at http://localhost:5173
```

## Troubleshooting

### If uv installation fails:
- Check internet connectivity
- Try manual installation from https://docs.astral.sh/uv/
- Verify you have permissions to install in `~/.local/bin/` or `/usr/local/bin/`

### If bun installation fails:
- Check internet connectivity
- Try the Homebrew method: `brew install bun`
- Manually download from https://bun.sh/
- Verify you have permissions to install in `~/.bun/`
- Make sure bun is in your PATH: `echo $PATH | grep bun`

### If dependency installation fails:
- Ensure `bun --version` shows v1.0.0 or higher
- Try removing `node_modules` and reinstalling: `rm -rf apps/*/node_modules && just install`
- Check that ports 4000 and 5173 are not in use
- Verify network connectivity for package downloads
- Check for disk space: `df -h`

### If environment variables are missing:
- Copy `.env.sample` to `.env` in the project root
- Add your `ANTHROPIC_API_KEY`
- Optionally add other API keys (OpenAI, ElevenLabs, Firecrawl)
