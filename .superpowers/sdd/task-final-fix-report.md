# Final Fix Report: Whole-branch Important Findings

**Status:** ✅ Fixed  
**Branch:** `perf/cache-first-optimization`  
**Commit message:** `fix: dedupe document load and prefer store cache`

## Findings Fixed

| # | Finding | Fix |
|---|---------|-----|
| 1 | Cold start may call `loadDocuments` twice (Home + Documents tabs) | `documentsHydrated` flag + in-flight Promise dedupe + `loadDocuments(force?)`; Home pull-to-refresh passes `true` |
| 2 | Detail/edit should prefer store cache | `getDocument` checks `documents` then `deletedDocuments` before `repo.getDocument` |
| 3 | softDelete/restore cache miss leaves store stale | On miss after repo success, `loadDocuments(true)` + `loadDeletedDocuments()` |
| 4 | Trash clear error copy | `部分文档删除失败` → `清空失败，请重试` |

## Files Changed

- `src/store/documentStore.ts`
- `src/app/(tabs)/index.tsx`
- `src/app/trash.tsx`

## Verification

| Command | Result |
|---------|--------|
| `pnpm test` | ✅ 1 file / 4 tests passed (vitest, ~815ms) |
| `pnpm tsc --noEmit` | ✅ exit 0 |
