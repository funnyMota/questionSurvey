# wenjuan

一个基于 Vue 3 的问卷编辑器系统，支持拖拽编辑题型、本地存储问卷、预览、生成在线答题链接与导出 PDF。

## 技术栈

- 前端：Vue 3 + TypeScript + Vite + Pinia + Element Plus + vue-router
- 本地存储：Dexie (IndexedDB)
- 后端服务：Express（见 `server/` 目录，提供在线问卷与图片上传接口）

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

服务运行在 `http://localhost:3001`，提供以下接口：

| 方法 | 路径                 | 说明                           |
| ---- | -------------------- | ------------------------------ |
| POST | `/api/saveQuiz`      | 存储在线问卷数据（内存中）     |
| GET  | `/api/getQuiz/:id`   | 根据 id 获取问卷内容           |
| POST | `/api/submitAnswers` | 提交答题答案                   |
| POST | `/api/upload`        | 上传图片，返回可访问的图片地址 |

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

- **首页**：问卷列表，支持查看、编辑、删除（数据存于浏览器 IndexedDB）
- **编辑器**：从左侧题型面板点击添加组件，支持拖拽排序、右侧属性编辑、保存/更新问卷
- **预览**：查看问卷效果，可生成在线答题链接（依赖后端服务）或导出本地 PDF
- **在线答题**：通过分享的 `/quiz/:id` 链接填写并提交答案
- **物料面板**：单独预览和配置各题型组件
