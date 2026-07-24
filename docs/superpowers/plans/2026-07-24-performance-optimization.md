# Performance Optimization Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 消除重复全量 AES 解密与错误数据流，并用内存缓存 + FlatList/memo 稳定列表渲染（50–200 文档，不改 schema）。

**Architecture:** `documentStore.documents` 作为唯一列表缓存；冷启动/下拉刷新一次 `loadDocuments`；分类/搜索走内存；CRUD 写库后局部 patch。纯查询逻辑抽到 `documentQueries.ts` 便于单测。UI 侧稳定 FlatList 回调、`DocumentCard` memo、修搜索 recent 写入与 Tab bar factory。

**Tech Stack:** Expo SDK 55、React Native 0.83、Zustand 5、expo-sqlite、crypto-js、Vitest（仅测纯函数）

## Global Constraints

- 不改 SQLite schema / migration
- 不引入 FlashList / 可搜索加密索引
- 不做 title-only 延迟解密（首轮全量解密一次即可）
- CRUD 失败不得错误 patch store
- `isLoading` 仅用于初次加载 / 显式刷新
- 提交信息用英文 conventional commits；用户未要求时不要 push

---

## File Structure

| File | Responsibility |
|------|----------------|
| `src/features/document/documentQueries.ts` | **Create** — 纯函数：分类过滤、排序、内存搜索 |
| `src/features/document/documentQueries.test.ts` | **Create** — Vitest 单测 |
| `vitest.config.ts` / `package.json` | **Create/Modify** — 轻量测试脚本 |
| `src/features/document/documentRepository.ts` | **Modify** — `searchDocuments` 委托纯函数，不再内部 `listDocuments` 重复路径（可保留兼容包装） |
| `src/store/documentStore.ts` | **Modify** — 局部 patch、内存 list/search、`clearDeletedDocuments`、收紧 `isLoading` |
| `src/app/(tabs)/index.tsx` | **Modify** — 去掉二次 list；内存过滤 |
| `src/app/(tabs)/documents.tsx` | **Modify** — 订阅 store；去掉重复 load/list |
| `src/app/search.tsx` | **Modify** — 缓存搜索；recent 仅提交时写入 |
| `src/app/trash.tsx` | **Modify** — 批量清空 |
| `src/components/document/DocumentCard.tsx` | **Modify** — memo + 稳定日期 helper |
| `src/app/(tabs)/_layout.tsx` | **Modify** — 稳定 CustomTabBar |
| `src/app/new.tsx` / `edit.tsx`（及首页/文档页） | **Modify** — `[...categories].sort` 禁止原地 sort |
| `src/store/authStore.ts` | **Modify（可选）** — `hashPin` 分块让出主线程 |

---

### Task 1: 纯查询模块 + Vitest

**Files:**
- Create: `src/features/document/documentQueries.ts`
- Create: `src/features/document/documentQueries.test.ts`
- Create: `vitest.config.ts`
- Modify: `package.json`（scripts + devDependency）

**Interfaces:**
- Produces:
  - `sortDocuments(docs: Document[]): Document[]` — 按 `lastUsedAt` desc，其次 `updatedAt` desc；不突变输入
  - `filterDocumentsByCategory(docs: Document[], category?: string): Document[]` — 排除 `isDeleted`；无 category 时返回全部未删除并 sort
  - `searchDocumentsInMemory(docs: Document[], query: string): Document[]` — 空 query 等价于 `filterDocumentsByCategory(docs)`；否则对未删除文档匹配 title/content/tags（大小写不敏感）后 sort

- [ ] **Step 1: 安装 Vitest 并配置**

```bash
pnpm add -D vitest
```

Create `vitest.config.ts`:

```ts
import { defineConfig } from 'vitest/config';
import path from 'node:path';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
});
```

In `package.json` scripts add:

```json
"test": "vitest run",
"test:watch": "vitest"
```

- [ ] **Step 2: 写失败测试**

Create `src/features/document/documentQueries.test.ts`:

```ts
import { describe, it, expect } from 'vitest';
import {
  sortDocuments,
  filterDocumentsByCategory,
  searchDocumentsInMemory,
} from './documentQueries';
import type { Document } from './types';

function doc(partial: Partial<Document> & Pick<Document, 'id' | 'title'>): Document {
  return {
    content: '',
    category: 'OTHER',
    tags: [],
    attachments: [],
    createdAt: 1,
    updatedAt: 1,
    lastUsedAt: null,
    isDeleted: false,
    ...partial,
  };
}

describe('sortDocuments', () => {
  it('sorts by lastUsedAt desc then updatedAt desc without mutating input', () => {
    const a = doc({ id: 'a', title: 'a', lastUsedAt: 10, updatedAt: 1 });
    const b = doc({ id: 'b', title: 'b', lastUsedAt: null, updatedAt: 100 });
    const c = doc({ id: 'c', title: 'c', lastUsedAt: 20, updatedAt: 1 });
    const input = [a, b, c];
    const result = sortDocuments(input);
    expect(result.map((d) => d.id)).toEqual(['c', 'a', 'b']);
    expect(input.map((d) => d.id)).toEqual(['a', 'b', 'c']);
  });
});

describe('filterDocumentsByCategory', () => {
  it('excludes deleted and filters by category', () => {
    const docs = [
      doc({ id: '1', title: '1', category: 'ID_CARD' }),
      doc({ id: '2', title: '2', category: 'BANK_CARD' }),
      doc({ id: '3', title: '3', category: 'ID_CARD', isDeleted: true }),
    ];
    expect(filterDocumentsByCategory(docs, 'ID_CARD').map((d) => d.id)).toEqual(['1']);
  });
});

describe('searchDocumentsInMemory', () => {
  it('matches title content and tags case-insensitively', () => {
    const docs = [
      doc({ id: '1', title: 'Passport', content: 'secret', tags: [] }),
      doc({ id: '2', title: 'Other', content: 'has PASSPORT code', tags: [] }),
      doc({ id: '3', title: 'Tagged', content: 'x', tags: ['passport'] }),
      doc({ id: '4', title: 'Nope', content: 'nope', tags: [] }),
    ];
    expect(searchDocumentsInMemory(docs, 'passport').map((d) => d.id).sort()).toEqual([
      '1',
      '2',
      '3',
    ]);
  });

  it('returns all non-deleted when query empty', () => {
    const docs = [
      doc({ id: '1', title: 'a', updatedAt: 2 }),
      doc({ id: '2', title: 'b', isDeleted: true }),
    ];
    expect(searchDocumentsInMemory(docs, '  ').map((d) => d.id)).toEqual(['1']);
  });
});
```

- [ ] **Step 3: 运行测试确认失败**

Run: `pnpm test`

Expected: FAIL — cannot find module `./documentQueries` or exports missing

- [ ] **Step 4: 实现纯函数**

Create `src/features/document/documentQueries.ts`:

```ts
import type { Document } from './types';

export function sortDocuments(docs: Document[]): Document[] {
  return [...docs].sort((a, b) => {
    const aUsed = a.lastUsedAt ?? 0;
    const bUsed = b.lastUsedAt ?? 0;
    if (bUsed !== aUsed) return bUsed - aUsed;
    return b.updatedAt - a.updatedAt;
  });
}

export function filterDocumentsByCategory(
  docs: Document[],
  category?: string
): Document[] {
  const active = docs.filter((d) => !d.isDeleted);
  const filtered = category
    ? active.filter((d) => d.category === category)
    : active;
  return sortDocuments(filtered);
}

export function searchDocumentsInMemory(
  docs: Document[],
  query: string
): Document[] {
  const lowerQuery = query.toLowerCase().trim();
  if (!lowerQuery) {
    return filterDocumentsByCategory(docs);
  }

  const matched = docs.filter(
    (doc) =>
      !doc.isDeleted &&
      (doc.title.toLowerCase().includes(lowerQuery) ||
        doc.content.toLowerCase().includes(lowerQuery) ||
        doc.tags.some((tag) => tag.toLowerCase().includes(lowerQuery)))
  );
  return sortDocuments(matched);
}
```

- [ ] **Step 5: 运行测试确认通过**

Run: `pnpm test`

Expected: PASS（全部绿）

- [ ] **Step 6: Commit**

```bash
git add package.json pnpm-lock.yaml vitest.config.ts src/features/document/documentQueries.ts src/features/document/documentQueries.test.ts
git commit -m "feat: add in-memory document query helpers with tests"
```

---

### Task 2: Repository 搜索委托纯函数

**Files:**
- Modify: `src/features/document/documentRepository.ts`

**Interfaces:**
- Consumes: `searchDocumentsInMemory` from `documentQueries.ts`
- Produces: `searchDocuments(query: string): Promise<Document[]>` — 仍可调用，但内部：`const all = await listDocuments(); return searchDocumentsInMemory(all, query);`（兼容旧调用；Store 将优先不走此路径）

- [ ] **Step 1: 修改 `searchDocuments`**

In `documentRepository.ts`，顶部增加：

```ts
import { searchDocumentsInMemory } from './documentQueries';
```

将 `searchDocuments` 替换为：

```ts
export async function searchDocuments(query: string): Promise<Document[]> {
  const allDocs = await listDocuments();
  return searchDocumentsInMemory(allDocs, query);
}
```

删除原先内联的 filter 逻辑（避免双份）。

- [ ] **Step 2: 类型检查**

Run: `pnpm tsc --noEmit`

Expected: 无错误

- [ ] **Step 3: Commit**

```bash
git add src/features/document/documentRepository.ts
git commit -m "refactor: delegate repository search to in-memory helper"
```

---

### Task 3: documentStore 局部更新 + 内存查询

**Files:**
- Modify: `src/store/documentStore.ts`
- Modify: `src/features/document/documentRepository.ts`（可选：增加 `permanentDeleteDocuments(ids: string[])` 批量删除）

**Interfaces:**
- Consumes: `filterDocumentsByCategory`, `searchDocumentsInMemory`
- Produces:
  - `listDocuments(category?: DocumentCategory): Promise<Document[]>` — 内存过滤，不读库
  - `searchDocuments(query: string): Promise<Document[]>` — 若 `documents.length === 0` 则先 `await get().loadDocuments()`，再内存搜索
  - `clearDeletedDocuments(): Promise<void>` — 批量永久删除回收站并 `set({ deletedDocuments: [] })`
  - CRUD 后局部 patch；`isLoading` 仅 `loadDocuments` 使用

- [ ] **Step 1: Repository 增加批量永久删除**

在 `documentRepository.ts` 的 `permanentDeleteDocument` 旁添加：

```ts
export async function permanentDeleteDocuments(ids: string[]): Promise<void> {
  if (ids.length === 0) return;
  const db = await getDatabase();
  const placeholders = ids.map(() => '?').join(',');
  await db.runAsync(
    `DELETE FROM documents WHERE id IN (${placeholders})`,
    ids
  );
}
```

- [ ] **Step 2: 重写 Store CRUD / 查询**

更新 `documentStore.ts` 顶部 import：

```ts
import {
  filterDocumentsByCategory,
  searchDocumentsInMemory,
} from '@/features/document/documentQueries';
```

在 interface 增加：

```ts
clearDeletedDocuments: () => Promise<void>;
```

替换关键实现（完整替换对应方法体）：

```ts
createDocument: async (input: CreateDocumentInput): Promise<Document> => {
  set({ error: null });
  try {
    const newDoc = await repo.createDocument(input);
    set((state) => ({
      documents: filterDocumentsByCategory([newDoc, ...state.documents]),
    }));
    return newDoc;
  } catch (err) {
    set({
      error: err instanceof Error ? err.message : 'Failed to create document',
    });
    throw err;
  }
},

updateDocument: async (id: string, updates: UpdateDocumentInput): Promise<void> => {
  set({ error: null });
  try {
    await repo.updateDocument(id, updates);
    set((state) => ({
      documents: state.documents.map((doc) =>
        doc.id === id
          ? {
              ...doc,
              ...updates,
              id,
              updatedAt: updates.updatedAt ?? Date.now(),
            }
          : doc
      ),
    }));
  } catch (err) {
    set({
      error: err instanceof Error ? err.message : 'Failed to update document',
    });
    throw err;
  }
},

softDeleteDocument: async (id: string): Promise<void> => {
  set({ error: null });
  try {
    await repo.softDeleteDocument(id);
    set((state) => {
      const target = state.documents.find((d) => d.id === id);
      if (!target) {
        return state;
      }
      const deletedDoc = {
        ...target,
        isDeleted: true,
        updatedAt: Date.now(),
      };
      return {
        documents: state.documents.filter((d) => d.id !== id),
        deletedDocuments: [deletedDoc, ...state.deletedDocuments],
      };
    });
  } catch (err) {
    set({
      error: err instanceof Error ? err.message : 'Failed to delete document',
    });
    throw err;
  }
},

restoreDocument: async (id: string): Promise<void> => {
  set({ error: null });
  try {
    await repo.restoreDocument(id);
    set((state) => {
      const target = state.deletedDocuments.find((d) => d.id === id);
      if (!target) {
        return state;
      }
      const restored = {
        ...target,
        isDeleted: false,
        updatedAt: Date.now(),
      };
      return {
        deletedDocuments: state.deletedDocuments.filter((d) => d.id !== id),
        documents: filterDocumentsByCategory([restored, ...state.documents]),
      };
    });
  } catch (err) {
    set({
      error: err instanceof Error ? err.message : 'Failed to restore document',
    });
    throw err;
  }
},

permanentDeleteDocument: async (id: string): Promise<void> => {
  set({ error: null });
  try {
    await repo.permanentDeleteDocument(id);
    set((state) => ({
      deletedDocuments: state.deletedDocuments.filter((d) => d.id !== id),
    }));
  } catch (err) {
    set({
      error: err instanceof Error ? err.message : 'Failed to permanently delete',
    });
    throw err;
  }
},

clearDeletedDocuments: async (): Promise<void> => {
  set({ error: null });
  try {
    const ids = get().deletedDocuments.map((d) => d.id);
    await repo.permanentDeleteDocuments(ids);
    set({ deletedDocuments: [] });
  } catch (err) {
    set({
      error: err instanceof Error ? err.message : 'Failed to clear trash',
    });
    throw err;
  }
},

listDocuments: async (category?: DocumentCategory): Promise<Document[]> => {
  const docs = filterDocumentsByCategory(get().documents, category);
  return docs;
},

searchDocuments: async (query: string): Promise<Document[]> => {
  try {
    if (get().documents.length === 0) {
      await get().loadDocuments();
    }
    return searchDocumentsInMemory(get().documents, query);
  } catch (err) {
    set({
      error: err instanceof Error ? err.message : 'Failed to search documents',
    });
    return [];
  }
},
```

保持 `loadDocuments` / `loadDeletedDocuments` / `markAsUsed` / `getDocument` 逻辑，但确保 CRUD **不再**调用 `repo.listDocuments()`。

- [ ] **Step 3: 类型检查**

Run: `pnpm tsc --noEmit`

Expected: 无错误

- [ ] **Step 4: Commit**

```bash
git add src/store/documentStore.ts src/features/document/documentRepository.ts
git commit -m "perf: patch document store locally and search in memory"
```

---

### Task 4: 首页与文档 Tab 去掉重复加载

**Files:**
- Modify: `src/app/(tabs)/index.tsx`
- Modify: `src/app/(tabs)/documents.tsx`

**Interfaces:**
- Consumes: `documents`, `loadDocuments`, `selectedCategory`；分类过滤用 `filterDocumentsByCategory` 或等价 `useMemo`

- [ ] **Step 1: 改首页**

在 `index.tsx`：

1. 增加 `useMemo` import 与：

```ts
import { filterDocumentsByCategory } from '@/features/document/documentQueries';
```

2. 删除 `filteredDocs` state 与依赖 `listDocuments` 的 `useEffect`。

3. 用：

```ts
const filteredDocs = useMemo(
  () =>
    filterDocumentsByCategory(
      documents,
      selectedCategory ? selectedCategory : undefined
    ),
  [documents, selectedCategory]
);
```

4. 分类计数改为：

```ts
const categoryCounts = useMemo(() => {
  const counts = new Map<string, number>();
  for (const d of documents) {
    if (d.isDeleted) continue;
    counts.set(d.category, (counts.get(d.category) ?? 0) + 1);
  }
  return [...categories]
    .sort((a, b) => a.order - b.order)
    .map((cat) => ({
      ...cat,
      count: counts.get(cat.id) ?? 0,
    }));
}, [categories, documents]);
```

5. 删除对 `listDocuments` 的 store 订阅。

- [ ] **Step 2: 改文档 Tab**

在 `documents.tsx`：

1. 删除本地 `documents` state 与两个加载 `useEffect`。
2. 直接：

```ts
const documents = useDocumentStore((state) => state.documents);
const isLoading = useDocumentStore((state) => state.isLoading);
const loadDocuments = useDocumentStore((state) => state.loadDocuments);

useEffect(() => {
  loadDocuments();
}, [loadDocuments]);
```

3. 分类 chips：用 `[...categories].sort(...)`；每类 count 用 `useMemo` 一次 Map 计数（同首页模式），**禁止** `categories.sort` 与每项 `allDocuments.filter`。

4. `renderDocument` 改为稳定按压：可让 `DocumentCard` 接收 `onPressDocument?: (id: string) => void`（见 Task 5），或暂时：

```ts
const renderDocument = useCallback(
  ({ item }: { item: Document }) => (
    <DocumentCard
      document={item}
      onPress={() => handleDocumentPress(item)}
    />
  ),
  [handleDocumentPress]
);
```

（Task 5 会把闭包问题收敛到 memo 友好 API。）

- [ ] **Step 3: 手动冒烟**

Run: `pnpm expo start`

检查：打开首页 → 文档 Tab → 切分类，控制台不应反复出现大量解密相关日志；下拉刷新仍能更新。

- [ ] **Step 4: Commit**

```bash
git add src/app/(tabs)/index.tsx src/app/(tabs)/documents.tsx
git commit -m "perf: use cached documents on home and documents tabs"
```

---

### Task 5: DocumentCard memo + 搜索/回收站 UI

**Files:**
- Modify: `src/components/document/DocumentCard.tsx`
- Modify: `src/app/search.tsx`
- Modify: `src/app/trash.tsx`
- Modify: `src/app/new.tsx`（若有原地 sort）
- Modify: `src/app/document/[id]/edit.tsx`（若有原地 sort）

**Interfaces:**
- Produces: `DocumentCard` 用 `memo`；可选 props 保持 `onPress: () => void`（父级用 `extraData` 或 id-based handler map 尽量稳定）

- [ ] **Step 1: memo DocumentCard**

将 `DocumentCard.tsx` 改为：

```tsx
import { memo } from 'react';
import { Pressable, Text, View } from 'react-native';
// ... existing imports

function formatRelativeDate(timestamp: number): string {
  const date = new Date(timestamp);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return '今天';
  if (diffDays === 1) return '昨天';
  if (diffDays < 7) return `${diffDays}天前`;
  return date.toLocaleDateString();
}

function DocumentCard({ document, onPress, onLongPress }: DocumentCardProps) {
  const getCategoryById = useCategoryStore((state) => state.getCategoryById);
  const category = getCategoryById(document.category);
  // ... rest unchanged, use formatRelativeDate(...)
}

export default memo(DocumentCard);
```

- [ ] **Step 2: 搜索页**

1. `handleSearch` 只 `setQuery(text)`，**不要** `addRecentSearch`。
2. 在 `onSubmitEditing` / 清空前有结果时 / 点击历史项时调用 `addRecentSearch`：

```ts
const commitRecentSearch = useCallback(
  (text: string) => {
    const trimmed = text.trim();
    if (trimmed) addRecentSearch(trimmed);
  },
  [addRecentSearch]
);

const handleSearch = useCallback((text: string) => {
  setQuery(text);
}, []);

// TextInput:
// onChangeText={handleSearch}
// onSubmitEditing={() => commitRecentSearch(query)}
```

3. debounce effect 保持 200ms，调用 store `searchDocuments`（已是内存路径）。
4. `ListEmptyComponent` 用 `useCallback`/`useMemo` 稳定。

- [ ] **Step 3: 回收站批量清空**

```ts
const clearDeletedDocuments = useDocumentStore(
  (state) => state.clearDeletedDocuments
);

// handleClearAll onPress:
await clearDeletedDocuments();
```

删除 `for (const doc of deletedDocuments) await permanentDeleteDocument(...)`。

- [ ] **Step 4: 修复原地 sort**

在所有 `categories.sort(` 处改为 `[...categories].sort(`（`new.tsx`、`edit.tsx`、`documents.tsx`、`index.tsx` 等）。

- [ ] **Step 5: Commit**

```bash
git add src/components/document/DocumentCard.tsx src/app/search.tsx src/app/trash.tsx src/app/new.tsx src/app/document/[id]/edit.tsx
git commit -m "perf: memo DocumentCard and fix search/trash hot paths"
```

---

### Task 6: 稳定 TabBar + 可选 PIN 让步

**Files:**
- Modify: `src/app/(tabs)/_layout.tsx`
- Modify: `src/store/authStore.ts`（可选）

- [ ] **Step 1: 稳定 tabBar**

将 `CustomTabBar` 提到模块作用域（已是），并把：

```tsx
tabBar={(props) => <CustomTabBar {...props} />}
```

改为：

```tsx
tabBar={CustomTabBar}
```

（若类型不匹配，使用：）

```tsx
tabBar={(props) => <CustomTabBar {...props} />}
```

仅当必须内联时，用组件外常量：

```tsx
function renderTabBar(props: React.ComponentProps<typeof CustomTabBar>) {
  return <CustomTabBar {...props} />;
}
// tabBar={renderTabBar}
```

模块级函数引用稳定即可。

FAB `style` 抽到模块常量 `FAB_STYLE`。

- [ ] **Step 2（可选）: hashPin 分块**

替换 `hashPin`：

```ts
async function hashPin(pin: string, salt: string): Promise<string> {
  const combined = pin + salt;
  let hash = '';
  const ITERATIONS = 10000;
  const CHUNK = 500;
  for (let i = 0; i < ITERATIONS; i++) {
    hash = simpleHash(combined + hash + i);
    if (i > 0 && i % CHUNK === 0) {
      await new Promise<void>((resolve) => setTimeout(resolve, 0));
    }
  }
  return hash;
}
```

- [ ] **Step 3: 类型检查 + 单测**

Run:

```bash
pnpm test
pnpm tsc --noEmit
```

Expected: 全部通过

- [ ] **Step 4: Commit**

```bash
git add src/app/(tabs)/_layout.tsx src/store/authStore.ts
git commit -m "perf: stabilize tab bar and yield during PIN hashing"
```

---

### Task 7: 端到端验收

**Files:** 无代码变更（除非发现回归）

- [ ] **Step 1: 按 spec 验收清单手动验证**

1. 冷启动：首页与文档 Tab 只触发一次 `loadDocuments`（可在 `loadDocuments` 临时 `console.log` 计数，验完删除）。
2. 切换分类：无额外 SQLite list（可用 log 包一层 `repo.listDocuments`）。
3. 搜索：输入时 `recentSearches` 不每键增长；提交后才增加。
4. 新建/编辑/软删/恢复/永久删：列表正确且无全量刷新。
5. 清空回收站：一次清空，列表变空。
6. PIN 解锁（若做了 Task 6 Step 2）：输入过程 UI 不长时间冻结。

- [ ] **Step 2: 清理临时日志并最终检查**

Run: `pnpm test && pnpm tsc --noEmit && pnpm expo lint`

Expected: 通过

- [ ] **Step 3: 若有清理提交**

```bash
git add -A
git commit -m "chore: remove temporary perf verification logs"
```

（若无日志变更则跳过）

---

## Spec Coverage Checklist

| Spec 要求 | Task |
|-----------|------|
| 一次 load + 内存复用 | 3, 4 |
| 搜索走缓存 / 空则先 load | 1, 3, 5 |
| CRUD 局部 patch | 3 |
| `isLoading` 收紧 | 3 |
| FlatList 稳定 + DocumentCard memo | 4, 5 |
| 首页去掉 listDocuments effect | 4 |
| 分类计数 useMemo / 禁止原地 sort | 4, 5 |
| recentSearches 非每键写入 | 5 |
| Tab bar 稳定 | 6 |
| 回收站批量清空 | 3, 5 |
| PIN 分块（可选） | 6 |
| 不做 FlashList / schema / 延迟解密 | 全局约束 |

## Self-Review Notes

- 无 TBD/占位步骤。
- `clearDeletedDocuments` / `permanentDeleteDocuments` 在 Task 3 定义，Task 5 消费，签名一致。
- `listDocuments` 保留为内存 API，满足「保留 API」spec 决定。
