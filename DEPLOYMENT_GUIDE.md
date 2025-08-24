# 🚀 Render 部署指南

## 项目概述

这是一个基于 Next.js 的多账号邮件管理系统，支持实时邮件同步、发送和管理。系统使用 Docker 容器化部署，兼容 Render 平台。

## 📋 部署前准备

### 1. 环境要求
- Git 仓库（已推送到 GitHub）
- Render 账户
- Docker 基础知识

### 2. 项目结构
```
├── src/
│   ├── app/                 # Next.js App Router
│   ├── components/ui/       # shadcn/ui 组件
│   └── lib/                # 核心库文件
├── prisma/                 # 数据库架构
├── scripts/                # 部署脚本
├── Dockerfile             # Docker 配置
├── docker-compose.yml     # 本地开发环境
├── render.yaml           # Render 配置
└── package.json          # 项目依赖
```

## 🐳 Docker 配置

### Dockerfile
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npx prisma generate
RUN npm run build
RUN addgroup -g 1001 -S nodejs
RUN adduser -S nextjs -u 1001
USER nextjs
EXPOSE 3000
ENV NODE_ENV=production
CMD ["npm", "start"]
```

### render.yaml
```yaml
services:
  - type: web
    name: email-management-system
    env: docker
    repo: https://github.com/runfeng771/em17
    branch: main
    dockerfilePath: ./Dockerfile
    dockerContext: .
    healthCheck:
      path: /api/health
      interval: 30s
      timeout: 10s
      retries: 3
    envVars:
      - key: NODE_ENV
        value: production
      - key: DATABASE_URL
        value: file:./dev.db
    disk:
      name: data
      mountPath: /app
      sizeGB: 1
```

## 🚀 Render 部署步骤

### 1. 推送代码到 GitHub
```bash
git add .
git commit -m "Ready for Render deployment"
git push origin main
```

### 2. 在 Render 创建新服务
1. 登录 [Render 控制台](https://render.com/)
2. 点击 "New +" 按钮
3. 选择 "Web Service"
4. 连接您的 GitHub 仓库
5. 选择 `runfeng771/em17` 仓库
6. 配置服务设置：
   - **名称**: `email-management-system`
   - **运行时**: Docker
   - **Dockerfile 路径**: `./Dockerfile`
   - **构建命令**: 留空（由 Dockerfile 处理）
   - **启动命令**: 留空（由 Dockerfile 处理）

### 3. 配置环境变量
在 Render 控制台中添加以下环境变量：
```env
NODE_ENV=production
DATABASE_URL=file:./dev.db
```

### 4. 配置持久化存储
1. 在服务设置中，点击 "Disks"
2. 创建新磁盘：
   - **名称**: `data`
   - **挂载路径**: `/app`
   - **大小**: 1GB

### 5. 部署服务
点击 "Create Service" 开始部署。Render 将自动：
- 构建 Docker 镜像
- 启动容器
- 运行健康检查
- 分配公网 URL

## 🧪 部署后测试

### 1. 健康检查
```bash
curl https://your-service-url.onrender.com/api/health
```
预期响应：
```json
{"message":"Good!"}
```

### 2. 账号列表检查
```bash
curl https://your-service-url.onrender.com/api/accounts
```
预期响应：包含 8 个预配置账号的 JSON 数组

### 3. 邮件功能测试
```bash
# 获取最新邮件
curl -X POST https://your-service-url.onrender.com/api/fetch-latest \
  -H "Content-Type: application/json" \
  -d '{"accountId": "ACCOUNT_ID"}'
```

## 🔧 故障排除

### 常见问题

#### 1. 构建失败
**问题**: Docker 构建过程中出现错误
**解决方案**:
- 检查 Dockerfile 语法
- 确保所有依赖都在 package.json 中
- 查看 Render 构建日志

#### 2. 数据库连接失败
**问题**: 无法连接到数据库
**解决方案**:
- 检查 DATABASE_URL 环境变量
- 确保磁盘已正确挂载
- 检查数据库文件权限

#### 3. 邮件服务连接失败
**问题**: 无法连接到邮件服务器
**解决方案**:
- 检查邮件账号配置
- 确认 IMAP/SMTP 服务器地址和端口
- 验证账号密码正确性

#### 4. 内存不足
**问题**: 服务因内存不足而崩溃
**解决方案**:
- 在 Render 控制台增加内存分配
- 优化邮件同步逻辑
- 添加内存监控

### 日志查看
在 Render 控制台中：
1. 进入服务页面
2. 点击 "Logs" 标签
3. 查看实时日志和历史日志

## 📊 监控和维护

### 健康检查
系统提供以下健康检查端点：
- `/api/health` - 基本健康检查
- `/api/accounts` - 账号服务检查
- `/api/debug?accountId=ID` - 邮件服务调试

### 性能监控
- 使用 Render 内置监控
- 监控内存使用情况
- 跟踪响应时间
- 检查错误率

### 备份策略
- 定期备份数据库文件
- 导出重要邮件数据
- 保存账号配置

## 🔒 安全考虑

### 环境变量
- 不要在代码中硬编码敏感信息
- 使用 Render 的环境变量功能
- 定期轮换密码

### 网络安全
- 使用 HTTPS
- 配置适当的 CORS 策略
- 限制 API 访问频率

### 数据保护
- 加密存储邮件账号密码
- 定期清理敏感日志
- 实施访问控制

## 📞 技术支持

如果遇到问题，请：
1. 检查本文档的故障排除部分
2. 查看 Render 官方文档
3. 检查项目 GitHub Issues
4. 联系技术支持

---

## 🎉 部署完成

恭喜！您的邮件管理系统现已成功部署到 Render。系统包含：

- ✅ 8 个预配置的邮件账号
- ✅ 完整的邮件管理功能
- ✅ 实时邮件同步
- ✅ 邮件发送功能
- ✅ 响应式 Web 界面
- ✅ 自动化健康检查

您现在可以通过 Render 提供的 URL 访问您的邮件管理系统！