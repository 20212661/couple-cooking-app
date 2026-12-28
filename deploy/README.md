# 上线说明

后端用 Docker 运行在一台服务器上，HTTPS 证书自动申请和续期；小程序在自己的电脑上构建，用微信开发者工具上传。

## 一、先准备好

| 需要什么 | 说明 |
| --- | --- |
| 小程序账号 | 在[微信公众平台](https://mp.weixin.qq.com)注册，在「开发管理」里拿到 AppID 和 AppSecret |
| 一台 Linux 服务器 | 1 核 1G 可以运行；构建时内存不够的话，先加 1G 以上的 swap |
| 一个域名 | 微信要求接口使用 HTTPS 域名，不能用 IP，并且域名要完成 ICP 备案。备案需要时间，建议最先办 |

把域名（例如 `api.example.com`）解析到服务器 IP，并在云服务商的安全组里开放 **80** 和 **443** 端口。

## 二、部署后端

以下命令都在服务器上执行。先按 [Docker 官方文档](https://docs.docker.com/engine/install/)安装 Docker（包含 Compose 插件）。

1. 下载代码：

   ```bash
   git clone https://github.com/20212661/couple-cooking-app.git
   ```

2. 进入部署目录：

   ```bash
   cd couple-cooking-app/deploy
   ```

3. 创建配置文件：

   ```bash
   cp .env.example .env && chmod 600 .env
   ```

4. 生成 `JWT_SECRET` 的值：

   ```bash
   openssl rand -hex 32
   ```

5. 编辑 `.env`，填写 `DOMAIN`、`JWT_SECRET`、`WX_APPID`、`WX_SECRET`。缺少任何一项都不会启动，并会提示缺了哪一项。

6. 构建并启动：

   ```bash
   docker compose up -d --build
   ```

7. 用浏览器打开 `https://你的域名/health`，看到 `{"status":"ok"}` 就成功了。

**国内服务器下载慢或失败**：依赖下载可以改用 `.env` 里的两行镜像源配置；拉取 `node`、`caddy` 镜像失败时，按云服务商的文档给 Docker 配置镜像加速地址。

## 三、配置微信后台

在微信公众平台里：

1. **服务器域名**：把 `https://你的域名` 同时加入 **request 合法域名**和 **uploadFile 合法域名**。少了后一个，图片传不上去。
2. **用户隐私保护指引**：声明收集昵称、头像，以及选中的照片；另外「复制邀请码」会用到剪贴板。没有声明的话，对应功能在正式版里会报错。

后台菜单的名称和位置可能调整，以实际页面为准。

## 四、构建并上传小程序

以下在自己的电脑上执行，需要 Node.js 22 和微信开发者工具。

1. 把 `frontend/src/manifest.json` 里 `mp-weixin` 下的 `appid`（`wx0000000000000000`）换成自己的 AppID。

2. 新建 `frontend/.env.local`，写入一行：

   ```
   VITE_API_BASE_URL=https://你的域名/api
   ```

3. 在 `frontend` 目录安装依赖：

   ```bash
   npm ci
   ```

4. 构建：

   ```bash
   npm run build
   ```

5. 用微信开发者工具导入 `frontend/dist/build/mp-weixin`，确认能登录，然后点「上传」。

6. 在微信公众平台的「版本管理」里把它设为**体验版**，并把另一半加为体验成员。只有你们两个人用的话，用体验版就可以，不一定要提交审核。

### 发布前至少试一次

这些功能依赖微信本身，在浏览器里测不到：

- [ ] 两台手机分别登录，用邀请码绑定
- [ ] 修改头像和昵称
- [ ] 给菜品添加照片
- [ ] 完整走一遍：下单 → 接单 → 买菜 → 做饭 → 完成

## 五、日常维护

以下命令都在服务器的 `deploy` 目录执行。

**备份**。数据库和图片会打包到 `deploy/backups/`，保留最近 14 份，不用停止服务：

```bash
./backup.sh
```

每天凌晨 4 点自动备份：运行 `crontab -e`，加入下面一行，路径换成实际位置：

```
0 4 * * * /root/couple-cooking-app/deploy/backup.sh >> /root/couple-cooking-backup.log 2>&1
```

备份和服务器在同一块硬盘上，建议定期下载一份到别处。

**恢复**。会覆盖当前的数据，需要输入 `yes` 确认：

```bash
./restore.sh backups/备份文件名.tar.gz
```

**更新**。先备份，再拉取代码并重新构建，数据库会自动升级：

```bash
./backup.sh && git pull && docker compose up -d --build
```

**查看日志**：

```bash
docker compose logs -f --tail 100
```

> **不要执行 `docker compose down -v`**。`-v` 会删除数据库和所有图片。只想停止服务，用 `docker compose down`。

## 常见问题

| 现象 | 原因 |
| --- | --- |
| `https://域名/health` 打不开 | 域名没有解析到这台服务器，或 80 / 443 端口没开放。用 `docker compose logs caddy` 查看证书申请的报错 |
| 小程序提示网络错误 | 域名没加入 request 合法域名，或构建时 `VITE_API_BASE_URL` 没写对 |
| 登录提示「微信登录失败」 | AppID 和 AppSecret 不匹配，或 `manifest.json` 里的 AppID 与服务器上的不同。用 `docker compose logs backend` 查看错误码 |
| 图片传不上去 | 域名没加入 uploadFile 合法域名 |
| 所有人都要重新登录 | `JWT_SECRET` 变了。登录状态本身 30 天过期一次，属于正常 |
