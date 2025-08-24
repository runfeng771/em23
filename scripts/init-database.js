const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');

async function initializeDatabase() {
  console.log('🚀 Initializing database...');
  
  // Use absolute path for database
  const dbPath = path.join(process.cwd(), 'dev.db');
  const databaseUrl = `file:${dbPath}`;
  
  console.log(`📁 Database path: ${dbPath}`);
  console.log(`🔗 Database URL: ${databaseUrl}`);
  
  const prisma = new PrismaClient({
    datasources: {
      db: {
        url: databaseUrl
      }
    }
  });
  
  try {
    await prisma.$connect();
    console.log('✅ Connected to database');
    
    // Check if tables exist
    const tables = await prisma.$queryRaw`SELECT name FROM sqlite_master WHERE type='table'`;
    console.log('📋 Existing tables:', tables.map(t => t.name));
    
    const hasEmailAccount = tables.some(t => t.name === 'EmailAccount');
    const hasEmail = tables.some(t => t.name === 'Email');
    
    if (!hasEmailAccount || !hasEmail) {
      console.log('🔧 Creating database tables...');
      
      // Create tables manually
      const createTablesSQL = `
        CREATE TABLE IF NOT EXISTS "EmailAccount" (
          "id" TEXT NOT NULL PRIMARY KEY,
          "email" TEXT NOT NULL,
          "password" TEXT NOT NULL,
          "imapServer" TEXT NOT NULL,
          "imapPort" INTEGER NOT NULL,
          "smtpServer" TEXT NOT NULL,
          "smtpPort" INTEGER NOT NULL,
          "isActive" BOOLEAN NOT NULL DEFAULT true,
          "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
          "updatedAt" DATETIME NOT NULL
        );
        
        CREATE TABLE IF NOT EXISTS "Email" (
          "id" TEXT NOT NULL PRIMARY KEY,
          "messageId" TEXT,
          "subject" TEXT NOT NULL,
          "from" TEXT NOT NULL,
          "to" TEXT NOT NULL,
          "cc" TEXT,
          "bcc" TEXT,
          "body" TEXT NOT NULL,
          "htmlBody" TEXT,
          "attachments" TEXT,
          "folder" TEXT NOT NULL DEFAULT 'inbox',
          "isRead" BOOLEAN NOT NULL DEFAULT false,
          "isStarred" BOOLEAN NOT NULL DEFAULT false,
          "receivedAt" DATETIME NOT NULL,
          "sentAt" DATETIME,
          "accountId" TEXT NOT NULL,
          "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
          "updatedAt" DATETIME NOT NULL
        );
        
        CREATE UNIQUE INDEX IF NOT EXISTS "EmailAccount_email_key" ON "EmailAccount"("email");
        CREATE INDEX IF NOT EXISTS "Email_accountId_folder_idx" ON "Email"("accountId", "folder");
        CREATE INDEX IF NOT EXISTS "Email_receivedAt_idx" ON "Email"("receivedAt");
        
        -- Add foreign key constraint after tables are created
        -- Note: SQLite doesn't support adding foreign key constraints to existing tables easily
        -- So we'll rely on application-level validation
      `;
      
      // Execute each statement separately to avoid transaction issues
      const statements = createTablesSQL.split(';').filter(s => s.trim() && !s.trim().startsWith('--'));
      
      for (let i = 0; i < statements.length; i++) {
        const statement = statements[i].trim();
        if (statement) {
          console.log(`Executing statement ${i + 1}: ${statement.substring(0, 50)}...`);
          try {
            await prisma.$executeRawUnsafe(statement + ';');
            console.log(`✅ Statement ${i + 1} executed successfully`);
          } catch (error) {
            console.error(`❌ Statement ${i + 1} failed:`, error.message);
            throw error;
          }
        }
      }
      console.log('✅ Database tables created successfully');
      
      // Verify tables were created
      const updatedTables = await prisma.$queryRaw`SELECT name FROM sqlite_master WHERE type='table'`;
      console.log('📋 Updated tables:', updatedTables.map(t => t.name));
      
    } else {
      console.log('✅ Database tables already exist');
    }
    
    // Test database functionality
    try {
      const testAccount = await prisma.emailAccount.create({
        data: {
          email: 'init-test@example.com',
          password: 'test',
          imapServer: 'imap.example.com',
          imapPort: 993,
          smtpServer: 'smtp.example.com',
          smtpPort: 587,
          isActive: true
        }
      });
      console.log('✅ Test account created:', testAccount.id);
      
      // Clean up test account
      await prisma.emailAccount.delete({
        where: { id: testAccount.id }
      });
      console.log('✅ Test account cleaned up');
      
    } catch (error) {
      if (error.code === 'P2002') {
        console.log('✅ Test account already exists (database is working)');
      } else {
        console.error('❌ Database test failed:', error.message);
        throw error;
      }
    }
    
    await prisma.$disconnect();
    console.log('🎉 Database initialization completed successfully');
    
    // Check database file
    if (fs.existsSync(dbPath)) {
      const stats = fs.statSync(dbPath);
      console.log(`📊 Database file size: ${stats.size} bytes`);
    }
    
    return true;
    
  } catch (error) {
    console.error('❌ Database initialization failed:', error.message);
    console.error('Error details:', error);
    
    try {
      await prisma.$disconnect();
    } catch (disconnectError) {
      console.error('Error disconnecting from database:', disconnectError.message);
    }
    
    return false;
  }
}

// Run initialization
initializeDatabase()
  .then(success => {
    if (success) {
      console.log('🎯 Database is ready for use');
      process.exit(0);
    } else {
      console.log('💥 Database initialization failed');
      process.exit(1);
    }
  })
  .catch(error => {
    console.error('💥 Unexpected error:', error);
    process.exit(1);
  });