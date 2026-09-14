import React, { useState } from 'react';
import { CodeDiagnostic } from '../lib/realtimeLinter';
import { AlertCircle, AlertTriangle, Info, Check, Sparkles, Filter, Code2, ShieldAlert } from 'lucide-react';

interface ProblemsPanelProps {
  diagnostics: CodeDiagnostic[];
  fileName: string;
  onSelectDiagnostic: (line: number, column: number) => void;
  onFixAll?: () => void;
  onFixOne?: (diagnostic: CodeDiagnostic) => void;
}

export const ProblemsPanel: React.FC<ProblemsPanelProps> = ({
  diagnostics,
  fileName,
  onSelectDiagnostic,
  onFixAll,
  onFixOne,
}) => {
  const [filterText, setFilterText] = useState('');
  const [severityFilter, setSeverityFilter] = useState<'all' | 'error' | 'warning' | 'info'>('all');

  const errorCount = diagnostics.filter((d) => d.severity === 'error').length;
  const warningCount = diagnostics.filter((d) => d.severity === 'warning').length;
  const infoCount = diagnostics.filter((d) => d.severity === 'info').length;
  const fixableCount = diagnostics.filter((d) => d.fixable).length;

  const filtered = diagnostics.filter((d) => {
    if (severityFilter !== 'all' && d.severity !== severityFilter) return false;
    if (!filterText.trim()) return true;
    const q = filterText.toLowerCase();
    return (
      d.message.toLowerCase().includes(q) ||
      d.ruleId.toLowerCase().includes(q) ||
      d.source.toLowerCase().includes(q) ||
      String(d.line).includes(q)
    );
  });

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[#181818] font-mono text-xs select-none">
      {/* Problems Sub-Header Controls */}
      <div className="px-3 py-2 bg-[#252526] border-b border-[#2b2b2b] flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 text-[#cccccc]">
            <ShieldAlert className="w-4 h-4 text-sky-400" />
            <span className="font-bold text-white">{fileName}</span>
            <span className="text-[#888888] text-[11px]">Real-Time Diagnostics</span>
          </div>

          <div className="flex items-center gap-1.5 text-[11px]">
            <button
              onClick={() => setSeverityFilter('all')}
              className={`px-2 py-0.5 rounded cursor-pointer transition-colors ${
                severityFilter === 'all'
                  ? 'bg-[#37373d] text-white font-bold'
                  : 'text-[#888888] hover:text-white'
              }`}
            >
              All ({diagnostics.length})
            </button>
            <button
              onClick={() => setSeverityFilter('error')}
              className={`px-2 py-0.5 rounded cursor-pointer transition-colors flex items-center gap-1 ${
                severityFilter === 'error'
                  ? 'bg-rose-500/20 text-rose-300 font-bold border border-rose-500/40'
                  : 'text-rose-400 hover:text-rose-300'
              }`}
            >
              <AlertCircle className="w-3 h-3" />
              <span>{errorCount} Errors</span>
            </button>
            <button
              onClick={() => setSeverityFilter('warning')}
              className={`px-2 py-0.5 rounded cursor-pointer transition-colors flex items-center gap-1 ${
                severityFilter === 'warning'
                  ? 'bg-amber-500/20 text-amber-300 font-bold border border-amber-500/40'
                  : 'text-amber-400 hover:text-amber-300'
              }`}
            >
              <AlertTriangle className="w-3 h-3" />
              <span>{warningCount} Warnings</span>
            </button>
            {infoCount > 0 && (
              <button
                onClick={() => setSeverityFilter('info')}
                className={`px-2 py-0.5 rounded cursor-pointer transition-colors flex items-center gap-1 ${
                  severityFilter === 'info'
                    ? 'bg-sky-500/20 text-sky-300 font-bold border border-sky-500/40'
                    : 'text-sky-400 hover:text-sky-300'
                }`}
              >
                <Info className="w-3 h-3" />
                <span>{infoCount} Info</span>
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Quick Filter */}
          <div className="relative flex items-center">
            <Filter className="w-3 h-3 text-[#777777] absolute left-2 pointer-events-none" />
            <input
              type="text"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="Filter problems..."
              className="bg-[#1e1e1e] text-[#cccccc] pl-6 pr-2 py-1 rounded border border-[#3c3c3c] outline-none text-[11px] focus:border-[#007acc] w-36 sm:w-48"
            />
          </div>

          {/* Auto-Fix All Button */}
          {fixableCount > 0 && onFixAll && (
            <button
              onClick={onFixAll}
              className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded font-bold text-[11px] flex items-center gap-1 transition-colors cursor-pointer shadow-sm"
              title="Apply quick fixes for all fixable ESLint / Flake8 rules"
            >
              <Sparkles className="w-3 h-3" />
              <span>Fix All ({fixableCount})</span>
            </button>
          )}
        </div>
      </div>

      {/* Diagnostics List */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1.5 custom-scrollbar">
        {filtered.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 text-[#777777]">
            <Check className="w-8 h-8 text-emerald-400 mb-2 opacity-80" />
            <p className="font-bold text-slate-200 text-xs">No Code Quality Issues Found</p>
            <p className="text-[11px] text-[#888888] mt-1 max-w-sm">
              Your real-time ESLint &amp; Python Flake8 code analysis passed cleanly for <strong className="text-white">{fileName}</strong>.
            </p>
          </div>
        ) : (
          filtered.map((diag) => {
            const isError = diag.severity === 'error';
            const isWarning = diag.severity === 'warning';

            return (
              <div
                key={diag.id}
                onClick={() => onSelectDiagnostic(diag.line, diag.column)}
                className={`p-2 rounded border flex flex-col sm:flex-row sm:items-center justify-between gap-2 transition-all cursor-pointer ${
                  isError
                    ? 'bg-[#2a1415]/60 border-rose-500/30 hover:border-rose-500/60 text-rose-200'
                    : isWarning
                    ? 'bg-[#261d10]/60 border-amber-500/30 hover:border-amber-500/60 text-amber-200'
                    : 'bg-[#14202c]/60 border-sky-500/30 hover:border-sky-500/60 text-sky-200'
                }`}
              >
                <div className="flex items-start gap-2.5 min-w-0 flex-1">
                  {isError ? (
                    <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  ) : isWarning ? (
                    <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  ) : (
                    <Info className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                  )}

                  <div className="flex flex-col min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`px-1.5 py-0.2 rounded text-[10px] font-bold uppercase tracking-wider ${
                          diag.source === 'eslint'
                            ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40'
                            : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                        }`}
                      >
                        {diag.source} ({diag.ruleId})
                      </span>

                      <span className="text-slate-200 font-semibold text-[11px]">
                        {diag.message}
                      </span>
                    </div>

                    <div className="text-[10px] text-[#999999] flex items-center gap-2 mt-1">
                      <span>
                        Line <strong className="text-white">{diag.line}</strong>, Col <strong className="text-white">{diag.column}</strong>
                      </span>
                      <span>•</span>
                      <span className="text-[#aaaaaa] font-mono">
                        {fileName}:{diag.line}:{diag.column}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                  {diag.fixable && onFixOne && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onFixOne(diag);
                      }}
                      className="px-2 py-1 rounded bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 font-bold text-[10px] flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <Sparkles className="w-3 h-3 text-emerald-400" />
                      <span>Quick Fix</span>
                    </button>
                  )}

                  <button
                    onClick={() => onSelectDiagnostic(diag.line, diag.column)}
                    className="px-2 py-1 rounded bg-[#333333] hover:bg-[#444444] text-slate-200 font-bold text-[10px] flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <Code2 className="w-3 h-3 text-sky-400" />
                    <span>Jump</span>
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
