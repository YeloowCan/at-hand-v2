# 架构文档

## 项目结构

```
src/
└── app/            # 页面（expo-router 文件路由）
    ├── index.tsx   # 首页
    └── _layout.tsx # 根布局
```

## 文件说明

### src/app/_layout.tsx
根布局文件，使用 expo-router 的 Stack 组件配置全局导航结构。
- 作用：定义应用的整体导航层级和布局框架
- 依赖：expo-router 的 Stack 组件

### src/app/index.tsx
应用首页，目前为占位组件。
- 作用：主屏幕入口，承载核心功能界面
- 待实现：根据 PRD 需求开发证件、文档等管理功能

## 未来文件预览

根据 CLAUDE.md 规划的项目结构：

| 目录 | 用途 |
|------|------|
| `src/components/` | 原子化 UI 组件 |
| `src/features/` | 业务模块（证件、文档等） |
| `src/store/` | Zustand 状态库 |
| `src/db/` | SQLite 数据库层 |
| `src/utils/` | 工具函数（加密、辅助函数） |
| `src/hooks/` | 自定义 Hooks |

## 架构原则

1. **文件路由** - expo-router 基于文件系统的路由约定
2. **原子化组件** - 小而可组合的 UI 单元，便于复用
3. **功能模块化** - features/ 目录下按业务域划分
4. **离线优先** - 所有数据本地存储，不依赖云端
5. **加密存储** - 数据库内容 AES-256 加密
