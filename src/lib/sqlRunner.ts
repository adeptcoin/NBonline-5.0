/* eslint-disable @typescript-eslint/no-explicit-any */
import initSqlJs from 'sql.js';

let dbInstance: any = null;
let sqlPromise: Promise<any> | null = null;

export async function getSqlDb(): Promise<any> {
  if (dbInstance) return dbInstance;
  if (sqlPromise) return sqlPromise;

  sqlPromise = (async () => {
    let SQL: any;
    try {
      SQL = await initSqlJs({
        locateFile: (file) => `/${file}`,
      });
    } catch (primaryErr) {
      console.warn('Local WASM load attempt, trying CDN fallback...', primaryErr);
      SQL = await initSqlJs({
        locateFile: (file) => `https://cdn.jsdelivr.net/npm/sql.js@1.14.2/dist/${file}`,
      });
    }
    dbInstance = new SQL.Database();

    // Pre-populate with sample tables and data for instant developer experimentation
    dbInstance.run(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        role TEXT NOT NULL,
        email TEXT UNIQUE,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS projects (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        title TEXT NOT NULL,
        language TEXT NOT NULL,
        stars INTEGER DEFAULT 0,
        FOREIGN KEY (user_id) REFERENCES users (id)
      );

      CREATE TABLE IF NOT EXISTS commits (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        project_id INTEGER,
        message TEXT NOT NULL,
        committed_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      INSERT OR IGNORE INTO users (id, name, role, email) VALUES
        (1, 'Alex Rivera', 'Senior Architect', 'alex@nbonline.dev'),
        (2, 'Sarah Chen', 'Full Stack Engineer', 'sarah@nbonline.dev'),
        (3, 'Marcus Vance', 'Data Scientist', 'marcus@nbonline.dev'),
        (4, 'Elena Rostova', 'DevOps Lead', 'elena@nbonline.dev');

      INSERT OR IGNORE INTO projects (id, user_id, title, language, stars) VALUES
        (1, 1, 'Pyodide WASM Engine', 'Python', 1420),
        (2, 2, 'Monaco IDE Studio', 'TypeScript', 980),
        (3, 3, 'Matplotlib Visualizer', 'Python', 650),
        (4, 1, 'Tkinter Bridge WASM', 'C++', 1120),
        (5, 4, 'Cloud Sandbox', 'Rust', 430);

      INSERT OR IGNORE INTO commits (project_id, message) VALUES
        (1, 'Initial commit of WebAssembly Pyodide runtime'),
        (1, 'Fix Tkinter canvas and geometry calculations'),
        (2, 'Add side-by-side split editor and extensions panel'),
        (3, 'Support high-DPI raster plot generation');
    `);

    return dbInstance;
  })();

  return sqlPromise;
}

export interface SqlQueryResult {
  columns: string[];
  values: any[][];
  rowsAffected?: number;
  executionTimeMs: number;
}

export async function executeSqlQuery(sql: string): Promise<SqlQueryResult[]> {
  const db = await getSqlDb();
  const startTime = performance.now();

  try {
    const results = db.exec(sql);
    const endTime = performance.now();
    const executionTimeMs = Math.round((endTime - startTime) * 100) / 100;

    if (!results || results.length === 0) {
      return [
        {
          columns: ['Status'],
          values: [['Statement executed successfully (0 rows returned)']],
          executionTimeMs,
        },
      ];
    }

    return results.map((r: any) => ({
      columns: r.columns,
      values: r.values,
      executionTimeMs,
    }));
  } catch (err: any) {
    throw new Error(`SQL Error: ${err.message || String(err)}`);
  }
}
