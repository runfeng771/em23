#!/bin/bash

# Automated Render Deployment Script
# This script helps deploy the email management system to Render

set -e

echo "🚀 Starting automated Render deployment..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if git is initialized
if [ ! -d ".git" ]; then
    echo -e "${RED}❌ Git repository not initialized. Please run 'git init' first.${NC}"
    exit 1
fi

# Check if required files exist
required_files=("package.json" "Dockerfile" "render.yaml" "prisma/schema.prisma")
for file in "${required_files[@]}"; do
    if [ ! -f "$file" ]; then
        echo -e "${RED}❌ Required file $file not found!${NC}"
        exit 1
    fi
done

echo -e "${GREEN}✅ All required files are present${NC}"

# Install dependencies
echo -e "${YELLOW}📦 Installing dependencies...${NC}"
npm ci

# Generate Prisma client
echo -e "${YELLOW}🔧 Generating Prisma client...${NC}"
npx prisma generate

# Build the application
echo -e "${YELLOW}🏗️  Building Next.js application...${NC}"
npm run build

# Run database migration
echo -e "${YELLOW}🗄️  Running database migration...${NC}"
npm run db:push -- --accept-data-loss

# Seed the database with accounts
echo -e "${YELLOW}🌱 Seeding database with email accounts...${NC}"
node scripts/seed-accounts.js

# Run tests
echo -e "${YELLOW}🧪 Running API tests...${NC}"
if node scripts/test-api.js; then
    echo -e "${GREEN}✅ All API tests passed${NC}"
else
    echo -e "${RED}❌ Some API tests failed${NC}"
    exit 1
fi

# Git status check
echo -e "${YELLOW}📋 Checking git status...${NC}"
if [ -n "$(git status --porcelain)" ]; then
    echo -e "${YELLOW}📝 Changes detected, committing...${NC}"
    git add .
    git commit -m "Automated deployment: $(date)"
    echo -e "${GREEN}✅ Changes committed${NC}"
else
    echo -e "${GREEN}✅ No changes to commit${NC}"
fi

# Check if remote is configured
if ! git remote -v | grep -q "origin"; then
    echo -e "${YELLOW}🔗 No remote 'origin' found. Please set up your GitHub remote:${NC}"
    echo "git remote add origin https://github.com/runfeng771/em17.git"
    echo "git push -u origin main"
    exit 1
fi

# Push to remote
echo -e "${YELLOW}📤 Pushing to remote repository...${NC}"
if git push origin main; then
    echo -e "${GREEN}✅ Code pushed to remote successfully${NC}"
else
    echo -e "${RED}❌ Failed to push to remote${NC}"
    exit 1
fi

echo ""
echo -e "${GREEN}🎉 Automated deployment preparation completed!${NC}"
echo ""
echo -e "${YELLOW}📋 Next steps for Render deployment:${NC}"
echo "1. Go to https://render.com"
echo "2. Create a new Web Service"
echo "3. Connect your GitHub repository: runfeng771/em17"
echo "4. Use the following configuration:"
echo "   - Runtime: Docker"
echo "   - Dockerfile: ./Dockerfile"
echo "   - Environment Variables:"
echo "     - NODE_ENV=production"
echo "     - DATABASE_URL=file:./dev.db"
echo "5. Add a disk with:"
echo "   - Name: data"
echo "   - Mount Path: /app"
echo "   - Size: 1GB"
echo ""
echo -e "${GREEN}🚀 Your application will be deployed automatically!${NC}"
echo -e "${YELLOW}📊 After deployment, test your application at:${NC}"
echo "  - Health Check: https://your-service-url.onrender.com/api/health"
echo "  - Accounts: https://your-service-url.onrender.com/api/accounts"
echo ""
echo -e "${GREEN}✨ Happy emailing!${NC}"