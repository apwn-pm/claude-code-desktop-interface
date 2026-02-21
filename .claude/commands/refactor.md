---
description: Complete refactor workflow with planning, worktree isolation, parallel execution, and validation
argument-hint: [scope] [description]
model: haiku
---

# Refactor

Complete end-to-end refactor workflow for major codebase changes. This command orchestrates planning, isolated execution, parallel development, and validation.

## Variables

SCOPE: $1 - The scope of refactor (e.g., "fe-be", "backend", "frontend", "full-stack")
DESCRIPTION: $2 - Brief description of the refactor goals
PROJECT_ROOT: `/Users/adm/Documents/Code/TAC/claude-code-hooks-multi-agent-observability`

## Instructions

Follow this workflow to execute a complete refactor with isolation and orchestration:

### Phase 1: Planning with Team Orchestration

1. **Create detailed plan** with `/plan_w_team`:

```bash
# This creates a comprehensive plan with:
# - Team member assignments (builder-fe, builder-be, validator)
# - Task dependencies (sequential and parallel)
# - Acceptance criteria
# - Validation commands
```

**Orchestration guidance for planner:**
- Use multiple builders for parallel work (fe/be separation)
- Include validator for continuous verification
- Define clear task dependencies to maximize parallelism
- Specify worktree usage for isolation

### Phase 2: Workspace Isolation

2. **Create isolated worktree**:

```bash
# Creates a separate working directory with:
# - Independent .git directory
# - Separate branch (refactor-{scope})
# - Isolated .claude configuration
# - Can run services in parallel with main
```

This allows:
- ✅ Main branch continues working
- ✅ Refactor work isolated
- ✅ Both server/clients can run simultaneously
- ✅ Easy to abandon or merge

### Phase 3: Parallel Execution

3. **Execute plan with team coordination**:

In the worktree, run `/build <plan-path>` which will:

- **Deploy builders in parallel**:
  - builder-fe → Vue/Vite refactor
  - builder-be → Bun/TypeScript refactor
  - Run simultaneously with `run_in_background: true`

- **Coordinate with tasks**:
  - TaskCreate for each major step
  - TaskUpdate to track progress
  - Dependencies ensure correct ordering

- **Continuous validation**:
  - Validator agent runs after each phase
  - Checks types, linting, tests
  - Blocks progression if issues found

### Phase 4: Validation & Integration

4. **Validate the refactor**:

```bash
# Run all validation commands from plan:
- Type checking (tsc --noEmit)
- Linting (ruff, eslint)
- Unit tests
- Integration tests
- Build verification
```

5. **Review and merge**:

```bash
# If all green:
git checkout main
git merge refactor-{scope}

# Clean up worktree:
/remove_worktree_prompt refactor-{scope}
```

## Workflow

Execute these steps in order:

### Step 1: Validate Input

```bash
if [ -z "$SCOPE" ] || [ -z "$DESCRIPTION" ]; then
  echo "❌ Missing required arguments"
  echo "Usage: /refactor <scope> <description>"
  echo "Example: /refactor fe-be 'Modernize architecture with better type safety'"
  exit 1
fi
```

### Step 2: Create Plan

Run `/plan_w_team` with orchestration guidance:

```
Refactor $SCOPE: $DESCRIPTION

Orchestration strategy:
- Create separate builders for frontend and backend work
- Use worktree isolation for safety
- Maximize parallel execution where dependencies allow
- Include validator agent for continuous verification
- Define clear acceptance criteria for each phase
```

Save plan to: `specs/refactor-$SCOPE-$(date +%Y-%m-%d).md`

### Step 3: Create Worktree

Run `/create_worktree_prompt refactor-$SCOPE`

This creates:
- Branch: `refactor-$SCOPE`
- Directory: `../$PROJECT_NAME-refactor-$SCOPE`
- Isolated configuration

### Step 4: Execute in Worktree

In the worktree directory:

```bash
cd ../$PROJECT_NAME-refactor-$SCOPE

# Execute the plan with team coordination
/build specs/refactor-$SCOPE-*.md
```

The `/build` command will:
1. Read the plan
2. Create all tasks with TaskCreate
3. Deploy builders in parallel
4. Monitor with TaskList
5. Run validator after each phase
6. Report completion

### Step 5: Validation

Run all validation commands from the plan's "Validation Commands" section.

### Step 6: Review & Merge

Display merge instructions:

```
✅ Refactor complete in worktree!

To review:
  cd ../$PROJECT_NAME-refactor-$SCOPE
  git diff main

To merge:
  git checkout main
  git merge refactor-$SCOPE

To clean up:
  /remove_worktree_prompt refactor-$SCOPE
```

## Example Usage

```bash
# Full-stack refactor with better architecture
/refactor fe-be "Modernize with strict TypeScript, better component structure, and improved API design"

# Backend-only refactor
/refactor backend "Migrate to bun:sqlite, add connection pooling, improve error handling"

# Frontend-only refactor
/refactor frontend "Upgrade to Vue 3 Composition API, add Pinia state management, improve types"
```

## Benefits of This Approach

- **🔒 Safety**: Worktree isolation protects main branch
- **⚡ Speed**: Parallel builders work simultaneously
- **✅ Quality**: Continuous validation catches issues early
- **📊 Visibility**: Task tracking shows progress
- **🔄 Reversible**: Easy to abandon or iterate
- **🎯 Organized**: Clear plan → execution → validation flow

## Team Orchestration Details

The `/build` command will orchestrate:

1. **Team Lead (you)** - Coordinates, monitors, validates
2. **Builder-FE** - Frontend refactor work
3. **Builder-BE** - Backend refactor work
4. **Validator** - Continuous verification

Communication via:
- TaskList - Shared visibility
- TaskUpdate - Status changes
- SendMessage - Direct communication when needed

## Recovery

If something goes wrong:

```bash
# Worktree is isolated - main is safe
cd $PROJECT_ROOT  # Back to main
/remove_worktree_prompt refactor-$SCOPE  # Clean up

# Or keep iterating in worktree
cd ../$PROJECT_NAME-refactor-$SCOPE
# Fix issues and continue
```

## Report

After completion:

```
✅ Refactor Workflow Complete

Scope: $SCOPE
Plan: specs/refactor-$SCOPE-*.md
Worktree: ../$PROJECT_NAME-refactor-$SCOPE
Branch: refactor-$SCOPE

Tasks Completed:
- [List from TaskList]

Validation Status:
- [Results from validation commands]

Next Steps:
1. Review changes: git diff main
2. Test thoroughly in worktree
3. Merge when ready: git merge refactor-$SCOPE
4. Clean up: /remove_worktree_prompt refactor-$SCOPE
```
