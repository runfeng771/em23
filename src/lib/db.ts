import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

// 获取数据库 URL，如果没有环境变量则使用默认路径
const getDatabaseUrl = () => {
  if (process.env.DATABASE_URL) {
    return process.env.DATABASE_URL
  }
  
  // 生产环境默认路径
  if (process.env.NODE_ENV === 'production') {
    return 'file:./dev.db'
  }
  
  // 开发环境默认路径
  return 'file:./db/custom.db'
}

export const db =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: ['query'],
    datasources: {
      db: {
        url: getDatabaseUrl()
      }
    }
  })

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = db

// 自动初始化数据库（仅在非生产环境或首次启动时）
if (process.env.NODE_ENV === 'production') {
  // 在生产环境中，我们依赖构建时的 prisma db push
  // 但这里添加一个简单的检查
  db.$connect().then(() => {
    console.log('Database connected successfully')
  }).catch((error) => {
    console.error('Database connection failed:', error)
  })
} else {
  // 在开发环境中，自动连接并记录状态
  db.$connect().then(() => {
    console.log('Database connected successfully')
  }).catch((error) => {
    console.error('Database connection failed:', error)
  })
}