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
