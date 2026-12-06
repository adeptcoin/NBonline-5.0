import React, { useState } from 'react';
import {
  ArrowLeft,
  Package,
  Search,
  CheckCircle2,
  Loader2,
  Terminal,
  Copy,
  Trash2,
  Sparkles,
  Plus,
  HardDrive,
  ExternalLink,
} from 'lucide-react';
import { NavigationProps } from '../types';
import { installPyodidePackage } from '../lib/pyodideRunner';
import { dbGetLastOpenedFile } from '../lib/db';

interface PopularPackage {
  name: string;
  category: string;
  description: string;
  installedByDefault?: boolean;
}

const POPULAR_PACKAGES: PopularPackage[] = [
  { name: 'numpy', category: 'Data & Math', description: 'N-dimensional arrays & numerical operations', installedByDefault: true },
  { name: 'matplotlib', category: 'Visualization', description: 'Publication-quality 2D plotting & figures', installedByDefault: true },
  { name: 'pandas', category: 'Data Analysis', description: 'DataFrames, series & CSV/tabular analysis' },
  { name: 'scipy', category: 'Scientific', description: 'Optimization, linear algebra & signal processing' },
  { name: 'scikit-learn', category: 'Machine Learning', description: 'Classification, regression & clustering models' },
  { name: 'seaborn', category: 'Visualization', description: 'Statistical data visualization built on Matplotlib' },
  { name: 'sympy', category: 'Mathematics', description: 'Symbolic mathematics & computer algebra' },
  { name: 'networkx', category: 'Graph Theory', description: 'Complex networks & graph data structures' },
  { name: 'pillow', category: 'Image Processing', description: 'Python Imaging Library for image manipulation' },
  { name: 'requests', category: 'Networking', description: 'HTTP requests library for Python' },
  { name: 'statsmodels', category: 'Statistics', description: 'Econometric and statistical modeling' },
  { name: 'regex', category: 'Text & Parsing', description: 'Advanced alternative regular expressions' },
  { name: 'colorama', category: 'CLI & Colors', description: 'Cross-platform colored terminal text, cursor and background styling', installedByDefault: true },
  { name: 'termcolor', category: 'CLI & Colors', description: 'Vibrant ANSI color formatting and highlights for terminal output', installedByDefault: true },
  { name: 'rich', category: 'CLI & Colors', description: 'Rich text, tables, progress and beautiful terminal formatting in Python' },
];

export const PipHubScreen: React.FC<NavigationProps> = ({ onNavigate, initialParams }) => {
  const [query, setQuery] = useState('');
  const [isInstalling, setIsInstalling] = useState(false);
  const [installingTarget, setInstallingTarget] = useState<string | null>(null);
  const [installedPackages, setInstalledPackages] = useState<string[]>(['numpy', 'matplotlib']);
  const [logs, setLogs] = useState<string[]>([
    '[INIT] Pyodide WASM Package Subsystem Ready',
    '[OK] Preloaded default wheels: numpy v1.26, matplotlib v3.8',
  ]);
  const [copiedLog, setCopiedLog] = useState(false);

  const handleInstall = async (pkgName: string) => {
    if (isInstalling || installingTarget) return;
    const clean = pkgName.trim().toLowerCase();
    if (!clean) return;

    setIsInstalling(true);
    setInstallingTarget(clean);
    setLogs((prev) => [...prev, `[PIP] Requesting package wheel: "${clean}"...`]);

    try {
      await installPyodidePackage(clean, (msg) => setLogs((prev) => [...prev, msg]));
      setLogs((prev) => [...prev, `[SUCCESS] Installed "${clean}" successfully!`]);
      if (!installedPackages.includes(clean)) {
        setInstalledPackages((prev) => [...prev, clean]);
      }
    } catch (e: any) {
      setLogs((prev) => [...prev, `[ERROR] Failed to install "${clean}": ${e.message || e}`]);
    } finally {
      setIsInstalling(false);
      setInstallingTarget(null);
    }
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      handleInstall(query.trim());
      setQuery('');
    }
  };

  const handleCopyLogs = () => {
    navigator.clipboard.writeText(logs.join('\n'));
    setCopiedLog(true);
    setTimeout(() => setCopiedLog(false), 2000);
  };

  const filteredPackages = POPULAR_PACKAGES.filter(
    (p) =>
      p.name.toLowerCase().includes(query.toLowerCase()) ||
      p.description.toLowerCase().includes(query.toLowerCase()) ||
      p.category.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#070d19] text-slate-100 flex flex-col select-none">
      {/* Header */}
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
            <div className="p-1.5 rounded-lg bg-blue-500/20 text-blue-400 border border-blue-500/30">
              <Package className="w-4 h-4" />
            </div>
            <h1 className="text-sm font-bold text-white flex items-center gap-2">
              PIP Packages Hub (Pyodide WASM)
              <span className="text-[10.5px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                {installedPackages.length} Installed
              </span>
            </h1>
          </div>
        </div>
      </header>

      {/* Main Grid */}
      <div className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 overflow-hidden">
        {/* Left Column: Popular Packages */}
        <div className="lg:col-span-7 flex flex-col space-y-4">
          {/* Search / Install Form */}
          <form onSubmit={handleCustomSubmit} className="flex gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search or enter any PyPI package (e.g. sympy, pandas)..."
                className="w-full pl-9 pr-4 py-2.5 bg-[#09111c] border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500/60"
              />
            </div>
            <button
              type="submit"
              disabled={isInstalling || !query.trim()}
              className="px-4 py-2.5 rounded-xl bg-blue-500 hover:bg-blue-600 text-white font-bold text-xs flex items-center gap-1.5 transition-all shadow-[0_0_12px_rgba(59,130,246,0.3)] disabled:opacity-50 cursor-pointer"
            >
              {isInstalling ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
              <span>Install</span>
            </button>
          </form>

          {/* Cards Grid */}
          <div className="flex-1 overflow-y-auto space-y-3 custom-scrollbar max-h-[calc(100vh-200px)] pr-1">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {filteredPackages.map((pkg) => {
                const isPkgInstalled = installedPackages.includes(pkg.name);
                const isCurrentInstalling = installingTarget === pkg.name;

                return (
                  <div
                    key={pkg.name}
                    className="p-4 rounded-2xl bg-[#09111c] border border-slate-800 hover:border-slate-700 transition-all flex flex-col justify-between space-y-2.5 shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
                          {pkg.name}
                          {isPkgInstalled && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                        </h3>
                        <span className="text-[10px] text-blue-400 font-mono">{pkg.category}</span>
                      </div>

                      {isPkgInstalled ? (
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                          Active
                        </span>
                      ) : (
                        <button
                          onClick={() => handleInstall(pkg.name)}
                          disabled={isInstalling}
                          className="px-2.5 py-1 rounded-lg bg-blue-500/20 hover:bg-blue-500/30 border border-blue-500/30 text-blue-300 hover:text-white text-[11px] font-semibold flex items-center gap-1 cursor-pointer transition-all disabled:opacity-50"
                        >
                          {isCurrentInstalling ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          ) : (
                            <Plus className="w-3 h-3" />
                          )}
                          <span>{isCurrentInstalling ? 'Installing...' : 'Install'}</span>
                        </button>
                      )}
                    </div>

                    <p className="text-[11px] text-slate-400 line-clamp-2">{pkg.description}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Console Log */}
        <div className="lg:col-span-5 flex flex-col bg-[#09111c] border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
          <div className="px-4 py-3 border-b border-slate-800 bg-[#060c14] flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-mono text-slate-300">
              <Terminal className="w-4 h-4 text-emerald-400" />
              <span>Pyodide Wheels Installation Terminal</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleCopyLogs}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs flex items-center gap-1 cursor-pointer"
                title="Copy Logs"
              >
                <Copy className="w-3.5 h-3.5" />
                <span className="text-[10px]">{copiedLog ? 'Copied' : 'Copy'}</span>
              </button>
              <button
                onClick={() => setLogs([])}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
                title="Clear Logs"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="flex-1 p-4 bg-[#050b14] font-mono text-[11.5px] text-emerald-300/90 overflow-y-auto space-y-1.5 custom-scrollbar max-h-[calc(100vh-210px)]">
            {logs.map((line, idx) => (
              <div key={idx} className="leading-relaxed whitespace-pre-wrap">
                {line}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
