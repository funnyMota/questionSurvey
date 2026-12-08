# wenjuan

一个基于 Vue 3 的问卷编辑器系统，支持拖拽编辑题型、本地存储问卷、预览、生成在线答题链接与导出 PDF。

## 技术栈

- 前端：Vue 3 + TypeScript + Vite + Pinia + Element Plus + vue-router
- 本地存储：Dexie (IndexedDB)
- 后端服务：Node.js + Express（见 `server/` 目录）
- 鉴权：JWT（jsonwebtoken）+ scrypt 密码哈希
- 数据库：MySQL（mysql2/promise，启动自动建库建表；连接失败时自动降级为内存存储）

## 目录结构

```
├── src/            # 前端源码
│   ├── components/ # 业务组件（题型组件、编辑器组件等）
│   ├── configs/    # 题型默认状态、组件映射等配置
│   ├── db/         # IndexedDB 数据库定义与操作
│   ├── stores/     # Pinia 状态管理
│   ├── types/      # TypeScript 类型定义
│   ├── utils/      # 工具函数与 hooks
│   └── views/      # 页面（首页、编辑器、物料、预览、答题等）
├── server/         # Express 后端服务（server.js，端口 3001）
└── uploads/        # 图片上传目录（由 server 自动创建）
```

## 项目启动

前端和后端需要分别启动。

### 1. 启动后端服务

```sh
cd server
pnpm install
pnpm start
```

服务运行在 `http://localhost:3001`，提供以下接口（统一响应体 `{ code, message, data }`）：

| 方法 | 路径                    | 鉴权           | 说明                                     |
| ---- | ----------------------- | -------------- | ---------------------------------------- |
| POST | `/api/register`         | 公开           | 注册普通用户                             |
| POST | `/api/login`            | 公开           | 登录，返回 JWT                           |
| GET  | `/api/me`               | 登录           | 当前登录用户信息                         |
| POST | `/api/saveQuiz`         | 登录           | 存储在线问卷数据（MySQL UPSERT）         |
| GET  | `/api/getQuiz/:id`      | 公开           | 根据 id 获取问卷内容（答题页使用）       |
| GET  | `/api/quizzes`          | 登录 + 管理员  | 问卷列表，支持 `page` / `pageSize` 分页  |
| POST | `/api/submitAnswers`    | 公开           | 提交答题答案（支持 `/submitAnswers/:id`）|
| GET  | `/api/stats/:quizId`    | 登录 + 管理员  | 答题统计（按题号 + 选项值分组计数）      |
| POST | `/api/upload`           | 公开           | 上传图片，返回可访问的图片地址           |

**数据库配置**：通过环境变量覆盖（默认值见 `server/config.js`）：

| 变量          | 默认值     | 说明                |
| ------------- | ---------- | ------------------- |
| `DB_HOST`     | `localhost`| MySQL 地址          |
| `DB_PORT`     | `3306`     | MySQL 端口          |
| `DB_USER`     | `root`     | 用户名              |
| `DB_PASSWORD` | 空         | 密码（必填）        |
| `DB_NAME`     | `wenjuan`  | 数据库名（自动创建）|
| `JWT_SECRET`  | 开发默认值 | 生产环境务必修改    |

启动时自动创建 `users` / `quizzes` / `answers` 三张表，并预置管理员账号 `admin / admin123`（可用 `ADMIN_USERNAME` / `ADMIN_PASSWORD` 覆盖）。MySQL 连接失败时服务自动降级为内存存储，接口照常可用，方便无数据库环境开发调试。

### 2. 启动前端

```sh
pnpm install
pnpm dev
```

前端开发服务器已将 `/api` 和 `/uploads` 代理到 `http://localhost:3001`（见 `vite.config.ts`），无需额外配置。

## 常用命令

### 类型检查、编译并压缩（生产构建）

```sh
pnpm build
```

### 仅类型检查

```sh
pnpm type-check
```

### Lint

```sh
pnpm lint
```

## 功能说明

- **首页**：问卷列表，支持查看、编辑、删除（数据存于浏览器 IndexedDB）；右上角可登录 / 退出
- **登录 / 注册**：JWT 鉴权，未登录访问编辑器、组件市场、发布预览时自动跳转登录页
- **编辑器**：从左侧题型面板点击添加组件，支持拖拽排序、右侧属性编辑、保存/更新问卷
- **预览**：查看问卷效果，可生成在线答题链接（需登录，依赖后端服务）或导出本地 PDF
- **在线答题**：通过分享的 `/quiz/:id` 链接填写并提交答案（公开访问）
- **数据统计**：管理员可调用 `/api/stats/:quizId` 查看每题各选项的选择分布（SQL 分组聚合）
