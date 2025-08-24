# Render 部署指南

## 部署前准备

### 1. 环境变量配置
在 Render 的环境变量设置中添加以下变量：

```bash
NODE_ENV=production
```

注意：`DATABASE_URL` 是可选的，如果不设置会自动使用 `file:./dev.db`

### 2. 构建配置
在 Render 服务的设置中配置：

- **构建命令**: `npm install`
- **启动命令**: `npm start`
- **Node.js 版本**: 18.x 或 20.x

## 部署流程

### 1. 自动数据库初始化
项目已经配置了自动数据库初始化：

- **构建时**: 自动运行 `node scripts/init-database.js` 和 `prisma generate`
- **启动时**: 再次运行数据库初始化确保数据库表存在
- **数据库位置**: `./dev.db` (项目根目录)

### 2. 数据库初始化脚本
项目包含专门的数据库初始化脚本 `scripts/init-database.js`，它会：

1. **检查数据库连接**: 确保可以连接到数据库
2. **检查表是否存在**: 验证 `EmailAccount` 和 `Email` 表是否存在
3. **创建表结构**: 如果表不存在，手动创建表和索引
4. **测试功能**: 创建测试记录验证数据库功能
5. **清理测试数据**: 删除测试记录，保持数据库干净

### 3. 数据库文件位置
- **生产环境**: `./dev.db` (项目根目录)
- **开发环境**: `./db/custom.db`

### 4. 首次部署
首次部署时，系统会自动：
1. 运行数据库初始化脚本
2. 创建数据库表结构
3. 生成 Prisma 客户端
4. 启动应用服务

## 故障排除

### 1. 数据库表不存在错误
如果遇到 `table does not exist` 错误：

```bash
# 本地测试
node scripts/init-database.js

# 或者重新构建
npm run build
```

### 2. 权限问题
确保 Render 服务有写入权限：
- 数据库文件会在项目根目录创建
- 确保 `/app` 目录有写入权限

### 3. 内存不足
如果遇到内存问题：
- 升级到更高的 Render 实例类型
- 或者优化数据库查询

## 监控和日志

### 1. 查看日志
```bash
# Render 日志
# 在 Render 控制台中查看实时日志
```

### 2. 数据库查询日志
项目已启用 Prisma 查询日志，可以在日志中看到：
- 数据库连接状态
- SQL 查询语句
- 错误信息

### 3. 数据库初始化日志
初始化脚本会输出详细日志：
- 🚀 初始化开始
- 📁 数据库路径
- ✅ 连接状态
- 🔧 表创建过程
- 🎯 完成状态

## 性能优化

### 1. 数据库连接池
Prisma 自动管理连接池，无需额外配置。

### 2. 缓存策略
- 邮件数据使用内存缓存
- 避免频繁的数据库查询

### 3. 资源使用
- 使用 SQLite 轻量级数据库
- 适合中小规模应用

## 备份和恢复

### 1. 数据库备份
定期备份 `dev.db` 文件：
```bash
# 在 Render 实例中
cp /app/dev.db /app/dev.db.backup
```

### 2. 数据恢复
```bash
# 恢复数据库
cp /app/dev.db.backup /app/dev.db
```

## 扩展性

### 1. 水平扩展
当前使用 SQLite，适合单实例部署。
如需多实例部署，建议迁移到 PostgreSQL。

### 2. 数据库迁移
如需迁移到 PostgreSQL：
1. 修改 `prisma/schema.prisma` 中的 provider
2. 更新 `DATABASE_URL` 环境变量
3. 修改初始化脚本以支持 PostgreSQL

## 安全考虑

### 1. 环境变量
- 不要在代码中硬编码敏感信息
- 使用 Render 的环境变量功能

### 2. 数据库安全
- SQLite 文件权限设置为仅应用可访问
- 定期备份数据

### 3. 邮件账户安全
- 邮件密码加密存储
- 使用 HTTPS 连接

## 常见问题

### Q: 部署后数据库表不存在怎么办？
A: 这是正常的，首次部署会自动创建表结构。如果失败，检查日志并手动运行初始化脚本。

### Q: 如何查看数据库文件？
A: 通过 Render 的 SSH 功能连接到实例，查看 `/app/dev.db` 文件。

### Q: 邮件获取速度慢怎么办？
A: 这是正常的，IMAP 协议本身较慢。可以：
- 减少获取的邮件数量
- 优化搜索策略
- 使用缓存机制

### Q: 如何重启应用？
A: 在 Render 控制台中重启服务，或者通过 SSH 运行：
```bash
npm restart
```

### Q: 数据库初始化失败怎么办？
A: 检查日志中的错误信息，常见问题包括：
- 磁盘空间不足
- 权限问题
- SQLite 版本兼容性

## 技术细节

### 数据库初始化脚本工作原理

```javascript
// 1. 连接数据库
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: `file:${dbPath}`
    }
  }
})

// 2. 检查现有表
const tables = await prisma.$queryRaw`SELECT name FROM sqlite_master WHERE type='table'`

// 3. 创建表（如果不存在）
await prisma.$executeRawUnsafe(CREATE_TABLE_SQL)

// 4. 验证功能
const testAccount = await prisma.emailAccount.create({...})
```

### 表结构设计

```sql
-- EmailAccount 表
CREATE TABLE "EmailAccount" (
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

-- Email 表
CREATE TABLE "Email" (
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
```

## 联系支持

如果遇到部署问题，请提供：
1. 错误日志
2. 部署配置
3. 环境变量设置
4. 数据库状态

可以通过 Render 的支持渠道获取帮助。