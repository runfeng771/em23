const { execSync } = require('child_process')
const fs = require('fs')
const path = require('path')

console.log('Initializing production database...')

try {
  // Backup current .env file
  if (fs.existsSync('.env')) {
    fs.copyFileSync('.env', '.env.backup')
    console.log('Backed up .env file')
  }

  // Create production .env
  fs.writeFileSync('.env', 'DATABASE_URL="file:./dev.db"\nNODE_ENV=production\n')
  console.log('Created production .env file')

  // Run Prisma db push
  console.log('Running Prisma db push...')
  execSync('npx prisma db push', { stdio: 'inherit' })
  console.log('Database schema pushed successfully')

  // Check if database file was created
  if (fs.existsSync('dev.db')) {
    console.log('✅ Production database created successfully')
    const stats = fs.statSync('dev.db')
    console.log(`Database file size: ${stats.size} bytes`)
  } else {
    console.log('❌ Database file was not created')
  }

  // Restore original .env file
  if (fs.existsSync('.env.backup')) {
    fs.copyFileSync('.env.backup', '.env')
    fs.unlinkSync('.env.backup')
    console.log('Restored original .env file')
  }

} catch (error) {
  console.error('❌ Error initializing production database:', error.message)
  
  // Restore .env file on error
  if (fs.existsSync('.env.backup')) {
    fs.copyFileSync('.env.backup', '.env')
    fs.unlinkSync('.env.backup')
    console.log('Restored original .env file')
  }
  
  process.exit(1)
}