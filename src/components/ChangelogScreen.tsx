import React, { useState } from 'react';
import {
  Sparkles,
  ArrowLeft,
  Terminal,
  Cpu,
  HelpCircle,
  FileCode,
  Layers,
  CheckCircle2,
  AlertTriangle,
  Download,
  ShieldCheck,
  Zap,
  Smartphone,
  Check,
  Search,
  BookOpen,
  Code2,
  Globe,
  RotateCw,
  Layout,
  HardDrive,
  Play,
  ArrowRight,
} from 'lucide-react';
import { NavigationProps, ScreenId } from '../types';

interface FeatureItem {
  id: string;
  title: string;
  tag: string;
  tagColor: string;
  icon: React.ComponentType<{ className?: string }>;
  description: string;
  route?: ScreenId;
  routeLabel?: string;
  badge: string;
  warning?: string;
}

export const ChangelogScreen: React.FC<NavigationProps> = ({ onNavigate }) => {
  const [activeTab, setActiveTab] = useState<'v5.11' | 'v5.1' | 'v5.0' | 'v4.5'>('v5.11');
  const [filterQuery, setFilterQuery] = useState('');

  const featuresV511: FeatureItem[] = [
    {
      id: 'html-selector',
      title: 'Workspace HTML Document Switcher',
      tag: 'Web Preview',
      tagColor: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
      icon: Globe,
      description:
        'Seamlessly switch between any .html file in your project directly from the preview toolbar. Automatic workspace file detection allows instant testing of multi-page websites and interactive widgets without closing or reopening editor tabs.',
      route: 'ide' as ScreenId,
      routeLabel: 'Open in Monaco IDE',
      badge: 'v5.11 New',
    },
    {
      id: 'preview-reload',
      title: 'Instant Live Reload & Remount Engine',
      tag: 'DX & Preview',
      tagColor: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
      icon: RotateCw,
      description:
        'New dedicated live reload action with rotating visual feedback. Explicitly remounts sandbox iframes, flushes stale inline scripts and styles, and re-executes DOM listeners instantly on demand without reloading the whole IDE.',
      route: 'ide' as ScreenId,
      routeLabel: 'Try Live Reload',
      badge: 'v5.11 New',
    },
    {
      id: 'sandbox-isolation',
      title: 'Multi-HTML Isolation & Cache Fixes',
      tag: 'Core Sandbox',
      tagColor: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
      icon: ShieldCheck,
      description:
        'Completely resolves preview desync, stale caching, and rendering mismatches between multiple open HTML files. Preview rendering is strictly bound to unique file IDs with automatic Blob URL cleanup and srcDoc fallbacks.',
      route: 'files' as ScreenId,
      routeLabel: 'Open Files Manager',
      badge: 'v5.11 Fix',
    },
    {
      id: 'mobile-nav-bar',
      title: 'Mobile Bottom Mini-Icon Navigation Bar',
      tag: 'Mobile UX',
      tagColor: 'bg-pink-500/10 text-pink-400 border-pink-500/20',
      icon: Smartphone,
      description:
        'Tailored specifically for smartphone screens (<768px). Replaces cramped multi-column desktop sidebars with a sleek, fixed bottom bar of responsive mini icons across Monaco IDE, Notebooks, and Files Manager.',
      route: 'ide' as ScreenId,
      routeLabel: 'View Mobile IDE',
      badge: 'v5.11 Overhaul',
    },
    {
      id: 'mobile-fullscreen-drawers',
      title: 'Unobstructed Full-Screen Mobile Drawers',
      tag: 'Mobile UX',
      tagColor: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
      icon: Layout,
      description:
        'Tapping any mobile navigation icon opens an app-like, distraction-free full-screen overlay for file trees, search, Git version control, AI assistant, memory inspector, or snippets, maximizing code editor screen real estate.',
      route: 'notebook' as ScreenId,
      routeLabel: 'Open Notebook',
      badge: 'v5.11 Added',
    },
    {
      id: 'notebook-mobile-actions',
      title: 'Notebook Mobile Quick Actions & Memory Inspector',
      tag: 'Data Science',
      tagColor: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
      icon: Zap,
      description:
        'Mobile-optimized notebook actions featuring +Code, +Text, high-visibility green Run All pill button, live variable memory state inspector, ready-to-use Python snippets library, and instant IDE toggle.',
      route: 'notebook' as ScreenId,
      routeLabel: 'Launch Notebook',
      badge: 'v5.11 Added',
    },
    {
      id: 'dual-surface-preview',
      title: 'Unified Preview in Monaco & Files Quick Viewer',
      tag: 'Workspace',
      tagColor: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
      icon: Layers,
      description:
        'The dynamic HTML document dropdown and live reload controls are uniformly integrated into both the Monaco IDE split preview and the standalone Files Manager quick inspector modal.',
      route: 'files' as ScreenId,
      routeLabel: 'Files Manager',
      badge: 'v5.11 Enhanced',
    },
    {
      id: 'active-markdown-preview',
      title: 'Context-Aware Active Markdown Preview',
      tag: 'Documentation',
      tagColor: 'bg-violet-500/10 text-violet-400 border-violet-500/20',
      icon: FileCode,
      description:
        'The Markdown Live preview dynamically synchronizes with whichever markdown file is currently open and active in the editor. When no markdown file is active, an intuitive fallback guides users to open a .md file with quick-open shortcuts to workspace documents.',
      route: 'ide' as ScreenId,
      routeLabel: 'Open in Monaco IDE',
      badge: 'v5.11 Added',
    },
    {
      id: 'anti-clipping-geometry',
      title: 'Anti-Clipping Viewport Safe Geometry',
      tag: 'Layout & Polish',
      tagColor: 'bg-teal-500/10 text-teal-400 border-teal-500/20',
      icon: CheckCircle2,
      description:
        'Implemented calculated viewport safe bottom paddings (pb-20 md:pb-0) across all editor canvases, cell streams, and file trees, guaranteeing that mobile navigation bars never obscure active code lines or action buttons.',
      badge: 'v5.11 Polish',
    },
  ];

  const featuresV51: FeatureItem[] = [
    {
      id: 'faq',
      title: 'Interactive FAQ & Troubleshooting Center',
      tag: 'New Feature',
      tagColor: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
      icon: HelpCircle,
      description:
        'A comprehensive searchable Q&A portal answering common questions on Python runtime limits, package management, shortcut keys, and browser sandbox persistence.',
      route: 'faq' as ScreenId,
      routeLabel: 'Open FAQ Center',
      badge: 'v5.1 Core',
    },
    {
      id: 'ai-assistant',
      title: 'On-Device Local AI Coding Assistant',
      tag: 'Experimental AI',
      tagColor: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
      icon: Cpu,
      description:
        'Smart local AI helper for code generation, bug fixing, and explanation directly inside your browser. Operates with zero cloud latency.',
      warning:
        '⚠️ Resource Warning: High RAM and CPU usage. Not recommended for low-end mobile or budget laptop devices.',
      badge: 'v5.1 Core',
    },
    {
      id: 'terminal',
      title: 'Barebones Interactive Terminal Shell',
      tag: 'Developer Tool',
      tagColor: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
      icon: Terminal,
      description:
        'Fast lightweight CLI terminal screen and bottom panel. Run custom shell commands, execute quick macro scripts, view streaming logs, and render live Markdown output.',
      route: 'terminal' as ScreenId,
      routeLabel: 'Launch Shell',
      badge: 'v5.1 Added',
    },
    {
      id: 'linter',
      title: 'Real-Time ESLint & Python Flake8 Linter',
      tag: 'Quality & DX',
      tagColor: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
      icon: Code2,
      description:
        'Instant live linting for JavaScript, TypeScript, and Python. Highlights syntax warnings and PEP8 errors directly on Monaco editor line gutters with one-click quick fixes.',
      badge: 'v5.1 Added',
    },
    {
      id: 'exporter',
      title: 'High-DPI Code Snapshot Exporter (PDF & PNG)',
      tag: 'Sharing Tool',
      tagColor: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
      icon: Download,
      description:
        'Export styled code cards as high-resolution PNG images or PDF documents. Features 7 gradient themes, custom watermarks, and full OKLCH color sanitization.',
      badge: 'v5.1 Enhanced',
    },
    {
      id: 'explorer',
      title: 'Enhanced Monaco Workspace Explorer',
      tag: 'Workspace',
      tagColor: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
      icon: Layers,
      description:
        'Full file management suite: upload local files, create folders/subfolders, duplicate files, export workspace ZIP archives, import JSON backups, and delete files with ease.',
      badge: 'v5.1 Improved',
    },
  ];

  const currentFeatures = activeTab === 'v5.11' ? featuresV511 : featuresV51;

  const filteredFeatures = currentFeatures.filter(
    (f) =>
      f.title.toLowerCase().includes(filterQuery.toLowerCase()) ||
      f.description.toLowerCase().includes(filterQuery.toLowerCase()) ||
      f.tag.toLowerCase().includes(filterQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen w-full bg-[#030712] text-slate-100 flex flex-col font-sans selection:bg-indigo-500/30 relative overflow-x-hidden">
      {/* Dynamic Background Ambient Light Orbs for Glassmorphism Desktop Atmosphere */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-indigo-600/15 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute top-1/3 right-10 w-[450px] h-[450px] bg-emerald-600/15 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-10 left-10 w-[400px] h-[400px] bg-purple-600/15 rounded-full blur-[140px] pointer-events-none" />

      {/* Top Navigation Header */}
      <header className="sticky top-0 z-40 backdrop-blur-xl bg-slate-950/70 border-b border-slate-800/80 px-4 md:px-8 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigate('landing')}
            className="p-2 rounded-xl bg-slate-900/80 border border-slate-800 hover:bg-slate-800 hover:border-slate-700 text-slate-300 hover:text-white transition-all duration-200 cursor-pointer flex items-center gap-2 text-xs md:text-sm font-medium"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </button>
          <div className="h-5 w-px bg-slate-800 hidden sm:block" />
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-gradient-to-br from-indigo-500 to-emerald-500 text-white shadow-md">
              <Sparkles className="w-4 h-4" />
            </span>
            <h1 className="text-base md:text-lg font-bold bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
              NBonline Release Notes
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onNavigate('ide')}
            className="px-3 md:px-4 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20 text-xs md:text-sm font-semibold transition-all cursor-pointer flex items-center gap-1.5 shadow-sm"
          >
            <FileCode className="w-4 h-4" />
            <span className="hidden sm:inline">Launch Editor</span>
            <span className="sm:hidden">IDE</span>
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 md:px-8 py-6 md:py-10 flex flex-col gap-8 relative z-10">
        {/* Banner Header Section */}
        <section className="relative rounded-3xl p-6 md:p-10 overflow-hidden border border-white/10 backdrop-blur-xl bg-gradient-to-br from-indigo-950/40 via-slate-900/60 to-slate-950/80 shadow-2xl">
          <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none hidden md:block">
            <Sparkles className="w-64 h-64 text-indigo-400" />
          </div>

          <div className="relative z-10 max-w-3xl space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-bold font-mono bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 shadow-xs">
                CURRENT RELEASE: v5.11
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-medium bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">
                HTML Preview &amp; Mobile Nav Overhaul
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-medium bg-slate-800/80 text-slate-300 border border-slate-700/60 flex items-center gap-1">
                <Check className="w-3 h-3 text-emerald-400" /> Production Verified
              </span>
            </div>

            <h2 className="text-2xl md:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-tight">
              What&apos;s New in <span className="bg-gradient-to-r from-emerald-400 via-cyan-400 to-teal-300 bg-clip-text text-transparent">NBonline v5.11</span>
            </h2>

            <p className="text-slate-300 text-sm md:text-base leading-relaxed">
              Explore the latest features: multi-document HTML workspace selector, dedicated live preview reload engine with cache isolation, mobile bottom mini-navigation bars across Monaco, Notebooks, and Files, and distraction-free full-screen touch overlays.
            </p>

            {/* Version Switcher Tabs */}
            <div className="flex flex-wrap items-center gap-2 pt-2">
              <button
                onClick={() => setActiveTab('v5.11')}
                className={`px-4 py-2 rounded-xl text-xs md:text-sm font-semibold transition-all cursor-pointer ${
                  activeTab === 'v5.11'
                    ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg shadow-emerald-500/20'
                    : 'bg-slate-900/60 text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                v5.11 (Latest)
              </button>
              <button
                onClick={() => setActiveTab('v5.1')}
                className={`px-4 py-2 rounded-xl text-xs md:text-sm font-semibold transition-all cursor-pointer ${
                  activeTab === 'v5.1'
                    ? 'bg-gradient-to-r from-indigo-600 to-emerald-600 text-white shadow-lg shadow-indigo-500/20'
                    : 'bg-slate-900/60 text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                v5.1 (Core Update)
              </button>
              <button
                onClick={() => setActiveTab('v5.0')}
                className={`px-4 py-2 rounded-xl text-xs md:text-sm font-semibold transition-all cursor-pointer ${
                  activeTab === 'v5.0'
                    ? 'bg-gradient-to-r from-indigo-600 to-emerald-600 text-white shadow-lg'
                    : 'bg-slate-900/60 text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                v5.0 (Notebooks)
              </button>
              <button
                onClick={() => setActiveTab('v4.5')}
                className={`px-4 py-2 rounded-xl text-xs md:text-sm font-semibold transition-all cursor-pointer ${
                  activeTab === 'v4.5'
                    ? 'bg-gradient-to-r from-indigo-600 to-emerald-600 text-white shadow-lg'
                    : 'bg-slate-900/60 text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                v4.5 (Core IDE)
              </button>
            </div>
          </div>
        </section>

        {/* Search & Filter Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder={`Filter ${activeTab} release notes...`}
              value={filterQuery}
              onChange={(e) => setFilterQuery(e.target.value)}
              className="w-full bg-slate-900/70 border border-slate-800/80 rounded-xl pl-10 pr-4 py-2 text-xs md:text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
            />
          </div>
          <div className="text-xs text-slate-400 font-mono">
            Showing {filteredFeatures.length} highlights for {activeTab}
          </div>
        </div>

        {/* Feature Grid / Cards: Laptop Glassmorphism vs Mobile Layout */}
        {activeTab === 'v5.11' || activeTab === 'v5.1' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            {filteredFeatures.map((item) => {
              const IconComp = item.icon;
              return (
                <div
                  key={item.id}
                  className="group relative rounded-2xl p-5 md:p-6 transition-all duration-300 flex flex-col justify-between border border-white/10 hover:border-emerald-500/40 bg-slate-900/40 hover:bg-slate-900/70 backdrop-blur-xl shadow-xl hover:shadow-emerald-500/10"
                >
                  <div className="space-y-4">
                    {/* Top Row: Icon + Badges */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700/60 text-emerald-400 group-hover:text-cyan-300 group-hover:bg-slate-800 transition-colors shadow-inner">
                        <IconComp className="w-5 h-5 md:w-6 md:h-6" />
                      </div>
                      <div className="flex items-center gap-1.5 flex-wrap justify-end">
                        <span className={`px-2.5 py-0.5 rounded-md text-[11px] font-semibold border ${item.tagColor}`}>
                          {item.tag}
                        </span>
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-mono bg-slate-800 text-slate-300 border border-slate-700">
                          {item.badge}
                        </span>
                      </div>
                    </div>

                    {/* Title */}
                    <h3 className="text-base md:text-lg font-bold text-white group-hover:text-emerald-300 transition-colors">
                      {item.title}
                    </h3>

                    {/* Description */}
                    <p className="text-slate-300 text-xs md:text-sm leading-relaxed">
                      {item.description}
                    </p>

                    {/* Low-End Warning Alert if any */}
                    {item.warning && (
                      <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-300 text-xs space-y-1">
                        <div className="flex items-center gap-1.5 font-semibold text-amber-400">
                          <AlertTriangle className="w-4 h-4 shrink-0" />
                          <span>Hardware Requirement Note</span>
                        </div>
                        <p className="text-[11px] leading-normal opacity-90">{item.warning}</p>
                      </div>
                    )}
                  </div>

                  {/* Footer Action Button if Route exists */}
                  {item.route && (
                    <div className="pt-4 mt-4 border-t border-slate-800/80 flex items-center justify-between">
                      <button
                        onClick={() => onNavigate(item.route!, 'morph')}
                        className="text-xs font-semibold text-emerald-400 hover:text-cyan-300 transition-colors flex items-center gap-1.5 cursor-pointer"
                      >
                        <span>{item.routeLabel || `Try ${item.title.split(' ')[0]}`}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-[10px] font-mono text-slate-500 capitalize">/{item.route}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : activeTab === 'v5.0' ? (
          <div className="p-8 rounded-2xl bg-slate-900/40 border border-slate-800 space-y-4">
            <h3 className="text-xl font-bold text-white">NBonline v5.0 Notebook Edition</h3>
            <p className="text-slate-300 text-sm">
              Introduced Jupyter-compatible Notebook support (`/notebook`), code block output cells, Matplotlib graphics rendering, cell reordering, and data frame profiling.
            </p>
          </div>
        ) : (
          <div className="p-8 rounded-2xl bg-slate-900/40 border border-slate-800 space-y-4">
            <h3 className="text-xl font-bold text-white">NBonline v4.5 Core IDE</h3>
            <p className="text-slate-300 text-sm">
              Introduced Monaco multi-file code editor, Pyodide WASM Python runtime, IndexedDB offline storage engine, and SQL Studio modal.
            </p>
          </div>
        )}

        {/* Quick Features Matrix */}
        <section className="rounded-3xl p-6 md:p-8 border border-white/10 bg-slate-900/40 backdrop-blur-xl space-y-6">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-6 h-6 text-emerald-400" />
            <h3 className="text-lg md:text-xl font-bold text-white">
              {activeTab === 'v5.11' ? 'v5.11 Engineering Highlights' : 'v5.1 Technical Improvements Summary'}
            </h3>
          </div>

          {activeTab === 'v5.11' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-xs md:text-sm">
              <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-2">
                <div className="flex items-center gap-2 font-semibold text-emerald-300">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Zero Preview Cache Desync</span>
                </div>
                <p className="text-slate-400 text-xs">
                  Sandbox iframe re-mount keying and Blob URL revocation completely eliminates cross-document DOM leaks and stale style caches.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-2">
                <div className="flex items-center gap-2 font-semibold text-cyan-300">
                  <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
                  <span>Multi-Page Static Testing</span>
                </div>
                <p className="text-slate-400 text-xs">
                  Instant HTML switcher automatically enumerates workspace HTML files, allowing full multi-page site testing directly in-browser.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-2">
                <div className="flex items-center gap-2 font-semibold text-pink-300">
                  <CheckCircle2 className="w-4 h-4 text-pink-400 shrink-0" />
                  <span>100% Mobile Screen Focus</span>
                </div>
                <p className="text-slate-400 text-xs">
                  Heavy desktop sidebars are moved to a fixed bottom mini-nav bar with full-screen overlays, giving phone users full editor width.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-2">
                <div className="flex items-center gap-2 font-semibold text-teal-300">
                  <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0" />
                  <span>Anti-Clipping Viewports</span>
                </div>
                <p className="text-slate-400 text-xs">
                  Ergonomic safe padding ensures bottom action bars and mobile software keyboards never cover code lines or notebook controls.
                </p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-xs md:text-sm">
              <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-2">
                <div className="flex items-center gap-2 font-semibold text-indigo-300">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Zero OKLCH Canvas Errors</span>
                </div>
                <p className="text-slate-400 text-xs">
                  Exported code images (PNG/PDF) bypass OKLCH color parsing glitches using sRGB sanitizers.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-2">
                <div className="flex items-center gap-2 font-semibold text-indigo-300">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Clean Syntax Rendering</span>
                </div>
                <p className="text-slate-400 text-xs">
                  Export preview syntax highlighting uses tokenized replacements, eliminating random text tags.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-2">
                <div className="flex items-center gap-2 font-semibold text-indigo-300">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Mobile UI Customization</span>
                </div>
                <p className="text-slate-400 text-xs">
                  Smartphone layout automatically collapses sidebars into slide-over drawers for 100% editor space.
                </p>
              </div>
            </div>
          )}
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 bg-slate-950 px-4 md:px-8 py-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <span>NBonline IDE v5.11 • Built for Python, Web &amp; Mobile Developers</span>
          <div className="flex items-center gap-4">
            <button onClick={() => onNavigate('faq')} className="hover:text-slate-300 cursor-pointer">FAQ</button>
            <button onClick={() => onNavigate('terminal')} className="hover:text-slate-300 cursor-pointer">Terminal</button>
            <button onClick={() => onNavigate('privacy')} className="hover:text-slate-300 cursor-pointer">Privacy</button>
            <button onClick={() => onNavigate('terms')} className="hover:text-slate-300 cursor-pointer">Terms</button>
          </div>
        </div>
      </footer>
    </div>
  );
};
