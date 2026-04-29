# 微信点餐小程序 - Claude Code 项目指令

## 项目概述

微信点餐小程序，支持用户浏览菜单、加入购物车、下单、查看订单等功能。

## 技术栈

- **前端**: uni-app (Vue 3 + Composition API + TypeScript)
- **后端**: Node.js + Express/Koa（独立后端服务）
- **数据库**: 待定
- **构建工具**: Vite（uni-app 内置）

## 项目结构

```
├── frontend/          # uni-app 小程序前端
│   ├── src/
│   │   ├── pages/     # 页面
│   │   ├── components/# 组件
│   │   ├── api/       # API 请求封装
│   │   ├── stores/    # Pinia 状态管理
│   │   ├── utils/     # 工具函数
│   │   └── static/    # 静态资源
│   └── ...
├── backend/           # 后端服务
│   ├── src/
│   │   ├── routes/    # 路由
│   │   ├── controllers/ # 控制器
│   │   ├── models/    # 数据模型
│   │   ├── middleware/ # 中间件
│   │   └── utils/     # 工具函数
│   └── ...
├── scripts/ralph/     # Ralph 自动编排脚本
└── skills/            # PRD 技能文件
```

## 质量检查命令

### 前端 (frontend/)
```bash
npm run typecheck    # TypeScript 类型检查
npm run lint         # ESLint 检查
npm run build        # 构建验证
```

### 后端 (backend/)
```bash
npm run typecheck    # TypeScript 类型检查
npm run lint         # ESLint 检查
npm test             # 运行测试
```

## 代码规范

- 使用 TypeScript，禁止 `any` 类型（除非有充分注释说明）
- Vue 组件使用 `<script setup lang="ts">` 语法
- API 请求统一通过 `api/` 目录封装，不直接在组件中调用 `uni.request`
- 状态管理使用 Pinia
- 后端遵循 RESTful API 设计
- 提交信息格式: `feat: [Story ID] - [描述]`

## 微信小程序注意事项

- rpx 是小程序专有单位，设计稿以 750rpx 为基准宽度
- 小程序不支持 DOM 操作，不能使用 document/window 对象
- 网络请求必须使用 `uni.request`，且需要配置合法域名
- 页面路由使用 `uni.navigateTo` / `uni.switchTab` 等 API
- 图片使用 `<image>` 标签而非 `<img>`
- 列表渲染使用 `v-for`，必须绑定 `:key`
- 小程序包大小限制：主包 2MB，总包 20MB

## Ralph 自动编排

本项目使用 Ralph 进行自动化开发。工作流程：

1. 编写 `prd.json` 定义用户故事（参考 `prd.json.example`）
2. 运行 `./scripts/ralph/ralph.sh --tool claude` 启动自动循环
3. Ralph 会逐个完成用户故事并提交代码
4. 进度记录在 `progress.txt` 中

## Codebase Patterns

（Ralph 迭代过程中会自动积累模式记录到这里）
