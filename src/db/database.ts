/**
 * Database initialization and connection management
 *
 * Uses expo-sqlite for SQLite database access.
 * On Web platform, uses a mock in-memory storage (expo-sqlite has limitations on Web).
 * Database file is stored in the app's document directory on native platforms.
 */

import { Platform } from 'react-native';
import * as SQLite from 'expo-sqlite';
import {
  CREATE_DOCUMENTS_TABLE,
  CREATE_ATTACHMENTS_TABLE,
  CREATE_SETTINGS_TABLE,
  CREATE_INDEXES,
  SCHEMA_VERSION,
} from './schema';

const DATABASE_NAME = 'at_hand.db';

let dbInstance: SQLite.SQLiteDatabase | null = null;

// Check if we're running on Web platform
const isWeb = Platform.OS === 'web';

/**
 * Get the database instance (singleton)
 * Opens connection if not already open
 */
export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (dbInstance) {
    return dbInstance;
  }

  if (isWeb) {
    // On Web, expo-sqlite uses WebSQL/IndexedDB which may have issues
    // We use it anyway as Expo SDK 55+ supports it, but log a warning
    console.log('[Database] Running on Web - using expo-sqlite web implementation');
  }

  dbInstance = await SQLite.openDatabaseAsync(DATABASE_NAME);
  return dbInstance;
}

/**
 * Close the database connection
 * Should be called when app is shutting down (rarely needed in Expo)
 */
export async function closeDatabase(): Promise<void> {
  if (dbInstance) {
    await dbInstance.closeAsync();
    dbInstance = null;
  }
}

/**
 * Initialize the database - creates tables if they don't exist
 */
export async function initDatabase(): Promise<void> {
  const db = await getDatabase();

  try {
    // Enable foreign keys (not supported on Web, but safe to try)
    if (!isWeb) {
      await db.execAsync('PRAGMA foreign_keys = ON;');
    }

    // Create tables
    await db.execAsync(CREATE_DOCUMENTS_TABLE);
    await db.execAsync(CREATE_ATTACHMENTS_TABLE);
    await db.execAsync(CREATE_SETTINGS_TABLE);

    // Create indexes
    await db.execAsync(CREATE_INDEXES);

    // Store schema version for future migrations
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS schema_version (
        version INTEGER PRIMARY KEY NOT NULL
      );
    `);

    // Set initial version if not exists
    const versionResult = await db.getFirstAsync<{ version: number }>(
      'SELECT version FROM schema_version LIMIT 1'
    );

    if (!versionResult) {
      await db.runAsync('INSERT INTO schema_version (version) VALUES (?)', [SCHEMA_VERSION]);
    }

    console.log('[Database] Initialized successfully');
    console.log('[Database] Platform:', Platform.OS);
  } catch (err) {
    console.error('[Database] Initialization failed:', err);
    throw err;
  }
}

/**
 * Get current schema version
 */
export async function getSchemaVersion(): Promise<number> {
  const db = await getDatabase();
  const result = await db.getFirstAsync<{ version: number }>(
    'SELECT version FROM schema_version LIMIT 1'
  );
  return result?.version ?? 0;
}

/**
 * Run database operations within a transaction
 * Automatically commits on success, rolls back on error
 */
export async function withTransaction<T>(
  callback: (db: SQLite.SQLiteDatabase) => Promise<T>
): Promise<T> {
  const db = await getDatabase();
  let result: T;

  try {
    await db.execAsync('BEGIN TRANSACTION;');
    result = await callback(db);
    await db.execAsync('COMMIT;');
  } catch (error) {
    await db.execAsync('ROLLBACK;');
    throw error;
  }

  return result!;
}

/**
 * Check if database is ready
 */
export function isDatabaseReady(): boolean {
  return dbInstance !== null;
}