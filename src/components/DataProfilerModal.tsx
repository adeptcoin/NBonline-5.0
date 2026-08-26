import React, { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { Table, X, Search, Download, BarChart2, Filter, ArrowUpDown, FileSpreadsheet, RefreshCw } from 'lucide-react';

interface DataProfilerModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: string;
}

export const DataProfilerModal: React.FC<DataProfilerModalProps> = ({
  isOpen,
  onClose,
  initialData = '',
}) => {
  const [rawText, setRawText] = useState(
    initialData ||
`id,country,population_millions,gdp_trillions,growth_rate
1,United States,331.9,25.46,2.1
2,China,1412.0,17.96,4.5
3,Japan,125.7,4.23,1.2
4,Germany,83.2,4.07,0.8
5,India,1428.6,3.39,6.8
6,United Kingdom,67.3,3.07,1.0
7,France,67.8,2.78,0.9
8,Canada,38.2,2.14,1.5
9,Italy,59.0,2.01,0.6
10,Brazil,214.3,1.92,2.9`
  );

  const [filterQuery, setFilterQuery] = useState('');
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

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
    const stats: Record<string, { type: string; mean?: number; min?: number; max?: number; unique: number }> = {};
    const { columns, rows } = parsedTable;

    columns.forEach((col) => {
      const vals = rows.map((r) => r[col]).filter((v) => v !== undefined && v !== '');
      const numVals = vals.filter((v) => typeof v === 'number') as number[];
      const uniqueCount = new Set(vals).size;

      if (numVals.length === vals.length && vals.length > 0) {
        const sum = numVals.reduce((acc, curr) => acc + curr, 0);
        const mean = Number((sum / numVals.length).toFixed(2));
        const min = Math.min(...numVals);
        const max = Math.max(...numVals);
        stats[col] = { type: 'numeric', mean, min, max, unique: uniqueCount };
      } else {
        stats[col] = { type: 'string', unique: uniqueCount };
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
        if (valA < valB) return sortDirection === 'asc' ? -1 : 1;
        if (valA > valB) return sortDirection === 'asc' ? 1 : -1;
        return 0;
      });
    }

    return result;
  }, [parsedTable.rows, filterQuery, sortColumn, sortDirection]);

  const toggleSort = (col: string) => {
    if (sortColumn === col) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortColumn(col);
      setSortDirection('asc');
    }
  };

  const handleDownloadCsv = () => {
    const blob = new Blob([rawText], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `dataset_export_${Date.now()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[9999] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        className="bg-[#091522] border border-[#00e676]/30 rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.8),0_0_30px_rgba(0,230,118,0.15)] flex flex-col"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between bg-[#0b1b2d]">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-[#00e676]/20 text-[#00e676]">
              <Table className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                Data Table & Statistical Profiler
                <span className="text-[10px] px-2 py-0.5 rounded bg-white/10 text-gray-300 font-mono">
                  {processedRows.length} Rows • {parsedTable.columns.length} Cols
                </span>
              </h3>
              <p className="text-xs text-gray-400">Inspect pandas DataFrames, query tabular series & analyze stats</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleDownloadCsv}
              className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </button>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-white p-1.5 rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Toolbar & Summary Stats Pills */}
        <div className="px-6 py-3 border-b border-white/10 bg-[#07101c] flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search table values..."
              value={filterQuery}
              onChange={(e) => setFilterQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-black/40 border border-white/10 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#00e676]"
            />
          </div>

          {/* Metric Stats Cards */}
          <div className="flex items-center gap-2 overflow-x-auto text-[11px] font-mono">
            {parsedTable.columns.slice(0, 3).map((col) => {
              const stat = columnStats[col];
              if (!stat || stat.type !== 'numeric') return null;
              return (
                <div key={col} className="px-2.5 py-1 rounded-md bg-white/5 border border-white/10 text-gray-300">
                  <span className="text-gray-400">{col}:</span> avg{' '}
                  <span className="text-[#00e676] font-bold">{stat.mean}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Main Grid View */}
        <div className="flex-1 overflow-auto p-4 max-h-[50vh]">
          {processedRows.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-gray-400 text-xs">
              <FileSpreadsheet className="w-8 h-8 text-gray-500 mb-2 opacity-50" />
              No tabular records match your filter criteria.
            </div>
          ) : (
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-white/10 bg-white/5 sticky top-0 backdrop-blur-md">
                  <th className="p-2.5 text-gray-400 font-mono text-[10px] w-12 text-center">#</th>
                  {parsedTable.columns.map((col) => (
                    <th
                      key={col}
                      onClick={() => toggleSort(col)}
                      className="p-2.5 font-mono font-bold text-gray-200 hover:text-white cursor-pointer select-none transition-colors"
                    >
                      <div className="flex items-center gap-1.5">
                        <span>{col}</span>
                        <ArrowUpDown className="w-3 h-3 text-gray-500 hover:text-[#00e676]" />
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 font-mono">
                {processedRows.map((row, idx) => (
                  <tr key={idx} className="hover:bg-white/5 transition-colors">
                    <td className="p-2 text-center text-gray-500 text-[10px]">{idx + 1}</td>
                    {parsedTable.columns.map((col) => {
                      const val = row[col];
                      const isNum = typeof val === 'number';
                      return (
                        <td
                          key={col}
                          className={`p-2 text-xs truncate max-w-xs ${
                            isNum ? 'text-cyan-300' : 'text-gray-200'
                          }`}
                        >
                          {String(val ?? '')}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Input/Paste CSV Source Collapsible */}
        <div className="p-4 border-t border-white/10 bg-[#08121f]">
          <details className="text-xs text-gray-400">
            <summary className="cursor-pointer font-bold text-gray-300 hover:text-white transition-colors">
              📝 Edit Raw CSV / JSON Table Source
            </summary>
            <textarea
              rows={3}
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              className="w-full mt-2 p-2.5 rounded-lg bg-black/60 border border-white/10 font-mono text-[11px] text-gray-300 focus:outline-none focus:border-[#00e676]"
              placeholder="Paste comma-separated CSV rows or JSON array..."
            />
          </details>
        </div>
      </motion.div>
    </div>
  );
};
