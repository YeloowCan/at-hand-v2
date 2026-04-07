# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目概述

**即取 AtHand** - 一款安全、离线优先的个人重要信息管理移动应用，用于快速获取敏感数据（证件、卡片、合同等）。目标平台：iOS/Android，使用 Expo + React Native 构建。

核心价值：⚡ 秒级获取（<3秒）、🔒 本地加密（AES-256）、📋 一键复制。

## 常用命令

> **包管理器**: 使用 pnpm (`corepack prepare pnpm@latest --activate`)

```bash
# 安装依赖
pnpm install                      # 安装依赖
pnpm add <package>                # 添加包

# 开发
pnpm expo start                   # 启动开发服务器
pnpm expo start --offline         # 离线模式启动
pnpm expo run:ios                 # iOS 真机运行
pnpm expo run:android             # Android 真机运行

# 代码检查
pnpm tsc --noEmit                 # TypeScript 类型检查
pnpm eslint .                     # ESLint 检查
pnpm expo lint                    # Expo lint (推荐)

# 原生项目
pnpm expo prebuild                # 生成原生项目 (iOS/Android)
```

## 技术栈

- **框架**: Expo SDK 55 + React Native 0.83
- **样式**: NativeWind (Tailwind CSS for RN)
- **路由**: Expo Router (文件路由，`src/app/` 目录)
- **状态管理**: Zustand
- **数据库**: expo-sqlite (尚未集成，目前为内存存储)
- **安全**: expo-secure-store、expo-crypto、expo-local-authentication (尚未集成)
- **动画**: React Native Reanimated

## 架构

```
src/
├── app/                    # Expo Router 页面 (文件路由)
│   ├── _layout.tsx         # 根布局
│   ├── index.tsx           # 首页 /
│   ├── search.tsx          # 搜索页 /search
│   ├── trash.tsx           # 回收站 /trash
│   ├── settings.tsx        # 设置页 /settings
│   ├── new.tsx             # 新建文档 /new
│   └── document/[id]/     # 动态路由
│       ├── index.tsx       # 文档详情 /document/:id
│       └── edit.tsx        # 编辑文档 /document/:id/edit
├── components/             # UI 组件
│   ├── ui/                 # 基础组件 (Button, Input, CategoryChip, EmptyState)
│   └── document/           # 文档相关 (DocumentCard)
├── features/               # 业务模块
│   └── document/types.ts   # Document 数据模型
├── store/                  # Zustand 状态库
│   ├── documentStore.ts    # 文档状态 (CRUD、搜索、最近使用)
│   ├── settingsStore.ts    # 设置状态 (PIN、生物识别、剪贴板清除)
│   └── uiStore.ts          # UI 状态 (搜索历史、分类筛选)
└── hooks/                  # 自定义 Hooks (尚未创建)
```

## 关键约定

- **TypeScript 全程** - 不使用纯 JS
- **离线优先** - 所有数据本地存储，不依赖云端
- **函数组件 + Hooks** - 不使用类组件
- **原子化组件设计** - 小而可组合的 UI 单元
- **路径别名** - `@/*` 指向 `src/*`，如 `import { Button } from '@/components/ui/Button'`

## 数据流

```
用户操作 → Component → Hook/Store → (未来: SQLite/SecureStore)
                ↑
                └────────────── Zustand ←────────────┘
```

当前状态：**Store 为内存存储，尚未集成 expo-sqlite 持久化**。所有数据在应用重启后会丢失。

## Document 数据模型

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

## 待完成项 (尚未实现)

1. **数据库持久化** - expo-sqlite 尚未集成，Store 数据在内存中
2. **加密模块** - AES-256 加密/解密逻辑未实现
3. **生物识别** - expo-local-authentication 未集成
4. **SecureStore** - 密钥存储未实现
5. **剪贴板自动清除** - 30秒清除功能未实现
6. **附件功能** - expo-image-picker、expo-file-system 未集成
7. **PIN 码验证** - 只有设置界面，无验证逻辑

## 安全模型

- 默认：无 PIN 解锁（快速访问）
- 可选：PIN/生物识别解锁（增强隐私保护）
- 剪贴板自动清除（可选）
- 数据永不离开设备
