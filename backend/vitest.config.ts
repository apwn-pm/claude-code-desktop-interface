import { defineConfig } from "vitest/config";
import path from "path";

export default defineConfig({
  test: {
    // Environment for backend tests
    environment: "node",

    // Global test timeout (ms)
    testTimeout: 10000,

    // Coverage configuration
    coverage: {
      provider: "v8",
      reporter: ["text", "json", "html", "lcov"],
      exclude: [
        "node_modules/",
        "dist/",
        "**/*.test.ts",
        "**/__tests__/**",
      ],
      // Minimum coverage thresholds
      thresholds: {
        statements: 70,
        branches: 70,
        functions: 70,
        lines: 70,
      },
    },

    // Include patterns for test files
    include: ["src/**/*.test.ts", "src/**/__tests__/**/*.ts"],

    // Global setup/teardown if needed
    globals: true,
  },

  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
