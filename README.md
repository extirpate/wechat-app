# 微信回调处理服务

基于 Docker + Node.js + Nginx 的微信公众号/小程序回调处理服务，支持飞书集成。

## 架构说明

```
本地开发环境
    ↓ git push
远程Git仓库
    ↓ git pull
阿里云服务器 (8.134.248.3)
    ├─ Nginx容器 (80/443)
    └─ Node.js容器 (3000)
```

## 功能特性

- ✅ 微信公众号消息接收和回复
- ✅ 微信签名验证
- ✅ 飞书事件回调
- ✅ Docker容器化部署
- ✅ Nginx反向代理
- ✅ 健康检查接口
- 🔲 SSL/HTTPS支持（待域名备案完成）

## 快速开始

### 1. 本地开发

```bash
# 克隆项目
git clone <your-repo-url>
cd wechat-app

# 配置环境变量
cp .env.example .env
# 编辑.env文件，填入微信Token等配置

# 启动服务
docker-compose up -d

# 查看日志
docker-compose logs -f
```

### 2. 服务器部署

```bash
# 登录服务器
ssh root@8.134.248.3

# 克隆项目到/opt目录
cd /opt
git clone <your-repo-url> wechat-app
cd wechat-app

# 配置环境变量
cp .env.example .env
vim .env  # 填入配置

# 启动服务
docker-compose up -d
```

### 3. 验证服务

```bash
# 健康检查
curl http://8.134.248.3/health

# 预期返回
# {"status":"ok","service":"wechat-callback-handler","timestamp":"..."}
```

## 接口说明

### 健康检查

```
GET /health
```

### 微信回调

```
GET /wechat?signature=xxx&timestamp=xxx&nonce=xxx&echostr=xxx
POST /wechat?signature=xxx&timestamp=xxx&nonce=xxx
```

### 飞书回调

```
POST /feishu
```

## 微信配置

1. 登录微信公众平台
2. 进入「开发」-「基本配置」
3. 填写服务器配置：
   - URL: `http://swiflly.cn/wechat`（备案后改为https）
   - Token: 与`.env`中的`WECHAT_TOKEN`一致
   - EncodingAESKey: 随机生成
   - 消息加解密方式: 明文模式（或安全模式）

## 更新部署

### 方式1: 手动更新

```bash
# 服务器上
cd /opt/wechat-app
git pull
docker-compose restart
```

### 方式2: 自动化部署（可选）

配置Git Webhook或GitHub Actions实现自动部署。

## 目录结构

```
wechat-app/
├── app/                    # Node.js应用
│   ├── index.js           # 主程序
│   ├── package.json       # 依赖配置
│   └── Dockerfile         # 应用镜像
├── nginx/                 # Nginx配置
│   └── nginx.conf
├── logs/                  # 日志目录
├── docker-compose.yml     # Docker编排
├── .env.example           # 环境变量示例
├── .gitignore
└── README.md
```

## 常用命令

```bash
# 启动服务
docker-compose up -d

# 停止服务
docker-compose down

# 查看日志
docker-compose logs -f

# 重启服务
docker-compose restart

# 进入容器
docker exec -it wechat-app sh

# 重新构建
docker-compose build --no-cache
```

## 注意事项

1. **域名备案**: 当前域名`swiflly.cn`正在备案中，备案完成后才能使用80/443端口
2. **SSL证书**: 备案完成后配置Let's Encrypt免费证书
3. **微信要求**: 微信公众号必须使用HTTPS
4. **防火墙**: 确保服务器安全组开放80和443端口

## 后续计划

- [ ] 域名备案完成
- [ ] 配置SSL证书
- [ ] 启用HTTPS
- [ ] 完善消息处理逻辑
- [ ] 集成飞书机器人
- [ ] 添加消息持久化
- [ ] 配置CI/CD自动部署

## 技术栈

- Node.js 18
- Express.js
- Nginx (Alpine)
- Docker & Docker Compose
- Git

## 许可证

MIT
