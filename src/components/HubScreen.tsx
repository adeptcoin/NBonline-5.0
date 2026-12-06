import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  Grid,
  List,
  Star,
  ExternalLink,
  Sliders,
  Sparkles,
  Download,
  Upload,
  Layers,
  FileCode,
  CheckCircle,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
  Share2,
  BookOpen,
  ArrowRight,
  Code2,
} from 'lucide-react';
import { NavigationProps } from '../types';
import { NBLogo } from './NBLogo';

interface HubVersion {
  id: string;
  badge: string;
  title: string;
  status: 'online' | 'beta';
  description: string;
  url: string;
  isInternal?: boolean;
  screenTarget?: 'notebook' | 'ide' | 'files' | 'faq';
}

const VERSIONS_DATA: HubVersion[] = [
  {
    id: 'v5-notebook',
    badge: '5.1',
    title: 'NBonline Notebook 5.1 Pro (This Website)',
    status: 'online',
    description: 'Our cutting-edge interactive computational notebook and reactive Python runtime. Features advanced execution metrics, real-time Matplotlib graphics, variable inspection, and premium motion transitions.',
    url: '/notebook',
    isInternal: true,
    screenTarget: 'notebook',
  },
  {
    id: 'v5-ide',
    badge: '5.1 IDE',
    title: 'NBonline Monaco Pro IDE 5.1 (This Website)',
    status: 'online',
    description: 'Professional VS Code-style Python WebAssembly editor, complete with dynamic layout control, multi-tab file tree, customizable editor skins, and virtual terminal diagnostics.',
    url: '/editor',
    isInternal: true,
    screenTarget: 'ide',
  },
  {
    id: 'v5-files',
    badge: '5.1 FILES',
    title: 'Universal Files & Storage Manager 5.1',
    status: 'online',
    description: 'Highly integrated client-side virtual workspace navigator with drag-and-drop support, IndexedDB persistence, and nested folder tree generation.',
    url: '/files',
    isInternal: true,
    screenTarget: 'files',
  },
  {
    id: 'v5-faq',
    badge: '2000+ AI',
    title: 'Knowledge Base, FAQs & Scikit-Learn Chatbot',
    status: 'online',
    description: 'Instant answers to all questions powered by in-browser Pyodide Scikit-Learn TF-IDF vectorizer trained on over 2,000+ technical keywords.',
    url: '/faq',
    isInternal: true,
    screenTarget: 'faq',
  },
  {
    id: 'v5-docs',
    badge: 'DOCS',
    title: 'NBonline Documentation & Python Course 5.1',
    status: 'online',
    description: 'Official comprehensive 12-chapter Python curriculum, WASM runtime specifications, interactive recipes, and offline guides.',
    url: '/docs/',
  },
  {
    id: 'v4',
    badge: '4.0',
    title: 'NBonline 4.0 (Legacy Playground)',
    status: 'online',
    description: 'The trusted 4.0 computational sandbox featuring persistent workspaces, clean shell commands, and automated code formatting.',
    url: 'https://nbonline4.ai.studio',
  },
  {
    id: 'v3',
    badge: '3.0',
    title: 'NBonline 3.0 (Legacy Web Build)',
    status: 'online',
    description: 'The legacy 3.0 browser-based Python playground built with simplified CodeMirror widgets and native standard library coverage.',
    url: 'https://nbonline-5.web.app/',
  },
  {
    id: 'v1',
    badge: 'LITE',
    title: 'NBonline Lite',
    status: 'online',
    description: 'Ultra-fast, responsive single-file workspace for rapid script drafting and standard algorithm compilation.',
    url: 'https://nbonlinelite.web.app',
  },
];

export const HubScreen: React.FC<NavigationProps> = ({ onNavigate }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('nbonline_hub_favorites');
      return saved ? JSON.parse(saved) : ['v5-notebook', 'v5-ide'];
    } catch {
      return ['v5-notebook', 'v5-ide'];
    }
  });

  const [activeTheme, setActiveTheme] = useState<'dark' | 'light' | 'solarized' | 'hc'>('dark');
  const [accentColor, setAccentColor] = useState('#7c5cff');
  const [glassOpacity, setGlassOpacity] = useState(0.12);
  const [glassBlur, setGlassBlur] = useState(12);
  const [isSoundMuted, setIsSoundMuted] = useState(false);
  const [showGamingModal, setShowGamingModal] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem('nbonline_hub_favorites', JSON.stringify(favorites));
    } catch {}
  }, [favorites]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const toggleFavorite = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setFavorites((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((item) => item !== id) : [...prev, id];
      showToast(exists ? 'Removed from favorites' : 'Added to favorites ⭐');
      return next;
    });
  };

  const filteredVersions = useMemo(() => {
    return VERSIONS_DATA.filter(
      (v) =>
        v.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        v.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        v.badge.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [searchQuery]);

  const handleOpenVersion = (version: HubVersion) => {
    if (version.isInternal && version.screenTarget) {
      onNavigate(version.screenTarget, 'morph');
    } else {
      window.open(version.url, '_blank', 'noopener,noreferrer');
    }
  };

  const handleCopyLinks = () => {
    const text = VERSIONS_DATA.map((v) => `${v.title}: ${v.url}`).join('\n');
    navigator.clipboard.writeText(text);
    showToast('All version links copied to clipboard!');
  };

  const handleExportSettings = () => {
    const settings = {
      favorites,
      activeTheme,
      accentColor,
      glassOpacity,
      glassBlur,
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(settings, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'nbonline-hub-settings.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Hub settings exported.');
  };

  return (
    <div
      className="min-h-screen text-[#e6eef8] font-sans antialiased p-4 md:p-10 relative overflow-x-hidden selection:bg-[#7c5cff] selection:text-white"
      style={{
        backgroundColor:
          activeTheme === 'light'
            ? '#f6f8fb'
            : activeTheme === 'solarized'
            ? '#fdf6e3'
            : activeTheme === 'hc'
            ? '#000000'
            : '#0f1724',
        color: activeTheme === 'light' ? '#0b1220' : activeTheme === 'solarized' ? '#073642' : '#e6eef8',
      }}
    >
      {/* Toast */}
      {toastMsg && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-[#7c5cff]/90 backdrop-blur-md text-white text-xs font-medium px-4 py-2.5 rounded-xl shadow-2xl border border-white/20 animate-in fade-in zoom-in-95">
          {toastMsg}
        </div>
      )}

      {/* Main Grid */}
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Top Header Card */}
        <header className="rounded-2xl bg-white/[0.06] backdrop-blur-xl border border-white/10 p-6 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <NBLogo size="xl" showText={false} />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold tracking-tight">NBonline Hub</h1>
                <span className="text-[11px] px-2 py-0.5 rounded-full font-mono bg-white/10 border border-white/15 text-[#38bdf8]">
                  v2.0
                </span>
              </div>
              <p className="text-xs md:text-sm opacity-70">
                Python Notebooks in your browser — multi-version launcher & sandbox
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto justify-end">
            <button
              onClick={() => onNavigate('notebook', 'morph')}
              className="btn flex items-center gap-2 px-4 py-2.5 rounded-xl text-white font-semibold text-sm shadow-xl transition-all hover:scale-[1.02]"
              style={{ background: `linear-gradient(135deg, ${accentColor}, #00d4ff)` }}
            >
              <BookOpen className="w-4 h-4" />
              <span>Open NBonline 2.0</span>
            </button>
            <a
              href="/docs/"
              className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-blue-500/10 hover:bg-blue-500/20 text-blue-300 border border-blue-500/30 transition-all"
            >
              <BookOpen className="w-4 h-4 text-blue-400" />
              <span>Docs (/docs)</span>
            </a>
            <button
              onClick={() => onNavigate('ide', 'morph')}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/15 border border-white/10 transition-all"
            >
              <Code2 className="w-4 h-4 text-[#38bdf8]" />
              <span>Launch IDE</span>
            </button>
          </div>
        </header>

        {/* 2-Column Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Left Column: Versions */}
          <section className="lg:col-span-2 rounded-2xl bg-white/[0.06] backdrop-blur-xl border border-white/10 p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-lg font-bold">Available Versions</h2>
              <div className="text-xs opacity-60 font-mono">{filteredVersions.length} versions available</div>
            </div>

            {/* Search & View Switcher */}
            <div className="flex items-center gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 opacity-50" />
                <input
                  type="text"
                  placeholder="Search versions, descriptions, tags..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 rounded-xl bg-white/5 border border-white/10 text-xs md:text-sm focus:outline-none focus:border-[#7c5cff] transition-colors"
                />
              </div>
              <div className="flex items-center bg-white/5 border border-white/10 rounded-xl p-1">
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-1.5 rounded-lg transition-all ${
                    viewMode === 'list' ? 'bg-white/20 text-white' : 'opacity-60 hover:opacity-100'
                  }`}
                  title="List View"
                >
                  <List className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-1.5 rounded-lg transition-all ${
                    viewMode === 'grid' ? 'bg-white/20 text-white' : 'opacity-60 hover:opacity-100'
                  }`}
                  title="Grid View"
                >
                  <Grid className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Version List / Grid */}
            <div
              className={`gap-3 ${
                viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2' : 'flex flex-col'
              }`}
            >
              {filteredVersions.map((version) => {
                const isFav = favorites.includes(version.id);
                return (
                  <div
                    key={version.id}
                    onClick={() => handleOpenVersion(version)}
                    className="group rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/5 hover:border-white/20 p-4 transition-all duration-200 cursor-pointer flex flex-col md:flex-row items-start md:items-center justify-between gap-4 hover:-translate-y-0.5 hover:shadow-xl"
                  >
                    <div className="flex items-start md:items-center gap-3 flex-1">
                      <button
                        onClick={(e) => toggleFavorite(version.id, e)}
                        className={`p-1 rounded-lg transition-transform hover:scale-125 ${
                          isFav ? 'text-amber-400' : 'opacity-30 hover:opacity-80'
                        }`}
                        title={isFav ? 'Remove favorite' : 'Add favorite'}
                      >
                        <Star className="w-4 h-4 fill-current" />
                      </button>

                      <div className="w-12 h-12 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center font-bold text-sm shrink-0">
                        {version.badge}
                      </div>

                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-bold text-sm md:text-base group-hover:text-[#38bdf8] transition-colors">
                            {version.title}
                          </h3>
                          <span
                            className={`text-[10px] px-2 py-0.5 rounded-full font-medium flex items-center gap-1 ${
                              version.status === 'online'
                                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                            }`}
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
                            {version.status.toUpperCase()}
                          </span>
                        </div>
                        <p className="text-xs opacity-70 mt-1 leading-relaxed">{version.description}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end md:self-center shrink-0">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenVersion(version);
                        }}
                        className={`text-xs px-3 py-1.5 rounded-lg font-medium flex items-center gap-1.5 transition-all ${
                          version.isInternal
                            ? 'bg-[#7c5cff] text-white hover:bg-[#6d4bff]'
                            : 'bg-white/10 text-white hover:bg-white/20'
                        }`}
                      >
                        <span>{version.isInternal ? 'Launch' : 'Open'}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Quick Actions Row */}
            <div className="pt-3 border-t border-white/10 flex items-center gap-2 flex-wrap text-xs">
              <button
                onClick={handleCopyLinks}
                className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 flex items-center gap-1.5"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Copy All Links</span>
              </button>
              <button
                onClick={handleExportSettings}
                className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Hub Settings</span>
              </button>
              <button
                onClick={() => onNavigate('ide', 'morph')}
                className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 flex items-center gap-1.5 ml-auto"
              >
                <Code2 className="w-3.5 h-3.5 text-[#00e676]" />
                <span>Open Full IDE</span>
              </button>
            </div>
          </section>

          {/* Right Column: Theme & Quick Tools */}
          <aside className="rounded-2xl bg-white/[0.06] backdrop-blur-xl border border-white/10 p-6 shadow-2xl space-y-6">
            <div>
              <h2 className="text-lg font-bold mb-3 flex items-center gap-2">
                <Sliders className="w-4 h-4 text-[#7c5cff]" />
                <span>Theme & Tools</span>
              </h2>

              {/* Quick themes */}
              <div className="space-y-2">
                <label className="text-xs opacity-70 block font-medium">Quick themes</label>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { id: 'dark', label: 'Dark', bg: 'linear-gradient(135deg, #0f1724, #0b1220)' },
                    { id: 'light', label: 'Light', bg: 'linear-gradient(135deg, #f6f8fb, #e9eef6)' },
                    { id: 'solarized', label: 'Solar', bg: 'linear-gradient(135deg, #fdf6e3, #eee8d5)' },
                    { id: 'hc', label: 'HC', bg: 'linear-gradient(135deg, #000, #111)' },
                  ].map((t) => (
                    <button
                      key={t.id}
                      onClick={() => setActiveTheme(t.id as any)}
                      className={`h-9 rounded-xl border text-[11px] font-medium transition-all ${
                        activeTheme === t.id ? 'border-white ring-2 ring-[#7c5cff]' : 'border-white/10'
                      }`}
                      style={{ background: t.bg, color: t.id === 'light' || t.id === 'solarized' ? '#000' : '#fff' }}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Accent color picker */}
            <div className="space-y-2">
              <label className="text-xs opacity-70 block font-medium">Accent Color</label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={accentColor}
                  onChange={(e) => setAccentColor(e.target.value)}
                  className="w-10 h-10 rounded-xl cursor-pointer bg-transparent border-0"
                />
                <button
                  onClick={() => setAccentColor('#7c5cff')}
                  className="text-xs px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10"
                >
                  Reset
                </button>
              </div>
            </div>

            {/* Quick Actions List */}
            <div className="space-y-2">
              <label className="text-xs opacity-70 block font-medium">Quick Pages</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => onNavigate('notebook', 'morph')}
                  className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-left font-medium flex items-center justify-between"
                >
                  <span>Notebook 2.0</span>
                  <BookOpen className="w-3.5 h-3.5 text-[#00e676]" />
                </button>
                <button
                  onClick={() => onNavigate('ide', 'morph')}
                  className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-left font-medium flex items-center justify-between"
                >
                  <span>Monaco IDE</span>
                  <Code2 className="w-3.5 h-3.5 text-[#38bdf8]" />
                </button>
                <button
                  onClick={() => onNavigate('privacy', 'morph')}
                  className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-left font-medium flex items-center justify-between"
                >
                  <span>Privacy Policy</span>
                  <ExternalLink className="w-3.5 h-3.5 opacity-50" />
                </button>
                <button
                  onClick={() => onNavigate('terms', 'morph')}
                  className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-left font-medium flex items-center justify-between"
                >
                  <span>Terms of Service</span>
                  <ExternalLink className="w-3.5 h-3.5 opacity-50" />
                </button>
              </div>
            </div>

            {/* Stats Widget */}
            <div className="grid grid-cols-2 gap-2 pt-2">
              <div className="p-3 rounded-xl bg-white/5 border border-white/5 text-center">
                <div className="text-lg font-bold text-[#7c5cff]">5</div>
                <div className="text-[10px] opacity-60 uppercase tracking-wider">Versions</div>
              </div>
              <div className="p-3 rounded-xl bg-white/5 border border-white/5 text-center">
                <div className="text-lg font-bold text-[#38bdf8]">{favorites.length}</div>
                <div className="text-[10px] opacity-60 uppercase tracking-wider">Favorites</div>
              </div>
              <div className="p-3 rounded-xl bg-white/5 border border-white/5 text-center">
                <div className="text-lg font-bold text-[#10b981]">100%</div>
                <div className="text-[10px] opacity-60 uppercase tracking-wider">WASM Uptime</div>
              </div>
              <div className="p-3 rounded-xl bg-white/5 border border-white/5 text-center">
                <div className="text-lg font-bold text-[#f59e0b]">Pyodide</div>
                <div className="text-[10px] opacity-60 uppercase tracking-wider">Engine</div>
              </div>
            </div>
          </aside>
        </div>

        {/* Footer */}
        <footer className="rounded-2xl bg-white/[0.04] border border-white/5 p-4 text-xs opacity-80 flex flex-col md:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <NBLogo size="xs" />
            <span>— Python in your browser</span>
          </div>
          <div className="flex items-center gap-4 font-mono text-[11px]">
            <button onClick={() => onNavigate('privacy', 'morph')} className="hover:underline">
              Privacy Policy
            </button>
            <button onClick={() => onNavigate('terms', 'morph')} className="hover:underline">
              Terms of Service
            </button>
            <a href="/dmca.html" target="_blank" rel="noopener noreferrer" className="text-[#00e676] font-semibold hover:underline">
              DMCA Notice
            </a>
          </div>
        </footer>
      </div>
    </div>
  );
};
