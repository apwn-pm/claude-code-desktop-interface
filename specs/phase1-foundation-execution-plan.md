# Plan: Phase 1 Foundation & Security - Team Execution

## Task Description

Execute Phase 1 of the codebase quality improvement plan: establish a solid foundation with security fixes, testing infrastructure, and architectural improvements. This phase builds on the already-completed critical security vulnerabilities (path traversal, ReDoS, hardcoded URLs, and basic auth).

## Objective

Complete Phase 1 of the quality improvement initiative to establish:
- ✅ All 5 critical security vulnerabilities fixed (path traversal, ReDoS, centralized URLs, bearer auth, TypeScript config)
- ✅ Vitest testing infrastructure setup and integrated with CI/CD
- ✅ Comprehensive test coverage for all critical backend services (≥80%)
- ✅ Fixed React hook violations and keyboard shortcut integration
- ✅ All TypeScript configurations correct and builds passing
- ✅ Code compiles and lints without errors
- ✅ Team foundation ready for Phase 2 (Architecture & Refactoring)

**Success Metrics**: All tests passing, lint clean, build successful, security audit clean, ≥80% test coverage on critical services.

## Problem Statement

The codebase (scored 52/100) has critical blockers preventing production readiness:
1. Security vulnerabilities (path traversal, ReDoS, no auth, hardcoded URLs)
2. Zero test coverage (0% on backend services)
3. React hooks violations causing runtime errors
4. TypeScript configuration contradictions
5. No structured testing infrastructure

Phase 1 must establish the foundation for the remaining 3 phases by fixing these critical issues and setting up robust testing.

## Solution Approach

**Sequential Workflow**:
1. **Verify** Phase 1 security fixes are properly integrated
2. **Setup** Vitest infrastructure and configuration
3. **Write** comprehensive tests for all 4 critical backend services
4. **Verify** TypeScript build and linting
5. **Fix** remaining React hook violations
6. **Validate** all acceptance criteria met

**Testing Strategy**:
- Unit tests for services: JsonlReader, ProjectManager, SessionManager, TaskManager
- API route integration tests
- TypeScript strict mode validation
- ESLint comprehensive checks
- Security audit via npm audit

**Team Structure**:
- **Builder-Security**: Verifies security fixes, manages auth middleware
- **Builder-Testing**: Vitest setup, test writing, coverage reporting
- **Builder-Frontend**: React hook fixes, frontend integration
- **Validator**: Final acceptance criteria validation

## Relevant Files

### Backend Services (Test Targets)
- `backend/src/services/jsonl-reader.ts` - Parse JSONL files, extract token usage
- `backend/src/services/project-manager.ts` - Project discovery and management
- `backend/src/services/session-manager.ts` - Session CRUD and chat history
- `backend/src/services/task-manager.ts` - Task persistence and updates

### Backend Routes (Integration Tests)
- `backend/src/routes/projects.ts` - GET /api/projects, GET /api/projects/:id
- `backend/src/routes/sessions.ts` - GET /api/projects/:id/sessions, POST session
- `backend/src/routes/chat.ts` - POST /api/chat/stream (streaming)
- `backend/src/routes/docs.ts` - GET docs tree, search, file content (with path validation)

### Frontend Components (Hook Fixes)
- `frontend/hooks/useKeyboardShortcuts.ts` - React hook rule violation
- `frontend/context/AppContext.tsx` - Context provider hooks
- `frontend/components/common/OfflineBanner.tsx` - Already fixed in initial commit

### Configuration Files
- `backend/tsconfig.json` - TypeScript configuration (already fixed)
- `backend/package.json` - Add test scripts and Vitest dependency
- `frontend/package.json` - Add frontend testing dependencies
- `.github/workflows/build.yml` - Add test execution step

### New Files to Create
- `backend/vitest.config.ts` - Vitest configuration for backend
- `backend/src/__tests__/services/jsonl-reader.test.ts` - JsonlReader tests
- `backend/src/__tests__/services/project-manager.test.ts` - ProjectManager tests
- `backend/src/__tests__/services/session-manager.test.ts` - SessionManager tests
- `backend/src/__tests__/services/task-manager.test.ts` - TaskManager tests
- `backend/src/__tests__/routes/projects.test.ts` - Projects API tests
- `backend/src/__tests__/routes/docs.test.ts` - Docs API tests (security validation)
- `docs/TESTING.md` - Testing guidelines and strategy documentation

## Implementation Phases

### Phase 1a: Test Infrastructure Setup
1. Verify all security fixes are correctly integrated
2. Install and configure Vitest
3. Add test scripts to package.json
4. Integrate with GitHub Actions CI/CD

### Phase 1b: Backend Service Tests
1. Write comprehensive tests for JsonlReader
2. Write comprehensive tests for ProjectManager
3. Write comprehensive tests for SessionManager
4. Write comprehensive tests for TaskManager
5. Achieve ≥80% coverage on critical services

### Phase 1c: API Integration Tests
1. Test routes with proper mocking
2. Validate security fixes (path traversal prevention)
3. Test error handling and edge cases

### Phase 1d: Frontend & Validation
1. Fix React hook violations in useKeyboardShortcuts
2. Verify all builds pass (npm run build)
3. Run full lint suite (npm run lint)
4. Execute security audit (npm audit)
5. Final acceptance criteria validation

## Team Orchestration

You operate as the team lead coordinating multiple builders and validators. Your role:
- Create task list with TaskCreate
- Assign tasks with TaskUpdate
- Deploy builders with Task (run in background for parallel work)
- Monitor progress with TaskList and TaskOutput
- Validate completion with validator
- Manage dependencies to ensure sequential execution where needed

### Team Members

- **Builder-Security**
  - Name: security-backend-specialist
  - Role: Verify security fixes, implement bearer token auth validation, audit security implementation
  - Agent Type: general-purpose
  - Resume: true

- **Builder-Testing**
  - Name: testing-infrastructure-specialist
  - Role: Setup Vitest infrastructure, write comprehensive service tests, achieve test coverage targets
  - Agent Type: general-purpose
  - Resume: true

- **Builder-Frontend**
  - Name: frontend-hook-specialist
  - Role: Fix React hook violations, validate frontend integration with backend
  - Agent Type: general-purpose
  - Resume: true

- **Validator**
  - Name: phase1-quality-validator
  - Role: Execute acceptance criteria, verify all tests pass, validate builds and linting
  - Agent Type: general-purpose
  - Resume: false

## Step by Step Tasks

### 1. Create Test Infrastructure Foundation
- **Task ID**: setup-vitest-infrastructure
- **Depends On**: none
- **Assigned To**: testing-infrastructure-specialist
- **Agent Type**: general-purpose
- **Parallel**: true

Actions:
- Install Vitest: `npm install --save-dev vitest @vitest/ui @vitest/coverage-v8`
- Create `backend/vitest.config.ts` with proper TypeScript support, alias paths, coverage settings
- Add test scripts to `backend/package.json`:
  - `test`: Run all tests
  - `test:watch`: Watch mode for development
  - `test:coverage`: Generate coverage report
- Verify test runner works: `npm run test` (should have 0 tests initially)
- Document Vitest setup in `docs/TESTING.md`

### 2. Verify Security Implementation
- **Task ID**: verify-security-fixes
- **Depends On**: none
- **Assigned To**: security-backend-specialist
- **Agent Type**: general-purpose
- **Parallel**: true

Actions:
- Audit `backend/src/utils/security.ts` exists and has all 4 functions (validateFilePath, escapeRegExp, validateFileExtension, sanitizeSearchQuery)
- Verify `backend/src/middleware/auth.ts` has `authenticateToken()` middleware
- Check that `backend/src/routes/docs.ts` imports and uses `validateFilePath()`
- Check that `backend/src/services/doc-indexer.ts` uses `escapeRegExp()` and `sanitizeSearchQuery()`
- Verify `backend/tsconfig.json` has `allowImportingTsExtensions: false`
- Verify all `.ts` extensions removed from imports (grep test should return 0)
- Run `npm run build` to ensure no compilation errors
- Run `npm audit` to check for vulnerabilities

### 3. Write JsonlReader Tests
- **Task ID**: test-jsonl-reader
- **Depends On**: setup-vitest-infrastructure
- **Assigned To**: testing-infrastructure-specialist
- **Agent Type**: general-purpose
- **Parallel**: false

Actions:
- Create `backend/src/__tests__/services/jsonl-reader.test.ts`
- Test `parseJsonlFile()` with valid JSONL data
- Test `parseJsonlFile()` with invalid JSON (error handling)
- Test `parseJsonlFile()` with empty file
- Test `extractTokenUsage()` with mock JSONL data
- Test error handling for missing files
- Achieve ≥80% coverage for JsonlReader class
- Run coverage report: `npm run test:coverage -- --include=src/services/jsonl-reader.ts`

### 4. Write ProjectManager Tests
- **Task ID**: test-project-manager
- **Depends On**: setup-vitest-infrastructure
- **Assigned To**: testing-infrastructure-specialist
- **Agent Type**: general-purpose
- **Parallel**: true

Actions:
- Create `backend/src/__tests__/services/project-manager.test.ts`
- Mock filesystem operations (no actual disk I/O)
- Test `discoverProjects()` with mock directory structure
- Test `getAllProjects()` returns all discovered projects
- Test `getProjectPath()` with valid and invalid IDs
- Test error handling for missing directories
- Test caching behavior
- Achieve ≥80% coverage for ProjectManager class

### 5. Write SessionManager Tests
- **Task ID**: test-session-manager
- **Depends On**: setup-vitest-infrastructure
- **Assigned To**: testing-infrastructure-specialist
- **Agent Type**: general-purpose
- **Parallel**: true

Actions:
- Create `backend/src/__tests__/services/session-manager.test.ts`
- Mock filesystem and date operations
- Test `getSession()` with valid session ID
- Test `getSession()` with invalid session ID
- Test `saveChatMessage()` adds messages to session
- Test session file structure and format
- Test concurrent message saves
- Achieve ≥80% coverage for SessionManager class

### 6. Write TaskManager Tests
- **Task ID**: test-task-manager
- **Depends On**: setup-vitest-infrastructure
- **Assigned To**: testing-infrastructure-specialist
- **Agent Type**: general-purpose
- **Parallel**: true

Actions:
- Create `backend/src/__tests__/services/task-manager.test.ts`
- Test `getTask()` and `getTasks()`
- Test `createTask()` with valid data
- Test `updateTask()` with valid updates
- Test `deleteTask()` removal
- Test task state transitions
- Test type safety and validation
- Achieve ≥80% coverage for TaskManager class

### 7. Write Projects API Route Tests
- **Task ID**: test-projects-api
- **Depends On**: test-project-manager
- **Assigned To**: testing-infrastructure-specialist
- **Agent Type**: general-purpose
- **Parallel**: true

Actions:
- Create `backend/src/__tests__/routes/projects.test.ts`
- Test GET `/api/projects` returns all projects
- Test GET `/api/projects/:id` returns specific project
- Test error handling for invalid project IDs
- Test response format matches ApiResponse type
- Mock ProjectManager dependency injection
- Test with Express test utilities (supertest)

### 8. Write Docs API Route Tests (Security Validation)
- **Task ID**: test-docs-api-security
- **Depends On**: test-project-manager, verify-security-fixes
- **Assigned To**: testing-infrastructure-specialist
- **Agent Type**: general-purpose
- **Parallel**: true

Actions:
- Create `backend/src/__tests__/routes/docs.test.ts`
- Test path traversal prevention: `../../../etc/passwd` → blocked
- Test symlink resolution: verify symlinks are followed correctly
- Test null byte injection: `file.md\0.txt` → rejected
- Test valid file access: legitimate paths work
- Test file tree generation
- Test search functionality with escaped regex
- Test all security validation functions called

### 9. Fix React Hook Violations
- **Task ID**: fix-react-hooks
- **Depends On**: none
- **Assigned To**: frontend-hook-specialist
- **Agent Type**: general-purpose
- **Parallel**: true

Actions:
- Audit `frontend/hooks/useKeyboardShortcuts.ts` for hook rule violations
- Move `typeof window` check INSIDE useEffect hook body (not before hooks)
- Implement proper tab-switch and show-help event listeners
- Connect to actual navigation: `router.push()` for tab switching
- Connect to modal state for help dialog
- Test keyboard shortcuts work: Cmd+1-4, Cmd+Shift+D, ?
- Verify no ESLint warnings about hook rules

### 10. Verify Builds and Linting
- **Task ID**: verify-build-lint
- **Depends On**: fix-react-hooks
- **Assigned To**: frontend-hook-specialist
- **Agent Type**: general-purpose
- **Parallel**: false

Actions:
- Run `npm run build` - must complete without errors
- Run `npm run lint` - must pass all checks
- Check for any TypeScript compilation errors: `npx tsc --noEmit`
- Verify no console errors or warnings during build
- Test development server: `npm run dev` starts successfully
- Document any build configuration changes needed

### 11. Validate Phase 1 Completion
- **Task ID**: validate-phase1-completion
- **Depends On**: test-jsonl-reader, test-project-manager, test-session-manager, test-task-manager, test-projects-api, test-docs-api-security, verify-build-lint
- **Assigned To**: phase1-quality-validator
- **Agent Type**: general-purpose
- **Parallel**: false

Actions:
- Execute all validation commands (see Validation Commands section)
- Verify ≥80% test coverage on critical services
- Check that all tests pass: `npm run test`
- Check lint passes: `npm run lint`
- Check build succeeds: `npm run build`
- Run security audit: `npm audit` (should be clean)
- Verify no hardcoded URLs remain: `grep -r "fetch.*localhost" frontend/` (should return 0)
- Verify no ReDoS vulnerabilities: `grep -r "new RegExp" backend/services/` (should use escaped versions)
- Generate coverage report
- Document findings and metrics
- **Mark task complete only if all criteria met**

## Acceptance Criteria

### Security Criteria
- [ ] All 5 critical security vulnerabilities fixed and verified
- [ ] Path traversal attempts blocked (directory traversal prevented)
- [ ] ReDoS attacks prevented (regex properly escaped)
- [ ] Bearer token authentication enforced on API
- [ ] No hardcoded URLs in frontend code
- [ ] npm audit returns clean (no vulnerabilities)

### Testing Criteria
- [ ] Vitest installed and configured correctly
- [ ] All critical service tests written and passing
- [ ] Test coverage ≥80% for JsonlReader, ProjectManager, SessionManager, TaskManager
- [ ] API integration tests validate security fixes
- [ ] Test scripts working: npm run test, test:watch, test:coverage
- [ ] GitHub Actions CI/CD includes test step

### Code Quality Criteria
- [ ] `npm run build` completes without errors
- [ ] `npm run lint` passes all checks
- [ ] No TypeScript compilation errors
- [ ] No React hook rule violations
- [ ] Zero console errors in development mode
- [ ] All imports use correct paths (no .ts extensions)

### Documentation Criteria
- [ ] `docs/TESTING.md` created with testing strategy
- [ ] Test coverage reports generated and documented
- [ ] TypeScript and Vitest configuration documented
- [ ] Security fixes documented in code comments

## Validation Commands

Execute these commands to validate Phase 1 completion:

```bash
# Test execution and coverage
npm run test                                    # All tests must pass
npm run test:coverage                           # Coverage report
grep "Statements\|Branches\|Functions\|Lines" # Verify ≥80% coverage

# Build and lint
npm run build                                   # Must succeed
npm run lint                                    # Must pass

# Security audit
npm audit                                       # Must be clean

# Verify fixes
grep -r "fetch.*localhost" frontend/            # Should return 0 (no hardcoded URLs)
grep -r "new RegExp" backend/services/          # Should use escaped versions
grep -r "from.*\.ts['\"]" backend/src/          # Should return 0 (no .ts extensions)

# TypeScript validation
npx tsc --noEmit                                # Must have no errors

# Test coverage by file
npm run test:coverage -- --include=src/services/ # Services should be ≥80%
npm run test:coverage -- --include=src/routes/   # Routes should be ≥80%
```

## Notes

### Dependencies to Install
- `npm install --save-dev vitest @vitest/ui @vitest/coverage-v8` (backend test runner)
- No new frontend testing dependencies needed yet (frontend E2E testing is Phase 2)

### Task Dependencies Diagram
```
setup-vitest-infrastructure ──┐
                              ├─→ test-jsonl-reader ──┐
verify-security-fixes ────────┤                       │
                              ├─→ test-project-manager┤
                              │                       ├─→ test-projects-api ─┐
                              ├─→ test-session-manager┤                      │
                              │                       ├─→ test-docs-api     │
                              ├─→ test-task-manager ──┤    (security)        ├─→ verify-build-lint ──→ validate-phase1
                              │                       │                      │
                              └───────────────────────┴──────────────────────┘

fix-react-hooks (parallel) ─────────────────────────────────→ verify-build-lint ──→ validate-phase1
```

### Key Metrics
- **Current State**: 0% test coverage, 5 critical vulnerabilities
- **Phase 1 Goal**: ≥80% coverage, 0 critical vulnerabilities, all tests passing
- **Quality Score Impact**: 52/100 → ~65/100 (estimated after Phase 1)

### Next Phase Readiness
Upon completion of Phase 1, the codebase will be ready for:
- Phase 2: Architecture & Refactoring (Dependency Injection, async I/O)
- Phase 2: Playwright E2E testing setup
- Phase 3: UI/UX Improvements
- Phase 4: Performance optimization

---

**Plan Created**: 2026-02-21
**Status**: Ready for Execution
**Estimated Effort**: 16-20 hours (distributed across team)
