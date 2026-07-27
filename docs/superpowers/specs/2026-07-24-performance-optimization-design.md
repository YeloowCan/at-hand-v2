# 性能优化设计（缓存优先 + FlatList 调优）

**日期**: 2026-07-24  
**状态**: 已批准（方案 1）  
**范围**: 端到端（数据层 + UI），不改 schema，目标规模 50–200 文档

## 背景与问题

当前性能瓶颈主要在数据层，其次是列表渲染稳定性：

1. **高**: `listDocuments` / `searchDocuments` 对每行同步 AES 解密 title+content；首页与文档 Tab 存在重复 `listDocuments`。
2. **高**: CRUD 后普遍再次全量 `listDocuments` 刷新缓存，重复解密。
3. **中**: FlatList 行内联 `onPress`、`DocumentCard` 无 memo；首页分类计数 O(categories×docs)；`categories.sort` 原地突变。
4. **中**: 搜索每个字符写入 `recentSearches`；Tab bar 内联 factory。
5. **低/可选**: PIN `hashPin` 主线程忙等；清空回收站逐条刷新列表。

约束：不改表结构、不引入可搜索加密索引、不上 FlashList、不改造 Reanimated。

## 目标

- 冷启动 / 下拉刷新：全量解密加载 **一次**，写入 `documentStore.documents`。
- 分类筛选、首页最近、文档 Tab：只读内存，无二次解密。
- 搜索：优先在内存缓存上 filter；缓存空时先 `loadDocuments`。
- CRUD：写库后局部 patch store，禁止事后全量 list+解密。
- 列表滑动：稳定回调 + `DocumentCard` memo，减少无效重渲染。

## 架构与数据流

```
冷启动 / 下拉刷新
  → loadDocuments() 一次全量解密 → documentStore.documents

分类筛选 / 首页最近 / 文档 Tab
  → 内存过滤排序（不再二次 listDocuments）

搜索
  → 优先 filter store.documents（title/content/tags）
  → 缓存为空则先 loadDocuments 再 filter
  → 不再每次 repo.searchDocuments → listDocuments

CRUD
  → 写 SQLite → 局部 patch store

详情打开
  → 优先 store 已有文档；缺失再 getDocument
  → markAsUsed 仅 patch lastUsedAt
```

### 不在本轮做的数据层优化

- 不做 `listDocumentSummaries`（仅解密 title）的延迟解密；50–200 规模下「一次全量 + 复用」足够。
- 不改 AES / SecureStore / migration。

## Repository 变更

| API | 变更 |
|-----|------|
| `listDocuments` | 保留，供 `loadDocuments` / 冷启动；屏幕不再频繁直接调用 |
| `searchDocuments` | 改为基于已解密数组过滤，或由 store 内联 filter；**内部不再调用 `listDocuments`** |
| 其它 CRUD | 行为不变；调用方改为局部更新 store |

## Store 变更（`documentStore`）

- `createDocument`: `documents` 前置插入新文档，不调用 `repo.listDocuments()`。
- `updateDocument`: map 替换对应项。
- `softDeleteDocument` / `restoreDocument`: 在 `documents` ↔ `deletedDocuments` 间移动。
- `permanentDeleteDocument`: 从 `deletedDocuments` 移除。
- `listDocuments(category?)`: **保留 API**，实现改为对 `get().documents` 做内存过滤并排序（可选 category）；不读写库。屏幕也可直接用 selector/`useMemo`，二者并存时结果须一致。
- `searchDocuments`: 对 `get().documents` 过滤；空缓存时先 `await loadDocuments()`。
- `isLoading`: 仅用于初次加载 / 显式刷新；CRUD 不驱动全屏 loading。

## UI / 列表变更

| 区域 | 变更 |
|------|------|
| `documents` / `search` / `trash` | FlatList + 稳定 `keyExtractor`；`renderItem` 不内联新建 `onPress` |
| `DocumentCard` | `React.memo`；日期格式化用模块级 helper |
| 首页 `index` | 去掉依赖 `listDocuments` 的 effect；分类筛选用内存过滤；最近文档保持 `.slice(0,10)` |
| 分类计数 | `useMemo` + `[...categories].sort`（禁止原地 sort）+ 单次遍历算 count |
| 搜索页 | Debounce ~200ms；`addRecentSearch` 仅在提交时（blur / 选历史 / 明确动作）写入 |
| Tab layout | 稳定 `CustomTabBar` 引用，避免每次新建 factory |
| 回收站清空 | 批量删库后 **一次** 更新 `deletedDocuments` |

### PIN 哈希（可选、低优先级）

若解锁掉帧：将 `hashPin` 分块异步让出主线程，不改算法强度与盐。

## 明确不做

- 不引入 FlashList
- 不接入 Reanimated 列表/手势改造
- 不压缩 app icon 资源
- 不合并 `settingsStore` / `authStore`（一致性问题，非性能主线）

## 错误处理

- 加载失败：保留 `error` 字段与现有提示路径。
- CRUD 失败：回滚不写入错误 patch；抛出/设置 error，由调用方处理。
- 搜索失败：结果置空并打日志，与现网一致。

## 测试 / 验收

经验性验收（无强制自动化 perf harness）：

1. 冷启动后首页与文档 Tab：只出现一次全量解密加载（下拉刷新除外）。
2. 切换分类：无额外 SQLite 读、无二次解密。
3. 搜索命中缓存时无 DB；输入时 `recentSearches` 不每键更新。
4. CRUD 后列表立即正确，且无全量 `listDocuments`。
5. 50–200 文档时列表滑动无明显整表闪烁。

## 风险与回退

- **局部 patch 与 DB 不一致**：若 patch 逻辑漏字段，以下拉刷新 `loadDocuments` 为准恢复。
- **多 Tab 订阅 `documents`**：局部更新仍会通知订阅者，但成本远低于全量解密；靠 memo 控制行级重渲染。
- 回退：恢复 store 内 CRUD 后的 `repo.listDocuments()` 刷新即可（功能正确但性能回退）。
