/**
 * Database schema definitions for SQLite
 *
 * Tables:
 * - documents: stores all document records (including soft-deleted)
 * - attachments: stores attachment metadata (not file content)
 */

export const SCHEMA_VERSION = 1;

export const CREATE_DOCUMENTS_TABLE = `
  CREATE TABLE IF NOT EXISTS documents (
    id TEXT PRIMARY KEY NOT NULL,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    category TEXT NOT NULL,
    tags TEXT NOT NULL DEFAULT '[]',
    attachments TEXT NOT NULL DEFAULT '[]',
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL,
    last_used_at INTEGER,
    is_deleted INTEGER NOT NULL DEFAULT 0
  );
`;

export const CREATE_ATTACHMENTS_TABLE = `
  CREATE TABLE IF NOT EXISTS attachments (
    id TEXT PRIMARY KEY NOT NULL,
    document_id TEXT NOT NULL,
    filename TEXT NOT NULL,
    filepath TEXT NOT NULL,
    mime_type TEXT NOT NULL,
    size INTEGER NOT NULL,
    created_at INTEGER NOT NULL,
    FOREIGN KEY (document_id) REFERENCES documents(id) ON DELETE CASCADE
  );
`;

export const CREATE_SETTINGS_TABLE = `
  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY NOT NULL,
    value TEXT NOT NULL
  );
`;

export const CREATE_INDEXES = `
  CREATE INDEX IF NOT EXISTS idx_documents_category ON documents(category);
  CREATE INDEX IF NOT EXISTS idx_documents_is_deleted ON documents(is_deleted);
  CREATE INDEX IF NOT EXISTS idx_documents_updated_at ON documents(updated_at);
  CREATE INDEX IF NOT EXISTS idx_documents_last_used_at ON documents(last_used_at);
  CREATE INDEX IF NOT EXISTS idx_attachments_document_id ON attachments(document_id);
`;

export type TableName = 'documents' | 'attachments' | 'settings';

export interface DocumentRow {
  id: string;
  title: string;
  content: string;
  category: string;
  tags: string; // JSON string
  attachments: string; // JSON string
  created_at: number;
  updated_at: number;
  last_used_at: number | null;
  is_deleted: number; // 0 or 1
}

export interface AttachmentRow {
  id: string;
  document_id: string;
  filename: string;
  filepath: string;
  mime_type: string;
  size: number;
  created_at: number;
}

export interface SettingRow {
  key: string;
  value: string;
}
