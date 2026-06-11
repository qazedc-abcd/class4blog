# ============================================
# 班级纪念站 - Docker 生产镜像
# 使用 Debian 基础镜像（better-sqlite3 有预编译二进制，无需编译）
# ============================================

FROM node:20-slim

# 安装运行时依赖（git 用于 GitHub 同步）
RUN apt-get update && apt-get install -y --no-install-recommends \
    git openssh-client ca-certificates curl \
    && rm -rf /var/lib/apt/lists/* \
    && ln -sf /usr/share/zoneinfo/Asia/Shanghai /etc/localtime \
    && echo "Asia/Shanghai" > /etc/timezone

WORKDIR /app

# 创建非 root 用户
RUN groupadd -r -g 1001 nodejs && useradd -r -u 1001 -g nodejs nodejs

# 先装依赖（利用 Docker 缓存）
COPY package*.json ./
RUN npm ci --omit=dev

# 复制源代码
COPY src/ ./src/
COPY scripts/ ./scripts/

# 创建必要目录
RUN mkdir -p /app/data /app/content /app/content/posts /app/logs \
             /app/src/public/uploads /app/src/public/uploads/thumbnails \
    && chown -R nodejs:nodejs /app

USER nodejs

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:3000/health || exit 1

ENV NODE_ENV=production
ENV PORT=3000
ENV NODE_OPTIONS="--max-old-space-size=256"

CMD ["node", "src/server.js"]
