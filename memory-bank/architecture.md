# 架构文档

## 项目结构

```
src/
├── app/            # 页面（expo-router 文件路由）
├── components/     # 原子化 UI 组件
├── features/       # 业务模块（证件、文档等）
├── store/          # Zustand 状态库
├── db/             # SQLite 数据库层
├── utils/          # 工具函数（加密、辅助函数）
└── hooks/         # 自定义 Hooks
```

---

## 根目录配置文件

### package.json
项目依赖和脚本配置。
- 定义所有 npm 依赖及版本
- 包含 `main` 字段（expo-router 入口）
- 定义开发脚本：`expo start`、`expo run:ios` 等

### tsconfig.json
TypeScript 编译器配置。
- `strict: true` 启用严格类型检查
- 路径别名配置：`@/*` 指向 `src/*`
- 包含所有 `.ts` 和 `.tsx` 文件

### app.json
Expo 应用元数据配置。
- 应用名称、版本、图标
- 路由 scheme 配置（`at-hand`）
- 平台特定配置（iOS/Android）

### babel.config.js
Babel 转译配置。
- NativeWind 插件配置（后续添加）
- Metro bundler 配置

### expo-env.d.ts
Expo 环境的类型声明文件。
- 为 Expo API 提供类型提示
- 自动生成，无需手动修改

### babel.config.js
Babel 转译配置。
- `babel-preset-expo` 用于 Expo 项目转译
- `nativewind/babel` 插件用于 Tailwind CSS 处理
- NativeWind 运行时依赖此配置

### tailwind.config.js
Tailwind CSS 配置文件。
- `content` 路径：`./src/**/*.{js,jsx,ts,tsx}`
- `presets: [require('nativewind/preset')]` NativeWind 预设
- 所有 UI 组件使用 Tailwind 类名

### nativewind-env.d.ts
NativeWind TypeScript 类型声明文件。
- `/// <reference types="nativewind/types" />`
- 为 Tailwind 类名提供类型提示

### eslint.config.js
ESLint v9 flat config 配置文件。
- 使用 `FlatCompat` 兼容旧版 `.eslintrc` 格式
- 继承 `expo` 和 `prettier` 配置
- 自定义规则：`@typescript-eslint/no-unused-vars: warn`

### .prettierrc
Prettier 代码格式化配置文件。
- `semi: true` - 语句末尾分号
- `singleQuote: true` - 单引号
- `trailingComma: "es5"` - ES5 兼容尾随逗号
- `printWidth: 100` - 行宽 100

### .vscode/settings.json
VS Code 工作区格式化设置。
- `formatOnSave: true` - 保存自动格式化
- `prettier-vscode` 作为默认格式化工具

---

## src/app/ 目录（页面路由）

### _layout.tsx
根布局文件，使用 expo-router 的 Stack 组件配置全局导航结构。
- **作用**：定义应用的整体导航层级和布局框架
- **依赖**：expo-router 的 Stack 组件
- **职责**：
  - 配置屏幕过渡动画
  - 定义全局导航结构
  - 提供根级别的 UI 元素（如状态栏）

### index.tsx
应用首页，承载核心功能界面。
- **作用**：主屏幕入口，显示文档列表、分类筛选、最近使用
- **职责**：
  - 展示最近使用的文档
  - 提供分类横向滚动列表
  - 包含搜索入口和新建按钮

### index.css
Tailwind CSS 指令文件。
- **作用**：导入 NativeWind/Tailwind 样式
- **内容**：`@tailwind base; @tailwind components; @tailwind utilities;`
- **导入方式**：在 `_layout.tsx` 中 `import './index.css'`
- **注意**：NativeWind 使用时直接写 Tailwind 类名，无需手动引入

---

## 未来文件预览（待创建）

### src/components/（UI 组件）

| 文件 | 作用 |
|------|------|
| `ui/Button.tsx` | 按钮组件，支持 primary/secondary/danger/ghost variants |
| `ui/Input.tsx` | 输入框组件，支持密码模式、错误状态 |
| `ui/CategoryChip.tsx` | 分类标签，显示图标和选中状态 |
| `ui/EmptyState.tsx` | 空状态组件，自定义图标和描述 |
| `document/DocumentCard.tsx` | 文档卡片，显示标题、分类、更新时间 |

### src/features/（业务模块）

| 文件 | 作用 |
|------|------|
| `document/types.ts` | Document 数据模型定义 |
| `document/documentRepository.ts` | 文档 CRUD 操作 |
| `id-card/` | 身份证业务模块 |
| `bank-card/` | 银行卡业务模块 |
| `contract/` | 合同业务模块 |

### src/store/（状态管理）

| 文件 | 作用 |
|------|------|
| `documentStore.ts` | 文档状态管理（列表、CRUD） |
| `settingsStore.ts` | 设置状态管理（PIN、生物识别） |
| `uiStore.ts` | UI 状态（弹窗、加载态、搜索历史） |

### src/db/（数据库层）

| 文件 | 作用 |
|------|------|
| `database.ts` | 数据库初始化和连接管理 |
| `schema.ts` | 表结构定义（documents、attachments） |
| `migrations.ts` | 数据库迁移逻辑 |

### src/utils/（工具函数）

| 文件 | 作用 |
|------|------|
| `encryption.ts` | AES-256 加密/解密核心逻辑 |
| `crypto.ts` | 密钥生成、存储、PBKDF2 派生 |
| `clipboard.ts` | 剪贴板操作及自动清除 |

### src/hooks/（自定义 Hooks）

| 文件 | 作用 |
|------|------|
| `useDocument.ts` | 文档操作 Hook |
| `useAuth.ts` | 认证状态 Hook（PIN/生物识别） |
| `useClipboard.ts` | 剪贴板 Hook（带自动清除） |

---

## 架构原则

1. **文件路由** - expo-router 基于文件系统的路由约定
2. **原子化组件** - 小而可组合的 UI 单元，便于复用
3. **功能模块化** - features/ 目录下按业务域划分
4. **离线优先** - 所有数据本地存储，不依赖云端
5. **加密存储** - 数据库内容 AES-256 加密
6. **路径别名** - 使用 `@/` 简化 import 路径

---

## 页面路由映射

| 文件路径 | 路由 | 页面 |
|---------|------|------|
| `src/app/index.tsx` | `/` | 首页 |
| `src/app/search.tsx` | `/search` | 搜索页 |
| `src/app/trash.tsx` | `/trash` | 回收站 |
| `src/app/settings.tsx` | `/settings` | 设置页 |
| `src/app/new.tsx` | `/new` | 新建文档页 |
| `src/app/document/[id].tsx` | `/document/:id` | 文档详情页 |
| `src/app/document/[id]/edit.tsx` | `/document/:id/edit` | 编辑文档页 |

---

## 数据流

```
用户操作 → Component → Hook → Store/Repository → SQLite/SecureStore
                ↑                                    ↓
                └────────────── Zustand ←────────────┘
```
