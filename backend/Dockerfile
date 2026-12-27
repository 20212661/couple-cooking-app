FROM node:22-bookworm-slim AS build
WORKDIR /app

# 国内服务器可以换成镜像源，见 deploy/.env.example
ARG NPM_REGISTRY=https://registry.npmjs.org
ARG SQLITE_BINARY_HOST=
ENV npm_config_registry=$NPM_REGISTRY \
    npm_config_better_sqlite3_binary_host=$SQLITE_BINARY_HOST

COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build && npm prune --omit=dev

FROM node:22-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production \
    DB_PATH=/data/app.db

COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY package.json ./

# 数据库和上传的图片都在 /data，需要挂载数据卷
RUN mkdir /data && chown node:node /data
VOLUME /data
USER node

EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --start-interval=1s \
  CMD ["node", "-e", "fetch('http://127.0.0.1:3000/health').then(r => process.exit(r.ok ? 0 : 1), () => process.exit(1))"]
CMD ["node", "dist/server.js"]
