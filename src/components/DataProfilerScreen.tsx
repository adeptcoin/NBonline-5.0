import React, { useState, useMemo } from 'react';
import {
  ArrowLeft,
  Search,
  Download,
  BarChart2,
  Table,
  Filter,
  ArrowUpDown,
  FileSpreadsheet,
  RefreshCw,
  Upload,
  Sparkles,
  HardDrive,
  Copy,
  Check,
} from 'lucide-react';
import { NavigationProps } from '../types';
import { dbGetLastOpenedFile } from '../lib/db';

export const DataProfilerScreen: React.FC<NavigationProps> = ({ onNavigate, initialParams }) => {
  const [rawText, setRawText] = useState(
`id,country,population_millions,gdp_trillions,growth_rate,region
1,United States,331.9,25.46,2.1,Americas
2,China,1412.0,17.96,4.5,Asia
3,Japan,125.7,4.23,1.2,Asia
4,Germany,83.2,4.07,0.8,Europe
5,India,1428.6,3.39,6.8,Asia
6,United Kingdom,67.3,3.07,1.0,Europe
7,France,67.8,2.78,0.9,Europe
8,Canada,38.2,2.14,1.5,Americas
9,Italy,59.0,2.01,0.6,Europe
10,Brazil,214.3,1.92,2.9,Americas
11,Australia,25.7,1.68,2.4,Oceania
12,South Korea,51.7,1.67,1.4,Asia`
  );

  const [filterQuery, setFilterQuery] = useState('');
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [isCopied, setIsCopied] = useState(false);

  // Parse CSV or JSON tabular data
  const parsedTable = useMemo(() => {
    try {
      const trimmed = rawText.trim();
      if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
        const json = JSON.parse(trimmed);
        const arrayData = Array.isArray(json) ? json : [json];
        if (arrayData.length === 0) return { columns: [], rows: [] };
        const cols = Object.keys(arrayData[0]);
        return { columns: cols, rows: arrayData };
      }

      // Parse CSV
      const lines = trimmed.split('\n').filter((l) => l.trim().length > 0);
      if (lines.length === 0) return { columns: [], rows: [] };
      const columns = lines[0].split(',').map((c) => c.trim().replace(/^["']|["']$/g, ''));
      const rows = lines.slice(1).map((line, rowIdx) => {
        const values = line.split(',').map((v) => v.trim().replace(/^["']|["']$/g, ''));
        const rowObj: Record<string, any> = { _idx: rowIdx };
        columns.forEach((col, i) => {
          const val = values[i] ?? '';
          const num = Number(val);
          rowObj[col] = !isNaN(num) && val !== '' ? num : val;
        });
        return rowObj;
      });

      return { columns, rows };
    } catch {
      return { columns: [], rows: [] };
    }
  }, [rawText]);

  // Compute column statistics
  const columnStats = useMemo(() => {
    const stats: Record<string, { type: string; mean?: number; min?: number; max?: number; unique: number; missing: number }> = {};
    const { columns, rows } = parsedTable;

    columns.forEach((col) => {
      const vals = rows.map((r) => r[col]).filter((v) => v !== undefined && v !== '');
      const missingCount = rows.length - vals.length;
      const numVals = vals.filter((v) => typeof v === 'number') as number[];
      const uniqueCount = new Set(vals).size;

      if (numVals.length === vals.length && vals.length > 0) {
        const sum = numVals.reduce((acc, curr) => acc + curr, 0);
        const mean = Number((sum / numVals.length).toFixed(2));
        const min = Math.min(...numVals);
        const max = Math.max(...numVals);
        stats[col] = { type: 'numeric', mean, min, max, unique: uniqueCount, missing: missingCount };
      } else {
        stats[col] = { type: 'string', unique: uniqueCount, missing: missingCount };
      }
    });

    return stats;
  }, [parsedTable]);

  // Filtered and sorted rows
  const processedRows = useMemo(() => {
    let result = [...parsedTable.rows];

    if (filterQuery.trim()) {
      const q = filterQuery.toLowerCase();
      result = result.filter((row) =>
        Object.values(row).some((val) => String(val).toLowerCase().includes(q))
      );
    }

    if (sortColumn) {
      result.sort((a, b) => {
        const valA = a[sortColumn];
        const valB = b[sortColumn];
        if (valA === valB) return 0;
        if (valA === undefined || valA === '') return 1;
        if (valB === undefined || valB === '') return -1;

        if (typeof valA === 'number' && typeof valB === 'number') {
          return sortDirection === 'asc' ? valA - valB : valB - valA;
        }
        return sortDirection === 'asc'
          ? String(valA).localeCompare(String(valB))
          : String(valB).localeCompare(String(valA));
      });
    }

    return result;
  }, [parsedTable, filterQuery, sortColumn, sortDirection]);

  const handleSort = (col: string) => {
    if (sortColumn === col) {
      if (sortDirection === 'asc') setSortDirection('desc');
      else {
        setSortColumn(null);
        setSortDirection('asc');
      }
    } else {
      setSortColumn(col);
      setSortDirection('asc');
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result as string;
        if (text) setRawText(text);
      };
      reader.readAsText(file);
    }
  };

  const handleCopyPythonCode = () => {
    const code = `import pandas as pd
import io

# Load data into DataFrame
csv_data = """${rawText}"""
df = pd.read_csv(io.StringIO(csv_data))
print("DataFrame Shape:", df.shape)
print(df.describe())
`;
    navigator.clipboard.writeText(code);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-[#070d19] text-slate-100 flex flex-col select-none">
      {/* Top Navigation Header */}
      <header className="h-14 border-b border-slate-800 bg-[#09111c]/90 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <button
            onClick={async () => {
              const fileId = initialParams?.file || (await dbGetLastOpenedFile());
              onNavigate('notebook', 'push_back', fileId ? { file: fileId } : undefined);
            }}
            className="px-3 py-1.5 rounded-xl bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/30 text-blue-300 hover:text-white transition-all flex items-center gap-1.5 text-xs font-semibold cursor-pointer shadow-[0_0_10px_rgba(59,130,246,0.15)]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Notebook 3.0</span>
          </button>

          <div className="h-4 w-px bg-slate-800 hidden sm:block" />

          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              <Table className="w-4 h-4" />
            </div>
            <h1 className="text-sm font-bold text-white flex items-center gap-2">
              Tabular Data Profiler &amp; Analyzer
              <span className="text-[10.5px] px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30">
                {parsedTable.rows.length} Rows × {parsedTable.columns.length} Cols
              </span>
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleCopyPythonCode}
            className="px-3 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 hover:text-white text-xs font-medium flex items-center gap-1.5 cursor-pointer transition-all shadow-[0_0_10px_rgba(16,185,129,0.15)]"
          >
            {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{isCopied ? 'Code Copied!' : 'Copy as Pandas Code'}</span>
          </button>

          <label className="px-3 py-1.5 rounded-lg bg-blue-500 hover:bg-blue-600 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all shadow-[0_0_12px_rgba(59,130,246,0.3)]">
            <Upload className="w-3.5 h-3.5" />
            <span>Upload CSV / JSON</span>
            <input type="file" accept=".csv,.json,.txt" onChange={handleFileUpload} className="hidden" />
          </label>
        </div>
      </header>

      {/* Main Content Grid */}
      <div className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 flex flex-col space-y-6 overflow-hidden">
        {/* Column Stats Summary Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {parsedTable.columns.map((col) => {
            const st = columnStats[col];
            return (
              <div
                key={col}
                className="p-3 rounded-xl bg-[#09111c] border border-slate-800 flex flex-col justify-between space-y-1 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white truncate" title={col}>
                    {col}
                  </span>
                  <span
                    className={`text-[9.5px] px-1.5 py-0.5 rounded font-mono ${
                      st?.type === 'numeric'
                        ? 'bg-blue-500/20 text-blue-300'
                        : 'bg-emerald-500/20 text-emerald-300'
                    }`}
                  >
                    {st?.type || 'text'}
                  </span>
                </div>
                {st?.type === 'numeric' ? (
                  <div className="text-[10.5px] text-slate-400 font-mono flex items-center justify-between">
                    <span>Mean: {st.mean}</span>
                    <span>[{st.min}..{st.max}]</span>
                  </div>
                ) : (
                  <div className="text-[10.5px] text-slate-400 font-mono">
                    <span>{st?.unique || 0} unique items</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Interactive Table Panel */}
        <div className="flex-1 bg-[#09111c] border border-slate-800 rounded-2xl flex flex-col overflow-hidden shadow-xl">
          {/* Table Toolbar */}
          <div className="px-4 py-3 border-b border-slate-800 bg-[#060c14] flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={filterQuery}
                onChange={(e) => setFilterQuery(e.target.value)}
                placeholder="Search across all table rows..."
                className="w-full pl-9 pr-4 py-1.5 bg-[#09111c] border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500/60"
              />
            </div>

            <div className="text-xs text-slate-400 font-mono">
              Showing {processedRows.length} of {parsedTable.rows.length} records
            </div>
          </div>

          {/* Table Grid */}
          <div className="flex-1 overflow-auto custom-scrollbar">
            <table className="w-full text-left border-collapse font-mono text-xs">
              <thead className="bg-[#0b1626] border-b border-slate-800 text-slate-300 sticky top-0 z-10">
                <tr>
                  <th className="p-3 text-slate-500 w-12 text-center">#</th>
                  {parsedTable.columns.map((col) => (
                    <th
                      key={col}
                      onClick={() => handleSort(col)}
                      className="p-3 font-semibold cursor-pointer hover:bg-blue-500/10 transition-colors whitespace-nowrap"
                    >
                      <div className="flex items-center gap-1.5">
                        <span>{col}</span>
                        <ArrowUpDown className="w-3 h-3 text-slate-500" />
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {processedRows.map((row, idx) => (
                  <tr key={idx} className="hover:bg-blue-500/5 transition-colors">
                    <td className="p-3 text-slate-500 text-center font-mono">{idx + 1}</td>
                    {parsedTable.columns.map((col) => (
                      <td key={col} className="p-3 text-slate-200 whitespace-nowrap">
                        {typeof row[col] === 'number' ? (
                          <span className="text-blue-300">{row[col]}</span>
                        ) : (
                          String(row[col] ?? '')
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
