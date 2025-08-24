#!/bin/bash

# Render Deployment Script for Email Management System
# This script automates the deployment process to Render

set -e

echo "🚀 Starting Render deployment process..."

# Check if required files exist
if [ ! -f "package.json" ]; then
    echo "❌ package.json not found!"
    exit 1
fi

if [ ! -f "Dockerfile" ]; then
    echo "❌ Dockerfile not found!"
    exit 1
fi

# Install dependencies
echo "📦 Installing dependencies..."
npm ci

# Generate Prisma client
echo "🔧 Generating Prisma client..."
npx prisma generate

# Build the application
echo "🏗️  Building Next.js application..."
npm run build

# Run database migration
echo "🗄️  Running database migration..."
npm run db:push -- --accept-data-loss

# Seed the database with accounts
echo "🌱 Seeding database with email accounts..."
node scripts/seed-accounts.js

# Run tests if they exist
if [ -f "package.json" ] && jq -e '.scripts.test' package.json > /dev/null 2>&1; then
    echo "🧪 Running tests..."
    npm test
fi

echo "✅ Build process completed successfully!"
echo "🎉 Application is ready for deployment to Render!"

# Instructions for Render deployment
echo ""
echo "📋 Render Deployment Instructions:"
echo "1. Push your code to a Git repository"
echo "2. Connect your repository to Render"
echo "3. Use the following settings:"
echo "   - Runtime: Docker"
echo "   - Build Command: (handled by Dockerfile)"
echo "   - Start Command: (handled by Dockerfile)"
echo "   - Environment Variables:"
echo "     - NODE_ENV=production"
echo "     - DATABASE_URL=file:./dev.db"
echo "4. Deploy your service"
echo ""
echo "🔗 Your application will be available at the Render-provided URL"