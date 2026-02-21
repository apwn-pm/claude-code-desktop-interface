# Testing Strategy & Guidelines

## Overview

This document describes the testing approach for the Claude Code Desktop Interface, with a focus on achieving ≥80% code coverage for critical backend services while maintaining code quality and security.

## Test Framework

**Framework**: [Vitest](https://vitest.dev/)
- Modern test framework with excellent TypeScript support
- ESM-native (aligns with our codebase)
- Fast parallel test execution
- Built-in coverage reporting

**Installation**:
```bash
npm install --save-dev vitest @vitest/ui @vitest/coverage-v8
```

## Running Tests

```bash
# Run all tests once
npm run test

# Run tests in watch mode (development)
npm run test:watch

# Generate coverage report
npm run test:coverage
```

## Test Organization

### Directory Structure
```
backend/src/
├── __tests__/
│   ├── services/
│   │   ├── jsonl-reader.test.ts
│   │   ├── project-manager.test.ts
│   │   ├── session-manager.test.ts
│   │   └── task-manager.test.ts
│   └── routes/
│       ├── docs.test.ts
│       └── projects.test.ts
└── (source files)
```

## Test Coverage Targets

| Component | Target | Status |
|-----------|--------|--------|
| JsonlReader | ≥80% | ✓ Implemented |
| ProjectManager | ≥80% | ✓ Implemented |
| SessionManager | ≥80% | ✓ Implemented |
| TaskManager | ≥80% | ✓ Implemented |
| Security Utils | ≥95% | ✓ Implemented |
| Overall Services | ≥80% | In Progress |

## Test Categories

### 1. Unit Tests (Services)

Test individual functions and methods in isolation with mocked dependencies.

**Examples**:
- `JsonlReader.parseJsonlFile()` - Test parsing with various JSONL formats
- `ProjectManager.discoverProjects()` - Test project discovery with mocked filesystem
- `SessionManager.getSession()` - Test session retrieval with real and mock data
- `TaskManager.getTask()` - Test task retrieval and status updates

**Approach**: Use Vitest with `vi.mock()` or `vi.spyOn()` for external dependencies.

### 2. Integration Tests (Routes)

Test API routes with mocked services to validate request/response behavior.

**Examples**:
- `GET /api/projects` - Should return project list
- `GET /api/projects/:id` - Should return specific project
- `GET /api/projects/:id/docs` - Should return documentation tree
- Security validation for path traversal, ReDoS, injection attacks

### 3. Security Tests

Validate that security fixes are working correctly.

**Coverage**:
- Path traversal prevention (`validateFilePath()`)
- ReDoS prevention (`escapeRegExp()`)
- Input sanitization (`sanitizeSearchQuery()`)
- Bearer token authentication

### 4. Error Handling Tests

Test error conditions and edge cases.

**Examples**:
- Missing files
- Invalid JSON
- Permission errors
- Malformed requests
- Empty results

## Writing Tests

### Basic Test Structure

```typescript
import { describe, it, expect, beforeEach, afterEach } from "vitest";

describe("Component Name", () => {
  beforeEach(() => {
    // Setup before each test
  });

  afterEach(() => {
    // Cleanup after each test
  });

  it("should do something specific", () => {
    // Arrange
    const input = "test";

    // Act
    const result = myFunction(input);

    // Assert
    expect(result).toBe("expected");
  });
});
```

### Naming Conventions

- Test files: `{component}.test.ts`
- Test suites: `describe("ComponentName", ...)`
- Test cases: `it("should do X when Y", ...)`

### Assertions

Use descriptive assertions from Vitest:
```typescript
expect(value).toBe(expected);           // Exact match
expect(array).toContain(item);          // Array contains
expect(fn).toThrow();                   // Function throws
expect(object).toHaveProperty("key");   // Object properties
expect(value).toBeGreaterThan(0);       // Numeric comparisons
expect(string).toMatch(/regex/);        // Regex matching
```

## Mocking Strategies

### 1. File System Mocking

```typescript
import { vi } from "vitest";
import * as fs from "fs";

vi.spyOn(fs, "readFileSync").mockReturnValue("mocked content");
```

### 2. Module Mocking

```typescript
vi.mock("../services/project-manager", () => ({
  ProjectManager: vi.fn(() => ({
    discoverProjects: vi.fn().mockResolvedValue([])
  }))
}));
```

### 3. Temporary File System

```typescript
import * as path from "path";
import { mkdirSync, writeFileSync } from "fs";

const testDir = path.join(tmpdir(), "test-" + Date.now());
mkdirSync(testDir, { recursive: true });
// Use testDir for file operations
// Cleanup after test
```

## CI/CD Integration

### GitHub Actions

Add test step to `.github/workflows/build.yml`:

```yaml
- name: Run Tests
  run: npm run test

- name: Generate Coverage
  run: npm run test:coverage

- name: Upload Coverage
  uses: codecov/codecov-action@v3
  with:
    files: ./coverage/lcov.info
```

## Coverage Reporting

After running `npm run test:coverage`, view the report:

```bash
# Terminal summary
npm run test:coverage

# HTML report
open coverage/index.html
```

### Interpreting Coverage

- **Statements**: Are all lines of code executed?
- **Branches**: Are all if/else paths tested?
- **Functions**: Are all functions called?
- **Lines**: Are all lines executed?

**Target**: ≥80% in all categories for critical services.

## Best Practices

### ✅ DO:
- Write tests BEFORE or AFTER code (TDD or post-hoc)
- Test behavior, not implementation details
- Use descriptive test names
- Test edge cases and error conditions
- Mock external dependencies
- Keep tests isolated and independent
- Clean up resources in `afterEach()`

### ❌ DON'T:
- Test implementation details or private methods
- Create dependencies between tests
- Use real files/databases in unit tests
- Test external libraries (trust their tests)
- Write overly complex assertions
- Ignore failing tests

## Common Pitfalls

### 1. Timing Issues
```typescript
// ❌ Bad: Race condition
it("should process async", () => {
  asyncFunction();
  expect(result).toBe(expected); // May fail
});

// ✅ Good: Await async operations
it("should process async", async () => {
  await asyncFunction();
  expect(result).toBe(expected);
});
```

### 2. Mock Cleanup
```typescript
// ❌ Bad: Mocks leak between tests
vi.spyOn(fs, "readFile");

// ✅ Good: Cleanup mocks
vi.restoreAllMocks();
```

### 3. Flaky Tests
```typescript
// ❌ Bad: Timing dependent
it("should happen quickly", () => {
  // No assertion about time
});

// ✅ Good: Deterministic
it("should complete within timeout", async () => {
  const promise = slowOperation();
  expect(promise).toBeDefined();
}, 10000); // Set timeout if needed
```

## Adding New Tests

When adding a new feature or fixing a bug:

1. Create test file: `src/__tests__/{type}/{name}.test.ts`
2. Write failing tests first (TDD)
3. Implement feature/fix
4. Verify tests pass: `npm run test`
5. Check coverage: `npm run test:coverage`
6. Commit both code and tests

## Resources

- [Vitest Documentation](https://vitest.dev/)
- [Testing Library Docs](https://testing-library.com/)
- [Jest Matchers](https://jestjs.io/docs/expect) (Vitest compatible)
- [OWASP Testing Guide](https://owasp.org/www-project-web-security-testing-guide/)

## Next Steps

After Phase 1 foundation tests:
- **Phase 2**: Integration tests for routes and middleware
- **Phase 3**: E2E tests with Playwright (frontend)
- **Phase 4**: Performance benchmarks and load testing

---

**Last Updated**: 2026-02-21
**Status**: Phase 1 Testing Infrastructure Complete
