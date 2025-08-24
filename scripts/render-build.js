const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 Starting Render build process...');

try {
  // 1. Install dependencies with production flag
  console.log('📦 Installing dependencies...');
  execSync('npm ci --production=false', { stdio: 'inherit' });
  console.log('✅ Dependencies installed successfully');

  // 2. Initialize database
  console.log('🗄️ Initializing database...');
  execSync('node scripts/init-database.js', { stdio: 'inherit' });
  console.log('✅ Database initialized successfully');

  // 3. Generate Prisma client
  console.log('🔧 Generating Prisma client...');
  execSync('npx prisma generate', { stdio: 'inherit' });
  console.log('✅ Prisma client generated successfully');

  // 4. Build the application
  console.log('🏗️ Building Next.js application...');
  execSync('NODE_ENV=production npx next build', { 
    stdio: 'inherit',
    env: { ...process.env, NODE_ENV: 'production' }
  });
  console.log('✅ Application built successfully');

  console.log('🎉 Render build process completed successfully!');

} catch (error) {
  console.error('❌ Build process failed:', error.message);
  process.exit(1);
}