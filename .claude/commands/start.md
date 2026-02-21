# Start Multi-Agent Observability System

Start the server and client in the background.

## Instructions

### 1. Check Dependencies

First, check if dependencies are installed:

```bash
ls apps/server/node_modules apps/client/node_modules > /dev/null 2>&1
```

**If dependencies are missing**: Run `/install` to install all required dependencies first.

### 2. Start the System

Run the start script in the background:

```bash
sh scripts/start-system.sh
```

The system will start the server (port 4000) and client (port 5173).

### 3. Confirm Success

Display the status:

```
✅ Multi-Agent Observability System Started!

🖥️  Dashboard: http://localhost:5173
🔌 Server API: http://localhost:4000

To stop: ./scripts/reset-system.sh
To test: just test-event
```