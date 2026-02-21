#!/bin/bash

set -e

echo "=========================================="
echo "Claude Code Desktop Interface - Setup"
echo "=========================================="
echo ""

# Check Node.js
echo "Checking Node.js..."
if ! command -v node &> /dev/null; then
  echo "Error: Node.js is not installed. Please install Node.js 18+ first."
  exit 1
fi
NODE_VERSION=$(node -v)
echo "Found Node.js: $NODE_VERSION"
echo ""

# Check npm
echo "Checking npm..."
if ! command -v npm &> /dev/null; then
  echo "Error: npm is not installed. Please install npm 9+ first."
  exit 1
fi
NPM_VERSION=$(npm -v)
echo "Found npm: $NPM_VERSION"
echo ""

# Install dependencies
echo "Installing root dependencies..."
npm install
echo ""

echo "Installing backend dependencies..."
cd backend
npm install
cd ..
echo ""

echo "Installing frontend dependencies..."
cd frontend
npm install
cd ..
echo ""

echo "=========================================="
echo "Setup complete!"
echo "=========================================="
echo ""
echo "Next steps:"
echo "1. Copy .env.sample to .env.local and fill in your ANTHROPIC_API_KEY"
echo "2. Run 'npm run dev' to start both frontend and backend"
echo "3. Frontend: http://localhost:3000"
echo "4. Backend API: http://localhost:3001"
echo ""
