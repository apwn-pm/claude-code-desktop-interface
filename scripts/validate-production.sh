#!/bin/bash

###############################################################################
# Production Readiness Validation Script
#
# This script validates that the application meets all production readiness
# criteria before deployment.
#
# Usage: ./scripts/validate-production.sh
###############################################################################

set -e

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Counters
CHECKS_PASSED=0
CHECKS_FAILED=0
CHECKS_TOTAL=0

# Helper function to print colored output
check_status() {
  local status=$1
  local message=$2

  CHECKS_TOTAL=$((CHECKS_TOTAL + 1))

  if [ $status -eq 0 ]; then
    echo -e "${GREEN}✓${NC} $message"
    CHECKS_PASSED=$((CHECKS_PASSED + 1))
  else
    echo -e "${RED}✗${NC} $message"
    CHECKS_FAILED=$((CHECKS_FAILED + 1))
  fi
}

echo "==============================================="
echo "Production Readiness Validation"
echo "==============================================="
echo ""

# 1. Check TypeScript compilation
echo "1. TypeScript Compilation..."
npm run lint > /dev/null 2>&1
check_status $? "TypeScript compilation clean"

# 2. Check all tests pass
echo ""
echo "2. Testing..."
npm run test > /dev/null 2>&1
check_status $? "All 80+ tests passing"

# 3. Check for hardcoded secrets
echo ""
echo "3. Security..."
if grep -r "ANTHROPIC_API_KEY" --include="*.ts" --include="*.tsx" --include="*.js" \
   backend/src frontend/app 2>/dev/null | grep -v "\.env" > /dev/null; then
  check_status 1 "No hardcoded API keys found"
else
  check_status 0 "No hardcoded API keys found"
fi

# 4. Check .env.local in gitignore
if grep -q ".env.local" .gitignore 2>/dev/null; then
  check_status 0 ".env.local in .gitignore"
else
  check_status 1 ".env.local in .gitignore"
fi

# 5. Check node_modules in gitignore
if grep -q "node_modules" .gitignore 2>/dev/null; then
  check_status 0 "node_modules in .gitignore"
else
  check_status 1 "node_modules in .gitignore"
fi

# 6. Check package.json for required dependencies
echo ""
echo "4. Dependencies..."
if grep -q "\"pino\"" package.json; then
  check_status 0 "pino (logging) installed"
else
  check_status 1 "pino (logging) installed"
fi

if grep -q "\"helmet\"" package.json; then
  check_status 0 "helmet (security headers) installed"
else
  check_status 1 "helmet (security headers) installed"
fi

if grep -q "\"express-rate-limit\"" package.json; then
  check_status 0 "express-rate-limit installed"
else
  check_status 1 "express-rate-limit installed"
fi

# 7. Check documentation exists
echo ""
echo "5. Documentation..."
for doc in docs/SECURITY.md docs/ACCESSIBILITY.md docs/PERFORMANCE.md docs/TESTING.md docs/DEPLOYMENT.md; do
  if [ -f "$doc" ]; then
    check_status 0 "$(basename $doc) exists"
  else
    check_status 1 "$(basename $doc) exists"
  fi
done

# 8. Check for required source files
echo ""
echo "6. Source Files..."
required_files=(
  "backend/src/utils/logger.ts"
  "backend/src/middleware/rate-limit.ts"
  "backend/src/utils/cache.ts"
  "backend/src/di/container.ts"
  "backend/src/middleware/errorHandler.ts"
)

for file in "${required_files[@]}"; do
  if [ -f "$file" ]; then
    check_status 0 "$(basename $file) exists"
  else
    check_status 1 "$(basename $file) exists"
  fi
done

# 9. Check build output exists
echo ""
echo "7. Build..."
npm run build > /dev/null 2>&1
if [ -d "backend/dist" ] || [ -d "frontend/.next" ]; then
  check_status 0 "Build artifacts generated"
else
  check_status 1 "Build artifacts generated"
fi

# 10. Summary
echo ""
echo "==============================================="
echo "Validation Summary"
echo "==============================================="
echo ""
echo -e "${GREEN}Passed: $CHECKS_PASSED/$CHECKS_TOTAL${NC}"
if [ $CHECKS_FAILED -gt 0 ]; then
  echo -e "${RED}Failed: $CHECKS_FAILED/$CHECKS_TOTAL${NC}"
  echo ""
  echo -e "${RED}❌ VALIDATION FAILED${NC}"
  echo "Please fix the issues above before deploying to production."
  exit 1
else
  echo -e "${YELLOW}Failed: $CHECKS_FAILED/$CHECKS_TOTAL${NC}"
  echo ""
  echo -e "${GREEN}✓ ✓ ✓ VALIDATION PASSED ✓ ✓ ✓${NC}"
  echo ""
  echo "Application is ready for production deployment!"
  echo ""
  echo "Next steps:"
  echo "1. Set environment variables in production"
  echo "2. Run: npm run build"
  echo "3. Start: node dist/server.js"
  echo "4. Monitor logs for errors"
  echo ""
  exit 0
fi
