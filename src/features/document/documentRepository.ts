/**
 * Document Repository - SQLite-backed document storage with AES-256 encryption
 *
 * Responsibilities:
 * - CRUD operations for documents
 * - Encryption/decryption of sensitive fields (title, content)
 * - Soft delete / restore / permanent delete
 * - Full-text search (in-memory, due to encrypted storage)
 * - Recent usage tracking
 *
 * Initialize before use:
 *   await initDocumentRepository();
 */

import { getDatabase } from '@/db/database';
import type { DocumentRow } from '@/db/schema';
import type {
  Document,
  DocumentCategory,
  CreateDocumentInput,
  UpdateDocumentInput,
} from './types';
import { getOrCreateMasterKey, encrypt, decrypt } from '@/utils/encryption';
import { searchDocumentsInMemory } from './documentQueries';

// ------------------------------------------------------------------
// Module state
// ------------------------------------------------------------------

let masterKey: string | null = null;

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2);
}

function getKey(): string {
  if (!masterKey) {
    throw new Error(
      'Document repository not initialized. Call initDocumentRepository() first.'
    );
  }
  return masterKey;
}

// ------------------------------------------------------------------
// Initialization
// ------------------------------------------------------------------

/**
 * Initialize the document repository.
 * Loads or creates the master encryption key.
 */
export async function initDocumentRepository(): Promise<void> {
  if (masterKey) return;
  masterKey = await getOrCreateMasterKey();
  console.log('[DocumentRepository] Initialized');
}

// ------------------------------------------------------------------
// Row mapping
// ------------------------------------------------------------------

function rowToDocument(row: DocumentRow): Document {
  const key = getKey();
  return {
    id: row.id,
    title: decrypt(row.title, key),
    content: decrypt(row.content, key),
    category: row.category as DocumentCategory,
    tags: JSON.parse(row.tags),
    attachments: JSON.parse(row.attachments),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    lastUsedAt: row.last_used_at,
    isDeleted: Boolean(row.is_deleted),
  };
}

// ------------------------------------------------------------------
// CRUD Operations
// ------------------------------------------------------------------

/**
 * Create a new document
 */
export async function createDocument(
  input: CreateDocumentInput
): Promise<Document> {
  const db = await getDatabase();
  const key = getKey();
  const id = generateId();
  const now = Date.now();

  const titleEncrypted = await encrypt(input.title, key);
  const contentEncrypted = await encrypt(input.content, key);

  await db.runAsync(
    `INSERT INTO documents (
      id, title, content, category, tags, attachments,
      created_at, updated_at, last_used_at, is_deleted
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      titleEncrypted,
      contentEncrypted,
      input.category,
      JSON.stringify(input.tags),
      JSON.stringify(input.attachments),
      input.createdAt ?? now,
      input.updatedAt ?? now,
      input.lastUsedAt ?? null,
      input.isDeleted ? 1 : 0,
    ]
  );

  return {
    id,
    title: input.title,
    content: input.content,
    category: input.category,
    tags: input.tags,
    attachments: input.attachments,
    createdAt: input.createdAt ?? now,
    updatedAt: input.updatedAt ?? now,
    lastUsedAt: input.lastUsedAt ?? null,
    isDeleted: input.isDeleted ?? false,
  };
}

/**
 * Get a single document by ID (excludes soft-deleted)
 */
export async function getDocument(id: string): Promise<Document | null> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<DocumentRow>(
    'SELECT * FROM documents WHERE id = ? AND is_deleted = 0',
    [id]
  );

  if (!row) return null;
  return rowToDocument(row);
}

/**
 * Update an existing document
 * Reads existing data, merges updates, and re-encrypts
 */
export async function updateDocument(
  id: string,
  updates: UpdateDocumentInput
): Promise<void> {
  const db = await getDatabase();
  const key = getKey();

  const existing = await getDocument(id);
  if (!existing) {
    throw new Error(`Document not found: ${id}`);
  }

  const updated: Document = {
    ...existing,
    ...updates,
    id,
    updatedAt: Date.now(),
  };

  await db.runAsync(
    `UPDATE documents SET
      title = ?, content = ?, category = ?, tags = ?, attachments = ?,
      updated_at = ?, last_used_at = ?, is_deleted = ?
     WHERE id = ?`,
    [
      await encrypt(updated.title, key),
      await encrypt(updated.content, key),
      updated.category,
      JSON.stringify(updated.tags),
      JSON.stringify(updated.attachments),
      updated.updatedAt,
      updated.lastUsedAt,
      updated.isDeleted ? 1 : 0,
      id,
    ]
  );
}

/**
 * Soft delete a document (moves to trash)
 */
export async function softDeleteDocument(id: string): Promise<void> {
  const db = await getDatabase();
  await db.runAsync(
    'UPDATE documents SET is_deleted = 1, updated_at = ? WHERE id = ?',
    [Date.now(), id]
  );
}

/**
 * Restore a soft-deleted document
 */
export async function restoreDocument(id: string): Promise<void> {
  const db = await getDatabase();
  await db.runAsync(
    'UPDATE documents SET is_deleted = 0, updated_at = ? WHERE id = ?',
    [Date.now(), id]
  );
}

/**
 * Permanently delete a document
 */
export async function permanentDeleteDocument(id: string): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM documents WHERE id = ?', [id]);
}

/**
 * Permanently delete multiple documents
 */
export async function permanentDeleteDocuments(ids: string[]): Promise<void> {
  if (ids.length === 0) return;
  const db = await getDatabase();
  const placeholders = ids.map(() => '?').join(',');
  await db.runAsync(
    `DELETE FROM documents WHERE id IN (${placeholders})`,
    ids
  );
}

// ------------------------------------------------------------------
// Query Operations
// ------------------------------------------------------------------

/**
 * List all non-deleted documents, sorted by lastUsedAt desc, then updatedAt desc
 */
export async function listDocuments(
  category?: DocumentCategory
): Promise<Document[]> {
  const db = await getDatabase();

  let rows: DocumentRow[];
  if (category) {
    rows = await db.getAllAsync<DocumentRow>(
      `SELECT * FROM documents
       WHERE is_deleted = 0 AND category = ?
       ORDER BY last_used_at DESC, updated_at DESC`,
      [category]
    );
  } else {
    rows = await db.getAllAsync<DocumentRow>(
      `SELECT * FROM documents
       WHERE is_deleted = 0
       ORDER BY last_used_at DESC, updated_at DESC`
    );
  }

  return rows.map(rowToDocument);
}

/**
 * List all soft-deleted documents, sorted by updatedAt desc
 */
export async function listDeletedDocuments(): Promise<Document[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<DocumentRow>(
    `SELECT * FROM documents
     WHERE is_deleted = 1
     ORDER BY updated_at DESC`
  );
  return rows.map(rowToDocument);
}

/**
 * Search documents by title, content, or tags.
 * Searches are performed in-memory because title/content are encrypted in DB.
 */
export async function searchDocuments(query: string): Promise<Document[]> {
  const allDocs = await listDocuments();
  return searchDocumentsInMemory(allDocs, query);
}

// ------------------------------------------------------------------
// Usage Tracking
// ------------------------------------------------------------------

/**
 * Mark a document as recently used
 */
export async function markAsUsed(id: string): Promise<void> {
  const db = await getDatabase();
  await db.runAsync(
    'UPDATE documents SET last_used_at = ? WHERE id = ?',
    [Date.now(), id]
  );
}

// ------------------------------------------------------------------
// Utility
// ------------------------------------------------------------------

/**
 * Check if a document exists (including soft-deleted)
 */
export async function documentExists(id: string): Promise<boolean> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM documents WHERE id = ?',
    [id]
  );
  return (row?.count ?? 0) > 0;
}

/**
 * Get the total count of non-deleted documents
 */
export async function getDocumentCount(): Promise<number> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM documents WHERE is_deleted = 0'
  );
  return row?.count ?? 0;
}
