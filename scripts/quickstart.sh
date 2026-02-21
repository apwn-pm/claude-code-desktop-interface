#!/bin/bash

# Quick start script for Claude Code Desktop Interface
# Sets up the project and runs development servers

set -e

echo "╔════════════════════════════════════════════════════════════╗"
echo "║     Claude Code Desktop Interface - Quick Start Setup       ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo ""

# Check prerequisites
echo "Checking prerequisites..."

if ! command -v node &> /dev/null; then
  echo "ERROR: Node.js not found"
  echo "Please install Node.js 20+ from https://nodejs.org"
  exit 1
fi

if ! command -v npm &> /dev/null; then
  echo "ERROR: npm not found"
  echo "Please install Node.js with npm"
  exit 1
fi

NODE_VERSION=$(node -v)
echo "✓ Node.js $NODE_VERSION"

NPM_VERSION=$(npm -v)
echo "✓ npm $NPM_VERSION"

if ! command -v git &> /dev/null; then
  echo "ERROR: git not found"
  echo "Please install git from https://git-scm.com"
  exit 1
fi

echo "✓ git $(git --version | awk '{print $3}')"
echo ""

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
  echo "ERROR: package.json not found"
  echo "Please run this script from the project root"
  exit 1
fi

# Create .env.local if it doesn't exist
if [ ! -f ".env.local" ]; then
  echo "Creating .env.local from .env.sample..."
  cp .env.sample .env.local
  echo "✓ .env.local created"
  echo ""
  echo "IMPORTANT: Edit .env.local and add your ANTHROPIC_API_KEY"
  echo "  nano .env.local"
  echo ""
fi

# Check for API key
if ! grep -q "ANTHROPIC_API_KEY=sk-" .env.local; then
  echo "WARNING: ANTHROPIC_API_KEY not configured in .env.local"
  echo ""
  read -p "Enter your Anthropic API key (sk-ant-...): " API_KEY

  if [ -n "$API_KEY" ]; then
    # Update .env.local
    if grep -q "^ANTHROPIC_API_KEY=" .env.local; then
      sed -i '' "s|^ANTHROPIC_API_KEY=.*|ANTHROPIC_API_KEY=$API_KEY|" .env.local
    else
      echo "ANTHROPIC_API_KEY=$API_KEY" >> .env.local
    fi
    echo "✓ API key configured"
  else
    echo "Skipping API key configuration"
  fi
  echo ""
fi

# Install dependencies
echo "Installing dependencies..."
if [ ! -d "node_modules" ]; then
  npm install
  echo "✓ Dependencies installed"
else
  echo "✓ Dependencies already installed"
fi
echo ""

# TypeScript check
echo "Checking TypeScript..."
npm run lint
echo "✓ TypeScript check passed"
echo ""

# Start dev servers
echo "Starting development servers..."
echo ""
echo "╔════════════════════════════════════════════════════════════╗"
echo "║              Starting Development Servers                   ║"
echo "║                                                              ║"
echo "║  Frontend: http://localhost:3000                            ║"
echo "║  Backend:  http://localhost:3001                            ║"
echo "║                                                              ║"
echo "║  Press Ctrl+C to stop servers                               ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo ""

# Run dev servers
npm run dev

# If we get here, servers were stopped
echo ""
echo "Development servers stopped."
echo "To restart later, run: npm run dev"
