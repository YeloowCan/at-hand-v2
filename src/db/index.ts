/**
 * Database module - exports all database utilities
 *
 * Usage:
 * import { initDatabase, getDatabase } from '@/db';
 */

export {
  getDatabase,
  closeDatabase,
  initDatabase,
  getSchemaVersion,
  withTransaction,
  isDatabaseReady,
} from './database';

export { runMigrations, resetDatabase } from './migrations';

export {
  SCHEMA_VERSION,
  CREATE_DOCUMENTS_TABLE,
  CREATE_ATTACHMENTS_TABLE,
  CREATE_SETTINGS_TABLE,
  CREATE_INDEXES,
  type TableName,
  type DocumentRow,
  type AttachmentRow,
  type SettingRow,
} from './schema';
