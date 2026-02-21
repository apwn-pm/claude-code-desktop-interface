# Plan: Amélioration Complète de la Qualité du Codebase Claude Code Desktop Interface

## Executive Summary

Score actuel: **52/100**
Objectif: **80+/100**

Ce plan cible l'amélioration de la qualité global via:
1. **Corrections critiques de sécurité** (5 vulnérabilités)
2. **Architecture & Maintenabilité** (refactoring, DI, error handling)
3. **Testing** (couverture des services critiques)
4. **UI/UX & Composants** (analyse comparative + unification avec le projet Observability)
5. **Performance** (async I/O, caching, optimisations)

---

## Task Description

Analyse approfondie d'Opus a identifié:
- **Score Quality**: 52/100 (très en-dessous de la production)
- **5 Problèmes critiques** nécessitant correction immédiate (sécurité, tests, auth)
- **8 Problèmes de maintenabilité** (DI, duplication, error handling inconsistant)
- **Opportunités d'unification UI** avec le projet Multi-Agent Observability System

Rapport UI/UX & Composants:
- Le projet Observability utilise React 19 + Zustand + shadcn/ui new-york (similaire à Desktop)
- Architecture plus moderne: WebSocket temps réel vs polling, shadcn/ui 19 composants vs 9 dans Desktop
- **Éléments reutilisables** identifiés: Sidebar pattern, MarkdownRenderer, CopyButton, StatusBadge, Canvas charting, design system oklch

---

## Objective

Améliorer le score de qualité du codebase Claude Code Desktop Interface de **52/100 à 80+/100** sur 4 semaines via:

1. **Correction de toutes les vulnérabilités critiques** (5 issues de sécurité bloquantes)
2. **Établissement d'une couverture de test solide** (≥80% coverage des services backend)
3. **Refactoring architectural** (DI, async I/O, error handling unifié)
4. **Modernisation du frontend** (Context splitting, accessibilité 7/10, composants réutilisables)
5. **Production readiness** (caching, rate limiting, documentation, validation)

**Livrable final**: Un codebase **production-ready**, **maintenable**, **performant**, et **accessible** avec une équipe capable de maintenir et scaler le projet.

---

## Problem Statement

Le codebase Claude Code Desktop Interface présente plusieurs risques bloquant la production:

1. **Sécurité**: Vulnérabilités de path traversal, injection ReDoS, pas d'authentification utilisateur
2. **Testing**: Aucun test automatisé (0% coverage)
3. **Maintenabilité**: Code dupliqué, pas de DI, error handling inconsistant, AppContext monolithique
4. **Architecture**: Services synchrones bloquant l'event loop, pas de caching, TypeScript config incohérente
5. **UI/UX**: 65 `"use client"` directives (problème RSC), accessibilité minimale (2/10), pas de ErrorBoundary global
6. **Scalabilité**: Impossible de scaler horizontalement (state local, pas de queue system, pas de DB persistante)

---

## Solution Approach

### Phase 1: Foundation & Security (Semaine 1)
- **Corriger les 5 vulnérabilités critiques** (path traversal, ReDoS, auth, API hardcodées, key rotation)
- **Installer et configurer Vitest** pour le testing
- **Créer les tests des services critiques**
- **Lancer une team pour les correctifs en parallèle**

### Phase 2: Architecture & Refactoring (Semaine 2)
- **Implémenter Dependency Injection** simple pour les services
- **Migrer vers async I/O** (fs/promises, opérations non-bloquantes)
- **Unifier error handling** (supprimer try/catch locaux, utiliser le middleware global)
- **Extraire composants dupliqués** (CopyButton, StatusBadge, MarkdownRenderer)

### Phase 3: UI/UX & Unification (Semaine 3)
- **Analyser les patterns du projet Observability** et les adapter
- **Splitter AppContext** en contextes séparés (ProjectContext, SessionContext, UIContext, ConnectionContext)
- **Améliorer l'accessibilité** (skip-link, aria-labels, focus management)
- **Ajouter ErrorBoundary global** et par route
- **Unifier les composants UI** (SelectComponent, MarkdownRenderer)

### Phase 4: Performance & Production (Semaine 4)
- **Implémenter caching** (index de recherche, résultats API)
- **Ajouter rate limiting** et security headers (helmet)
- **Remplacer TaskManager mock** par persistence réelle
- **Fixer configuration TypeScript** (TSConfig backend)
- **Documenter et valider** tous les changements

---

## Frontend UX & Scrolling Issues Analysis

### Critical Issues Identified (12 Problèmes Critiques)

**CRITICAL**:
1. **Sidebar responsive broken** - Fixed `w-64` non-responsive, collapse ineffectif
2. **useKeyboardShortcuts hook violation** - Retour conditionnel avant autres hooks (React rule violation)
3. **Modals without focus trap** - ConfirmDialog & KeyboardShortcutsHelp manquent focus management
4. **Canvas ExecutionGraph non-accessible** - Non-responsive, non-dark, sans alternatives textuelles

**HAUTE** (8 issues):
- DocTree overflow-hidden blocking scroll
- height calc() fragile dans docs page
- Pas de virtualisation pour listes longues (chat, logs)
- Theme toggle FOUC au chargement
- ConfirmDialog sans Escape key handler
- Icones collapsed sidebar non-cliquables
- Skeletons déclarés mais jamais utilisés
- SearchArea ref attaché au mauvais element

**MOYENNE** (16 issues):
- Auto-scroll smooth during streaming = jitter
- LogViewer auto-scroll non-désactivable par user
- Dashboard sans sticky filters
- Raccourcis tab-switch déconnectés
- Chat suggestions dropdown mal positionnée
- OfflineBanner superposé à StatusBar
- Markdown parser custom fragile
- Backlog sans pagination
- Et 8 autres...

### Recommended Playwright Tests (45+ tests)

Tests e2e pour valider les fixes:
- **Scrolling**: auto-scroll, smooth scroll, jitter, sticky headers
- **Navigation**: sidebar collapse, tab switching, route transitions
- **Modals**: focus trap, Escape key, backdrop click
- **Theme**: persistence, FOUC, dark mode rendering
- **Chat**: streaming, suggestions, keyboard shortcuts
- **Docs**: search, TOC navigation, code blocks
- **Dashboard**: filtering, responsiveness, graph rendering
- **Performance**: 500 messages, 1000 logs, large markdown

---

## Relevant Files

### Fichiers Critiques à Corriger

#### Backend (Express)
- `backend/src/routes/docs.ts` - Path traversal vulnerability (ligne 142-146)
- `backend/src/services/doc-indexer.ts` - ReDoS vulnerability (ligne 67)
- `backend/src/middleware/auth.ts` - No user authentication
- `backend/src/routes/chat.ts` - Hardcoded URLs, sync operations
- `backend/src/routes/workflows.ts` - Duplication stream collection
- `backend/src/routes/projects.ts` - Direct service instantiation
- `backend/src/server.ts` - Try/catch duplication, inconsistent error handling
- `backend/tsconfig.json` - Contradictory config (allowImportingTsExtensions + noEmit)
- `backend/src/services/` - Tous utilisent readFileSync (sync blocking I/O)

#### Frontend (Next.js + React)
- `frontend/context/AppContext.tsx` - Monolithic context, hardcoded URLs
- `frontend/components/common/OfflineBanner.tsx` - Hydration fixes (DONE)
- `frontend/lib/logger.ts` - localStorage SSR check (DONE)
- `frontend/components/` - 65 `"use client"` directives
- `frontend/app/layout.tsx` - Pas d'ErrorBoundary
- `frontend/lib/error-handler.ts` - Logging incohérent

#### Configuration & DevOps
- `frontend/next.config.js` - Workspace warning (outputFileTracingRoot missing)
- `.github/workflows/build.yml` - Pas de test step
- `Dockerfile` - Production readiness

### Fichiers de Comparaison (Observability Project)

#### UI/UX à Étudier
- `/Users/adm/Documents/Code/TAC/claude-code-hooks-multi-agent-observability/apps/client/src/components/`
  - `layout/` - Sidebar + Header pattern (similaire à Desktop)
  - `dashboard/` - EventTimeline, FilterPanel, LivePulseChart (réutilisables)
  - `ui/` - 19 composants shadcn/ui (surensemble de Desktop)

#### Architecture à Porter
- `stores/` - Zustand stores (event-store, settings-store)
- `hooks/` - useWebSocket, useChartData, useEventColors, useEventEmojis
- `utils/chart-renderer.ts` - Canvas 2D rendering class (performant)
- `types.ts` - Interfaces HookEvent, FilterOptions (réutilisables)

### New Files à Créer

#### Packages Partagés
- `packages/types/` - Centraliser HookEvent, FilterOptions, WebSocketMessage (déjà existe partiellement)
- `packages/ui/` - Composants shadcn/ui + composants métier (CopyButton, StatusBadge, MarkdownRenderer)
- `packages/hooks/` - Custom hooks partagés (useWebSocket, useEventColors, etc.)

#### Architecture Backend
- `backend/src/di/` - Container de dependency injection
- `backend/src/services/base-repository.ts` - Abstraction pour persistence
- `backend/src/utils/async-handler.ts` - Wrapper pour routes async
- `backend/src/utils/security.ts` - Path validation, regex escaping, rate limiting

#### Architecture Frontend
- `frontend/context/ProjectContext.tsx` - Split from AppContext
- `frontend/context/SessionContext.tsx` - Split from AppContext
- `frontend/context/UIContext.tsx` - Split from AppContext
- `frontend/context/ConnectionContext.tsx` - Split from AppContext
- `frontend/components/common/ErrorBoundary.tsx` - Global error boundary
- `frontend/components/common/MarkdownRenderer.tsx` - Unified markdown component

#### Configuration
- `.env.example` - Environment variables documentation
- `docs/SECURITY.md` - Security guidelines
- `docs/TESTING.md` - Testing strategy and coverage
- `docs/ACCESSIBILITY.md` - Accessibility standards

---

## E2E Testing Strategy avec Playwright

### Playwright Integration

**Fichiers à créer**:
- `frontend/e2e/` - Dossier des tests E2E Playwright
- `frontend/playwright.config.ts` - Configuration Playwright
- `frontend/e2e/fixtures/` - Custom fixtures (auth, db setup)
- `frontend/e2e/pages/` - Page Object Models
- `frontend/e2e/utils/` - Helpers (scrolling, interactions)

**Configuration recommandée**:
```typescript
// playwright.config.ts
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
  },
});
```

**Scripts npm à ajouter**:
```json
{
  "test:e2e": "playwright test",
  "test:e2e:ui": "playwright test --ui",
  "test:e2e:debug": "playwright test --debug",
  "test:e2e:report": "playwright show-report"
}
```

### Test Categories

#### 1. Scrolling & Layout (15 tests)
```gherkin
Feature: Scrolling behavior
  Scenario: Chat auto-scrolls to latest message
  Scenario: Auto-scroll disables when user scrolls up
  Scenario: DocTree scrolls independently of content
  Scenario: No double scrollbars on page
  Scenario: Sticky headers remain visible during scroll
  Scenario: LogViewer scrolls smoothly to bottom
  Scenario: Long lists don't cause layout shift
  Scenario: Modal doesn't affect page scroll
```

#### 2. Navigation & Routing (10 tests)
```gherkin
Feature: Navigation
  Scenario: Sidebar collapse reduces width
  Scenario: Collapsed icons navigate to routes
  Scenario: Tab shortcuts (Cmd+1-4) switch routes
  Scenario: Tab highlight matches current route
  Scenario: Document links navigate correctly
```

#### 3. Modals & Dialogs (8 tests)
```gherkin
Feature: Modal interactions
  Scenario: Focus is trapped in modal
  Scenario: Escape closes modal
  Scenario: Backdrop click closes modal
  Scenario: Focus returns to trigger element
  Scenario: Body scroll is locked
  Scenario: Modal stacking works correctly
```

#### 4. Theme & Appearance (6 tests)
```gherkin
Feature: Theme management
  Scenario: Dark mode persists after reload
  Scenario: No flash on initial load
  Scenario: Canvas renders in dark mode
  Scenario: Theme toggle updates both buttons
  Scenario: Preference is stored in localStorage
```

#### 5. Chat & Input (8 tests)
```gherkin
Feature: Chat interactions
  Scenario: Send message with Enter
  Scenario: Shift+Enter creates newline
  Scenario: Suggestions appear on /
  Scenario: Tab autocompletes suggestion
  Scenario: Streaming shows chat being composed
  Scenario: Copy button works on messages
  Scenario: Clear conversation resets chat
```

#### 6. Documentation (7 tests)
```gherkin
Feature: Documentation
  Scenario: Search finds matching docs
  Scenario: Selected result navigates
  Scenario: Table of contents links scroll to heading
  Scenario: Code blocks can be copied
  Scenario: File tree expands/collapses
  Scenario: Frontmatter toggle shows/hides
```

### Performance Testing

**Metrics to measure**:
- First Contentful Paint (FCP) < 2s
- Largest Contentful Paint (LCP) < 3s
- Cumulative Layout Shift (CLS) < 0.1
- Time to Interactive (TTI) < 4s
- Chat render 500 messages < 1s
- Logs render 1000 entries < 2s

**Playwright performance tests**:
```typescript
test('chat: render 500 messages with smooth scroll', async ({ page }) => {
  await page.goto('/chat');
  // Load 500 messages
  // Measure: no layout shift, FCP < 2s, scroll smooth
  const metrics = await page.evaluate(() => ({
    paint: performance.getEntriesByType('paint'),
    cls: new Promise(r => new PerformanceObserver(r).observe({type: 'layout-shift'})),
  }));
});
```

---

## Implementation Phases

### Phase 1: Foundation & Security (Semaine 1)

**Objectifs**:
- Corriger toutes les vulnérabilités critiques (5)
- Établir une base de testing solide
- Mettre en place l'infrastructure pour les semaines suivantes

**Problèmes traités**:
1. CRITICAL-01: URLs Backend Hardcodées → Centraliser dans APIClient
2. CRITICAL-02: Aucun test automatisé → Installer Vitest + tests services
3. CRITICAL-03: Path Traversal vulnerability → Valider paths proprement
4. CRITICAL-04: Pas d'authentification → Ajouter basic auth
5. CRITICAL-05: Injection ReDoS → Escaper regex

**Livérables**:
- Tous les services backend couverts par des tests (JsonlReader, ProjectManager, SessionManager, TaskManager)
- Configurations TypeScript fixées
- Vulnérabilités de sécurité corrigées
- Base de testing établie (Vitest + CI integration)

### Phase 2: Architecture & Refactoring (Semaine 2)

**Objectifs**:
- Réduire la duplication (code, services, error handling)
- Implémenter une architecture testable (DI)
- Migrer vers les opérations asynchrones

**Problèmes traités**:
- HIGH-01: Pas de Dependency Injection
- HIGH-02: TaskManager avec données mock
- HIGH-03: Duplication Try/Catch
- HIGH-04: Duplication stream logic
- PERF-01: Sync file I/O

**Livérables**:
- Container DI fonctionnel avec injection dans routes
- Toutes les opérations filesystem migrées en async
- Error handling unifié (middleware global)
- TaskManager connecté à une persistence réelle (SQLite)
- Services refactorisés et testables

### Phase 3: UI/UX & Unification (Semaine 3)

**Objectifs**:
- Améliorer l'accessibilité et la maintenabilité du frontend
- Unifier avec les patterns du projet Observability
- Splitter l'état monolithique

**Problèmes traités**:
- MEDIUM-01: AppContext monolithique
- MEDIUM-02: React types incompatibles (18 vs 19)
- Frontend accessibility (2/10 → 7/10)
- Duplication composants (CopyButton x3, MarkdownRenderer)

**Livérables**:
- AppContext splitté en 4 contextes séparés
- Composants dupliqués extraits et centralisés
- ErrorBoundary global + par route
- React types à jour (@types/react@19)
- Accessibilité améliorée (skip-link, aria-labels, focus management)
- MarkdownRenderer unifié

### Phase 4: Performance & Production (Semaine 4)

**Objectifs**:
- Optimiser les performances
- Préparer le projet pour la production
- Documenter et valider

**Problèmes traités**:
- PERF-02: Index recherche reconstruit à chaque requête → Caching
- PERF-03: Logger synchrone localStorage → Debounce writes
- PERF-04: Lecture JSONL deux fois → Single pass
- Rate limiting absent
- Logging inconsistant
- Documentation insuffisante

**Livérables**:
- Caching d'index de recherche
- Rate limiting + security headers
- Logging unifié
- Documentation de sécurité, testing, accessibilité
- Performance benchmarks (avant/après)
- Production readiness checklist

---

## Team Orchestration

### Team Members

#### 1. Security & Backend Specialist
- **Name**: `builder-security-backend`
- **Role**: Corriger les vulnérabilités critiques, migrer vers async, implémenter DI
- **Agent Type**: `general-purpose`
- **Resume**: true
- **Skills**: TypeScript, Express, Security, Architecture

#### 2. Testing & Quality Specialist
- **Name**: `builder-testing`
- **Role**: Setup Vitest, écrire tests pour services, intégration CI
- **Agent Type**: `general-purpose`
- **Resume**: true
- **Skills**: Testing, TypeScript, CI/CD

#### 3. Frontend & UI Specialist
- **Name**: `builder-frontend-ui`
- **Role**: Refactoring frontend, splitting context, composants réutilisables, accessibilité
- **Agent Type**: `general-purpose`
- **Resume**: true
- **Skills**: React, Next.js, TypeScript, CSS, A11y

#### 4. Architecture & Validation
- **Name**: `architect-validator`
- **Role**: Oversight architectural decisions, validation de qualité
- **Agent Type**: `general-purpose`
- **Resume**: false
- **Skills**: Architecture, Code Review, System Design

---

## Step by Step Tasks

### Phase 1: Foundation & Security

#### 1. Corriger Path Traversal Vulnerability
- **Task ID**: `fix-path-traversal`
- **Depends On**: none
- **Assigned To**: `builder-security-backend`
- **Agent Type**: `general-purpose`
- **Parallel**: false

Actions:
- Auditer l'endpoint `/api/projects/:projectId/docs/:filePath` dans `backend/src/routes/docs.ts`
- Implémenter validation stricte du path: `path.resolve()` + `path.normalize()` + `startsWith()` check
- Ajouter whitelist des extensions acceptées (.md, .txt, .json)
- Rejeter les patterns dangereux (null bytes, encodages, symlinks)
- Ajouter des tests pour les tentatives d'exploitation

#### 2. Corriger Injection ReDoS
- **Task ID**: `fix-redos-injection`
- **Depends On**: none
- **Assigned To**: `builder-security-backend`
- **Agent Type**: `general-purpose`
- **Parallel**: true

Actions:
- Auditer `backend/src/services/doc-indexer.ts` ligne 67
- Remplacer le `new RegExp(searchTerm, "g")` par une fonction escaping sécurisée
- Utiliser `searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')` avant de passer au RegExp
- Alternative: utiliser `String.prototype.indexOf()` pour une recherche simple non-regex
- Ajouter des tests avec des patterns malveillants

#### 3. Centraliser URLs Backend
- **Task ID**: `centralize-backend-urls`
- **Depends On**: none
- **Assigned To**: `builder-frontend-ui`
- **Agent Type**: `general-purpose`
- **Parallel**: true

Actions:
- Auditer tous les `fetch("http://localhost:3001/...")` dans le frontend
- Créer/adapter `frontend/lib/api-client.ts` centralisé
- Remplacer tous les hardcoded URLs par des appels via `apiClient`
- Vérifier les fichiers: AppContext.tsx, useChat.ts, chat/page.tsx, error-logger.ts
- Tester que les variables d'environnement `NEXT_PUBLIC_API_URL` fonctionnent

#### 4. Implémenter Basic Authentication
- **Task ID**: `implement-basic-auth`
- **Depends On**: none
- **Assigned To**: `builder-security-backend`
- **Agent Type**: `general-purpose`
- **Parallel**: true

Actions:
- Décider du schema: Bearer token, API key par utilisateur, ou JWT
- Implémenter middleware `backend/src/middleware/auth.ts` de vérification
- Créer un endpoint `POST /api/auth/login` pour obtenir un token
- Implémenter le refresh token logic
- Ajouter les tests d'authentification
- Documenter les headers d'authentification requis

#### 5. Setup Vitest & Test Infrastructure
- **Task ID**: `setup-vitest`
- **Depends On**: none
- **Assigned To**: `builder-testing`
- **Agent Type**: `general-purpose`
- **Parallel**: true

Actions:
- Installer Vitest, @vitest/ui, @testing-library/react pour le frontend
- Configurer `vitest.config.ts` (alias paths, globals, coverage)
- Ajouter les commandes npm: `npm run test`, `npm run test:watch`, `npm run test:coverage`
- Configurer le GitHub Actions pour exécuter les tests
- Créer un fichier `.vitest-setup.ts` pour les configurations globales

#### 6. Écrire Tests des Services Backend Critiques
- **Task ID**: `test-services-backend`
- **Depends On**: `setup-vitest`
- **Assigned To**: `builder-testing`
- **Agent Type**: `general-purpose`
- **Parallel**: false

Actions:
- Tester `JsonlReader`: parseJsonlFile(), extractTokenUsage() avec des fichiers d'exemple
- Tester `ProjectManager`: discoverProjects(), getAllProjects() avec mocking filesystem
- Tester `SessionManager`: getSession(), saveChatMessage() avec données réelles et mocks
- Tester `TaskManager`: getTask(), updateTask() avec les types stricts
- Tester les routes: GET /api/projects, GET /api/projects/:id, POST /api/projects/:id/sessions
- Coverage: ≥80% pour les services critiques

#### 7. Fixer Configuration TypeScript Backend
- **Task ID**: `fix-tsconfig-backend`
- **Depends On**: none
- **Assigned To**: `builder-security-backend`
- **Agent Type**: `general-purpose`
- **Parallel**: true

Actions:
- Auditer `backend/tsconfig.json` (problème: `allowImportingTsExtensions` + `noEmit: false`)
- Option 1: Retirer les extensions `.ts` des imports et désactiver `allowImportingTsExtensions`
- Option 2: Utiliser un bundler comme tsup/esbuild pour la compilation production
- Vérifier que `npm run build` fonctionne sans erreurs
- Documenter la configuration choisie

#### 8. Fix Critical Hook Violation in useKeyboardShortcuts
- **Task ID**: `fix-keyboard-shortcuts-hook`
- **Depends On**: none
- **Assigned To**: `builder-frontend-ui`
- **Agent Type**: `general-purpose`
- **Parallel**: true

Actions:
- Auditer `frontend/hooks/useKeyboardShortcuts.ts` - violation de React hooks rules
- Déplacer le check `typeof window` APRÈS les appels aux hooks (à l'intérieur du `useEffect`)
- Connecter les CustomEvents `tab-switch` et `show-help` à des actions réelles (`router.push()`, toggle modal)
- Tester que les raccourcis fonctionnent: Cmd+1-4, Cmd+Shift+D, ?

#### 9. Valider Phase 1
- **Task ID**: `validate-phase1`
- **Depends On**: [fix-path-traversal, fix-redos-injection, centralize-backend-urls, implement-basic-auth, setup-vitest, test-services-backend, fix-tsconfig-backend, fix-keyboard-shortcuts-hook]
- **Assigned To**: `architect-validator`
- **Agent Type**: `general-purpose`
- **Parallel**: false

Actions:
- Vérifier que tous les tests passent: `npm run test`
- Vérifier que le linting passe: `npm run lint`
- Vérifier que la compilation fonctionne: `npm run build`
- Exécuter un security audit: `npm audit`
- Valider que les URLs hardcodées sont remplacées (grep search)
- Vérifier la couverture de test: ≥80% pour les services

---

### Phase 2: Architecture & Refactoring + Playwright Setup

#### 9. Implémenter Dependency Injection Container
- **Task ID**: `implement-di-container`
- **Depends On**: `validate-phase1`
- **Assigned To**: `builder-security-backend`
- **Agent Type**: `general-purpose`
- **Parallel**: false

Actions:
- Créer `backend/src/di/container.ts` (simple factory pattern ou tsyringe)
- Enregistrer tous les services: ProjectManager, SessionManager, TaskManager, JsonlReader, DocIndexer, AnthropicClient
- Implémenter la résolution de dépendances (ProjectManager dépend de JsonlReader)
- Créer un middleware pour injecter les services dans `req.container`
- Adapter les routes pour utiliser le container au lieu d'instanciation directe
- Tester que les services sont bien injectés et mockables

#### 10. Migrer vers Async File I/O
- **Task ID**: `migrate-async-io`
- **Depends On**: `validate-phase1`
- **Assigned To**: `builder-security-backend`
- **Agent Type**: `general-purpose`
- **Parallel**: false

Actions:
- Auditer tous les `readFileSync`, `writeFileSync`, `readdirSync`, `statSync` dans les services
- Remplacer par les équivalents async: `readFile`, `writeFile`, `readdir`, `stat` de `fs/promises`
- Adapter les signatures des méthodes pour retourner des Promises
- Mettre à jour les tests correspondants
- Mesurer l'impact de la performance (avant/après)
- Fichiers à migrer: session-manager.ts, project-manager.ts, jsonl-reader.ts, markdown-reader.ts, doc-indexer.ts

#### 11. Unifier Error Handling
- **Task ID**: `unify-error-handling`
- **Depends On**: `validate-phase1`
- **Assigned To**: `builder-security-backend`
- **Agent Type**: `general-purpose`
- **Parallel**: false

Actions:
- Créer `backend/src/utils/async-handler.ts` (wrapper pour routes async qui capture les erreurs)
- Supprimer tous les try/catch locaux des routes
- Adapter les routes pour utiliser `asyncHandler(async (req, res, next) => { ... })`
- Laisser les erreurs remonter au middleware global `errorHandler` via `next(error)`
- Unifier les messages d'erreur et les codes HTTP
- Ajouter du logging structuré pour chaque type d'erreur

#### 12. Connecter TaskManager à la Persistance Réelle
- **Task ID**: `persist-task-manager`
- **Depends On**: `implement-di-container`, `migrate-async-io`
- **Assigned To**: `builder-security-backend`
- **Agent Type**: `general-purpose`
- **Parallel**: false

Actions:
- Créer un adaptateur `backend/src/services/task-repository.ts` qui utilise SQLite (ou fichiers JSON avec lock)
- Migrer les données mock du TaskManager en données persistées
- Implémenter CRUD opérations: create, read, update, delete, list
- Ajouter les migrations/schema initialization
- Tester les opérations CRUD complètes
- Documenter le format de storage

#### 13. Extraire Composants Dupliqués
- **Task ID**: `extract-duplicate-components`
- **Depends On**: `validate-phase1`
- **Assigned To**: `builder-frontend-ui`
- **Agent Type**: `general-purpose`
- **Parallel**: false

Actions:
- Identifier toutes les duplications: CopyButton (3x), StatusBadge (2x), MarkdownRenderer, etc.
- Créer `frontend/components/common/CopyButton.tsx`, `StatusBadge.tsx`, `ExitCodeBadge.tsx`
- Extraire formatTime(), formatDuration() dans `frontend/lib/formatters.ts`
- Remplacer les utilisations dans: chat interfaces, command runner, workflows
- Tester que les composants fonctionnent identiquement dans tous les contextes

#### 14. Setup Playwright E2E Testing
- **Task ID**: `setup-playwright-e2e`
- **Depends On**: `validate-phase1`
- **Assigned To**: `builder-testing`
- **Agent Type**: `general-purpose`
- **Parallel**: true

Actions:
- Installer Playwright: `npm install --save-dev @playwright/test`
- Créer `frontend/playwright.config.ts` avec configuration complète
- Créer structure: `frontend/e2e/fixtures/`, `frontend/e2e/pages/`, `frontend/e2e/utils/`
- Créer Page Object Models pour: ChatPage, DocsPage, DashboardPage, Sidebar
- Créer utilities: scrolling helpers, keyboard shortcuts, theme helpers
- Ajouter scripts npm: `test:e2e`, `test:e2e:ui`, `test:e2e:debug`, `test:e2e:report`
- Configurer GitHub Actions pour exécuter les tests E2E

#### 15. Écrire Tests E2E Critiques (Scrolling & Navigation)
- **Task ID**: `write-e2e-scrolling-tests`
- **Depends On**: `setup-playwright-e2e`
- **Assigned To**: `builder-testing`
- **Agent Type**: `general-purpose`
- **Parallel**: false

Actions:
- Écrire 15 tests de scrolling:
  - Chat: auto-scroll, disable on user scroll, no jitter, smooth scroll
  - Docs: independent scroll panels, no double scrollbars, TOC navigation
  - Logs: auto-scroll to latest, user can scroll up
  - Dashboard: sticky filters remain visible
- Écrire 10 tests de navigation:
  - Sidebar collapse, icons navigate, tab shortcuts work, routes match highlights
- Écrire 6 tests de theme/appearance:
  - Dark mode persistence, FOUC prevention, canvas rendering
- Tous les tests doivent passer avant Phase 3

#### 16. Valider Phase 2
- **Task ID**: `validate-phase2`
- **Depends On**: [implement-di-container, migrate-async-io, unify-error-handling, persist-task-manager, extract-duplicate-components, setup-playwright-e2e, write-e2e-scrolling-tests]
- **Assigned To**: `architect-validator`
- **Agent Type**: `general-purpose`
- **Parallel**: false

Actions:
- Vérifier que tous les tests passent (backend + E2E): `npm run test && npm run test:e2e`
- Vérifier qu'aucun service n'est instancié directement
- Vérifier qu'aucun `readFileSync` n'existe (sauf pour les fichiers config)
- Vérifier que le error handling utilise le middleware global
- Vérifier que les composants ne sont pas dupliqués
- Performance benchmark: latency des routes avant/après async
- Vérifier que tous les tests E2E passent

---

### Phase 3: UI/UX Fixes & Unification

#### 17. Corriger les Problèmes Critiques de Scrolling & UX
- **Task ID**: `fix-critical-ux-issues`
- **Depends On**: `validate-phase2`
- **Assigned To**: `builder-frontend-ui`
- **Agent Type**: `general-purpose`
- **Parallel**: false

Actions - Scrolling & Layout:
- Fixer sidebar responsive: `w-64` conditionnel sur breakpoints, drawer overlay sur mobile
- Corriger DocTree overflow: remplacer `overflow-hidden` par `overflow-auto`
- Fixer docs page height: remplacer `h-[calc(100vh-100px)]` par `h-full` + `flex-1`
- Implémenter virtualisation pour ChatInterface et LogViewer avec `react-virtuoso`
- Ajouter sticky filters à Dashboard avec `sticky top-0 z-10`
- Fixer ScrollArea ref: attacher au bon élément scrollable
- Corriger Chat auto-scroll: `behavior: "instant"` pendant streaming, `"smooth"` après

Actions - Modals & Focus:
- Ajouter focus trap à ConfirmDialog et KeyboardShortcutsHelp
- Ajouter Escape key handler au ConfirmDialog
- Ajouter `role="dialog"`, `aria-modal="true"` aux dialogs custom
- Verrouiller body scroll avec `overflow: hidden` quand modal ouvert
- Ajouter retour du focus au trigger element

Actions - Theme & Appearance:
- Fixer FOUC au chargement: script inline dans `<head>` pour setter le theme avant le paint
- Ajouter support dark mode au Canvas ExecutionGraph
- Fixer double theme toggle buttons: garder un seul (status bar)
- Ajouter dark mode colors à ExecutionGraph et toutes les couleurs hardcodées

Actions - Chat & Input:
- Fixer suggestions dropdown positioning: `absolute bottom-full` au-dessus du champ
- Ajouter navigation clavier sur suggestions (ArrowUp/ArrowDown)
- Ajouter send button loading spinner et "Stop" button pendant streaming
- Fixer collapsed sidebar icons: les rendre cliquables avec `<Link>`

Actions - Documentation:
- Corriger TOC navigation: utiliser `smooth` scroll sur le conteneur `overflow-auto`
- Préserver search query après sélection de résultat
- Utiliser `react-markdown` dans ChatMessage au lieu de parser custom

#### 18. Écrire Tests E2E pour Valider Fixes UX
- **Task ID**: `write-e2e-ux-validation-tests`
- **Depends On**: `fix-critical-ux-issues`
- **Assigned To**: `builder-testing`
- **Agent Type**: `general-purpose`
- **Parallel**: false

Actions:
- Écrire tests pour tous les fixes de scrolling et layout:
  - Sidebar responsive sur mobile, collapse effectif
  - DocTree scroll indépendant, virtualization works
  - Chat smooth scroll pendant streaming (pas de jitter)
  - Logs virtualized, auto-scroll désactivable
  - Sticky filters visible during scroll
- Écrire tests pour modals et focus:
  - Focus trap in modal
  - Escape closes dialog
  - Body scroll locked
- Écrire tests pour theme et appearance:
  - No FOUC on load
  - Dark mode on Canvas
  - Theme persists
- Écrire tests pour chat et input:
  - Suggestions dropdown navigation
  - Collapsed sidebar icons clickable
  - Markdown rendering correct
- Tous les tests doivent passer: `npm run test:e2e`

#### 19. Analyser & Porter Patterns du Projet Observability
- **Task ID**: `analyze-observability-patterns`
- **Depends On**: `fix-critical-ux-issues`
- **Assigned To**: `architect-validator`
- **Agent Type**: `general-purpose`
- **Parallel**: true

Actions:
- Étudier la structure UI/UX du projet Observability
- Identifier les patterns reutilisables: Sidebar, MarkdownRenderer, Canvas charting, useWebSocket, useChartData
- Documenter les recommandations d'intégration
- Créer un rapport: quels éléments adapter, comment, priorité
- Identifier les types à partager: HookEvent, FilterOptions, WebSocketMessage

#### 20. Splitter AppContext Monolithique
- **Task ID**: `split-app-context`
- **Depends On**: `validate-phase2`
- **Assigned To**: `builder-frontend-ui`
- **Agent Type**: `general-purpose`
- **Parallel**: false

Actions:
- Créer `frontend/context/ProjectContext.tsx` (projects, activeProject)
- Créer `frontend/context/SessionContext.tsx` (sessions, activeSession)
- Créer `frontend/context/UIContext.tsx` (sidebarCollapsed, darkMode, expandedSections)
- Créer `frontend/context/ConnectionContext.tsx` (connectionStatus, error)
- Migrer les state correspondants de AppContext vers les nouveaux contextes
- Adapter tous les composants pour utiliser les contextes appropriés
- Tester qu'il n'y a pas de re-renders inutiles

#### 17. Ajouter ErrorBoundary Global
- **Task ID**: `add-error-boundary`
- **Depends On**: `validate-phase2`
- **Assigned To**: `builder-frontend-ui`
- **Agent Type**: `general-purpose`
- **Parallel**: true

Actions:
- Créer `frontend/components/common/ErrorBoundary.tsx` (class component)
- Implémenter `getDerivedStateFromError()` et `componentDidCatch()`
- Ajouter un UI fallback avec bouton "Reload page"
- Wrapper la racine App avec ErrorBoundary global
- Ajouter des ErrorBoundary par route si nécessaire
- Tester avec une erreur intentionnelle

#### 18. Améliorer l'Accessibilité
- **Task ID**: `improve-accessibility`
- **Depends On**: `validate-phase2`
- **Assigned To**: `builder-frontend-ui`
- **Agent Type**: `general-purpose`
- **Parallel**: true

Actions:
- Ajouter un skip-link au top des pages
- Ajouter des `aria-label` explicites sur tous les boutons d'action
- Ajouter `aria-describedby` pour les champs de formulaire
- Vérifier la hiérarchie des heading (h1, h2, h3, ...)
- Ajouter une gestion du focus au clavier (Tab navigation)
- Tester avec des outils d'accessibilité (axe DevTools, Wave)
- Documenter les standards a11y adoptés

#### 19. Unifier MarkdownRenderer
- **Task ID**: `unify-markdown-renderer`
- **Depends On**: `validate-phase2`
- **Assigned To**: `builder-frontend-ui`
- **Agent Type**: `general-purpose`
- **Parallel**: true

Actions:
- Auditer les deux implémentations: custom dans DocumentationPage, react-markdown dans SpecsPage
- Choisir `react-markdown` comme standard (plugin ecosystem)
- Créer `frontend/components/common/MarkdownRenderer.tsx` réutilisable
- Implémenter les customizations (syntax highlighting, table styling, link handling)
- Remplacer les deux implémentations actuelles
- Tester avec différents types de Markdown (code blocks, tables, images)

#### 20. Mettre à Jour React Types
- **Task ID**: `update-react-types`
- **Depends On**: none
- **Assigned To**: `builder-frontend-ui`
- **Agent Type**: `general-purpose`
- **Parallel**: true

Actions:
- Vérifier le package.json: React 19 vs @types/react 18
- Mettre à jour: `@types/react@^19.0.0`, `@types/react-dom@^19.0.0`
- Vérifier la compilation sans erreurs
- Tester que les nouvelles APIs React 19 sont correctement typées

#### 21. Valider Phase 3
- **Task ID**: `validate-phase3`
- **Depends On**: [split-app-context, add-error-boundary, improve-accessibility, unify-markdown-renderer, update-react-types]
- **Assigned To**: `architect-validator`
- **Agent Type**: `general-purpose`
- **Parallel**: false

Actions:
- Vérifier que le context nesting est cohérent
- Vérifier qu'il n'y a pas de re-renders excessifs (React DevTools Profiler)
- Vérifier l'accessibilité avec axe DevTools (score ≥95)
- Vérifier que MarkdownRenderer fonctionne partout
- Vérifier que React types sont corrects (aucune erreur TypeScript)
- Test manuel du UX: navigation, dark mode, responsive

---

### Phase 4: Performance & Production

#### 22. Implémenter Caching du Doc Index
- **Task ID**: `implement-doc-caching`
- **Depends On**: `validate-phase3`
- **Assigned To**: `builder-security-backend`
- **Agent Type**: `general-purpose`
- **Parallel**: false

Actions:
- Implémenter un cache en-memory pour l'index de documents
- Monitorer les timestamps des fichiers markdown
- Invalider le cache si un fichier est modifié
- Benchmarker la performance (latency de search avant/après)
- Documenter la stratégie de caching

#### 23. Ajouter Rate Limiting & Security Headers
- **Task ID**: `add-rate-limiting`
- **Depends On**: `validate-phase3`
- **Assigned To**: `builder-security-backend`
- **Agent Type**: `general-purpose`
- **Parallel**: false

Actions:
- Installer express-rate-limit, helmet
- Configurer rate limiting: 100 req/min par défaut, 10 req/min pour /api/chat (coûteux)
- Ajouter helmet pour les security headers (HSTS, CSP, X-Frame-Options, etc.)
- Documenter les limites et les configurations
- Tester avec des outils (curl, artillery pour load test)

#### 24. Unifier le Logging Backend
- **Task ID**: `unify-backend-logging`
- **Depends On**: `validate-phase3`
- **Assigned To**: `builder-security-backend`
- **Agent Type**: `general-purpose`
- **Parallel**: true

Actions:
- Choisir un logger: winston, pino, ou bunyan
- Créer `backend/src/utils/logger.ts` centralisé
- Remplacer tous les `console.error`, `console.log` par le logger
- Implémenter les niveaux de log (debug, info, warn, error, fatal)
- Ajouter le contexte (request ID, user ID, timestamp) à chaque log
- Configurer la sortie: console (dev), fichiers (prod)

#### 25. Documenter Security Guidelines
- **Task ID**: `document-security`
- **Depends On**: `validate-phase3`
- **Assigned To**: `architect-validator`
- **Agent Type**: `general-purpose`
- **Parallel**: true

Actions:
- Créer `docs/SECURITY.md`: authentication, authorization, data protection, secret management
- Documenter les vulnérabilités corrigées et comment les éviter
- Ajouter des exemples de tests de sécurité
- Documenter les standards de code review pour la sécurité

#### 26. Documenter Testing Strategy
- **Task ID**: `document-testing`
- **Depends On**: `validate-phase3`
- **Assigned To**: `builder-testing`
- **Agent Type**: `general-purpose`
- **Parallel**: true

Actions:
- Créer `docs/TESTING.md`: stratégie de testing, types de tests, coverage targets
- Ajouter des exemples de tests unitaires et d'intégration
- Documenter les outils utilisés (Vitest, @testing-library, etc.)
- Ajouter des guidelines pour CI/CD

#### 27. Documenter Accessibility Standards
- **Task ID**: `document-accessibility`
- **Depends On**: `validate-phase3`
- **Assigned To**: `builder-frontend-ui`
- **Agent Type**: `general-purpose`
- **Parallel**: true

Actions:
- Créer `docs/ACCESSIBILITY.md`: WCAG 2.1 AA standards, checklist
- Ajouter des exemples pour les composants accessibles
- Documenter les outils de test (axe, WAVE, lighthouse)
- Guidelines pour les futurs développeurs

#### 28. Performance Benchmarking & Optimization
- **Task ID**: `performance-benchmarking`
- **Depends On**: `validate-phase3`
- **Assigned To**: `architect-validator`
- **Agent Type**: `general-purpose`
- **Parallel**: false

Actions:
- Mesurer les latencies avant/après async I/O migration
- Mesurer les bundle size du frontend (lightouse)
- Mesurer les memory usage du backend sous charge
- Documenter les résultats dans un rapport
- Identifier les optimisations supplémentaires possibles

#### 29. Production Readiness Validation
- **Task ID**: `production-readiness`
- **Depends On**: [implement-doc-caching, add-rate-limiting, unify-backend-logging, document-security, document-testing, document-accessibility, performance-benchmarking]
- **Assigned To**: `architect-validator`
- **Agent Type**: `general-purpose`
- **Parallel**: false

Actions:
- Exécuter la checklist complète de production readiness
- Vérifier les tests d'intégration end-to-end
- Vérifier la documentation complète
- Vérifier le monitoring et logging en place
- Vérifier la sécurité audit complète
- Valider que le score de qualité est ≥80

---

## Acceptance Criteria

### Phase 1 Completion
- [ ] Toutes les 5 vulnérabilités critiques corrigées et testées
- [ ] Vitest installé et configuré avec CI integration
- [ ] Tests des 4 services backend avec ≥80% coverage
- [ ] Zéro URLs hardcodées dans le frontend
- [ ] TypeScript config corrigées et compilable
- [ ] `npm run test`, `npm run lint`, `npm run build` passent tous

### Phase 2 Completion
- [ ] DI container implémenté et utilisé par tous les services
- [ ] Zéro `readFileSync`/`writeFileSync` dans les services (async only)
- [ ] Error handling unifié via middleware global
- [ ] TaskManager persistant (SQLite ou fichiers)
- [ ] Composants dupliqués extraits et centralisés
- [ ] Tests continuent à passer, couverture ≥80%

### Phase 3 Completion
- [ ] AppContext splitté en 4 contextes séparés
- [ ] ErrorBoundary global + par route implémenté
- [ ] Accessibilité: axe DevTools score ≥95
- [ ] MarkdownRenderer unifié et utilisé partout
- [ ] React types mises à jour (@19)
- [ ] Patterns Observability documentés et adaptés

### Phase 4 Completion
- [ ] Caching d'index de recherche implémenté (+50% perf)
- [ ] Rate limiting + security headers en place
- [ ] Logging backend unifié et structuré
- [ ] Documentation complète: SECURITY.md, TESTING.md, ACCESSIBILITY.md
- [ ] Benchmarks de performance documentés
- [ ] Production readiness checklist validée
- [ ] **Score de qualité global: ≥80/100**

---

## Validation Commands

### Phase 1
```bash
npm run test                               # All tests pass
npm run lint                               # No linting errors
npm run build                              # Build succeeds
npm audit                                  # Security audit clean
grep -r "fetch.*localhost" frontend/       # No hardcoded URLs
grep -r "new RegExp" backend/services/     # ReDoS vulnerability fixed
```

### Phase 2
```bash
grep -r "new ProjectManager\|new SessionManager" backend/src/routes/  # No direct instantiation
grep -r "readFileSync\|writeFileSync" backend/src/services/           # No sync I/O
grep -r "try {" backend/src/routes/ | wc -l                          # Try/catch count reduced
npm run test -- --coverage                                            # Coverage ≥80%
```

### Phase 3
```bash
ls frontend/context/ | grep -E "Project|Session|UI|Connection"        # Contexts exist
grep "ErrorBoundary" frontend/app/layout.tsx                          # ErrorBoundary present
axe https://localhost:3000                                            # Axe score ≥95
npm run lint                                                          # No React type errors
```

### Phase 4
```bash
grep -r "redisCache\|lru-cache" backend/src/services/doc-indexer.ts  # Caching present
grep -r "rate-limit\|helmet" backend/src/server.ts                   # Rate limiting present
ls docs/ | grep -E "SECURITY|TESTING|ACCESSIBILITY"                  # Documentation exists
npm run test -- --coverage                                            # Final coverage report
```

---

## Notes

### Architecture Decisions

1. **Framework**: Conserver Next.js 15 + React 19 (meilleures pratiques modernes)
2. **State Management**: Garder React Context (simple) plutôt que Zustand (overhead pour un petit projet)
3. **Testing**: Vitest au lieu de Jest (meilleur ESM support, config plus simple)
4. **Backend**: Express rest (pas de changement majeur), mais refactoring interne
5. **Database**: SQLite pour commencer (simple, pas de dépendance externe), migration future vers PostgreSQL si scaling

### Dépendances à ajouter

**Backend**:
- `npm install express-rate-limit helmet winston`
- `npm install --save-dev vitest @vitest/ui @testing-library/jest-dom`

**Frontend**:
- `npm install react-markdown`
- `npm install --save-dev @testing-library/react @testing-library/jest-dom vitest`

### Dépendances à mettre à jour

**Frontend**:
- `npm update @types/react @types/react-dom`

### Ressources Externes

- [OWASP Security Guidelines](https://cheatsheetseries.owasp.org/)
- [WCAG 2.1 Accessibility](https://www.w3.org/WAI/WCAG21/quickref/)
- [Vitest Documentation](https://vitest.dev/)
- [React 19 Changelog](https://react.dev/blog/2024/12/19/react-19)
- [shadcn/ui Documentation](https://ui.shadcn.com/)

### Dépendances Inter-Équipes

```
Phase 1 (semaine 1)
  ├─ fix-path-traversal (security-backend, solo)
  ├─ fix-redos-injection (security-backend, solo, parallel)
  ├─ centralize-backend-urls (frontend-ui, solo, parallel)
  ├─ implement-basic-auth (security-backend, solo, parallel)
  ├─ setup-vitest (testing, solo, parallel)
  ├─ test-services-backend (testing, depends on setup-vitest)
  └─ fix-tsconfig-backend (security-backend, solo, parallel)

Phase 2 (semaine 2)
  ├─ implement-di-container (security-backend, depends on phase1)
  ├─ migrate-async-io (security-backend, depends on phase1)
  ├─ unify-error-handling (security-backend, depends on phase1)
  ├─ persist-task-manager (security-backend, depends on DI + async-io)
  └─ extract-duplicate-components (frontend-ui, depends on phase1)

Phase 3 (semaine 3)
  ├─ analyze-observability-patterns (architect, parallel)
  ├─ split-app-context (frontend-ui, depends on phase2)
  ├─ add-error-boundary (frontend-ui, depends on phase2, parallel)
  ├─ improve-accessibility (frontend-ui, depends on phase2, parallel)
  ├─ unify-markdown-renderer (frontend-ui, depends on phase2, parallel)
  └─ update-react-types (frontend-ui, depends on phase2, parallel)

Phase 4 (semaine 4)
  ├─ implement-doc-caching (security-backend, depends on phase3)
  ├─ add-rate-limiting (security-backend, depends on phase3)
  ├─ unify-backend-logging (security-backend, depends on phase3, parallel)
  ├─ document-* (architect + teams, depends on phase3, parallel)
  └─ production-readiness (architect, depends on all)
```

---

## Comparaison UI/UX: Desktop Interface vs Observability System

### Architecture Similarities
- Les deux utilisent shadcn/ui + Tailwind CSS
- Les deux ont un layout sidebar + header + main content
- Les deux utilisent React 19 et TypeScript 5.x
- Les deux ont une barre de navigation principale

### Opportunities for Unification

| Élément | Desktop Interface | Observability | Recommend |
|---------|-------------------|-----------------|-----------|
| **Sidebar** | `Sidebar.tsx` (simple links) | `sidebar.tsx` (collapsible + hierarchical) | Porter le pattern Observability (meilleur UX) |
| **MarkdownRenderer** | Inline dans DocumentationPage | Dupliqué: custom + react-markdown | Unifier sur react-markdown + custom |
| **Chart Rendering** | Pas de charts | Canvas ChartRenderer (30 FPS) | Porter si besoin de réal-time |
| **WebSocket** | Polling (inefficace) | useWebSocket hook mature | Adapter pour Desktop si temps réel |
| **Color System** | CSS classes Tailwind | CSS variables oklch | Upgrade Desktop vers oklch |
| **Accessibility** | 2/10 | Meilleur (Radix primitives) | Améliorer par 3.5x |
| **UI Components** | 9 composants shadcn | 19 composants shadcn | Ajouter les 10 manquants |

### Composants à Extraire en Package Partagé

Si les deux projets évoluent ensemble:

1. `@tac/ui` - Composants shadcn/ui unifiés (19+ composants)
2. `@tac/layout` - Sidebar + Header layout pattern
3. `@tac/types` - Interfaces TypeScript partagées (HookEvent, FilterOptions, etc.)
4. `@tac/hooks` - Custom hooks partagés (useWebSocket, useTheme, etc.)
5. `@tac/markdown` - MarkdownRenderer unifié

Cela permet aux deux projets de partager une base cohérente sans duplication.

---

**Plan créé le 2026-02-21 | Analysé avec Claude Opus | QA Score Target: 80+/100**
