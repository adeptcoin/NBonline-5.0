/* eslint-disable @typescript-eslint/no-explicit-any */
import initSqlJs from 'sql.js';
import { getDB } from './db';

let dbInstance: any = null;
let sqlPromise: Promise<any> | null = null;
let sqlJsModule: any = null;

const SQLITE_STORE_NAME = 'sqlite_db';
const SQLITE_RECORD_ID = 'main_database';

export interface SqlQueryResult {
  statement?: string;
  columns: string[];
  values: any[][];
  rowsAffected?: number;
  executionTimeMs: number;
}

export interface TableColumnSchema {
  cid: number;
  name: string;
  type: string;
  notnull: number;
  dflt_value: any;
  pk: number;
}

export interface TableSchema {
  name: string;
  type: 'table' | 'view';
  sql: string;
  rowCount: number;
  columns: TableColumnSchema[];
}

/**
 * Load saved SQLite binary from IndexedDB
 */
async function loadSavedDatabaseFromIndexedDB(): Promise<Uint8Array | null> {
  try {
    const db = await getDB();
    if (!db.objectStoreNames.contains(SQLITE_STORE_NAME)) {
      return null;
    }
    const tx = db.transaction(SQLITE_STORE_NAME, 'readonly');
    const store = tx.objectStore(SQLITE_STORE_NAME);
    const req = store.get(SQLITE_RECORD_ID);

    return new Promise((resolve) => {
      req.onsuccess = () => {
        if (req.result && req.result.data) {
          resolve(new Uint8Array(req.result.data));
        } else {
          resolve(null);
        }
      };
      req.onerror = () => resolve(null);
    });
  } catch (err) {
    console.warn('Failed to load SQLite DB from IndexedDB:', err);
    return null;
  }
}

/**
 * Save current SQLite binary into IndexedDB
 */
export async function saveSqlDbToIndexedDB(): Promise<void> {
  if (!dbInstance) return;
  try {
    const binary = dbInstance.export();
    const db = await getDB();
    if (!db.objectStoreNames.contains(SQLITE_STORE_NAME)) {
      return;
    }
    const tx = db.transaction(SQLITE_STORE_NAME, 'readwrite');
    const store = tx.objectStore(SQLITE_STORE_NAME);
    store.put({
      id: SQLITE_RECORD_ID,
      data: binary.buffer,
      size: binary.length,
      updatedAt: Date.now(),
    });
  } catch (err) {
    console.warn('Failed to save SQLite DB to IndexedDB:', err);
  }
}

/**
 * Initialize or get singleton SQL.Database instance with IndexedDB persistence
 */
export async function getSqlDb(): Promise<any> {
  if (dbInstance) return dbInstance;
  if (sqlPromise) return sqlPromise;

  sqlPromise = (async () => {
    if (!sqlJsModule) {
      try {
        sqlJsModule = await initSqlJs({
          locateFile: (file) => `/${file}`,
        });
      } catch (primaryErr) {
        console.warn('Local WASM load attempt failed, trying CDN fallback...', primaryErr);
        sqlJsModule = await initSqlJs({
          locateFile: (file) => `https://cdn.jsdelivr.net/npm/sql.js@1.14.2/dist/${file}`,
        });
      }
    }

    // Check if we have persistent database in IndexedDB
    const savedData = await loadSavedDatabaseFromIndexedDB();
    if (savedData && savedData.length > 0) {
      try {
        dbInstance = new sqlJsModule.Database(savedData);
        return dbInstance;
      } catch (e) {
        console.warn('Corrupt SQLite data in IndexedDB, creating fresh database:', e);
      }
    }

    // Fresh initialization with pre-populated schema
    dbInstance = new sqlJsModule.Database();
    initDefaultSchema(dbInstance);
    await saveSqlDbToIndexedDB();

    return dbInstance;
  })();

  return sqlPromise;
}

/**
 * Seed default schema and developer sample data
 */
function initDefaultSchema(db: any) {
  db.run(`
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
      committed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (project_id) REFERENCES projects (id)
    );

    CREATE TABLE IF NOT EXISTS system_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      level TEXT NOT NULL,
      subsystem TEXT NOT NULL,
      message TEXT NOT NULL,
      logged_at DATETIME DEFAULT CURRENT_TIMESTAMP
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
      (5, 4, 'Minimal Linux WASM OS', 'C / POSIX', 2350);

    INSERT OR IGNORE INTO commits (project_id, message) VALUES
      (1, 'Initial commit of WebAssembly Pyodide runtime'),
      (1, 'Fix Tkinter canvas and geometry calculations'),
      (2, 'Add side-by-side split editor and extensions panel'),
      (3, 'Support high-DPI raster plot generation'),
      (5, 'Mount IndexedDB virtual filesystem as root ext4 device');

    INSERT OR IGNORE INTO system_logs (level, subsystem, message) VALUES
      ('INFO', 'kernel', 'Linux 6.1 WASM subsystem booted successfully'),
      ('INFO', 'vfs', 'Mounted IndexedDB ext4 root filesystem on /'),
      ('INFO', 'sqlite3', 'SQLite 3.45 WebAssembly persistent engine ready');
  `);
}

/**
 * Execute one or more SQL queries, auto-persisting mutations to IndexedDB
 */
export async function executeSqlQuery(sql: string): Promise<SqlQueryResult[]> {
  const db = await getSqlDb();
  const trimmed = sql.trim();
  if (!trimmed) {
    return [];
  }

  const startTime = performance.now();

  try {
    // Detect if statement is a mutation to persist
    const isMutation = /\b(CREATE|INSERT|UPDATE|DELETE|DROP|ALTER|REPLACE|TRUNCATE|BEGIN|COMMIT)\b/i.test(trimmed);

    const execResults = db.exec(trimmed);
    const endTime = performance.now();
    const executionTimeMs = Math.round((endTime - startTime) * 100) / 100;

    let rowsAffected = 0;
    try {
      rowsAffected = db.getRowsModified();
    } catch {
      // not available or no changes
    }

    if (isMutation) {
      // Persist changes asynchronously to IndexedDB
      saveSqlDbToIndexedDB().catch((err) => console.warn('Sync to IndexedDB failed:', err));
    }

    if (!execResults || execResults.length === 0) {
      return [
        {
          statement: trimmed,
          columns: ['Status'],
          values: [[rowsAffected > 0 ? `Query executed successfully (${rowsAffected} rows modified)` : 'Statement executed successfully (0 rows returned)']],
          rowsAffected,
          executionTimeMs,
        },
      ];
    }

    return execResults.map((r: any) => ({
      statement: trimmed,
      columns: r.columns || [],
      values: r.values || [],
      rowsAffected,
      executionTimeMs,
    }));
  } catch (err: any) {
    throw new Error(`SQLite Error: ${err.message || String(err)}`);
  }
}

/**
 * Introspect complete database schema (tables, views, columns, row counts)
 */
export async function getDatabaseSchema(): Promise<TableSchema[]> {
  const db = await getSqlDb();
  const tablesResult = db.exec(`
    SELECT name, type, sql 
    FROM sqlite_master 
    WHERE type IN ('table', 'view') AND name NOT LIKE 'sqlite_%' 
    ORDER BY name;
  `);

  if (!tablesResult || tablesResult.length === 0 || !tablesResult[0].values) {
    return [];
  }

  const schemas: TableSchema[] = [];

  for (const row of tablesResult[0].values) {
    const tableName = String(row[0]);
    const tableType = String(row[1]) as 'table' | 'view';
    const createSql = String(row[2] || '');

    // Get column definitions
    let columns: TableColumnSchema[] = [];
    try {
      const colResult = db.exec(`PRAGMA table_info("${tableName.replace(/"/g, '""')}");`);
      if (colResult && colResult.length > 0 && colResult[0].values) {
        columns = colResult[0].values.map((c: any[]) => ({
          cid: Number(c[0]),
          name: String(c[1]),
          type: String(c[2] || 'TEXT'),
          notnull: Number(c[3] || 0),
          dflt_value: c[4],
          pk: Number(c[5] || 0),
        }));
      }
    } catch {
      columns = [];
    }

    // Get row count
    let rowCount = 0;
    try {
      const countRes = db.exec(`SELECT COUNT(*) FROM "${tableName.replace(/"/g, '""')}";`);
      if (countRes && countRes[0] && countRes[0].values && countRes[0].values[0]) {
        rowCount = Number(countRes[0].values[0][0]) || 0;
      }
    } catch {
      rowCount = 0;
    }

    schemas.push({
      name: tableName,
      type: tableType,
      sql: createSql,
      rowCount,
      columns,
    });
  }

  return schemas;
}

/**
 * Export raw SQLite database binary
 */
export async function exportSqliteBinary(): Promise<Uint8Array> {
  const db = await getSqlDb();
  return db.export();
}

/**
 * Trigger download of the SQLite database file
 */
export async function downloadSqliteDatabase(fileName = 'database.sqlite'): Promise<void> {
  const binary = await exportSqliteBinary();
  const blob = new Blob([binary], { type: 'application/x-sqlite3' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Import a SQLite database from binary Uint8Array or ArrayBuffer
 */
export async function importSqliteBinary(buffer: Uint8Array | ArrayBuffer): Promise<void> {
  if (!sqlJsModule) {
    await getSqlDb();
  }
  const u8 = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  if (dbInstance) {
    try {
      dbInstance.close();
    } catch {
      // ignore
    }
  }
  dbInstance = new sqlJsModule.Database(u8);
  await saveSqlDbToIndexedDB();
}

/**
 * Reset database to default schema and seed rows
 */
export async function resetSqliteDatabase(): Promise<void> {
  if (!sqlJsModule) {
    await getSqlDb();
  }
  if (dbInstance) {
    try {
      dbInstance.close();
    } catch {
      // ignore
    }
  }
  dbInstance = new sqlJsModule.Database();
  initDefaultSchema(dbInstance);
  await saveSqlDbToIndexedDB();
}

/**
 * Format query results into pretty Unicode Box tables or Markdown for terminal/CLI output
 */
export function formatSqlTable(
  result: SqlQueryResult,
  mode: 'box' | 'markdown' | 'csv' | 'line' = 'box'
): string {
  if (!result.columns || result.columns.length === 0) {
    return '(Empty result set)';
  }

  if (mode === 'csv') {
    const lines = [result.columns.join(',')];
    for (const row of result.values) {
      lines.push(
        row.map((v) => (v === null ? '' : `"${String(v).replace(/"/g, '""')}"`)).join(',')
      );
    }
    return lines.join('\n');
  }

  if (mode === 'line') {
    const lines: string[] = [];
    result.values.forEach((row, rIdx) => {
      lines.push(`*** Record ${rIdx + 1} ***`);
      result.columns.forEach((col, cIdx) => {
        lines.push(`${col.padStart(15)}: ${row[cIdx] === null ? 'NULL' : String(row[cIdx])}`);
      });
      lines.push('');
    });
    return lines.join('\n');
  }

  // Calculate column widths
  const colWidths = result.columns.map((col, idx) => {
    let max = col.length;
    for (const row of result.values) {
      const valStr = row[idx] === null ? 'NULL' : String(row[idx]);
      if (valStr.length > max) max = valStr.length;
    }
    return Math.min(Math.max(max, 4), 40); // Cap width to 40 chars max
  });

  if (mode === 'markdown') {
    const header = '| ' + result.columns.map((c, i) => c.padEnd(colWidths[i])).join(' | ') + ' |';
    const separator = '|-' + colWidths.map((w) => '-'.repeat(w)).join('-|-') + '-|';
    const rows = result.values.map(
      (row) =>
        '| ' +
        row
          .map((v, i) => {
            const str = v === null ? 'NULL' : String(v);
            return (str.length > 40 ? str.slice(0, 37) + '...' : str).padEnd(colWidths[i]);
          })
          .join(' | ') +
        ' |'
    );
    return [header, separator, ...rows].join('\n');
  }

  // Box drawing table (ANSI / Unicode)
  const topBorder = '┌─' + colWidths.map((w) => '─'.repeat(w)).join('─┬─') + '─┐';
  const midBorder = '├─' + colWidths.map((w) => '─'.repeat(w)).join('─┼─') + '─┤';
  const botBorder = '└─' + colWidths.map((w) => '─'.repeat(w)).join('─┴─') + '─┘';

  const header =
    '│ ' +
    result.columns.map((col, i) => `\x1b[1;36m${col.padEnd(colWidths[i])}\x1b[0m`).join(' │ ') +
    ' │';

  const rows = result.values.map(
    (row) =>
      '│ ' +
      row
        .map((v, i) => {
          const isNull = v === null;
          const str = isNull ? 'NULL' : String(v);
          const truncated = str.length > 40 ? str.slice(0, 37) + '...' : str;
          const formatted = isNull ? `\x1b[90m${truncated}\x1b[0m` : truncated;
          // Compensate padEnd for ANSI escape sequences length
          const padLen = colWidths[i] + (isNull ? 9 : 0);
          return formatted.padEnd(padLen);
        })
        .join(' │ ') +
      ' │'
  );

  return [topBorder, header, midBorder, ...rows, botBorder].join('\n');
}

/**
 * Handle SQLite CLI commands in Terminal (e.g. .tables, .schema, queries)
 */
export async function executeSqliteCli(
  command: string,
  state: { mode: 'box' | 'markdown' | 'csv' | 'line'; headers: boolean }
): Promise<string> {
  const trimmed = command.trim();
  if (!trimmed) return '';

  const db = await getSqlDb();

  // Dot commands
  if (trimmed.startsWith('.')) {
    const [dotCmd, ...args] = trimmed.split(/\s+/);
    switch (dotCmd.toLowerCase()) {
      case '.help':
        return `SQLite3 CLI Dot Commands:
  .tables              List all tables and views in database
  .schema [table]      Show the CREATE statements
  .dump                Dump the database in an SQL text format
  .databases           List names and files of attached databases
  .mode [box|csv|line] Set output mode (current: ${state.mode})
  .headers on|off      Turn display of headers on or off
  .reset               Reset database to default seed schema
  .exit / .quit        Exit SQLite3 interactive shell`;

      case '.tables': {
        const schemas = await getDatabaseSchema();
        if (schemas.length === 0) return 'No tables found in database.';
        return schemas.map((s) => `\x1b[1;32m${s.name}\x1b[0m (${s.rowCount} rows)`).join('   ');
      }

      case '.schema': {
        const targetTable = args[0];
        const schemas = await getDatabaseSchema();
        if (targetTable) {
          const match = schemas.find((s) => s.name.toLowerCase() === targetTable.toLowerCase());
          return match ? `${match.sql};` : `Error: table "${targetTable}" not found.`;
        }
        return schemas.map((s) => `${s.sql};`).join('\n\n');
      }

      case '.databases':
        return `seq  name             file\n---  ---------------  --------------------------------------------------\n0    main             IndexedDB://NBonlineDB/sqlite_db (persistent WASM)`;

      case '.mode': {
        const newMode = args[0]?.toLowerCase();
        if (newMode && ['box', 'markdown', 'csv', 'line'].includes(newMode)) {
          state.mode = newMode as any;
          return `Output mode set to: ${state.mode}`;
        }
        return `Current mode: ${state.mode}\nAvailable modes: box, markdown, csv, line`;
      }

      case '.headers': {
        const opt = args[0]?.toLowerCase();
        if (opt === 'on') {
          state.headers = true;
          return 'Headers ON';
        } else if (opt === 'off') {
          state.headers = false;
          return 'Headers OFF';
        }
        return `Headers currently: ${state.headers ? 'ON' : 'OFF'}`;
      }

      case '.reset': {
        await resetSqliteDatabase();
        return 'Database successfully reset to default schema and sample records.';
      }

      case '.dump': {
        const schemas = await getDatabaseSchema();
        const output: string[] = ['PRAGMA foreign_keys=OFF;', 'BEGIN TRANSACTION;'];
        for (const s of schemas) {
          output.push(`${s.sql};`);
          const rowsRes = db.exec(`SELECT * FROM "${s.name.replace(/"/g, '""')}";`);
          if (rowsRes && rowsRes[0] && rowsRes[0].values) {
            for (const r of rowsRes[0].values) {
              const vals = r.map((v: any) =>
                v === null ? 'NULL' : typeof v === 'number' ? v : `'${String(v).replace(/'/g, "''")}'`
              );
              output.push(`INSERT INTO "${s.name}" VALUES(${vals.join(', ')});`);
            }
          }
        }
        output.push('COMMIT;');
        return output.join('\n');
      }

      default:
        return `Error: unknown command or invalid arguments: "${dotCmd}". Enter ".help" for help`;
    }
  }

  // Regular SQL query
  try {
    const results = await executeSqlQuery(trimmed);
    const parts: string[] = [];
    for (const res of results) {
      parts.push(formatSqlTable(res, state.mode));
      parts.push(`\x1b[90mRun time: ${res.executionTimeMs}ms  (${res.values.length} rows)\x1b[0m`);
    }
    return parts.join('\n');
  } catch (err: any) {
    return `\x1b[1;31mError:\x1b[0m ${err.message || String(err)}`;
  }
}
