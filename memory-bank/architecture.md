# 架构文档

## 项目结构

```
src/
├── app/                    # Expo Router 页面 (文件路由)
│   ├── _layout.tsx         # 根布局
│   ├── index.tsx           # 首页 /
│   ├── index.css           # Tailwind 指令
│   ├── search.tsx          # 搜索页 /search
│   ├── trash.tsx           # 回收站 /trash
│   ├── settings.tsx        # 设置页 /settings
│   ├── new.tsx             # 新建文档 /new
│   └── document/[id]/     # 动态路由
│       ├── index.tsx       # 文档详情 /document/:id
│       └── edit.tsx        # 编辑文档 /document/:id/edit
├── components/             # UI 组件
│   ├── ui/                 # 基础组件
│   │   ├── Button.tsx      # 按钮 (primary/secondary/danger/ghost)
│   │   ├── Input.tsx        # 输入框
│   │   ├── CategoryChip.tsx # 分类标签
│   │   └── EmptyState.tsx   # 空状态
│   └── document/            # 文档组件
│       └── DocumentCard.tsx # 文档卡片
├── db/                     # SQLite 数据库层
│   ├── index.ts            # 统一导出
│   ├── schema.ts           # 表结构定义
│   ├── database.ts         # 数据库初始化和连接管理
│   └── migrations.ts      # 数据库迁移管理
├── features/               # 业务模块
│   └── document/
│       └── types.ts        # Document 数据模型
├── store/                  # Zustand 状态库
│   ├── documentStore.ts    # 文档状态 (CRUD、搜索、软删除)
│   ├── settingsStore.ts   # 设置状态 (PIN、生物识别、剪贴板)
│   └── uiStore.ts          # UI 状态 (搜索历史、分类筛选)
└── utils/                  # 工具函数
    └── crypto.ts           # 加密/密钥管理
```

---

## 根目录配置文件

### package.json
项目依赖和脚本配置。
- `main: "expo-router/entry"` - expo-router 入口
- 核心依赖：expo, react-native, expo-router, zustand
- 开发依赖：typescript, eslint, prettier, nativewind, tailwindcss

### tsconfig.json
TypeScript 编译器配置。
- `strict: true` 启用严格类型检查
- 路径别名：`@/*` 指向 `src/*`
- 继承 `expo/tsconfig.base`

### app.json
Expo 应用元数据配置。
- `scheme: "rzapp"` - URL scheme
- `experiments.typedRoutes: true` - 启用路由类型
- `plugins: ["expo-router"]` - expo-router 插件

### babel.config.js
Babel 转译配置。
- `babel-preset-expo` - Expo 项目转译
- `nativewind/babel` - Tailwind CSS 处理

### tailwind.config.js
Tailwind CSS 配置。
- `presets: [require('nativewind/preset')]` - NativeWind 预设
- `content: ["./src/**/*.{js,jsx,ts,tsx}"]` - 扫描路径

### eslint.config.js
ESLint v9 flat config。
- 继承 `eslint-config-expo`
- 继承 `eslint-config-prettier`
- 自定义：`@typescript-eslint/no-unused-vars: warn`

### .prettierrc
Prettier 格式化配置。
- `semi: true`, `singleQuote: true`, `trailingComma: "es5"`, `printWidth: 100`

---

## src/app/ 目录（页面路由）

### _layout.tsx
根布局，导入 index.css。
```tsx
export default function RootLayout() {
  return <Stack />;
}
```

### index.tsx
首页（默认占位内容，待实现）。

### search.tsx
搜索页。
- 顶部搜索框，自动聚焦
- 最近搜索历史（来自 uiStore）
- 搜索结果列表
- 使用 `useDocumentStore` 的 `searchDocuments` 方法

### trash.tsx
回收站页。
- 显示已删除文档列表（`documentStore.deletedDocuments`）
- 支持恢复文档（`restoreDocument`）
- 支持永久删除（`permanentDeleteDocument`）
- 支持清空回收站

### settings.tsx
设置页。
- 安全设置：PIN 码开关、生物识别开关、剪贴板自动清除
- PIN 码设置：4-6 位数字，自定义数字键盘
- 数据管理：导出数据、清空数据
- 关于：版本、隐私政策、使用条款

### new.tsx
新建文档页。
- 分类选择器（横向滚动）
- 标题/内容输入框
- 标签输入（添加/移除）
- 使用 `createDocument` 创建文档

### document/[id]/index.tsx
文档详情页。
- 读取 URL 参数 `id`
- 显示分类、标题、内容、标签、时间信息
- 操作：复制内容（expo-clipboard）、分享（Share API）、删除（软删除）
- 访问时自动调用 `markAsUsed` 更新最近使用时间
- 编辑按钮跳转到 edit 页面

### document/[id]/edit.tsx
编辑文档页。
- 预填充现有文档数据
- 支持修改分类、标题、内容、标签
- 保存时调用 `updateDocument`

---

## src/components/ 目录

### ui/Button.tsx
按钮组件。
```tsx
type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'lg';
```
- 支持 `disabled` 和 `loading` 状态
- loading 状态显示 ActivityIndicator

### ui/Input.tsx
输入框组件。
- 支持 `label`、`placeholder`、`value`、`onChangeText`
- 支持 `secureTextEntry` 密码模式
- 支持 `error` 错误状态显示
- 支持 `multiline` 多行输入

### ui/CategoryChip.tsx
分类标签组件。
- 显示分类图标和名称
- `selected` 状态控制样式
- `onPress` 可选（详情页仅展示）

### ui/EmptyState.tsx
空状态组件。
- 自定义图标（emoji）、标题、描述
- 可选操作按钮

### document/DocumentCard.tsx
文档卡片组件。
- 显示分类图标/名称、标题、内容预览（2行）
- 显示标签（前3个）
- 显示相对时间（今天/昨天/几天前/日期）
- 支持 `onPress` 和 `onLongPress`

---

## src/features/document/types.ts

Document 数据模型定义。

```typescript
type DocumentCategory = 'ID_CARD' | 'BANK_CARD' | 'SOCIAL_SECURITY' |
  'DRIVER_LICENSE' | 'CONTRACT' | 'ADDRESS' | 'OTHER';

interface Document {
  id: string;
  title: string;
  content: string;
  category: DocumentCategory;
  tags: string[];
  attachments: Attachment[];
  createdAt: number;
  updatedAt: number;
  lastUsedAt: number | null;
  isDeleted: boolean;  // 软删除标记
}
```

---

## src/utils/ 目录（工具函数）

### utils/crypto.ts
加密与密钥管理工具模块。

```typescript
// 生成随机 256-bit 加密密钥
generateEncryptionKey(): Promise<string>

// SecureStore 密钥生命周期管理
storeKey(keyId: string, key: string): Promise<void>
retrieveKey(keyId: string): Promise<string | null>
deleteKey(keyId: string): Promise<void>
hasKey(keyId: string): Promise<boolean>

// 密码派生密钥（PBKDF2-like）
deriveKeyFromPassword(password: string, salt: string, iterations?: number): Promise<string>

// 生成随机盐值
generateSalt(): Promise<string>
```

**依赖：** `expo-crypto`（随机数、哈希）、`expo-secure-store`（密钥持久化）

**设计要点：**
- `expo-crypto` 暂无原生 PBKDF2，使用 `SHA-256` 迭代 HMAC 近似实现
- SecureStore key 使用前缀 `at_hand_key_` 隔离命名空间
- 不强制要求生物识别认证（由应用层解锁流程控制）

---

## src/store/ 目录

### documentStore.ts
文档状态管理。
```typescript
interface DocumentState {
  documents: Document[];      // 未删除文档
  deletedDocuments: Document[]; // 回收站
  createDocument(input): Promise<Document>;
  getDocument(id): Document | undefined;
  updateDocument(id, updates): Promise<void>;
  softDeleteDocument(id): void;      // 移至回收站
  restoreDocument(id): void;         // 从回收站恢复
  permanentDeleteDocument(id): void; // 彻底删除
  listDocuments(category?): Document[];
  listDeletedDocuments(): Document[];
  searchDocuments(query): Document[];
  markAsUsed(id): void;  // 更新 lastUsedAt
}
```
- `ID` 生成：使用 `Date.now().toString(36) + Math.random().toString(36).substring(2)`
- 搜索支持标题、内容、标签模糊匹配
- 列表按 `lastUsedAt` 降序排序

**注意**：当前为内存存储，重启应用数据丢失。

### settingsStore.ts
设置状态管理。
```typescript
interface Settings {
  pinEnabled: boolean;
  pin: string | undefined;
  biometricEnabled: boolean;
  clipboardAutoClear: boolean;
}
```
- PIN 码：明文存储（待加密）
- 生物识别：待集成 expo-local-authentication
- 剪贴板清除：30 秒自动清除（待集成）

### uiStore.ts
UI 状态管理。
```typescript
interface UIState {
  recentSearches: string[];  // 最多 5 条
  isSearchModalVisible: boolean;
  isGlobalLoading: boolean;
  selectedCategory: string | null;
}
```
- `addRecentSearch`：添加搜索词去重，最多 5 条
- `selectedCategory`：当前选中的分类筛选

---

## src/db/ 目录（SQLite 数据库层）

### db/schema.ts
表结构定义和类型声明。

**表结构：**

| 表名 | 说明 |
|------|------|
| `documents` | 文档主表（id, title, content, category, tags, attachments, created_at, updated_at, last_used_at, is_deleted） |
| `attachments` | 附件元数据表（id, document_id, filename, filepath, mime_type, size） |
| `settings` | 键值对设置存储 |
| `schema_version` | 记录当前数据库版本 |

**索引：**
- `idx_documents_category` - 按分类查询优化
- `idx_documents_is_deleted` - 软删除筛选优化
- `idx_documents_updated_at` - 更新时间排序优化
- `idx_documents_last_used_at` - 最近使用排序优化
- `idx_attachments_document_id` - 附件关联查询优化

### db/database.ts
数据库初始化和连接管理。

```typescript
// 获取数据库单例
getDatabase(): Promise<SQLiteDatabase>

// 初始化数据库（创建表、索引）
initDatabase(): Promise<void>

// 关闭数据库连接
closeDatabase(): Promise<void>

// 事务支持
withTransaction<T>(callback: (db) => Promise<T>): Promise<T>
```

**使用 expo-sqlite 的 `openDatabaseAsync` API，支持异步操作。**

### db/migrations.ts
数据库迁移管理，支持版本升级。

```typescript
// 运行所有待处理迁移
runMigrations(): Promise<void>

// 重置数据库到版本 0（慎用）
resetDatabase(): Promise<void>

// 获取待处理迁移数量
getPendingMigrationCount(currentVersion: number): number
```

**当前只有 v0 → v1 迁移（初始 schema）。**

### db/index.ts
统一导出所有 db 模块的公开 API。

---

## 数据流

```
用户操作 → Component → Store → 内存 (未来: SQLite)
                ↑
                └────────────── Zustand ←────────────┘
```

---

## 架构原则

1. **文件路由** - expo-router 基于文件系统的路由约定
2. **原子化组件** - 小而可组合的 UI 单元
3. **功能模块化** - features/ 目录下按业务域划分
4. **离线优先** - 所有数据本地存储（当前为内存，待持久化）
5. **状态集中** - Zustand 统一状态管理
6. **路径别名** - 使用 `@/` 简化 import

---

## 待实现

- expo-sqlite 数据库持久化（**已配置初始化，Store 尚未集成**）
- AES-256 加密模块
- expo-secure-store 密钥存储（✅ 已完成工具层，待业务层调用）
- expo-local-authentication 生物识别
- expo-clipboard 剪贴板自动清除
- expo-image-picker 附件功能
