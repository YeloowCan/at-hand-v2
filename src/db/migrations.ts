/**
 * Database migration management
 *
 * Handles schema migrations between versions.
 * Migrations are run sequentially - each version must be migrated
 * before moving to the next.
 */

import { getDatabase, getSchemaVersion } from './database';
import { SCHEMA_VERSION } from './schema';

interface Migration {
  version: number;
  up: () => Promise<void>;
  down: () => Promise<void>;
}

/**
 * Migration from version 0 to 1 (initial schema)
 * This is handled in initDatabase, but defined here for completeness
 */
const migration_0_to_1: Migration = {
  version: 1,
  up: async () => {
    // Initial schema is created in initDatabase()
    // No additional migration needed
    console.log('[Migration] v0 -> v1: Initial schema applied');
  },
  down: async () => {
    const db = await getDatabase();
    // This would drop all tables - use with caution
    await db.execAsync(`
      DROP TABLE IF EXISTS attachments;
      DROP TABLE IF EXISTS documents;
      DROP TABLE IF EXISTS settings;
      DROP TABLE IF EXISTS schema_version;
    `);
    console.log('[Migration] v1 -> v0: All tables dropped');
  },
};

const migrations: Migration[] = [migration_0_to_1];

/**
 * Run all pending migrations
 * Called on app startup after initDatabase
 */
export async function runMigrations(): Promise<void> {
  const currentVersion = await getSchemaVersion();

  if (currentVersion >= SCHEMA_VERSION) {
    console.log('[Migration] Database is up to date (v' + currentVersion + ')');
    return;
  }

  console.log('[Migration] Current schema version:', currentVersion);
  console.log('[Migration] Target schema version:', SCHEMA_VERSION);
  console.log('[Migration] Running', SCHEMA_VERSION - currentVersion, 'migrations...');

  for (const migration of migrations) {
    if (migration.version > currentVersion) {
      console.log('[Migration] Running migration to v' + migration.version + '...');
      await migration.up();
        const db = await getDatabase();
      await db.runAsync('UPDATE schema_version SET version = ?', [migration.version]);
      console.log('[Migration] Successfully migrated to v' + migration.version);
    }
  }
}

/**
 * Reset database to version 0 (drops all data)
 * Use with extreme caution - this is irreversible
 */
export async function resetDatabase(): Promise<void> {
  const migration = migrations[migrations.length - 1];
  if (migration) {
    await migration.down();
  }
}

/**
 * Get the number of migrations that would run
 */
export function getPendingMigrationCount(currentVersion: number): number {
  return migrations.filter((m) => m.version > currentVersion).length;
}
