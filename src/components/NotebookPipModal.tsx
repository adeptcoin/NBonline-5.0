import React, { useState } from 'react';
import {
  Package,
  X,
  Search,
  CheckCircle2,
  Loader2,
  Terminal,
  Copy,
  Trash2,
  Sparkles,
  ExternalLink,
  Plus,
} from 'lucide-react';

interface PipModalProps {
  isOpen: boolean;
  onClose: () => void;
  onInstall: (packageName: string) => Promise<void>;
  isInstalling: boolean;
  logs: string[];
  onClearLogs: () => void;
}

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
  { name: 'sympy', category: 'Mathematics', description: 'Symbolic mathematics & calculus computer algebra' },
  { name: 'networkx', category: 'Graph Theory', description: 'Complex networks & graph data structures' },
  { name: 'pillow', category: 'Image Processing', description: 'Python Imaging Library for image manipulation' },
  { name: 'requests', category: 'Networking', description: 'HTTP requests library for Python' },
  { name: 'statsmodels', category: 'Statistics', description: 'Econometric and statistical modeling' },
  { name: 'regex', category: 'Text & Parsing', description: 'Advanced alternative regular expressions' },
  { name: 'colorama', category: 'CLI & Colors', description: 'Cross-platform colored terminal text & background styling', installedByDefault: true },
  { name: 'termcolor', category: 'CLI & Colors', description: 'ANSI color formatting & highlights for terminal output', installedByDefault: true },
  { name: 'rich', category: 'CLI & Colors', description: 'Rich text and beautiful terminal formatting in Python' },
];

export const NotebookPipModal: React.FC<PipModalProps> = ({
  isOpen,
  onClose,
  onInstall,
  isInstalling,
  logs,
  onClearLogs,
}) => {
  const [query, setQuery] = useState('');
  const [installingTarget, setInstallingTarget] = useState<string | null>(null);
  const [installedPackages, setInstalledPackages] = useState<string[]>(['numpy', 'matplotlib']);
  const [showLogsDrawer, setShowLogsDrawer] = useState(false);
  const [copiedLog, setCopiedLog] = useState(false);

  if (!isOpen) return null;

  const handleQuickInstall = async (pkgName: string) => {
    if (isInstalling || installingTarget) return;
    setInstallingTarget(pkgName);
    setShowLogsDrawer(true);
    try {
      await onInstall(pkgName);
      if (!installedPackages.includes(pkgName)) {
        setInstalledPackages((prev) => [...prev, pkgName]);
      }
    } finally {
      setInstallingTarget(null);
    }
  };

  const handleCustomSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const pkg = query.trim().toLowerCase();
    if (!pkg || isInstalling) return;
    setInstallingTarget(pkg);
    setShowLogsDrawer(true);
    try {
      await onInstall(pkg);
      if (!installedPackages.includes(pkg)) {
        setInstalledPackages((prev) => [...prev, pkg]);
      }
      setQuery('');
    } finally {
      setInstallingTarget(null);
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
      p.category.toLowerCase().includes(query.toLowerCase()) ||
      p.description.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div
      id="notebook-pip-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl bg-[#081910] border border-[#00e676]/30 shadow-[0_20px_60px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between bg-[#06140d]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-400/10 border border-amber-400/30 flex items-center justify-center text-amber-400">
              <Package className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                Python Package Manager
                <span className="text-[10px] font-mono font-normal px-2 py-0.5 rounded-full bg-[#00e676]/10 text-[#00e676] border border-[#00e676]/20">
                  micropip / WASM
                </span>
              </h2>
              <p className="text-[11px] text-white/50">
                Install pure Python and WebAssembly Pyodide wheels directly into memory
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-white/40 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search & Install Bar */}
        <div className="p-6 pb-3 space-y-4">
          <form onSubmit={handleCustomSubmit} className="flex gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40" />
              <input
                type="text"
                placeholder="Search or enter PyPI package name (e.g. sympy, scikit-learn)..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-black/60 border border-white/15 text-white text-xs placeholder:text-white/30 focus:outline-none focus:border-[#00e676] transition-all font-mono"
              />
            </div>
            <button
              type="submit"
              disabled={isInstalling || !query.trim()}
              className="px-5 py-2.5 rounded-xl bg-[#00e676] hover:bg-[#00c853] text-[#06140d] font-bold text-xs flex items-center gap-1.5 disabled:opacity-40 transition-all cursor-pointer shadow-[0_0_15px_rgba(0,230,118,0.25)] shrink-0"
            >
              {isInstalling && installingTarget === query.trim().toLowerCase() ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Installing...</span>
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5 stroke-[3]" />
                  <span>Install Package</span>
                </>
              )}
            </button>
          </form>

          {/* Inline Tip */}
          <div className="flex items-center justify-between text-[11px] text-white/60 bg-black/30 border border-white/5 rounded-xl px-3 py-2">
            <div className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#00e676]" />
              <span>
                Tip: Run <code className="font-mono text-emerald-300 bg-white/5 px-1 py-0.5 rounded">%pip install &lt;pkg&gt;</code> directly in any code cell!
              </span>
            </div>
            {logs.length > 0 && (
              <button
                type="button"
                onClick={() => setShowLogsDrawer(!showLogsDrawer)}
                className="text-emerald-400 hover:text-white font-medium flex items-center gap-1 cursor-pointer"
              >
                <Terminal className="w-3 h-3" />
                <span>{showLogsDrawer ? 'Hide Logs' : 'View Logs'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Popular Packages Grid */}
        <div className="px-6 py-2 overflow-y-auto flex-1 space-y-2">
          <div className="text-[11px] font-semibold text-emerald-300/80 uppercase tracking-wider">
            Curated Scientific & Machine Learning Packages
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pb-4">
            {filteredPackages.map((pkg) => {
              const isInstalled = installedPackages.includes(pkg.name);
              const isCurrentlyInstalling = installingTarget === pkg.name;

              return (
                <div
                  key={pkg.name}
                  className={`p-3 rounded-xl border flex flex-col justify-between transition-all ${
                    isInstalled
                      ? 'bg-emerald-950/20 border-[#00e676]/30 text-emerald-200'
                      : 'bg-black/40 border-white/10 hover:border-white/20 text-white'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="font-mono font-bold text-xs text-white flex items-center gap-1.5">
                        {pkg.name}
                        {isInstalled && <CheckCircle2 className="w-3.5 h-3.5 text-[#00e676]" />}
                      </span>
                      <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-white/5 text-white/50 border border-white/5">
                        {pkg.category}
                      </span>
                    </div>
                    <p className="text-[11px] text-white/50 leading-relaxed">{pkg.description}</p>
                  </div>

                  <div className="pt-2.5 mt-2 border-t border-white/5 flex items-center justify-between">
                    <span className="text-[10px] text-white/40 font-mono">
                      {isInstalled ? 'Loaded in WASM isolate' : 'Available on PyPI'}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleQuickInstall(pkg.name)}
                      disabled={isInstalled || isCurrentlyInstalling || isInstalling}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all ${
                        isInstalled
                          ? 'bg-[#00e676]/10 text-[#00e676] cursor-default'
                          : isCurrentlyInstalling
                          ? 'bg-amber-400/20 text-amber-300 cursor-wait'
                          : 'bg-white/10 hover:bg-[#00e676] hover:text-black text-white cursor-pointer'
                      }`}
                    >
                      {isCurrentlyInstalling ? (
                        <>
                          <Loader2 className="w-3 h-3 animate-spin" />
                          <span>Installing...</span>
                        </>
                      ) : isInstalled ? (
                        <>
                          <CheckCircle2 className="w-3 h-3 text-[#00e676]" />
                          <span>Installed</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-3 h-3" />
                          <span>Install</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Collapsible Installation Logs Drawer */}
        {showLogsDrawer && logs.length > 0 && (
          <div className="border-t border-white/10 bg-black/90 p-4 space-y-2 shrink-0">
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-1.5 text-emerald-400 font-mono">
                <Terminal className="w-3.5 h-3.5" />
                <span>micropip Console Logs</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyLogs}
                  className="px-2 py-0.5 rounded bg-white/5 hover:bg-white/10 text-[10px] text-white/70 flex items-center gap-1 cursor-pointer"
                >
                  <Copy className="w-3 h-3" />
                  <span>{copiedLog ? 'Copied!' : 'Copy'}</span>
                </button>
                <button
                  type="button"
                  onClick={onClearLogs}
                  className="px-2 py-0.5 rounded bg-white/5 hover:bg-white/10 text-[10px] text-red-400 flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Clear</span>
                </button>
              </div>
            </div>

            <div className="max-h-32 overflow-y-auto rounded-lg bg-black/60 border border-white/10 p-2.5 font-mono text-[11px] text-emerald-300/90 space-y-1">
              {logs.map((log, i) => (
                <div key={i} className="leading-tight">
                  {log}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
