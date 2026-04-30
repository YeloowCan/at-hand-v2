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
├── theme/                  # 主题配置
│   ├── colors.ts           # Material Design 颜色 token 定义
│   └── index.ts            # 主题模块导出
├── db/                     # SQLite 数据库层
│   ├── index.ts            # 统一导出
│   ├── schema.ts           # 表结构定义
│   ├── database.ts         # 数据库初始化和连接管理
│   └── migrations.ts      # 数据库迁移管理
├── features/               # 业务模块
│   └── document/
│       ├── types.ts        # Document 数据模型
│       └── documentRepository.ts  # 文档 Repository（SQLite + 加密）
├── store/                  # Zustand 状态库
│   ├── documentStore.ts    # 文档状态 (CRUD、搜索、软删除)
│   ├── settingsStore.ts   # 设置状态 (PIN、生物识别、剪贴板)
│   └── uiStore.ts          # UI 状态 (搜索历史、分类筛选)
└── utils/                  # 工具函数
    ├── crypto.ts           # 密钥生成/存储（expo-crypto + expo-secure-store）
    └── encryption.ts       # AES-256-CBC 加密/解密（crypto-js）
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
- `jsxImportSource: 'nativewind'` - NativeWind JSX 转译

### tailwind.config.js
Tailwind CSS 配置（Material Design 浅色主题）。
- `presets: [require('nativewind/preset')]` - NativeWind 预设
- `content: ["./src/**/*.{js,jsx,ts,tsx}"]` - 扫描路径
- **颜色系统**：Material Design token（primary: #0056d2, background: #f8f9fa, surface-container 层级等）
- **注意**：使用 Tailwind v3 硬编码颜色值，而非 CSS 变量

### metro.config.js
Metro bundler 配置。
- `withNativeWind` - NativeWind Metro 集成
- `input: "./global.css"` - 指定 Tailwind 输入文件
- `wasm` 资源扩展名支持

### global.css
Tailwind CSS 指令文件（项目根目录）。
```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```
- `_layout.tsx` 通过相对路径 `../../global.css` 导入
- NativeWind v4 需配合 metro.config.js 的 `withNativeWind` 使用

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
根布局，导入 global.css 并配置 StatusBar。
```tsx
import '../../global.css';
import { View } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

export default function RootLayout() {
  return (
    <View className="flex-1 bg-background">
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#f8f9fa' } }} />
    </View>
  );
}
```
- **StatusBar**：浅色主题使用 `style="dark"`（深色图标）
- **背景色**：通过 `bg-background` 类应用 #f8f9fa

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
按钮组件（Material Design 样式）。
```tsx
type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'lg';
```
- **primary**：蓝色渐变背景（#0056d2 → #004bb9）
- **secondary**：浅灰背景（surface-container-high）
- 支持 `disabled` 和 `loading` 状态
- loading 状态显示 ActivityIndicator（白色/深色）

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
文档卡片组件（Material Design 浅色样式）。
- **图标系统**：使用 `expo-symbols` SF Symbols（点号分隔命名，如 `creditcard.fill`）
- **动态图标**：分类图标名称使用 `as any` 类型断言避免 TypeScript 检查错误
- 显示分类图标/名称、标题、内容预览（2行）
- 显示标签（前3个）
- 显示相对时间（今天/昨天/几天前/日期）
- 支持 `onPress` 和 `onLongPress`

---

## src/theme/ 目录（主题配置）

### theme/colors.ts
Material Design 颜色 token 定义。
```typescript
export const colors = {
  primary: '#0056d2',
  primaryContainer: '#dae2ff',
  background: '#f8f9fa',
  surface: '#f8f9fa',
  onSurface: '#2b3437',
  onSurfaceVariant: '#586064',
  surfaceContainerLowest: '#ffffff',
  surfaceContainerLow: '#f1f4f6',
  surfaceContainer: '#ebeeef',
  surfaceContainerHigh: '#e3e9ec',
  outline: '#74777a',
  outlineVariant: '#c4c7ca',
  error: '#ba1a1a',
  // ...
};
```
- **颜色模式**：LIGHT（浅色主题），基于 Stitch 设计系统还原
- **用途**：作为 Tailwind 颜色配置的参考源，同时支持 JS 直接引用

### theme/index.ts
主题模块统一导出。
```typescript
export * from './colors';
```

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

## src/features/document/documentRepository.ts

文档业务数据层，直接操作 SQLite 数据库，替代内存存储。

```typescript
// 初始化（应用启动时调用）
initDocumentRepository(): Promise<void>

// CRUD
createDocument(input: CreateDocumentInput): Promise<Document>
getDocument(id: string): Promise<Document | null>
updateDocument(id: string, updates: UpdateDocumentInput): Promise<void>
softDeleteDocument(id: string): Promise<void>
restoreDocument(id: string): Promise<void>
permanentDeleteDocument(id: string): Promise<void>

// 查询
listDocuments(category?: DocumentCategory): Promise<Document[]>
listDeletedDocuments(): Promise<Document[]>
searchDocuments(query: string): Promise<Document[]>

// 使用追踪
markAsUsed(id: string): Promise<void>

// 工具
documentExists(id: string): Promise<boolean>
getDocumentCount(): Promise<number>
```

**加密策略：**
- `title`、`content` 字段在写入前通过 `encrypt()` 加密，读取后通过 `decrypt()` 解密
- `category`、`tags`、`attachments`、timestamps 以明文/JSON 存储
- 主密钥通过 `getOrCreateMasterKey()` 从 `expo-secure-store` 获取

**搜索策略：**
- 因敏感字段加密存储，无法在 SQL 中使用 `LIKE`
- 搜索时先 `listDocuments()` 解密全部文档，再在内存中过滤
- 未来如需优化搜索性能，可考虑建立加密索引或分词表

**初始化要求：**
- 必须先调用 `initDocumentRepository()`（加载主密钥），否则所有操作抛出异常

---

## src/utils/ 目录（工具函数）

### utils/crypto.ts
加密与密钥管理工具模块（底层原语层）。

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

### utils/encryption.ts
AES-256-CBC 加密/解密核心模块（业务加密层）。

```typescript
// 主密钥管理（自动读写 SecureStore）
getOrCreateMasterKey(): Promise<string>
deleteMasterKey(): Promise<void>

// 加解密
encrypt(plaintext: string, key: string): string
decrypt(ciphertext: string, key: string): string

// 工具
isEncrypted(text: string): boolean
```

**依赖：** `crypto-js`（AES 实现）

**设计要点：**
- 使用 AES-256-CBC 模式，PKCS7 填充
- 每次加密生成独立随机 IV（16 字节），确保同一明文每次加密结果不同
- 密文格式：`base64(iv):base64(ciphertext)`
- 主密钥存储于 `expo-secure-store`，keyId 为 `master_encryption_key`
- 解密时若密钥错误或数据损坏，抛出异常（非静默失败）

---

## src/store/ 目录

### documentStore.ts
文档状态管理（UI 状态层 + Repository 调用层）。

```typescript
interface DocumentState {
  documents: Document[];      // UI 缓存（非真实数据源）
  deletedDocuments: Document[]; // 回收站缓存
  isLoading: boolean;         // 加载状态
  error: string | null;       // 错误信息

  // 数据加载
  loadDocuments(): Promise<void>;
  loadDeletedDocuments(): Promise<void>;

  // CRUD operations (async, call repository)
  createDocument(input): Promise<Document>;
  getDocument(id): Promise<Document | null>;
  updateDocument(id, updates): Promise<void>;
  softDeleteDocument(id): Promise<void>;
  restoreDocument(id): Promise<void>;
  permanentDeleteDocument(id): Promise<void>;

  // Query operations (async, call repository)
  listDocuments(category?): Promise<Document[]>;
  listDeletedDocuments(): Promise<Document[]>;
  searchDocuments(query): Promise<Document[]>;

  // Usage tracking
  markAsUsed(id): Promise<void>;
}
```
- **真实数据源**：SQLite（通过 documentRepository）
- **Store 角色**：UI 状态缓存、加载/错误状态管理、异步操作封装
- 所有操作均为异步函数，操作完成后自动刷新缓存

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

### 当前架构（Repository + SQLite 持久化）

```
用户操作 → Component → Repository → SQLite (加密存储)
                ↑                          │
                └──────── Zustand ←────────┘
                            (UI 状态、内存缓存)
```

**流程说明：**
1. 用户操作触发 Component 调用 Repository 函数（如 `createDocument()`）
2. Repository 加密敏感字段后写入 SQLite
3. 如需更新 UI，Component 通过 Zustand Store 同步状态
4. Zustand Store 当前仍保留内存缓存角色，真实数据源已切换为 SQLite

**初始化顺序（应用启动时）：**
```
initDatabase() → runMigrations() → initDocumentRepository() → 应用就绪
```

**安全边界：**
- 明文数据仅在内存中存在（Component、Repository 运行时）
- 落盘数据：title/content 为 AES-256-CBC 密文，其他字段明文
- 密钥：主密钥存储于 expo-secure-store（系统级安全存储）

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

- [x] expo-sqlite 数据库持久化（✅ 已通过 documentRepository 集成）
- [x] AES-256 加密模块（✅ `src/utils/encryption.ts`）
- [x] expo-secure-store 密钥存储（✅ 工具层 + 业务层均已完成）
- [x] Store 层迁移：将 `documentStore` 从内存存储切换为调用 `documentRepository`（✅ 2026/04/30）
- [x] 应用启动时调用 `initDatabase()` 和 `initDocumentRepository()`（✅ 2026/04/30）
- [ ] expo-local-authentication 生物识别
- [ ] expo-clipboard 剪贴板自动清除（已集成，待真机测试）
- [ ] expo-image-picker 附件功能

---

## UI 设计还原（2026/04/30）

### Stitch MCP 设计系统

项目使用 Stitch MCP 从 "AtHand: Secure Info Manager" 设计项目还原 UI。

**关键设计参数：**
- **颜色模式**：LIGHT（浅色主题），而非 Stitch metadata 显示的 DARK
- **主色**：#0056d2（蓝色）
- **背景色**：#f8f9fa（浅灰）
- **字体**：Inter

**注意事项：**
- Stitch metadata 的 `colorMode` 可能与实际渲染不一致，需通过 HTML 代码分析确认实际颜色值
- NativeWind v4 使用 `@theme` 指令定义 CSS 变量，但本项目使用 Tailwind v3，需直接在 `tailwind.config.js` 硬编码颜色

### SF Symbols 图标系统

使用 `expo-symbols` 提供 SF Symbols 图标支持。

**图标命名规则：**
- 使用点号分隔格式：`person.badge.key.fill`、`creditcard.fill`、`lock.fill`
- 动态图标名称需类型断言：`name={iconName as any}`

**分类图标映射：**
| 分类 | SF Symbol |
|------|-----------|
| ID_CARD | `person.badge.key.fill` |
| BANK_CARD | `creditcard.fill` |
| SOCIAL_SECURITY | `number.fill` |
| DRIVER_LICENSE | `car.fill` |
| CONTRACT | `doc.text.fill` |
| ADDRESS | `mappin.and.ellipse` |
| OTHER | `folder.fill` |
