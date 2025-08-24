import { db } from './db'

export async function initializeDatabase() {
  try {
    // 检查数据库连接
    await db.$queryRaw`SELECT 1`
    console.log('Database connection successful')
    
    // 尝试查询 EmailAccount 表，如果不存在会抛出错误
    try {
      await db.emailAccount.findFirst()
      console.log('Database tables already exist')
    } catch (error) {
      if (error.code === 'P2021') {
        console.log('Database tables do not exist, creating them...')
        // 表不存在，需要运行 prisma db push
        // 这里我们不能直接运行 prisma 命令，所以需要抛出错误让用户知道
        throw new Error('Database tables do not exist. Please run "prisma db push" to create them.')
      }
      throw error
    }
  } catch (error) {
    console.error('Database initialization failed:', error)
    throw error
  }
}

// 自动初始化数据库的中间件
export async function ensureDatabaseInitialized() {
  try {
    await initializeDatabase()
  } catch (error) {
    console.error('Failed to initialize database:', error)
    // 在生产环境中，我们可能希望继续运行，让用户看到错误页面
    if (process.env.NODE_ENV !== 'production') {
      throw error
    }
  }
}