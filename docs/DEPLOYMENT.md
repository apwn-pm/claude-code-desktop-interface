# Production Deployment Guide

Complete guide for deploying Claude Code Desktop Interface to production.

## Pre-Deployment Checklist

Before deploying to production, verify:

- [ ] All tests pass locally
- [ ] No TypeScript errors: `npm run lint`
- [ ] No console warnings or errors
- [ ] Performance benchmarks met
- [ ] Docker image builds successfully
- [ ] All environment variables documented
- [ ] Error handling tested end-to-end
- [ ] Logging configured correctly
- [ ] Monitoring/alerting configured
- [ ] Database backups strategy defined
- [ ] Rollback plan prepared
- [ ] Security review completed
- [ ] Accessibility audit passed
- [ ] Load testing completed
- [ ] Documentation is complete

## Docker Deployment

### Build Docker Image

```bash
# Build the Docker image
npm run docker:build

# Or manually
docker build -t claude-code-desktop:latest .
```

### Run Locally with Docker

```bash
# Run the Docker container locally
npm run docker:run

# Or manually
docker run -p 3000:3000 -p 3001:3001 \
  -e ANTHROPIC_API_KEY=sk-ant-... \
  -v ~/.claude:/root/.claude:ro \
  claude-code-desktop:latest
```

### Docker Compose

```bash
# Start services with docker-compose
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down

# Development with hot-reload
docker-compose run dev
```

## Environment Variables

### Production Environment Variables

```bash
# Required: Anthropic API Key
ANTHROPIC_API_KEY=sk-ant-...

# Model selection
ANTHROPIC_MODEL=claude-3-5-sonnet-20241022

# Frontend API URL (for browser requests)
NEXT_PUBLIC_API_URL=https://api.example.com

# Backend configuration
PORT=3001
FRONTEND_URL=https://example.com
NODE_ENV=production
LOG_LEVEL=info

# Claude home directory
CLAUDE_HOME=/home/user/.claude
```

### Setting Environment Variables

**Option 1: Environment file (.env)**
```bash
# Create .env in root directory
ANTHROPIC_API_KEY=sk-ant-...
# Other variables...

# Load on startup
source .env
```

**Option 2: Docker environment**
```bash
docker run -e ANTHROPIC_API_KEY=sk-ant-... \
  -e NODE_ENV=production \
  claude-code-desktop:latest
```

**Option 3: Kubernetes secrets**
```yaml
apiVersion: v1
kind: Secret
metadata:
  name: claude-code-secrets
type: Opaque
stringData:
  ANTHROPIC_API_KEY: sk-ant-...
  NODE_ENV: production
```

## Cloud Deployment Options

### Heroku Deployment

```bash
# Create Heroku app
heroku create claude-code-desktop

# Set environment variables
heroku config:set ANTHROPIC_API_KEY=sk-ant-...
heroku config:set NODE_ENV=production

# Deploy from Git
git push heroku main

# View logs
heroku logs -t
```

### Railway Deployment

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login and deploy
railway login
railway init
railway up

# Set environment variables in dashboard
# ANTHROPIC_API_KEY, NODE_ENV, etc.
```

### Fly.io Deployment

```bash
# Install Fly CLI
curl https://fly.io/install.sh | sh

# Launch app
fly launch

# Set secrets
fly secrets set ANTHROPIC_API_KEY=sk-ant-...

# Deploy
fly deploy
```

### AWS EC2 Deployment

```bash
# Launch EC2 instance (Ubuntu 22.04 LTS)
aws ec2 run-instances --image-id ami-0c55b159cbfafe1f0 \
  --instance-type t3.medium

# SSH into instance
ssh -i key.pem ubuntu@instance-ip

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Clone repository
git clone <repo-url>
cd claude-code-desktop-interface

# Install dependencies
npm install

# Set environment variables
export ANTHROPIC_API_KEY=sk-ant-...

# Build
npm run build

# Start with PM2
npm install -g pm2
pm2 start "npm start" --name "claude-code"
pm2 save

# Enable startup on reboot
pm2 startup
```

### AWS ECS Deployment

```bash
# Build and push Docker image
docker build -t claude-code-desktop:latest .
aws ecr get-login-password --region us-east-1 | \
  docker login --username AWS --password-stdin <account-id>.dkr.ecr.us-east-1.amazonaws.com
docker tag claude-code-desktop:latest \
  <account-id>.dkr.ecr.us-east-1.amazonaws.com/claude-code:latest
docker push <account-id>.dkr.ecr.us-east-1.amazonaws.com/claude-code:latest

# Create task definition
aws ecs register-task-definition \
  --cli-input-json file://task-definition.json

# Create service
aws ecs create-service \
  --cluster default \
  --service-name claude-code \
  --task-definition claude-code:1
```

### GCP Cloud Run Deployment

```bash
# Build and push Docker image
gcloud builds submit --tag gcr.io/PROJECT_ID/claude-code

# Deploy to Cloud Run
gcloud run deploy claude-code \
  --image gcr.io/PROJECT_ID/claude-code \
  --platform managed \
  --region us-central1 \
  --set-env-vars ANTHROPIC_API_KEY=sk-ant-...

# View deployment
gcloud run describe claude-code
```

### DigitalOcean App Platform

```bash
# Create app.yaml
cat > app.yaml << 'EOF'
name: claude-code-desktop
services:
- name: api
  github:
    repo: username/claude-code-desktop-interface
    branch: main
  build_command: npm run build
  run_command: npm start
  http_port: 3001
  envs:
  - key: ANTHROPIC_API_KEY
    scope: RUN_AND_BUILD_TIME
    value: ${ANTHROPIC_API_KEY}
EOF

# Deploy
doctl apps create --spec app.yaml
```

## SSL/TLS Configuration

### Nginx Reverse Proxy with SSL

```nginx
upstream backend {
  server localhost:3001;
}

server {
  listen 80;
  server_name example.com;
  return 301 https://$server_name$request_uri;
}

server {
  listen 443 ssl http2;
  server_name example.com;

  ssl_certificate /etc/letsencrypt/live/example.com/fullchain.pem;
  ssl_certificate_key /etc/letsencrypt/live/example.com/privkey.pem;

  ssl_protocols TLSv1.2 TLSv1.3;
  ssl_ciphers HIGH:!aNULL:!MD5;
  ssl_prefer_server_ciphers on;

  # Frontend
  location / {
    proxy_pass http://localhost:3000;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
  }

  # Backend API
  location /api {
    proxy_pass http://backend;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
  }
}
```

### Let's Encrypt with Certbot

```bash
# Install Certbot
sudo apt-get install certbot python3-certbot-nginx

# Obtain certificate
sudo certbot certonly --standalone -d example.com

# Auto-renewal
sudo systemctl enable certbot.timer
```

## Health Checks

### Backend Health Endpoint

```
GET /health
→ 200 OK { "status": "ok", "timestamp": "..." }
```

### Docker Health Check

```dockerfile
HEALTHCHECK --interval=30s --timeout=10s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3001/health', (r) => {if (r.statusCode !== 200) throw new Error(r.statusCode)})" || exit 1
```

### Kubernetes Liveness Probe

```yaml
livenessProbe:
  httpGet:
    path: /health
    port: 3001
  initialDelaySeconds: 30
  periodSeconds: 10
```

## Monitoring & Logging

### Application Logging

Configure logging to file:
```javascript
const fs = require('fs');
const logStream = fs.createWriteStream('logs/app.log', { flags: 'a' });
app.use((req, res, next) => {
  const log = `${new Date().toISOString()} ${req.method} ${req.path}`;
  logStream.write(log + '\n');
  next();
});
```

### Docker Logs

```bash
# View logs
docker logs -f <container-id>

# Save logs to file
docker logs <container-id> > logs.txt

# Follow new logs only
docker logs -f --tail 100 <container-id>
```

### Kubernetes Logs

```bash
# View pod logs
kubectl logs deployment/claude-code

# Follow logs
kubectl logs -f deployment/claude-code

# Previous crash logs
kubectl logs --previous deployment/claude-code
```

### Log Aggregation

For production, use:
- **ELK Stack** (Elasticsearch, Logstash, Kibana)
- **CloudWatch** (AWS)
- **Stackdriver** (GCP)
- **Datadog** (Third-party)

Example with Winston logger:
```javascript
const winston = require('winston');
const logger = winston.createLogger({
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' })
  ]
});
```

## Performance Optimization

### Frontend Build Optimization

```bash
# Analyze bundle size
npm run build -- --analyze

# Enable compression
npm install compression
// In server.ts
app.use(compression());
```

### Backend Performance

```javascript
// Enable caching
app.use(express.static('public', {
  maxAge: 86400000 // 24 hours
}));

// Connection pooling
const pool = mysql.createPool({
  connectionLimit: 10
});
```

### CDN Configuration

Set S3 + CloudFront for static assets:
```javascript
// Serve from CDN
const cdnUrl = process.env.CDN_URL;
app.get('/public/*', (req, res) => {
  res.redirect(`${cdnUrl}${req.path}`);
});
```

## Database/Storage Backup

### Local File System Backup

```bash
# Daily backup script
#!/bin/bash
BACKUP_DIR=/backups/claude-code
mkdir -p $BACKUP_DIR
tar -czf $BACKUP_DIR/claude-$(date +%Y%m%d).tar.gz ~/.claude/

# Cron job (daily at 2 AM)
0 2 * * * /usr/local/bin/backup.sh
```

### Cloud Storage Backup

```bash
# AWS S3 backup
aws s3 sync ~/.claude/ s3://backups-bucket/claude-code/

# GCP Cloud Storage
gsutil -m cp -r ~/.claude/ gs://backups-bucket/claude-code/

# DigitalOcean Spaces
s3cmd sync ~/.claude/ s3://backup-bucket/claude-code/
```

## Rollback Strategy

### Zero-Downtime Rollback

```bash
# Keep previous version
cp -r /opt/claude-code /opt/claude-code.backup

# Deploy new version
npm run build
npm start

# If issue, revert
rm -rf /opt/claude-code
mv /opt/claude-code.backup /opt/claude-code
systemctl restart claude-code
```

### Database Rollback

```bash
# Snapshot before deployment
docker commit <container-id> claude-code:backup

# If needed, restore
docker run -d --name claude-code-restored claude-code:backup
```

## Scaling Considerations

### Horizontal Scaling

```yaml
# Kubernetes deployment
apiVersion: apps/v1
kind: Deployment
metadata:
  name: claude-code
spec:
  replicas: 3
  selector:
    matchLabels:
      app: claude-code
  template:
    metadata:
      labels:
        app: claude-code
    spec:
      containers:
      - name: claude-code
        image: claude-code:latest
        ports:
        - containerPort: 3001
```

### Load Balancing

```nginx
upstream claude_backend {
  server app1:3001;
  server app2:3001;
  server app3:3001;
}

server {
  listen 80;
  location /api {
    proxy_pass http://claude_backend;
  }
}
```

### Session Persistence

For multiple instances, use Redis:
```javascript
const redis = require('redis');
const session = require('express-session');
const RedisStore = require('connect-redis')(session);
const client = redis.createClient();

app.use(session({
  store: new RedisStore({ client }),
  secret: process.env.SESSION_SECRET
}));
```

## Monitoring & Alerting

### Prometheus Metrics

```javascript
const prometheus = require('prom-client');
const httpHistogram = new prometheus.Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route', 'status']
});

app.get('/metrics', (req, res) => {
  res.set('Content-Type', prometheus.register.contentType);
  res.end(prometheus.register.metrics());
});
```

### Alert Rules

- High error rate (>5% of requests)
- Response time >2s (p95)
- Memory usage >80%
- Disk usage >90%
- Downtime (health check fails)

### Notification Channels

- Email alerts
- Slack notifications
- PagerDuty for on-call
- SMS for critical issues

## Maintenance Windows

### Planned Maintenance

```bash
# Put app in maintenance mode
touch /var/www/MAINTENANCE

# Nginx detects and serves maintenance page
if [ -f /var/www/MAINTENANCE ]; then
  return 503;
fi

# Perform updates
npm run build
npm run migrate

# Remove maintenance mode
rm /var/www/MAINTENANCE
```

### Database Maintenance

```bash
# Vacuum and analyze (PostgreSQL)
VACUUM ANALYZE;

# Optimize tables (MySQL)
OPTIMIZE TABLE table_name;

# Compact logs
db.collection.compact();
```

## Security in Production

### HTTPS/TLS
- Use TLS 1.2 or higher
- Obtain certificate from trusted CA
- Auto-renew certificates

### API Security
- Rate limiting (DDoS protection)
- Input validation and sanitization
- SQL injection prevention
- XSS protection (CSP headers)

### Infrastructure Security
- Firewall rules
- VPC/security groups
- Secrets management
- SSH key rotation

### Secrets Management

Using HashiCorp Vault:
```bash
# Store secret
vault kv put secret/claude-code \
  ANTHROPIC_API_KEY=sk-ant-...

# Retrieve in app
const api_key = await vault.read('secret/claude-code');
```

## Troubleshooting Production Issues

### Memory Leak Detection

```bash
# Generate heap dump
node --inspect=0.0.0.0:9229 dist/server.js

# Analyze with Chrome DevTools
# Visit chrome://inspect
```

### Performance Profiling

```javascript
const profiler = require('v8-profiler-next');
profiler.startProfiling('benchmark');

// ... code to profile ...

const profile = profiler.stopProfiling('benchmark');
profile.export((err, result) => {
  fs.writeFileSync('profile.cpuprofile', result);
});
```

### Database Performance

```sql
-- Identify slow queries
SELECT * FROM slow_log;

-- Index optimization
EXPLAIN ANALYZE SELECT ...;

-- Query optimization
CREATE INDEX idx_sessions_project ON sessions(project_id);
```

## Post-Deployment Validation

After deploying to production:

1. **Verify deployment**
   ```bash
   curl https://api.example.com/health
   ```

2. **Test critical paths**
   - Create new session
   - Send chat message
   - Load documentation
   - View tasks

3. **Monitor metrics**
   - Response times
   - Error rates
   - Resource usage
   - User activity

4. **Check logs**
   - No errors
   - Expected log volume
   - Performance metrics

5. **User testing**
   - Load test
   - Stress test
   - Browser compatibility
   - Mobile responsiveness

## Disaster Recovery

### Backup & Restore

```bash
# Full backup
tar -czf backup-$(date +%Y%m%d).tar.gz \
  /opt/claude-code \
  /etc/claude-code \
  /var/lib/claude-code

# Restore from backup
tar -xzf backup-20240221.tar.gz -C /
systemctl restart claude-code
```

### Incident Response

1. Detect incident (alerts, monitoring)
2. Page on-call engineer
3. Investigate (logs, metrics)
4. Mitigate (rollback, hotfix, scale)
5. Resolve issue
6. Post-mortem analysis
7. Implement fixes
