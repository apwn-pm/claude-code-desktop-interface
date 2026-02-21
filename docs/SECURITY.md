# Security Guidelines & Standards

## Overview

This document outlines the security practices, vulnerabilities addressed, and standards for the Claude Code Desktop Interface application.

## Security Vulnerabilities Fixed

### 1. Path Traversal Attack Prevention

**Vulnerability**: Attackers could use `../` sequences to access files outside the intended directory.

**Fix**: Implemented path validation in `backend/src/utils/security.ts`:
```typescript
export function validateFilePath(filePath: string, basePath: string): boolean {
  const normalizedPath = path.normalize(path.join(basePath, filePath));
  return normalizedPath.startsWith(path.normalize(basePath));
}
```

**Usage**: All file operations validate paths before access.

```typescript
// In docs route handler
const validPath = validateFilePath(requestedFile, projectPath);
if (!validPath) {
  return res.status(400).json({ error: "Invalid file path" });
}
```

### 2. Regular Expression Denial of Service (ReDoS)

**Vulnerability**: User input in search queries could cause catastrophic backtracking in regex patterns.

**Fix**: Escape regex special characters before using in patterns:
```typescript
export function escapeRegExp(string: string): string {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Usage in search
const escapedTerm = escapeRegExp(userInput);
const pattern = new RegExp(escapedTerm, 'g'); // Safe from ReDoS
```

### 3. Input Sanitization for XSS Prevention

**Vulnerability**: User-provided search queries could contain malicious scripts.

**Fix**: Sanitize search queries by removing dangerous keywords:
```typescript
export function sanitizeSearchQuery(query: string): string {
  const dangerousKeywords = [
    'script', 'iframe', 'onerror', 'onclick', 'onload',
    'eval', 'expression', 'vbscript', 'data', 'src'
  ];

  let sanitized = query;

  // Remove dangerous keywords FIRST (before special char removal)
  for (const keyword of dangerousKeywords) {
    const pattern = new RegExp(`\\b${keyword}\\b`, "gi");
    sanitized = sanitized.replace(pattern, '');
  }

  // Then remove special characters
  sanitized = sanitized.replace(/[<>\"'`]/g, '');

  return sanitized.trim();
}
```

### 4. Rate Limiting & Abuse Prevention

**Vulnerability**: APIs could be abused through brute force or excessive requests.

**Fix**: Implemented express-rate-limit with per-endpoint configurations:

- **Global**: 100 requests/minute (health checks excluded)
- **Chat API**: 10 requests/minute (expensive Anthropic API calls)
- **Search API**: 50 requests/minute (IO intensive operations)
- **Projects API**: 100 requests/minute

```typescript
// In server.ts middleware chain
app.use(globalLimiter);
app.use("/api/chat", chatLimiter, chatRouter);
app.use("/api/projects", projectsLimiter, projectsRouter);
```

Rate limit violations return HTTP 429 (Too Many Requests) with retry-after headers.

### 5. Security Headers (Helmet)

**Vulnerability**: Missing security headers expose the application to various attacks.

**Fix**: Configured Helmet with:

- **HSTS** (HTTP Strict-Transport-Security): Forces HTTPS with 1-year max age
- **CSP** (Content-Security-Policy): Restricts resource loading to same origin
- **X-Frame-Options**: Prevents clickjacking attacks
- **X-Content-Type-Options**: Prevents MIME-type sniffing

```typescript
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
  hsts: { maxAge: 31536000, includeSubDomains: true },
}));
```

## Authentication & Authorization

### API Key Validation

All requests to protected endpoints require an ANTHROPIC_API_KEY environment variable.

```typescript
// In middleware/auth.ts
export function validateApiKey(req: Request, res: Response, next: NextFunction) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return res.status(500).json({
      error: "Anthropic API Key not configured",
    });
  }
  next();
}
```

**Best Practices**:
- Store API keys in `.env.local` (git-ignored)
- Never commit `.env.local` to version control
- Rotate keys regularly in production
- Use environment-specific keys for dev/staging/production

## Data Protection

### Sensitive Data Handling

1. **Environment Variables**: Never log API keys or secrets
2. **Request/Response Logging**: Avoid logging request bodies containing sensitive data
3. **Error Messages**: Don't expose system paths or internal details in error responses

### File Storage

All user data is stored in `~/.claude/` directory:
- **Projects**: `~/.claude/projects/{projectId}/`
- **Sessions**: `~/.claude/projects/{projectId}/sessions/`
- **Logs**: `~/.claude/projects/{projectId}/logs/`

**Security Considerations**:
- Use file permissions to restrict access (mode 0700 for user directories)
- Validate all file paths to prevent directory traversal
- Implement audit logging for sensitive operations

## Testing Security

### Unit Tests

Security tests are located in `backend/src/__tests__/routes/docs.test.ts` with 21 security test cases:

```bash
npm run test # Runs 80+ tests including security tests
```

**Covered Security Scenarios**:
- Path traversal attacks (`../../../etc/passwd`)
- ReDoS attack patterns (complex regex strings)
- XSS attack payloads (`<script>alert('xss')</script>`)
- SQL injection patterns (if applicable)
- Input validation and sanitization

### Running Security Tests

```bash
# Run all tests
npm run test

# Run only security tests
npm run test -- docs.test.ts

# Run with coverage
npm run test -- --coverage
```

## Code Review Standards

### Security Checklist

Before merging any code, reviewers must verify:

- [ ] No hardcoded secrets or API keys
- [ ] All user input is validated and sanitized
- [ ] File paths are validated with `validateFilePath()`
- [ ] Regex patterns use `escapeRegExp()` for user input
- [ ] All API routes have appropriate rate limiting
- [ ] Error messages don't expose sensitive details
- [ ] Dependencies are up-to-date (run `npm audit`)
- [ ] Security tests are included for new features

### Dependency Management

```bash
# Check for vulnerabilities
npm audit

# Fix vulnerabilities automatically
npm audit fix

# Audit in detail
npm audit --detailed
```

## Production Deployment

### Environment Setup

```bash
# .env.local (production)
NODE_ENV=production
PORT=3001
ANTHROPIC_API_KEY=sk-ant-xxxxx
LOG_LEVEL=info
```

### Security Headers Verification

After deployment, verify security headers:

```bash
curl -i https://your-api.example.com/health
```

Look for:
- `Strict-Transport-Security: max-age=31536000`
- `Content-Security-Policy: default-src 'self'`
- `X-Frame-Options: DENY`
- `X-Content-Type-Options: nosniff`

### Rate Limiting Verification

```bash
# Test rate limiting (should fail after 100 requests)
for i in {1..101}; do curl http://localhost:3001/health; done
```

Should receive HTTP 429 on request #101.

## Logging & Monitoring

### Structured Logging

All logs include context for security investigation:

```typescript
logger.error("Unauthorized access attempt", {
  requestId: req.id,
  path: req.path,
  method: req.method,
  ip: req.ip,
  error: error.message,
});
```

### Log Levels

- **FATAL**: Application shutdown events
- **ERROR**: Security violations, authentication failures
- **WARN**: Rate limit near threshold, deprecated API usage
- **INFO**: Normal operations, security events
- **DEBUG**: Detailed request/response data (dev only)

### Monitoring Alerts

Implement alerts for:
- Multiple failed authentication attempts
- Rate limit violations (429 responses)
- Errors in security validation functions
- Unusual file access patterns

## Best Practices for Developers

### DO ✅

- ✅ Always use `validateFilePath()` before file operations
- ✅ Always use `escapeRegExp()` for user-provided regex patterns
- ✅ Always use `sanitizeSearchQuery()` for search inputs
- ✅ Always validate environment variables on startup
- ✅ Use the centralized Logger for all logging
- ✅ Keep dependencies updated

### DON'T ❌

- ❌ Never hardcode API keys or secrets
- ❌ Never use `eval()` on user input
- ❌ Never disable security headers
- ❌ Never log sensitive data (passwords, keys, tokens)
- ❌ Never skip input validation for "internal" APIs
- ❌ Never commit `.env.local` to version control

## Security Incident Response

If a security vulnerability is discovered:

1. **Immediately**: Stop production deployment
2. **Assess**: Determine if data/systems are compromised
3. **Fix**: Apply security patch with tests
4. **Test**: Run full security test suite
5. **Deploy**: Roll out fix to production with monitoring
6. **Audit**: Review logs for exploitation attempts
7. **Document**: Update security guidelines if needed

## Compliance

This application implements security best practices for:
- OWASP Top 10 2021
- CWE/SANS Top 25
- WCAG 2.1 AA (accessibility)

## Resources

- [OWASP Security Testing Guide](https://owasp.org/www-project-web-security-testing-guide/)
- [Helmet.js Documentation](https://helmetjs.github.io/)
- [Express.js Security Best Practices](https://expressjs.com/en/advanced/best-practices-security.html)
- [Node.js Security Checklist](https://nodejs.org/en/knowledge/file-system/security/introduction/)

## Questions?

Contact the security team or open an issue in the repository.
