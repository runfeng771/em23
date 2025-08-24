const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 Starting Render application...');

try {
  // 1. Initialize database
  console.log('🗄️ Initializing database...');
  execSync('node scripts/init-database.js', { stdio: 'inherit' });
  console.log('✅ Database initialized successfully');

  // 2. Start the application
  console.log('🌟 Starting Next.js application...');
  execSync('NODE_ENV=production tsx server.ts', { 
    stdio: 'inherit',
    env: { ...process.env, NODE_ENV: 'production' }
  });

} catch (error) {
  console.error('❌ Application start failed:', error.message);
  process.exit(1);
}