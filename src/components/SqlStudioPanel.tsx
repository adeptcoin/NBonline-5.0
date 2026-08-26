/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState } from 'react';
import { Database, Play, Table, Download } from 'lucide-react';
import { executeSqlQuery, SqlQueryResult } from '../lib/sqlRunner';

export const SqlStudioPanel: React.FC = () => {
  const [sqlText, setSqlText] = useState<string>(
    `-- SQLite3 In-Browser WebAssembly Engine\n-- Query sample tables: users, projects, commits\nSELECT u.name, u.role, p.title as project, p.language, p.stars\nFROM users u\nJOIN projects p ON u.id = p.user_id\nORDER BY p.stars DESC;\n`
  );
  const [results, setResults] = useState<SqlQueryResult[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleRunSql = async () => {
    if (!sqlText.trim()) return;
    setIsLoading(true);
    setError(null);
    try {
      const res = await executeSqlQuery(sqlText);
      setResults(res);
    } catch (err: any) {
      setError(err.message || String(err));
      setResults(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleExportCsv = (res: SqlQueryResult) => {
    const csvContent = [
      res.columns.join(','),
      ...res.values.map((row) => row.map((val) => `"${String(val).replace(/"/g, '""')}"`).join(',')),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `sql_query_result_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-[#1e1e1e] text-[#cccccc] font-sans text-xs select-none overflow-hidden">
      {/* Header */}
      <div className="p-3 bg-[#252526] border-b border-[#2b2b2b] flex items-center justify-between">
        <div className="flex items-center gap-1.5 font-semibold text-white">
          <Database className="w-4 h-4 text-[#38bdf8]" />
          <span>SQL Studio & Workbench</span>
        </div>

        <button
          onClick={handleRunSql}
          disabled={isLoading}
          className="px-3 py-1 bg-[#0e639c] hover:bg-[#1177bb] disabled:opacity-50 text-white rounded text-[11px] font-semibold flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          {isLoading ? 'Executing...' : 'Run Query'}
        </button>
      </div>

      {/* SQL Editor Area */}
      <div className="p-3 bg-[#181818] border-b border-[#2b2b2b]">
        <textarea
          rows={5}
          value={sqlText}
          onChange={(e) => setSqlText(e.target.value)}
          placeholder="Enter SQL statements (e.g. SELECT * FROM users;)..."
          className="w-full p-2 bg-[#1e1e1e] border border-[#3c3c3c] focus:border-[#007acc] rounded text-white text-[12px] font-mono focus:outline-none resize-none custom-scrollbar"
        />
        <div className="flex items-center justify-between text-[10px] text-[#888888] pt-1">
          <span>Tables available: <code className="text-[#38bdf8]">users</code>, <code className="text-[#38bdf8]">projects</code>, <code className="text-[#38bdf8]">commits</code></span>
          <span>SQLite 3.45 WebAssembly</span>
        </div>
      </div>

      {/* Results View */}
      <div className="flex-1 overflow-auto p-3 custom-scrollbar">
        {error && (
          <div className="p-3 bg-[#450a0a]/40 border border-[#ef4444]/40 rounded text-[#fca5a5] font-mono text-[11px] whitespace-pre-wrap">
            {error}
          </div>
        )}

        {!results && !error && (
          <div className="text-center py-10 text-[#666666] text-xs">
            <Table className="w-9 h-9 mx-auto mb-2 text-[#444444]" />
            Write a query above and click <strong className="text-[#38bdf8]">Run Query</strong> to inspect SQLite database tables.
          </div>
        )}

        {results &&
          results.map((res, rIdx) => (
            <div key={rIdx} className="space-y-2 mb-4">
              <div className="flex items-center justify-between text-[11px] text-[#888888]">
                <span>
                  Query executed in <strong className="text-[#34d399] font-mono">{res.executionTimeMs}ms</strong> ({res.values.length} rows returned)
                </span>
                <button
                  onClick={() => handleExportCsv(res)}
                  className="px-2 py-0.5 bg-[#252526] hover:bg-[#333333] border border-[#3c3c3c] text-white rounded text-[10px] flex items-center gap-1 cursor-pointer"
                >
                  <Download className="w-3 h-3" />
                  Export CSV
                </button>
              </div>

              {/* Data Table */}
              <div className="border border-[#333333] rounded overflow-hidden">
                <table className="w-full text-left text-[11px] font-mono border-collapse">
                  <thead>
                    <tr className="bg-[#252526] text-white border-b border-[#333333]">
                      {res.columns.map((col, cIdx) => (
                        <th key={cIdx} className="px-3 py-1.5 font-semibold border-r border-[#333333] last:border-0">
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {res.values.map((row, rowIdx) => (
                      <tr
                        key={rowIdx}
                        className={`border-b border-[#2d2d2d] last:border-0 hover:bg-[#2a2d2e] ${
                          rowIdx % 2 === 0 ? 'bg-[#1e1e1e]' : 'bg-[#181818]'
                        }`}
                      >
                        {row.map((val, colIdx) => (
                          <td key={colIdx} className="px-3 py-1.5 border-r border-[#2d2d2d] last:border-0 text-[#d4d4d4]">
                            {String(val ?? 'NULL')}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
      </div>
    </div>
  );
};
