import express, { Express, Request, Response } from "express";
import helmet from "helmet";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import projectsRouter from "./routes/projects";
import sessionsRouter from "./routes/sessions";
import logsRouter from "./routes/logs";
import chatRouter from "./routes/chat";
import tasksRouter from "./routes/tasks";
import docsRouter from "./routes/docs";
import workflowsRouter from "./routes/workflows";
import { corsMiddleware } from "./middleware/cors";
import { requestLogger } from "./middleware/requestLogger";
import { diMiddleware } from "./middleware/di";
import { validateApiKey } from "./middleware/auth";
import { errorHandler } from "./middleware/errorHandler";
import {
  globalLimiter,
  chatLimiter,
  searchLimiter,
  projectsLimiter,
} from "./middleware/rate-limit";
import { logger } from "./utils/logger";

// Get the root directory
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.join(__dirname, "../../");

// Load .env.local from root directory
dotenv.config({ path: path.join(rootDir, ".env.local") });
// Also try .env as fallback
dotenv.config({ path: path.join(rootDir, ".env") });

const app: Express = express();
const port = process.env.PORT || 3001;

// Middleware - Order matters!
// 1. Security headers should be very early
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", "data:", "https:"],
      },
    },
    hsts: {
      maxAge: 31536000, // 1 year
      includeSubDomains: true,
    },
  })
);

// 2. CORS
app.use(corsMiddleware);

// 3. Body parsing
app.use(express.json());

// 4. Global rate limiter (before routes)
app.use(globalLimiter);

// 5. Request logging and ID generation
app.use(requestLogger);

// 6. Dependency Injection
app.use(diMiddleware);

// Health check endpoints (before validation)
app.get("/", (req: Request, res: Response) => {
  res.json({
    message: "Claude Code Desktop Interface API",
    status: "running",
    version: "0.1.0",
  });
});

app.get("/health", (req: Request, res: Response) => {
  res.json({ status: "healthy" });
});

// 7. Validate API configuration for chat endpoint
app.use("/api/chat", validateApiKey);

// API Routes with rate limiting
// Projects endpoint - 100 requests/minute
app.use("/api/projects", projectsLimiter, projectsRouter);

// Sessions endpoint
app.use("/api/projects/:projectId/sessions", sessionsRouter);

// Docs/Search endpoint - 50 requests/minute
app.use("/api/projects/:projectId/docs", searchLimiter, docsRouter);

// Logs endpoint
app.use("/api/logs", logsRouter);

// Tasks endpoint
app.use("/api/tasks", tasksRouter);

// Chat endpoint - 10 requests/minute (expensive)
app.use("/api/chat", chatLimiter, chatRouter);

// Workflows endpoint
app.use("/api/workflows", workflowsRouter);

// 8. 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: `Route not found: ${req.method} ${req.path}`,
  });
});

// 9. Global error handler (must be last)
app.use(errorHandler);

// Graceful shutdown handling
const server = app.listen(port, () => {
  logger.info("Backend server started", {
    port,
    environment: process.env.NODE_ENV || "development",
    nodeVersion: process.version,
  });

  if (process.env.ANTHROPIC_API_KEY) {
    logger.info("Anthropic API Key configured");
  } else {
    logger.warn("ANTHROPIC_API_KEY not set - chat endpoint will fail");
  }
});

// Handle graceful shutdown
process.on("SIGTERM", () => {
  logger.info("SIGTERM signal received, initiating graceful shutdown");
  server.close(() => {
    logger.info("Server closed successfully");
    process.exit(0);
  });
});

process.on("SIGINT", () => {
  logger.info("SIGINT signal received, initiating graceful shutdown");
  server.close(() => {
    logger.info("Server closed successfully");
    process.exit(0);
  });
});
