/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Database,
  Play,
  Table,
  Download,
  Upload,
  RotateCcw,
  RefreshCw,
  Search,
  ChevronRight,
  ChevronDown,
  Layers,
  FileCode,
  Check,
  Copy,
  Clock,
  Sparkles,
  Info,
  Trash2,
} from 'lucide-react';
import {
  executeSqlQuery,
  getDatabaseSchema,
  downloadSqliteDatabase,
  importSqliteBinary,
  resetSqliteDatabase,
  SqlQueryResult,
  TableSchema,
} from '../lib/sqlRunner';

const QUERY_PRESETS = [
  {
    name: 'Top Projects by Stars (JOIN)',
    sql: `-- Query users and their projects with stars\nSELECT u.id, u.name, u.role, p.title as project, p.language, p.stars\nFROM users u\nJOIN projects p ON u.id = p.user_id\nORDER BY p.stars DESC;\n`,
  },
  {
    name: 'Commit History with Details',
    sql: `-- List recent project commits\nSELECT c.id, p.title as project_name, c.message, c.committed_at\nFROM commits c\nJOIN projects p ON c.project_id = p.id\nORDER BY c.committed_at DESC;\n`,
  },
  {
    name: 'Insert New User & Project',
    sql: `-- Insert developer record into users table\nINSERT INTO users (name, role, email)\nVALUES ('Jordan Lee', 'WASM Core Engineer', 'jordan@nbonline.dev');\n\n-- Link new project\nINSERT INTO projects (user_id, title, language, stars)\nVALUES (last_insert_rowid(), 'POSIX Virtual Shell', 'Rust', 890);\n\n-- Inspect result\nSELECT * FROM users WHERE email = 'jordan@nbonline.dev';\n`,
  },
  {
    name: 'Aggregate Project Languages',
    sql: `-- Summary statistics of languages across projects\nSELECT language, COUNT(*) as project_count, SUM(stars) as total_stars, AVG(stars) as avg_stars\nFROM projects\nGROUP BY language\nORDER BY total_stars DESC;\n`,
  },
  {
    name: 'Create Custom Analytics Table',
    sql: `-- Create a custom metrics table and seed it\nCREATE TABLE IF NOT EXISTS page_views (\n  id INTEGER PRIMARY KEY AUTOINCREMENT,\n  route TEXT NOT NULL,\n  views INTEGER DEFAULT 1,\n  last_visited DATETIME DEFAULT CURRENT_TIMESTAMP\n);\n\nINSERT INTO page_views (route, views) VALUES\n  ('/editor', 4200),\n  ('/terminal', 3150),\n  ('/notebook', 5400);\n\nSELECT * FROM page_views;\n`,
  },
];

export const SqlStudioPanel: React.FC = () => {
  const [sqlText, setSqlText] = useState<string>(QUERY_PRESETS[0].sql);
  const [results, setResults] = useState<SqlQueryResult[] | null>(null);
  const [schemas, setSchemas] = useState<TableSchema[]>([]);
  const [expandedTables, setExpandedTables] = useState<Record<string, boolean>>({ users: true, projects: true });
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [activeResultTab, setActiveResultTab] = useState<number>(0);
  const [copiedCell, setCopiedCell] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [schemaSearch, setSchemaSearch] = useState<string>('');
  const [pageSize, setPageSize] = useState<number>(25);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortAsc, setSortAsc] = useState<boolean>(true);

  // Load database schemas
  const refreshSchemas = useCallback(async () => {
    try {
      const s = await getDatabaseSchema();
      setSchemas(s);
    } catch (err: any) {
      console.warn('Failed to load schema:', err);
    }
  }, []);

  useEffect(() => {
    refreshSchemas();
  }, [refreshSchemas]);

  // Execute SQL
  const handleRunSql = async () => {
    if (!sqlText.trim()) return;
    setIsLoading(true);
    setError(null);
    try {
      const res = await executeSqlQuery(sqlText);
      setResults(res);
      setActiveResultTab(0);
      setCurrentPage(1);
      await refreshSchemas();
    } catch (err: any) {
      setError(err.message || String(err));
      setResults(null);
    } finally {
      setIsLoading(false);
    }
  };

  // Keyboard shortcut Ctrl+Enter / Cmd+Enter to run
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      handleRunSql();
    }
  };

  // Export CSV
  const handleExportCsv = (res: SqlQueryResult) => {
    const csvContent = [
      res.columns.join(','),
      ...res.values.map((row) =>
        row.map((val) => `"${String(val ?? '').replace(/"/g, '""')}"`).join(',')
      ),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `sqlite_query_result_${Date.now()}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Export JSON
  const handleExportJson = (res: SqlQueryResult) => {
    const records = res.values.map((row) => {
      const obj: Record<string, any> = {};
      res.columns.forEach((col, idx) => {
        obj[col] = row[idx];
      });
      return obj;
    });

    const jsonStr = JSON.stringify(records, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `sqlite_query_result_${Date.now()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Download SQLite binary
  const handleDownloadDb = async () => {
    try {
      await downloadSqliteDatabase('nbonline_database.sqlite');
    } catch (err: any) {
      setError('Export failed: ' + err.message);
    }
  };

  // Import SQLite binary
  const handleImportDb = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async () => {
      if (reader.result instanceof ArrayBuffer) {
        try {
          await importSqliteBinary(reader.result);
          await refreshSchemas();
          setSqlText(`-- Imported SQLite database: ${file.name}\nSELECT * FROM sqlite_master WHERE type='table';\n`);
          await handleRunSql();
        } catch (err: any) {
          setError('Failed to import database: ' + err.message);
        }
      }
    };
    reader.readAsArrayBuffer(file);
    e.target.value = '';
  };

  // Reset database
  const handleResetDb = async () => {
    if (window.confirm('Reset SQLite database to default initial tables and sample records?')) {
      try {
        await resetSqliteDatabase();
        await refreshSchemas();
        setSqlText(QUERY_PRESETS[0].sql);
        setResults(null);
        setError(null);
      } catch (err: any) {
        setError('Reset failed: ' + err.message);
      }
    }
  };

  // Select table to inspect
  const handleSelectTable = (tableName: string) => {
    setSqlText(`SELECT * FROM "${tableName}" LIMIT 50;\n`);
  };

  // View DDL of table
  const handleViewDdl = (schema: TableSchema) => {
    setSqlText(`-- Table Schema DDL for "${schema.name}"\n${schema.sql};\n`);
  };

  // Toggle table expand
  const toggleTableExpand = (name: string) => {
    setExpandedTables((prev) => ({ ...prev, [name]: !prev[name] }));
  };

  // Copy cell value
  const handleCopyCell = (val: any) => {
    const str = String(val ?? 'NULL');
    navigator.clipboard.writeText(str);
    setCopiedCell(str);
    setTimeout(() => setCopiedCell(null), 1500);
  };

  // Current active result
  const activeRes = results && results[activeResultTab] ? results[activeResultTab] : null;

  // Filtered & sorted rows
  const displayedRows = useMemo(() => {
    if (!activeRes) return [];
    let rows = [...activeRes.values];

    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      rows = rows.filter((row) =>
        row.some((val) => String(val ?? '').toLowerCase().includes(term))
      );
    }

    if (sortColumn !== null) {
      const colIdx = activeRes.columns.indexOf(sortColumn);
      if (colIdx !== -1) {
        rows.sort((a, b) => {
          const valA = a[colIdx];
          const valB = b[colIdx];
          if (valA === valB) return 0;
          if (valA === null) return 1;
          if (valB === null) return -1;
          if (typeof valA === 'number' && typeof valB === 'number') {
            return sortAsc ? valA - valB : valB - valA;
          }
          return sortAsc
            ? String(valA).localeCompare(String(valB))
            : String(valB).localeCompare(String(valA));
        });
      }
    }

    return rows;
  }, [activeRes, searchTerm, sortColumn, sortAsc]);

  const totalPages = Math.ceil(displayedRows.length / pageSize) || 1;
  const paginatedRows = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return displayedRows.slice(start, start + pageSize);
  }, [displayedRows, currentPage, pageSize]);

  const handleSort = (col: string) => {
    if (sortColumn === col) {
      setSortAsc(!sortAsc);
    } else {
      setSortColumn(col);
      setSortAsc(true);
    }
  };

  const filteredSchemas = schemas.filter((s) =>
    s.name.toLowerCase().includes(schemaSearch.toLowerCase())
  );

  return (
    <div className="flex-1 flex flex-col h-full bg-[#181818] text-[#cccccc] font-sans text-xs select-none overflow-hidden">
      {/* Top Studio Toolbar */}
      <div className="p-2.5 bg-[#252526] border-b border-[#333333] flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <Database className="w-4 h-4 text-[#38bdf8]" />
          <span className="font-semibold text-white tracking-wide">SQLite 3.45 Workbench</span>
          <span className="px-1.5 py-0.5 rounded text-[10px] bg-[#0284c7]/20 text-[#38bdf8] border border-[#0284c7]/40 font-mono">
            Persistent IndexedDB WASM
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Query Preset Dropdown */}
          <select
            onChange={(e) => {
              if (e.target.value) setSqlText(e.target.value);
            }}
            defaultValue=""
            className="px-2 py-1 bg-[#1e1e1e] border border-[#3c3c3c] rounded text-[11px] text-[#cccccc] focus:outline-none focus:border-[#007acc] cursor-pointer"
          >
            <option value="" disabled>
              ⚡ Query Presets...
            </option>
            {QUERY_PRESETS.map((p, idx) => (
              <option key={idx} value={p.sql}>
                {p.name}
              </option>
            ))}
          </select>

          {/* Download DB */}
          <button
            onClick={handleDownloadDb}
            title="Download SQLite Database (.sqlite)"
            className="px-2 py-1 bg-[#2d2d2d] hover:bg-[#3c3c3c] border border-[#444444] text-[#cccccc] hover:text-white rounded text-[11px] flex items-center gap-1 cursor-pointer transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-[#38bdf8]" />
            <span>Export .db</span>
          </button>

          {/* Import DB */}
          <label
            title="Import existing SQLite Database (.db, .sqlite)"
            className="px-2 py-1 bg-[#2d2d2d] hover:bg-[#3c3c3c] border border-[#444444] text-[#cccccc] hover:text-white rounded text-[11px] flex items-center gap-1 cursor-pointer transition-colors"
          >
            <Upload className="w-3.5 h-3.5 text-[#a855f7]" />
            <span>Import</span>
            <input
              type="file"
              accept=".db,.sqlite,.sqlite3"
              onChange={handleImportDb}
              className="hidden"
            />
          </label>

          {/* Reset DB */}
          <button
            onClick={handleResetDb}
            title="Reset database to default seed data"
            className="px-2 py-1 bg-[#2d2d2d] hover:bg-[#3c3c3c] border border-[#444444] text-[#cccccc] hover:text-[#ef4444] rounded text-[11px] flex items-center gap-1 cursor-pointer transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>

          {/* Run Query Button */}
          <button
            onClick={handleRunSql}
            disabled={isLoading}
            className="px-3.5 py-1 bg-[#0e639c] hover:bg-[#1177bb] disabled:opacity-50 text-white rounded text-[11px] font-semibold flex items-center gap-1.5 cursor-pointer shadow-sm transition-all"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>{isLoading ? 'Executing...' : 'Run Query'}</span>
            <span className="text-[9px] opacity-75 font-mono ml-0.5">Ctrl+Enter</span>
          </button>
        </div>
      </div>

      {/* Main Studio Body: Split Sidebar Schema Explorer & Query/Results Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar: Schema & Tables Explorer */}
        <div className="w-64 bg-[#1f1f20] border-r border-[#2d2d2d] flex flex-col overflow-hidden shrink-0">
          <div className="p-2 border-b border-[#2d2d2d] flex items-center justify-between">
            <div className="flex items-center gap-1 text-[11px] font-semibold text-white">
              <Layers className="w-3.5 h-3.5 text-[#38bdf8]" />
              <span>Tables & Schema</span>
              <span className="text-[10px] text-[#888888] font-normal font-mono">
                ({schemas.length})
              </span>
            </div>
            <button
              onClick={refreshSchemas}
              title="Refresh Schema"
              className="p-1 hover:bg-[#333333] rounded text-[#888888] hover:text-white cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" />
            </button>
          </div>

          {/* Search Tables */}
          <div className="p-2 border-b border-[#2d2d2d]">
            <div className="flex items-center bg-[#141414] border border-[#333333] rounded px-2 py-1">
              <Search className="w-3 h-3 text-[#666666] mr-1.5 shrink-0" />
              <input
                type="text"
                value={schemaSearch}
                onChange={(e) => setSchemaSearch(e.target.value)}
                placeholder="Filter tables..."
                className="w-full bg-transparent text-[11px] text-white focus:outline-none"
              />
            </div>
          </div>

          {/* Tables Tree View */}
          <div className="flex-1 overflow-y-auto p-2 custom-scrollbar space-y-1">
            {filteredSchemas.length === 0 ? (
              <div className="p-4 text-center text-[#777777] text-[11px]">
                No tables found. Run <code className="text-[#38bdf8]">CREATE TABLE</code> to add new tables.
              </div>
            ) : (
              filteredSchemas.map((table) => {
                const isExpanded = !!expandedTables[table.name];
                return (
                  <div
                    key={table.name}
                    className="rounded border border-transparent hover:border-[#333333] bg-[#252526]/40"
                  >
                    <div className="flex items-center justify-between p-1.5 hover:bg-[#2a2d2e] rounded group">
                      <div
                        onClick={() => toggleTableExpand(table.name)}
                        className="flex items-center gap-1.5 flex-1 min-w-0 cursor-pointer"
                      >
                        {isExpanded ? (
                          <ChevronDown className="w-3.5 h-3.5 text-[#888888]" />
                        ) : (
                          <ChevronRight className="w-3.5 h-3.5 text-[#888888]" />
                        )}
                        <Table className="w-3.5 h-3.5 text-[#38bdf8] shrink-0" />
                        <span className="font-mono text-white text-[11px] truncate font-medium">
                          {table.name}
                        </span>
                      </div>

                      <div className="flex items-center gap-1">
                        <span className="text-[10px] text-[#34d399] font-mono px-1 py-0.2 bg-[#064e3b]/30 rounded">
                          {table.rowCount}
                        </span>
                        <button
                          onClick={() => handleSelectTable(table.name)}
                          title={`SELECT * FROM ${table.name}`}
                          className="opacity-0 group-hover:opacity-100 p-0.5 hover:bg-[#3c3c3c] rounded text-[#38bdf8] cursor-pointer"
                        >
                          <Play className="w-3 h-3 fill-current" />
                        </button>
                        <button
                          onClick={() => handleViewDdl(table)}
                          title="View DDL Schema"
                          className="opacity-0 group-hover:opacity-100 p-0.5 hover:bg-[#3c3c3c] rounded text-[#a855f7] cursor-pointer"
                        >
                          <FileCode className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    {/* Columns Dropdown */}
                    {isExpanded && (
                      <div className="pl-6 pr-2 pb-1.5 pt-0.5 space-y-0.5 text-[10px] font-mono text-[#aaaaaa]">
                        {table.columns.map((col) => (
                          <div
                            key={col.cid}
                            className="flex items-center justify-between py-0.5 hover:text-white"
                          >
                            <span className="truncate">
                              {col.pk ? '🔑 ' : '• '}
                              <span className={col.pk ? 'text-[#f59e0b]' : ''}>{col.name}</span>
                            </span>
                            <span className="text-[#666666] uppercase text-[9px]">{col.type}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Area: Query Editor & Data Results */}
        <div className="flex-1 flex flex-col overflow-hidden bg-[#181818]">
          {/* SQL Editor */}
          <div className="p-3 bg-[#1e1e1e] border-b border-[#2d2d2d] flex flex-col">
            <div className="flex items-center justify-between pb-1.5 text-[11px] text-[#888888]">
              <span>SQL Query Editor (Multi-statement scripts supported with ;)</span>
              <span className="text-[10px] text-[#666666]">Press Ctrl+Enter to execute</span>
            </div>
            <textarea
              rows={6}
              value={sqlText}
              onChange={(e) => setSqlText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Enter SQL statements (SELECT, INSERT, UPDATE, DELETE, CREATE TABLE, ALTER TABLE)..."
              className="w-full p-2.5 bg-[#141414] border border-[#333333] focus:border-[#007acc] rounded text-white text-[12px] font-mono focus:outline-none resize-none custom-scrollbar leading-relaxed"
            />
          </div>

          {/* Results Area */}
          <div className="flex-1 flex flex-col overflow-hidden">
            {error && (
              <div className="m-3 p-3 bg-[#450a0a]/50 border border-[#ef4444]/60 rounded text-[#fca5a5] font-mono text-[11px] whitespace-pre-wrap">
                {error}
              </div>
            )}

            {!results && !error && (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-6 text-[#666666]">
                <Table className="w-12 h-12 text-[#333333] mb-3 stroke-[1.2]" />
                <h3 className="text-white text-sm font-semibold mb-1">SQLite Database Workbench</h3>
                <p className="max-w-md text-xs text-[#888888] mb-3 leading-relaxed">
                  Write queries above or select a preset to inspect tables, run complex JOINs,
                  create schemas, and persist database modifications into IndexedDB.
                </p>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleRunSql}
                    className="px-3 py-1.5 bg-[#0e639c] hover:bg-[#1177bb] text-white rounded text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Run Sample Query</span>
                  </button>
                </div>
              </div>
            )}

            {results && results.length > 0 && (
              <div className="flex-1 flex flex-col overflow-hidden">
                {/* Result Tabs & Result Actions */}
                <div className="p-2 bg-[#202021] border-b border-[#2d2d2d] flex items-center justify-between flex-wrap gap-2">
                  {/* Multi-result tabs if query had multiple statements */}
                  <div className="flex items-center gap-1 overflow-x-auto">
                    {results.map((r, idx) => (
                      <button
                        key={idx}
                        onClick={() => {
                          setActiveResultTab(idx);
                          setCurrentPage(1);
                        }}
                        className={`px-2.5 py-1 rounded text-[11px] font-mono flex items-center gap-1 cursor-pointer transition-colors ${
                          activeResultTab === idx
                            ? 'bg-[#0e639c] text-white font-semibold'
                            : 'bg-[#2a2a2a] text-[#aaaaaa] hover:bg-[#333333] hover:text-white'
                        }`}
                      >
                        <span>Result {idx + 1}</span>
                        <span className="text-[9px] opacity-75">
                          ({r.values.length} rows)
                        </span>
                      </button>
                    ))}
                  </div>

                  {activeRes && (
                    <div className="flex items-center gap-2">
                      <div className="flex items-center bg-[#141414] border border-[#333333] rounded px-2 py-0.5">
                        <Search className="w-3 h-3 text-[#666666] mr-1.5" />
                        <input
                          type="text"
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          placeholder="Filter rows..."
                          className="bg-transparent text-[11px] text-white focus:outline-none w-28"
                        />
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleExportCsv(activeRes)}
                          className="px-2 py-0.5 bg-[#2d2d2d] hover:bg-[#3c3c3c] border border-[#444444] text-[#cccccc] hover:text-white rounded text-[11px] flex items-center gap-1 cursor-pointer"
                        >
                          <Download className="w-3 h-3 text-[#38bdf8]" />
                          CSV
                        </button>
                        <button
                          onClick={() => handleExportJson(activeRes)}
                          className="px-2 py-0.5 bg-[#2d2d2d] hover:bg-[#3c3c3c] border border-[#444444] text-[#cccccc] hover:text-white rounded text-[11px] flex items-center gap-1 cursor-pointer"
                        >
                          <Download className="w-3 h-3 text-[#a855f7]" />
                          JSON
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Query Metrics Bar */}
                {activeRes && (
                  <div className="px-3 py-1.5 bg-[#181818] border-b border-[#2d2d2d] flex items-center justify-between text-[11px] text-[#888888] font-mono">
                    <div className="flex items-center gap-3">
                      <span>
                        Rows: <strong className="text-white">{displayedRows.length}</strong>
                        {displayedRows.length !== activeRes.values.length && (
                          <span className="text-[#888888]"> (filtered from {activeRes.values.length})</span>
                        )}
                      </span>
                      <span>
                        Duration:{' '}
                        <strong className="text-[#34d399]">{activeRes.executionTimeMs} ms</strong>
                      </span>
                      {activeRes.rowsAffected !== undefined && activeRes.rowsAffected > 0 && (
                        <span>
                          Modified:{' '}
                          <strong className="text-[#f59e0b]">{activeRes.rowsAffected} rows</strong>
                        </span>
                      )}
                    </div>
                    {copiedCell && (
                      <span className="text-[#34d399] flex items-center gap-1">
                        <Check className="w-3 h-3" /> Copied cell to clipboard
                      </span>
                    )}
                  </div>
                )}

                {/* Table Data Grid */}
                {activeRes && (
                  <div className="flex-1 overflow-auto custom-scrollbar bg-[#141414]">
                    <table className="w-full text-left text-[11px] font-mono border-collapse">
                      <thead className="sticky top-0 z-10">
                        <tr className="bg-[#202021] text-white border-b border-[#333333] shadow-xs">
                          <th className="px-3 py-2 w-12 text-[#666666] border-r border-[#333333] text-center">
                            #
                          </th>
                          {activeRes.columns.map((col, cIdx) => (
                            <th
                              key={cIdx}
                              onClick={() => handleSort(col)}
                              className="px-3 py-2 font-semibold border-r border-[#333333] last:border-0 cursor-pointer hover:bg-[#2d2d2e] transition-colors select-none"
                            >
                              <div className="flex items-center justify-between gap-1">
                                <span className="text-[#38bdf8]">{col}</span>
                                {sortColumn === col && (
                                  <span className="text-[10px] text-[#f59e0b]">
                                    {sortAsc ? '▲' : '▼'}
                                  </span>
                                )}
                              </div>
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {paginatedRows.length === 0 ? (
                          <tr>
                            <td
                              colSpan={activeRes.columns.length + 1}
                              className="p-6 text-center text-[#666666]"
                            >
                              No matching records found.
                            </td>
                          </tr>
                        ) : (
                          paginatedRows.map((row, rowIdx) => {
                            const globalRowIdx = (currentPage - 1) * pageSize + rowIdx + 1;
                            return (
                              <tr
                                key={rowIdx}
                                className={`border-b border-[#242424] last:border-0 hover:bg-[#20242a] transition-colors ${
                                  rowIdx % 2 === 0 ? 'bg-[#171717]' : 'bg-[#141414]'
                                }`}
                              >
                                <td className="px-3 py-1.5 text-center text-[#666666] border-r border-[#242424] text-[10px]">
                                  {globalRowIdx}
                                </td>
                                {row.map((val, colIdx) => {
                                  const isNull = val === null || val === undefined;
                                  return (
                                    <td
                                      key={colIdx}
                                      onClick={() => handleCopyCell(val)}
                                      title="Click to copy value"
                                      className="px-3 py-1.5 border-r border-[#242424] last:border-0 text-[#d4d4d4] truncate max-w-xs cursor-pointer hover:bg-[#2b3544]"
                                    >
                                      {isNull ? (
                                        <span className="text-[#777777] italic text-[10px]">
                                          NULL
                                        </span>
                                      ) : typeof val === 'number' ? (
                                        <span className="text-[#34d399]">{val}</span>
                                      ) : (
                                        String(val)
                                      )}
                                    </td>
                                  );
                                })}
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* Pagination Toolbar */}
                {activeRes && displayedRows.length > 0 && (
                  <div className="p-2 bg-[#1f1f20] border-t border-[#2d2d2d] flex items-center justify-between text-[11px] text-[#888888]">
                    <div className="flex items-center gap-2">
                      <span>Rows per page:</span>
                      <select
                        value={pageSize}
                        onChange={(e) => {
                          setPageSize(Number(e.target.value));
                          setCurrentPage(1);
                        }}
                        className="px-2 py-0.5 bg-[#141414] border border-[#333333] rounded text-[#cccccc] focus:outline-none cursor-pointer"
                      >
                        <option value={10}>10</option>
                        <option value={25}>25</option>
                        <option value={50}>50</option>
                        <option value={100}>100</option>
                      </select>
                    </div>

                    <div className="flex items-center gap-2">
                      <span>
                        Page <strong className="text-white">{currentPage}</strong> of{' '}
                        <strong className="text-white">{totalPages}</strong>
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                          disabled={currentPage === 1}
                          className="px-2 py-0.5 bg-[#2a2a2a] hover:bg-[#333333] disabled:opacity-30 rounded text-white cursor-pointer"
                        >
                          Prev
                        </button>
                        <button
                          onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                          disabled={currentPage >= totalPages}
                          className="px-2 py-0.5 bg-[#2a2a2a] hover:bg-[#333333] disabled:opacity-30 rounded text-white cursor-pointer"
                        >
                          Next
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
