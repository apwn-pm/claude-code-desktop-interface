# Troubleshooting Guide

Common issues and solutions for Claude Code Desktop Interface.

## Connection & Network Issues

### Cannot Connect to Backend

**Symptoms**: "Error connecting to API" or blank responses

**Causes & Solutions**:

1. **Backend not running**
   ```bash
   # Check if backend is running
   lsof -i :3001

   # If not running, start it
   npm run dev --workspace=backend
   ```

2. **Wrong API URL**
   ```bash
   # Check NEXT_PUBLIC_API_URL
   grep NEXT_PUBLIC_API_URL .env.local

   # Should be http://localhost:3001
   # If not, update and restart frontend
   ```

3. **CORS blocked**
   - Check browser console (F12)
   - Look for CORS errors
   - Backend must have correct FRONTEND_URL set
   ```bash
   FRONTEND_URL=http://localhost:3000
   ```

4. **Port in use**
   ```bash
   # Find process on port 3001
   lsof -i :3001

   # Kill it
   kill -9 <PID>
   ```

5. **Firewall blocking**
   - Check firewall rules
   - Ensure localhost is allowed
   - On macOS: System Preferences → Security & Privacy

### API Key Not Found

**Symptoms**: "ANTHROPIC_API_KEY not found" error

**Solutions**:

1. **File doesn't exist**
   ```bash
   # Verify .env.local exists
   ls -la .env.local

   # If missing, create it
   cp .env.sample .env.local
   ```

2. **Key not set in file**
   ```bash
   # Check file content
   grep ANTHROPIC_API_KEY .env.local

   # If missing or empty
   nano .env.local
   # Add: ANTHROPIC_API_KEY=sk-ant-...
   ```

3. **Not loaded by app**
   ```bash
   # Restart dev server to reload env
   npm run dev --workspace=backend
   ```

4. **Wrong variable name**
   - Must be exactly: `ANTHROPIC_API_KEY`
   - No spaces around equals
   - No quotes needed

5. **Environment not propagated**
   ```bash
   # Source env file explicitly
   source .env.local
   npm run dev
   ```

### Streaming Not Working

**Symptoms**: Messages appear all at once, no real-time effect

**Solutions**:

1. **Check backend logs**
   ```bash
   # Look for stream-related errors
   npm run dev --workspace=backend 2>&1 | grep -i stream
   ```

2. **Browser might be buffering**
   - Hard refresh: Cmd+Shift+R (Mac) or Ctrl+Shift+R (Windows)
   - Clear browser cache
   - Try different browser

3. **Proxy/middleware interfering**
   - Check Nginx or reverse proxy settings
   - Must allow streaming (chunked encoding)

4. **Network timeout**
   - Check for network timeouts
   - Increase timeout limits in nginx:
   ```nginx
   proxy_read_timeout 300s;
   proxy_connect_timeout 75s;
   ```

### Session Data Not Loading

**Symptoms**: Sessions list empty or "No sessions found"

**Solutions**:

1. **Check Claude home directory**
   ```bash
   # Verify .claude directory exists
   ls -la ~/.claude/

   # Should contain projects directory
   ls -la ~/.claude/projects/
   ```

2. **CLAUDE_HOME path wrong**
   ```bash
   # Check setting
   echo $CLAUDE_HOME

   # If wrong, update .env.local
   CLAUDE_HOME=/correct/path
   ```

3. **No projects created**
   - Use Claude Code to create a project
   - That will create the directory structure
   - Refresh page to reload

4. **Permission denied**
   ```bash
   # Check directory permissions
   ls -la ~/.claude/

   # Should be readable
   chmod -R 755 ~/.claude/
   ```

5. **JSONL files corrupted**
   ```bash
   # Check file integrity
   ls -lh ~/.claude/projects/*/

   # Look for unusual file sizes or dates
   file ~/.claude/projects/*/*.jsonl
   ```

## Frontend Issues

### Port Already in Use

**Symptoms**: "Error: listen EADDRINUSE: address already in use :::3000"

**Solutions**:

1. **Find and kill process**
   ```bash
   # Find process on port 3000
   lsof -i :3000

   # Kill it
   kill -9 <PID>

   # Or kill all Node processes
   killall node
   ```

2. **Use different port**
   ```bash
   # Start on different port
   PORT=3002 npm run dev --workspace=frontend

   # Update NEXT_PUBLIC_API_URL accordingly
   ```

3. **Process hung up**
   ```bash
   # Force kill
   pkill -9 node

   # Wait a few seconds
   sleep 5

   # Try again
   npm run dev
   ```

### Dark Mode Not Persisting

**Symptoms**: Theme resets on page refresh

**Solutions**:

1. **Browser localStorage disabled**
   - Check browser settings
   - Allow sites to store data
   - Clear and retry

2. **Storage quota exceeded**
   ```javascript
   // In browser console
   navigator.storage.estimate().then(r => {
     console.log('Usage:', r.usage, 'Quota:', r.quota);
   });
   ```

3. **Private/Incognito mode**
   - localStorage not persistent in private mode
   - Use normal browsing

4. **Clear storage and try again**
   ```javascript
   // In browser console
   localStorage.clear();
   location.reload();
   ```

### Keyboard Shortcuts Not Working

**Symptoms**: Keyboard shortcuts don't trigger commands

**Solutions**:

1. **Browser extensions interfering**
   - Disable extensions
   - Try in incognito mode

2. **Focus not on app**
   - Click in app window first
   - Some shortcuts need focus on specific element

3. **Check keyboard layout**
   - Some shortcuts are US-layout specific
   - Check help menu for your layout

4. **Browser shortcuts conflicting**
   - Cmd+Q might be intercepted by browser
   - Use Ctrl instead on some systems

### Build Failures

**Symptoms**: "npm run build" fails with errors

**Solutions**:

1. **TypeScript errors**
   ```bash
   # Check all TypeScript errors
   npm run lint

   # Fix errors or update types
   ```

2. **Missing dependencies**
   ```bash
   # Reinstall dependencies
   npm install

   # Or specific workspace
   npm install --workspace=frontend
   ```

3. **Node version mismatch**
   ```bash
   # Check Node version
   node --version

   # Should be 20.x or higher
   # Upgrade if needed
   nvm install 20
   nvm use 20
   ```

4. **Cache corruption**
   ```bash
   # Clean and rebuild
   npm run clean
   npm install
   npm run build
   ```

### Module Import Errors

**Symptoms**: "Cannot find module '@claude-code-desktop/types'"

**Solutions**:

1. **Types package not built**
   ```bash
   # Build types workspace
   npm run build --workspace=packages/types
   ```

2. **Dependencies not installed**
   ```bash
   # Reinstall all
   npm install
   ```

3. **Package.json misconfigured**
   - Check workspaces in root package.json
   - Should include "packages/types"

## Backend Issues

### TypeScript Compilation Error

**Symptoms**: Various "error TS2307" or similar

**Solutions**:

1. **Check imports**
   - Verify imported files exist
   - Check spelling of file names (case-sensitive on Linux)
   - Use correct paths

2. **Missing type definitions**
   ```bash
   # Install @types for packages
   npm install --workspace=backend --save-dev @types/missing-package
   ```

3. **tsconfig.json incorrect**
   ```bash
   # Rebuild
   npm run clean
   npm run build --workspace=backend
   ```

### Environment Variables Not Loaded

**Symptoms**: Variables are undefined at runtime

**Solutions**:

1. **File not at project root**
   ```bash
   # .env.local must be in project root
   pwd
   ls .env.local
   ```

2. **dotenv not imported**
   ```typescript
   // At top of server.ts
   import dotenv from 'dotenv';
   dotenv.config();
   ```

3. **Variables not prefixed**
   - Backend variables don't need NEXT_PUBLIC_
   - Frontend variables need NEXT_PUBLIC_ prefix

4. **Restart needed**
   ```bash
   # dev server won't auto-reload env changes
   npm run dev --workspace=backend
   # CTRL+C to stop
   # Then restart
   ```

### Anthropic API Errors

**Symptoms**: "401 Unauthorized" or "Invalid API Key"

**Solutions**:

1. **Invalid API key**
   ```bash
   # Verify key format
   # Should start with sk-ant-
   grep ANTHROPIC_API_KEY .env.local
   ```

2. **API key expired**
   - Check Anthropic console
   - Regenerate key if needed
   - Update .env.local

3. **Rate limit exceeded**
   - Slow down requests
   - Implement backoff strategy
   - Check quota in Anthropic console

4. **Wrong model specified**
   ```bash
   # Check model is valid
   echo $ANTHROPIC_MODEL

   # Should be: claude-3-5-sonnet-20241022
   # Or other valid Claude model
   ```

5. **Network timeout**
   ```bash
   # Increase timeout
   const response = await anthropic.messages.create({
     timeout: 30000 // 30 seconds
   });
   ```

## Data & Storage Issues

### Sessions Not Saving

**Symptoms**: Sessions created but don't persist on reload

**Solutions**:

1. **File system permissions**
   ```bash
   # Check directory writable
   ls -la ~/.claude/projects/

   # Fix permissions
   chmod 755 ~/.claude/
   chmod 755 ~/.claude/projects/
   ```

2. **Disk space full**
   ```bash
   # Check disk usage
   df -h

   # Clean up old sessions if needed
   rm ~/.claude/projects/*/old-session.jsonl
   ```

3. **JSONL write error**
   - Check file size limits
   - Look at backend logs for write errors

### Task Data Inconsistent

**Symptoms**: Task status changes don't stick or show stale data

**Solutions**:

1. **Cache not invalidated**
   ```bash
   # Backend caches tasks in memory
   # Restart backend to refresh
   npm run dev --workspace=backend
   ```

2. **JSONL parsing issue**
   ```bash
   # Check file isn't corrupted
   head -10 ~/.claude/projects/*/session.jsonl

   # Should be valid JSON lines
   ```

3. **Concurrent writes**
   - Multiple instances writing simultaneously
   - Use file locking or queue

## Performance Issues

### App Running Slow

**Symptoms**: Slow responses, laggy UI

**Solutions**:

1. **Too many messages in session**
   - Large sessions load all messages
   - Create new session periodically
   - Implement pagination

2. **Memory leak**
   ```bash
   # Check memory usage
   npm run dev --workspace=backend
   # Watch memory in Activity Monitor

   # Restart if growing unbounded
   ```

3. **Slow disk I/O**
   - Check if disk is bottleneck
   - Consider SSD vs HDD
   - Reduce file size

4. **Browser cache issues**
   ```bash
   # Hard refresh
   Cmd+Shift+R (Mac)
   Ctrl+Shift+R (Windows)
   ```

### High Memory Usage

**Symptoms**: App uses lots of RAM, might crash

**Solutions**:

1. **Large files in memory**
   - Stream responses instead of buffering
   - Process files line-by-line

2. **Memory leak in code**
   ```bash
   # Identify with Node inspector
   node --inspect dist/server.js
   # Visit chrome://inspect
   ```

3. **Too many cached items**
   ```bash
   // Limit cache size
   const MAX_CACHE = 1000;
   if (cache.size > MAX_CACHE) {
     cache.delete(cache.keys().next().value);
   }
   ```

## Logging & Debugging

### Enable Debug Logging

```bash
# Backend debug logs
LOG_LEVEL=debug npm run dev --workspace=backend

# Frontend debug logs
# Open browser console (F12)
# Check Network tab
```

### View Detailed Error Stack

**Browser Console** (F12):
- Click on error message
- Expand details
- Copy full stack trace

**Backend Terminal**:
- Errors printed with full stack trace
- Check for line number references

### Generate Debug Report

```bash
# Collect diagnostic info
cat > debug-report.txt << 'EOF'
# System Info
node --version
npm --version
uname -a

# Environment
echo $ANTHROPIC_API_KEY | head -c 10
echo $CLAUDE_HOME

# Directory Structure
ls -la ~/.claude/projects/ | head -20

# Recent Errors
cat ~/.claude/projects/*/logs | tail -50
EOF

# Share the report
```

## Getting Help

If you can't find a solution:

1. **Check documentation**
   - [SETUP.md](./SETUP.md)
   - [ARCHITECTURE.md](./ARCHITECTURE.md)
   - [API.md](./API.md)

2. **Search existing issues**
   - GitHub issues
   - GitHub discussions

3. **Check logs thoroughly**
   ```bash
   # Frontend: Browser F12 console
   # Backend: Terminal output
   # System: ~/.claude/ directory
   ```

4. **Minimal reproduction**
   - Create smallest case that fails
   - Share code and steps to reproduce
   - Include error messages

5. **Report issue with**
   - Error message (full text)
   - Steps to reproduce
   - System info (node -v, npm -v, OS)
   - Logs (browser console, terminal)
   - Screenshot if applicable

## Quick Fixes Checklist

Common quick fixes to try first:

- [ ] Hard refresh browser (Cmd+Shift+R / Ctrl+Shift+R)
- [ ] Clear browser cache and localStorage
- [ ] Restart dev server
- [ ] Kill all Node processes: `killall node`
- [ ] Check .env.local file exists and has API key
- [ ] Verify ports 3000 and 3001 are free
- [ ] Check ~/.claude/ directory exists
- [ ] Run `npm install` if dependencies changed
- [ ] Run `npm run lint` to catch TypeScript errors
- [ ] Check browser console for errors (F12)
- [ ] Check backend terminal for error messages
- [ ] Try different browser
- [ ] Try incognito/private mode
- [ ] Restart computer if all else fails
