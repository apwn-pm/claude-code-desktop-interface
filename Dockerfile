# Multi-stage build for Claude Code Desktop Interface
# Stage 1: Build frontend (Next.js)
FROM node:20-alpine AS frontend-builder

WORKDIR /app

# Copy root package files
COPY package.json package-lock.json ./
COPY frontend ./frontend
COPY packages ./packages

# Install dependencies
RUN npm ci

# Build frontend
RUN npm run build --workspace=frontend

# Stage 2: Build backend (Express/TypeScript)
FROM node:20-alpine AS backend-builder

WORKDIR /app

# Copy root package files
COPY package.json package-lock.json ./
COPY backend ./backend
COPY packages ./packages

# Install dependencies
RUN npm ci

# Build backend TypeScript
RUN npm run build --workspace=backend

# Stage 3: Runtime
FROM node:20-alpine

WORKDIR /app

# Install only production dependencies
COPY package.json package-lock.json ./
COPY packages ./packages

# Install production dependencies only
RUN npm ci --omit=dev

# Copy built frontend from stage 1
COPY --from=frontend-builder /app/frontend/.next ./frontend/.next
COPY --from=frontend-builder /app/frontend/public ./frontend/public
COPY --from=frontend-builder /app/frontend/package.json ./frontend/

# Copy built backend from stage 2
COPY --from=backend-builder /app/backend/dist ./backend/dist
COPY --from=backend-builder /app/backend/package.json ./backend/

# Create a simple startup script
RUN cat > /app/start.sh << 'EOF'
#!/bin/sh
set -e

# Start backend in background
echo "Starting backend server on port 3001..."
cd /app/backend
PORT=3001 node dist/server.js &
BACKEND_PID=$!

# Start frontend
echo "Starting frontend server on port 3000..."
cd /app/frontend
NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL:-http://localhost:3001} npm start

# Wait for all background processes
wait $BACKEND_PID
EOF

RUN chmod +x /app/start.sh

# Expose ports
EXPOSE 3000 3001

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3001/health', (r) => {if (r.statusCode !== 200) throw new Error(r.statusCode)})" || exit 1

# Set environment variables
ENV NODE_ENV=production
ENV NEXT_PUBLIC_API_URL=http://localhost:3001

# Run startup script
CMD ["/app/start.sh"]
