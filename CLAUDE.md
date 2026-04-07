# CLAUDE.md

本文件为 Claude Code (claude.ai/code) 在本仓库中工作时提供指导。

## 项目概述

**即取 AtHand** - 一款安全、离线优先的个人重要信息管理移动应用，用于快速获取敏感数据（证件、卡片、合同等）。目标平台：iOS/Android，使用 Expo + React Native 构建。

核心价值：⚡ 秒级获取（<3秒）、🔒 本地加密（AES-256）、📋 一键复制。

## 技术栈

- **框架**: Expo SDK + React Native
- **样式**: NativeWind（Tailwind CSS for RN）
- **路由**: Expo Router
- **状态管理**: Zustand
- **数据库**: expo-sqlite（离线优先，支持加密）
- **安全**: expo-secure-store、expo-crypto、expo-local-authentication
- **动画**: React Native Reanimated

## 架构

```
src/
├── app/            # 页面（expo-router 文件路由）
├── components/     # 原子化 UI 组件
├── features/       # 业务模块（证件、文档等）
├── store/          # Zustand 状态库
├── db/             # SQLite 数据库层
├── utils/          # 工具函数（加密、辅助函数）
└── hooks/          # 自定义 Hooks
```

## 关键约定

- **全程 TypeScript** - 不使用纯 JS
- **离线优先** - 所有数据本地存储，不依赖云端
- **加密存储** - 数据库内容 AES-256 加密，密钥存于 SecureStore
- **函数组件 + Hooks** - 不使用类组件
- **原子化组件设计** - 小而可组合的 UI 单元

## 安全模型

- 默认：无 PIN 解锁（快速访问）
- 可选：PIN/生物识别解锁（增强隐私保护）
- 剪贴板自动清除（可选）
- 数据永不离开设备

## 项目状态

尚未初始化 - 将根据上述架构创建源代码。
