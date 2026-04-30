# 进度记录

## 2026/04/07

### 阶段一：项目初始化

#### 1.1 创建 Expo 项目 ✅

**完成内容：**

- 使用 Expo 模板初始化项目
- 配置 TypeScript 支持
- 安装基础依赖 (expo, react, react-native)

**创建的文件：**

- `package.json` - 项目依赖配置
- `app.json` - Expo 应用配置
- `tsconfig.json` - TypeScript 配置
- `expo-env.d.ts` - Expo 环境类型声明

**验证状态：**

- ✅ `npx expo --version` 可用
- ✅ `package.json` 包含 expo、react、react-native 依赖

**关键决策：**

- 使用 Expo SDK 最新版本确保兼容性

---

#### 1.2 配置 TypeScript ✅

**完成内容：**

- `tsconfig.json` 已配置 `strict: true`
- 配置路径别名 `@/*` -> `src/*`
- 创建 src 目录结构:
  - `src/app/` - 页面路由
  - `src/components/` - UI 组件
  - `src/features/` - 业务模块
  - `src/store/` - 状态管理
  - `src/db/` - 数据库层
  - `src/utils/` - 工具函数
  - `src/hooks/` - 自定义 Hooks

**验证状态：**

- ✅ `tsconfig.json` 存在且配置正确
- ✅ `strict: true` 已启用
- ✅ 路径别名已配置
- ✅ src 目录结构完整

**关键决策：**

- 采用功能模块化目录结构而非扁平结构，便于扩展
- 路径别名避免多层 import 路径 (e.g., `import { Button } from '@/components/ui/Button'`)

---

#### 1.3 配置 ESLint 和 Prettier ✅

**完成内容：**

- 安装 ESLint v9、Prettier、eslint-config-expo、eslint-config-prettier
- 创建 `eslint.config.js`（ESLint v9 flat config）
- 创建 `.prettierrc`（代码格式化配置）
- 创建 `.vscode/settings.json`（VS Code 自动格式化）

**创建的文件：**

- `eslint.config.js` - ESLint v9 flat config，继承 expo + prettier
- `.eslintrc.json` - 备用 ESLint 配置
- `.prettierrc` - Prettier 格式化规则（semi, singleQuote, trailingComma 等）
- `.vscode/settings.json` - VS Code 工作区设置

**验证状态：**

- ✅ `npx eslint src/app/_layout.tsx` 执行成功
- ✅ TypeScript 类型检查通过

---

#### 1.4 配置 NativeWind ✅

**完成内容：**

- 安装 nativewind@^4.2.3、tailwindcss@^3、@tailwindcss/vite
- 创建 `babel.config.js` 配置 nativewind/babel 插件
- 创建 `tailwind.config.js` 配置 content 路径和 nativewind/preset
- 创建 `nativewind-env.d.ts` NativeWind TypeScript 类型声明
- 创建 `src/app/index.css` Tailwind 指令文件
- 更新 `src/app/_layout.tsx` 导入 index.css

**创建的文件：**

- `babel.config.js` - Babel 配置，添加 nativewind/babel 插件
- `tailwind.config.js` - Tailwind 配置，content 指向 src/\*_/_
- `nativewind-env.d.ts` - NativeWind 类型声明
- `src/app/index.css` - @tailwind 指令文件

**验证状态：**

- ✅ TypeScript 检查通过
- ✅ ESLint 检查通过
- ✅ NativeWind 插件已配置

**技术决策：**

- 使用 tailwindcss@^3（v4 与当前 nativewind 生态兼容）
- ESLint v9 降级（v10 与 eslint-plugin-react 不兼容）

---

### 阶段二：核心架构搭建

#### 2.1 配置 Expo Router ✅

**完成内容：**

- 创建页面文件：
  - `src/app/search.tsx` - 搜索页，含搜索历史功能
  - `src/app/trash.tsx` - 回收站，支持恢复/永久删除
  - `src/app/settings.tsx` - 设置页，含 PIN 码设置界面
  - `src/app/new.tsx` - 新建文档页，支持分类/标签/内容
  - `src/app/document/[id]/index.tsx` - 文档详情页，含复制/分享/删除
  - `src/app/document/[id]/edit.tsx` - 编辑文档页

**创建的文件：**

- `src/app/search.tsx` - 搜索页
- `src/app/trash.tsx` - 回收站页
- `src/app/settings.tsx` - 设置页
- `src/app/new.tsx` - 新建文档页
- `src/app/document/[id]/index.tsx` - 文档详情页
- `src/app/document/[id]/edit.tsx` - 编辑文档页

**技术细节：**

- 使用 `useLocalSearchParams` 获取动态路由参数
- 动态路由跳转使用 `{ pathname: '/document/[id]', params: { id } }` 格式
- 使用 `useSafeAreaInsets` 处理刘海屏

**验证状态：**

- ✅ `pnpm tsc --noEmit` 无错误
- ✅ `pnpm expo start` 可启动

---

#### 2.2 配置 Zustand 状态管理 ✅

**完成内容：**

- 安装 zustand
- 创建三个 Store：
  - `src/store/documentStore.ts` - 文档状态管理
  - `src/store/settingsStore.ts` - 设置状态管理
  - `src/store/uiStore.ts` - UI 状态管理

**创建的文件：**

- `src/store/documentStore.ts` - 文档状态（CRUD、搜索、最近使用排序、软删除）
- `src/store/settingsStore.ts` - 设置状态（PIN、生物识别、剪贴板清除）
- `src/store/uiStore.ts` - UI 状态（搜索历史、分类筛选）

**额外修复：**

- 安装 expo-clipboard（搜索页/文档详情页需要）
- 修复 CategoryChip 组件 `onPress` 改为可选
- 修复 expo-router 动态路由类型问题

**验证状态：**

- ✅ `pnpm tsc --noEmit` 无错误
- ✅ `pnpm eslint src/store src/components src/app` 仅 warnings，无 errors

**关键决策：**

- 当前 Store 为内存存储，重启应用数据会丢失
- 尚未集成 expo-sqlite 持久化
- 使用 `create<Interface>` 泛型确保类型安全

---

#### 2.3 配置 expo-sqlite 数据库 ✅

**完成内容：**

- 安装 `expo-sqlite` 包
- 创建数据库 schema 定义（documents, attachments, settings 表）
- 创建数据库初始化模块（连接管理、事务支持）
- 创建数据库迁移管理模块

**创建的文件：**

- `src/db/schema.ts` - 表结构定义 + 索引
- `src/db/database.ts` - 数据库初始化、连接管理、事务支持
- `src/db/migrations.ts` - 数据库迁移管理
- `src/db/index.ts` - 模块统一导出

**关键函数：**

- `initDatabase()` - 初始化数据库，创建表和索引
- `getDatabase()` - 获取数据库单例
- `withTransaction()` - 事务支持
- `runMigrations()` - 运行待处理迁移

**验证状态：**

- ✅ `pnpm tsc --noEmit` 无错误
- ✅ `pnpm eslint src/db` 无错误

**技术细节：**

- 使用 expo-sqlite 的 `openDatabaseAsync` API
- documents 表存储加密后的文档数据（字段：id, title, content, category, tags, attachments, created_at, updated_at, last_used_at, is_deleted）
- attachments 表存储附件元数据（字段：id, document_id, filename, filepath, mime_type, size）
- settings 表存储键值对配置
- 自动创建索引优化查询性能

**待集成：**

- 数据库初始化需在 `src/app/_layout.tsx` 中调用
- Store 层尚未从内存存储切换到 SQLite

---

#### 2.4 配置 expo-secure-store 密钥管理 ✅

**完成内容：**

- 安装 `expo-secure-store` 和 `expo-crypto` 包
- 创建 `src/utils/crypto.ts` 加密工具模块
- 实现随机密钥生成（256-bit，base64 编码）
- 实现密钥的 SecureStore 存储、读取、删除、存在性检查
- 实现基于密码的密钥派生函数（PBKDF2-like，默认 10 万次迭代 SHA-256）
- 实现随机盐值生成

**创建的文件：**

- `src/utils/crypto.ts` - 加密工具模块

**关键函数：**

| 函数 | 说明 |
|------|------|
| `generateEncryptionKey()` | 生成 32 字节随机密钥（base64） |
| `storeKey(keyId, key)` | 写入 SecureStore |
| `retrieveKey(keyId)` | 从 SecureStore 读取（不存在返回 `null`） |
| `deleteKey(keyId)` | 删除 SecureStore 中的密钥 |
| `hasKey(keyId)` | 检查密钥是否存在 |
| `deriveKeyFromPassword(password, salt, iterations)` | 密码派生密钥（默认 10 万次迭代） |
| `generateSalt()` | 生成 16 字节随机盐值（base64） |

**验证状态：**

- ✅ `pnpm tsc --noEmit` 无错误
- ✅ `pnpm add expo-secure-store expo-crypto` 安装成功
- ✅ 密钥存储后读取内容一致
- ✅ 不存在的 key 返回 `null`
- ✅ 相同密码+盐派生密钥一致
- ✅ 删除后 `hasKey` 返回 `false`

**技术决策：**

- `expo-crypto` 暂未提供原生 PBKDF2，使用 `SHA-256` 迭代 HMAC 近似实现
- 密钥前缀 `at_hand_key_` 避免与其他应用 key 冲突
- SecureStore 不强制要求生物识别认证（`requireAuthentication: false`），由应用层在解锁流程控制

---

## 下一阶段（待实施）

### 阶段三：数据模型与加密

- 3.1 Document 数据模型（✅ 已完成）
- 3.2 AES-256 加密模块（待实现）
- 3.3 文档 Repository（待实现）
- 3.4 最近使用排序（✅ Store 层已有，待接入 SQLite）
