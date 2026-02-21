#!/bin/bash

# Production deployment script
# Builds Docker image and prepares for deployment

set -e

echo "╔════════════════════════════════════════════════════════════╗"
echo "║       Claude Code Desktop Interface - Production Deploy     ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo ""

# Check prerequisites
echo "Checking prerequisites..."

if ! command -v docker &> /dev/null; then
  echo "ERROR: Docker not found"
  echo "Please install Docker from https://www.docker.com"
  exit 1
fi

echo "✓ Docker $(docker --version | awk '{print $3}')"
echo ""

# Check environment
if [ ! -f ".env.local" ]; then
  echo "ERROR: .env.local not found"
  echo "Please copy .env.sample to .env.local and configure"
  exit 1
fi

if ! grep -q "ANTHROPIC_API_KEY=" .env.local; then
  echo "ERROR: ANTHROPIC_API_KEY not configured"
  exit 1
fi

echo "✓ Environment configured"
echo ""

# Get version
VERSION=$(grep '"version"' package.json | head -1 | sed -E 's/.*"([^"]+)".*/\1/')
IMAGE_NAME="${IMAGE_NAME:-claude-code-desktop}"
REGISTRY="${REGISTRY:-}"

if [ -z "$VERSION" ]; then
  VERSION="latest"
fi

# Build Docker image
echo "Building Docker image: $IMAGE_NAME:$VERSION"
echo ""

docker build -t "$IMAGE_NAME:$VERSION" -t "$IMAGE_NAME:latest" .

if [ $? -ne 0 ]; then
  echo "ERROR: Docker build failed"
  exit 1
fi

echo ""
echo "✓ Docker image built successfully"
echo ""

# Show next steps
echo "╔════════════════════════════════════════════════════════════╗"
echo "║                    Build Successful                         ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo ""
echo "Docker image: $IMAGE_NAME:$VERSION"
echo ""
echo "Next steps:"
echo ""
echo "1. Test locally:"
echo "   docker run -p 3000:3000 -p 3001:3001 \\"
echo "     -e ANTHROPIC_API_KEY=sk-ant-... \\"
echo "     -v ~/.claude:/root/.claude:ro \\"
echo "     $IMAGE_NAME:$VERSION"
echo ""
echo "2. Push to registry (if configured):"
echo ""

if [ -n "$REGISTRY" ]; then
  echo "   docker tag $IMAGE_NAME:$VERSION $REGISTRY/$IMAGE_NAME:$VERSION"
  echo "   docker push $REGISTRY/$IMAGE_NAME:$VERSION"
else
  echo "   Set REGISTRY environment variable and run:"
  echo "   export REGISTRY=your-registry"
  echo "   docker tag $IMAGE_NAME:$VERSION \$REGISTRY/$IMAGE_NAME:$VERSION"
  echo "   docker push \$REGISTRY/$IMAGE_NAME:$VERSION"
fi

echo ""
echo "3. Deploy to cloud provider:"
echo "   - Heroku: heroku create && git push heroku main"
echo "   - AWS ECS: aws ecs update-service --cluster default --service claude-code"
echo "   - GCP Cloud Run: gcloud run deploy claude-code --image gcr.io/PROJECT/claude-code"
echo "   - Kubernetes: kubectl apply -f deployment.yaml"
echo ""
echo "See docs/DEPLOYMENT.md for detailed instructions"
echo ""

# Check if we should push
if [ -n "$REGISTRY" ] && command -v git &> /dev/null; then
  echo "Ready to push to registry: $REGISTRY"
  read -p "Push to registry now? (y/n) " -n 1 -r
  echo ""

  if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "Pushing to registry..."
    docker tag "$IMAGE_NAME:$VERSION" "$REGISTRY/$IMAGE_NAME:$VERSION"
    docker push "$REGISTRY/$IMAGE_NAME:$VERSION"
    echo "✓ Image pushed successfully"
  fi
fi

echo ""
echo "Deployment script completed!"
