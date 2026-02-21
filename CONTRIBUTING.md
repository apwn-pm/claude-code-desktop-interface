# Contributing Guide

Welcome! This guide explains how to contribute to Claude Code Desktop Interface.

## Code of Conduct

- Be respectful and inclusive
- Focus on the code, not the person
- Help others learn and improve
- Report bad behavior to maintainers

## Getting Started

1. **Fork the repository**
   ```bash
   gh repo fork username/claude-code-desktop-interface
   ```

2. **Clone your fork**
   ```bash
   git clone https://github.com/YOUR_USERNAME/claude-code-desktop-interface.git
   cd claude-code-desktop-interface
   ```

3. **Create a branch**
   ```bash
   git checkout -b feature/your-feature-name
   # or
   git checkout -b fix/your-bug-fix
   ```

4. **Set up development environment**
   ```bash
   npm install
   cp .env.sample .env.local
   # Add your ANTHROPIC_API_KEY
   npm run dev
   ```

## Development Workflow

### Making Changes

1. **Identify the area to change**
   - Frontend: `frontend/`
   - Backend: `backend/src/`
   - Shared types: `packages/types/`

2. **Write your code**
   - Follow existing patterns
   - Use TypeScript strictly
   - Add comments for complex logic

3. **Test your changes**
   ```bash
   # Run tests
   npm run test

   # Check types
   npm run lint

   # Build to check for errors
   npm run build
   ```

4. **Review your own code**
   - Check for consistency
   - Remove debug code
   - Verify no console.log left
   - Test in browser

### Code Style

**TypeScript**
- Use strict mode
- No implicit `any`
- Full type annotations
- Avoid `any` type

**Naming Conventions**
```typescript
// Variables and functions: camelCase
const userSession = new Session();
function handleSubmit() {}

// Classes and interfaces: PascalCase
class UserSession {}
interface SessionData {}

// Constants: UPPER_SNAKE_CASE
const MAX_SESSIONS = 100;
const API_URL = 'http://localhost:3001';

// Filename: kebab-case or PascalCase for components
// Components: SessionSelector.tsx
// Utils: api-client.ts
```

**Comments**
```typescript
// Single-line comment for simple explanations

/**
 * Multi-line comment for complex functions
 * @param param1 - Description
 * @returns Description of return value
 */
function complexFunction(param1: string): void {
  // Implementation
}

// TODO: Things to fix later
// FIXME: Known issues that need attention
// HACK: Temporary workarounds
```

**Formatting**
- Use Prettier for auto-formatting
- Max line length: 100 characters
- 2-space indentation
- Trailing commas in objects/arrays

### Commit Messages

Follow the conventional commits format:

```
type(scope): description

[optional body]

[optional footer]
```

**Types**
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation only
- `style`: Formatting (no logic change)
- `refactor`: Code reorganization
- `perf`: Performance improvement
- `test`: Adding or updating tests
- `chore`: Build, dependencies, etc.

**Examples**
```
feat(chat): add message export functionality

fix(api): handle streaming timeout correctly

docs(setup): update installation instructions

refactor(dashboard): extract task filter logic

test(workflow): add prompt enhancement tests
```

**Commit Best Practices**
- One logical change per commit
- Write clear, descriptive messages
- Reference issues: "Fixes #123"
- Use present tense: "add feature" not "added feature"

### Pull Request Process

1. **Push your branch**
   ```bash
   git push origin feature/your-feature-name
   ```

2. **Create a Pull Request**
   - Use clear title
   - Fill out PR template
   - Link related issues
   - Add screenshots if UI changes
   - Describe your changes

3. **PR Template**
   ```markdown
   ## Description
   Brief description of changes

   ## Type of Change
   - [ ] Bug fix
   - [ ] New feature
   - [ ] Breaking change
   - [ ] Documentation update

   ## How to Test
   Steps to test the changes

   ## Checklist
   - [ ] Code follows style guidelines
   - [ ] TypeScript compiles without errors
   - [ ] Tests pass
   - [ ] Documentation updated
   - [ ] No console errors
   ```

4. **Address Feedback**
   - Fix any issues reviewers find
   - Add new commits instead of force pushing
   - Mark conversations as resolved

5. **Merge**
   - Wait for approval
   - Squash commits if requested
   - Delete branch after merge

## File Structure

```
frontend/                      # Next.js React app
├── app/                       # Next.js App Router
├── components/                # React components
│   ├── chat/                 # Chat components
│   ├── workflow/             # Workflow components
│   ├── dashboard/            # Dashboard components
│   ├── docs/                 # Documentation components
│   ├── common/               # Shared components
│   └── ui/                   # Base UI components
├── context/                   # React Context
├── hooks/                     # Custom hooks
├── lib/                       # Utility functions
└── styles/                    # CSS files

backend/                       # Express API
├── src/
│   ├── routes/               # API route handlers
│   ├── services/             # Business logic
│   ├── middleware/           # Express middleware
│   ├── types/                # Type definitions
│   └── server.ts             # Entry point
└── dist/                      # Compiled JavaScript

packages/types/                # Shared types
├── src/
│   └── index.ts              # Type exports
└── package.json
```

## Testing

### Unit Tests

```typescript
// Example test file: src/utils.test.ts
import { formatDate } from './utils';

describe('formatDate', () => {
  it('should format date correctly', () => {
    const date = new Date('2024-02-21');
    expect(formatDate(date)).toBe('Feb 21, 2024');
  });

  it('should handle invalid date', () => {
    expect(formatDate(null)).toBe('Invalid date');
  });
});
```

**Run Tests**
```bash
# All tests
npm run test

# Specific workspace
npm run test --workspace=frontend

# Watch mode
npm run test -- --watch

# Coverage
npm run test -- --coverage
```

### Manual Testing

1. **Start dev servers**
   ```bash
   npm run dev
   ```

2. **Test in browser**
   - Navigate to http://localhost:3000
   - Try each feature
   - Check browser console (F12)
   - Test on different browsers

3. **Test API manually**
   ```bash
   # Health check
   curl http://localhost:3001/health

   # Create session
   curl -X POST http://localhost:3001/api/sessions \
     -H "Content-Type: application/json" \
     -d '{"name": "Test"}'
   ```

### Regression Testing

When fixing a bug:
1. Write test that reproduces bug
2. Fix the code
3. Verify test passes
4. Keep test for future protection

## Documentation

### Update Relevant Docs

When changing features:
- Update API.md for API changes
- Update COMPONENTS.md for component changes
- Update FEATURES.md for user-facing changes
- Update README.md if necessary

### Code Comments

```typescript
// Good: Explains why, not what
// Cache sessions in memory for fast lookups
const sessionCache = new Map();

// Bad: Explains what the code does (code is self-explanatory)
// Initialize a map variable
const sessionCache = new Map();
```

### Docstring Format

```typescript
/**
 * Fetches user session from backend
 *
 * @param sessionId - The ID of the session to fetch
 * @param timeout - Maximum wait time in milliseconds
 * @returns Promise resolving to the Session object
 * @throws Error if session not found
 *
 * @example
 * const session = await fetchSession('session-123', 5000);
 */
function fetchSession(sessionId: string, timeout?: number): Promise<Session> {
  // Implementation
}
```

## Performance Considerations

### Frontend
- Use React.memo for expensive components
- Lazy load routes with next/dynamic
- Optimize images
- Tree-shake unused code

### Backend
- Cache frequently accessed data
- Use streaming for large responses
- Implement pagination
- Index database queries

### Bundle Size
```bash
# Analyze bundle
npm run build -- --analyze

# Should be <500KB for frontend
# Should be <200KB for backend
```

## Security Guidelines

### Code Review Checklist
- [ ] No hardcoded secrets
- [ ] No SQL injection vulnerabilities
- [ ] Input validation in place
- [ ] Error messages don't leak info
- [ ] Authentication properly checked
- [ ] CORS configured correctly

### Secrets Management
```typescript
// ✓ Good: Use environment variables
const apiKey = process.env.ANTHROPIC_API_KEY;

// ✗ Bad: Hardcoded secrets
const apiKey = 'sk-ant-xxxxx';

// ✗ Bad: Logged secrets
console.log('API Key:', process.env.ANTHROPIC_API_KEY);
```

### Dependencies
- Keep dependencies up to date
- Run `npm audit` regularly
- Review security advisories
- Pin versions in package.json

## Common Tasks

### Adding a New API Endpoint

1. **Create route handler**
   ```typescript
   // backend/src/routes/myfeature.ts
   import { Router } from 'express';

   export const router = Router();

   router.get('/', (req, res) => {
     // Handle request
   });
   ```

2. **Register in server.ts**
   ```typescript
   import { router } from './routes/myfeature';
   app.use('/api/myfeature', router);
   ```

3. **Create frontend API client**
   ```typescript
   // frontend/lib/api-client.ts
   export async function fetchMyFeature() {
     return fetch('/api/myfeature').then(r => r.json());
   }
   ```

4. **Add tests**
   ```typescript
   // backend/src/routes/myfeature.test.ts
   describe('GET /api/myfeature', () => {
     it('should return data', async () => {
       // Test implementation
     });
   });
   ```

5. **Update documentation**
   - Add endpoint to [API.md](docs/API.md)
   - Include request/response examples
   - Document error cases

### Adding a New Component

1. **Create component file**
   ```typescript
   // frontend/components/MyComponent.tsx
   import React from 'react';

   interface MyComponentProps {
     title: string;
     onClick?: () => void;
   }

   export const MyComponent: React.FC<MyComponentProps> = ({
     title,
     onClick
   }) => {
     return (
       <div onClick={onClick}>{title}</div>
     );
   };
   ```

2. **Add to appropriate folder**
   - Chat components → `components/chat/`
   - Dashboard → `components/dashboard/`
   - etc.

3. **Update index file**
   ```typescript
   // components/index.ts
   export { MyComponent } from './MyComponent';
   ```

4. **Write tests**
   ```typescript
   // MyComponent.test.tsx
   import { render, screen } from '@testing-library/react';
   import { MyComponent } from './MyComponent';

   test('renders title', () => {
     render(<MyComponent title="Test" />);
     expect(screen.getByText('Test')).toBeInTheDocument();
   });
   ```

5. **Update documentation**
   - Add to [COMPONENTS.md](docs/COMPONENTS.md)
   - Include props table
   - Add usage example

### Adding a New Workspace

1. **Create workspace directory**
   ```bash
   mkdir packages/mypackage
   cd packages/mypackage
   npm init -y
   ```

2. **Update root package.json**
   ```json
   {
     "workspaces": [
       "frontend",
       "backend",
       "packages/types",
       "packages/mypackage"
     ]
   }
   ```

3. **Create TypeScript config**
   ```json
   // packages/mypackage/tsconfig.json
   {
     "extends": "../../tsconfig.json",
     "compilerOptions": {
       "outDir": "./dist",
       "rootDir": "./src"
     }
   }
   ```

4. **Add to root scripts**
   ```json
   {
     "scripts": {
       "dev --workspace=mypackage": "tsc -w"
     }
   }
   ```

## Getting Help

- Check documentation first
- Search existing issues
- Ask in discussions
- Join development chat
- Watch how others do it

## Recognition

Contributors will be:
- Added to CONTRIBUTORS.md
- Mentioned in release notes
- Thanked in documentation
- Invited to discussions

## Questions?

If you have questions:
1. Check the docs
2. Look for similar issues
3. Ask in discussions
4. Contact maintainers

## License

By contributing, you agree that your contributions will be licensed under the same license as the project.

Happy contributing!
