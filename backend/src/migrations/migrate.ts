import fs from 'fs';
import path from 'path';
import { getDb } from '../db';

const MIGRATIONS_DIR = __dirname;

interface MigrationRecord {
  id: number;
  filename: string;
  applied_at: string;
}

export function runMigrations(): void {
  const db = getDb();

  // Create migrations tracking table
  db.exec(`
    CREATE TABLE IF NOT EXISTS _migrations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      filename TEXT NOT NULL UNIQUE,
      applied_at TEXT NOT NULL DEFAULT (datetime('now'))
    )
  `);

  // Get list of applied migrations
  const applied = db.prepare('SELECT filename FROM _migrations').all() as MigrationRecord[];
  const appliedSet = new Set(applied.map((m) => m.filename));

  // Read and sort migration SQL files
  const files = fs
    .readdirSync(MIGRATIONS_DIR)
    .filter((f) => f.endsWith('.sql'))
    .sort();

  const insertMigration = db.prepare('INSERT INTO _migrations (filename) VALUES (?)');

  for (const file of files) {
    if (appliedSet.has(file)) {
      continue;
    }

    const sql = fs.readFileSync(path.join(MIGRATIONS_DIR, file), 'utf-8');
    console.log(`Running migration: ${file}`);

    // Run each migration in a transaction
    const runInTransaction = db.transaction(() => {
      db.exec(sql);
      insertMigration.run(file);
    });
    runInTransaction();

    console.log(`Migration applied: ${file}`);
  }

  console.log('All migrations completed.');
}
