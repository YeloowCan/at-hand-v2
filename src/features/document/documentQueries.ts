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
