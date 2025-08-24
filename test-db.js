const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'file:./dev.db'
    }
  }
})

async function test() {
  try {
    await prisma.$connect()
    console.log('Connected to database')
    
    // Try to create a test record
    const result = await prisma.$queryRaw`SELECT 1`
    console.log('Query result:', result)
    
    await prisma.$disconnect()
    console.log('Disconnected from database')
  } catch (error) {
    console.error('Database error:', error)
  }
}

test()