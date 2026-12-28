import fs from 'fs';
import path from 'path';
import type Database from 'better-sqlite3';
import { backfillDefaultIngredients, backfillDefaultPhotos, seedDefaultDishes } from '../data/defaultDishes';
import { getDb } from '../db';

const MIGRATIONS_DIR = __dirname;

interface MigrationRecord {
  id: number;
  filename: string;
  applied_at: string;
}

/** 为已有的情侣空间补齐默认菜品（新空间在创建时写入） */
function backfillDefaultDishes(db: Database.Database): void {
  const spaces = db.prepare('SELECT couple_space_id, user1_id FROM couple_spaces').all() as {
    couple_space_id: number;
    user1_id: number;
  }[];
  for (const space of spaces) {
    seedDefaultDishes(db, space.couple_space_id, space.user1_id);
  }
}

/** 需要代码逻辑的数据迁移，在全部 SQL 迁移之后执行，同样只执行一次 */
const DATA_MIGRATIONS: { name: string; run: (db: Database.Database) => void }[] = [
  { name: 'data_001_backfill_default_dishes', run: backfillDefaultDishes },
  { name: 'data_002_backfill_default_ingredients', run: backfillDefaultIngredients },
  { name: 'data_003_backfill_default_photos', run: backfillDefaultPhotos },
  // 默认菜品增加后再补一次，已有的（包括删除过的）会跳过
  { name: 'data_004_add_more_default_dishes', run: backfillDefaultDishes },
];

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

  const apply = (name: string, run: () => void) => {
    if (appliedSet.has(name)) return;

    // Run each migration in a transaction
    db.transaction(() => {
      run();
      insertMigration.run(name);
    })();
    console.log(`Migration applied: ${name}`);
  };

  for (const file of files) {
    apply(file, () => db.exec(fs.readFileSync(path.join(MIGRATIONS_DIR, file), 'utf-8')));
  }
  for (const migration of DATA_MIGRATIONS) {
    apply(migration.name, () => migration.run(db));
  }

  console.log('All migrations completed.');
}
