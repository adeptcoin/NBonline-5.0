import React, { useState } from 'react';
import {
  Terminal,
  Play,
  BookOpen,
  Boxes,
  Code2,
  Database,
  Gamepad2,
  CheckCircle2,
  HelpCircle,
  Menu,
  X,
  Sparkles,
  FileCode,
  FlaskConical,
  LayoutGrid,
  Monitor,
} from 'lucide-react';
import { NavigationProps, InfoModalType } from '../types';
import { DocsModal } from './DocsModal';
import { LegalModal } from './LegalModal';
import { NBLogo } from './NBLogo';

export const LandingScreen: React.FC<NavigationProps> = ({ onNavigate }) => {
  const [activeTab, setActiveTab] = useState<'main.py' | 'gui_app.py' | 'sql_query.sql'>('gui_app.py');
  const [openFolders, setOpenFolders] = useState<{ src: boolean; data: boolean; tests: boolean }>({
    src: true,
    data: true,
    tests: false,
  });
  const [isDocsOpen, setIsDocsOpen] = useState(false);
  const [legalModalTab, setLegalModalTab] = useState<InfoModalType | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const toggleFolder = (folder: 'src' | 'data' | 'tests') => {
    setOpenFolders((prev) => ({ ...prev, [folder]: !prev[folder] }));
  };

  const codeSnippets = {
    'main.py': `import sys
import numpy as np
import matplotlib.pyplot as plt

def generate_wave():
    print("⚡ Initializing WebAssembly Python 3.11 engine...")
    x = np.linspace(0, 10, 200)
    y = np.sin(x) * np.exp(-0.15 * x)
    plt.plot(x, y, color="#38bdf8", lw=2.5)
    plt.title("Damped Wave Oscillation")
    plt.show()

if __name__ == "__main__":
    generate_wave()`,
    'gui_app.py': `import tkinter as tk

root = tk.Tk("NBonline Tkinter Pro")
tk.Label(root, text="Hello Tkinter WASM!", fg="#38bdf8", font="16px").pack()

entry = tk.Entry(root)
entry.pack()

cv = tk.Canvas(root, width=320, height=140, bg="#1e293b")
cv.pack()
cv.create_rectangle(30, 20, 150, 90, fill="#38bdf8")
cv.create_oval(170, 20, 290, 90, fill="#4edea3")

def on_click():
    val = entry.get() or "World"
    print(f"Tkinter Button Clicked! Input: {val}")

tk.Button(root, text="Submit & Log", command=on_click).pack()
root.mainloop()`,
    'sql_query.sql': `-- SQLite3 In-Browser Relational Studio
SELECT u.name, u.role, p.title as project, p.language, p.stars
FROM users u
JOIN projects p ON u.id = p.user_id
WHERE p.stars > 500
ORDER BY p.stars DESC;`,
  };

  const handleLaunchIDE = (target: 'ide' | 'notebook' | 'files' = 'ide') => {
    onNavigate('loading', 'morph', { target });
  };

  const scrollToFeatures = () => {
    const el = document.getElementById('features-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0b1326] text-[#dae2fd]">
      {/* Modals */}
      <DocsModal
        isOpen={isDocsOpen}
        onClose={() => setIsDocsOpen(false)}
        onLaunchIDE={() => handleLaunchIDE('ide')}
      />
      <LegalModal
        isOpen={legalModalTab !== null}
        initialTab={legalModalTab || 'terms'}
        onClose={() => setLegalModalTab(null)}
      />

      {/* Top Navigation Bar */}
      <nav className="w-full top-0 sticky bg-[#0b1326]/90 backdrop-blur-md border-b border-[#424754]/30 z-50">
        <div className="flex justify-between items-center h-16 px-4 md:px-6 max-w-7xl mx-auto">
          <div
            onClick={() => onNavigate('landing')}
            className="cursor-pointer hover:opacity-90 transition-opacity flex items-center gap-2"
          >
            <NBLogo size="md" />
          </div>
          <div className="hidden lg:flex gap-6 items-center">
            <button
              onClick={() => onNavigate('changelog', 'morph')}
              className="text-emerald-300 font-semibold font-body-md hover:text-emerald-200 transition-colors duration-200 cursor-pointer flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/30 shadow-xs"
            >
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              v5.11 What&apos;s New
            </button>
            <button
              onClick={() => handleLaunchIDE('notebook')}
              className="text-[#c2c6d6] font-medium font-body-md hover:text-[#00e676] transition-colors duration-200 cursor-pointer flex items-center gap-1.5"
            >
              <span className="w-2 h-2 rounded-full bg-[#00e676] animate-pulse" />
              Notebook 5.1
            </button>
            <button
              onClick={() => handleLaunchIDE('files')}
              className="text-[#c2c6d6] font-medium font-body-md hover:text-[#00e676] transition-colors duration-200 cursor-pointer flex items-center gap-1.5"
            >
              Files Manager
            </button>
            <button
              onClick={() => onNavigate('terminal', 'morph')}
              className="text-[#00ff66] font-mono font-bold text-xs bg-[#00ff66]/10 hover:bg-[#00ff66]/20 border border-[#00ff66]/30 px-2.5 py-1 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 shadow-[0_0_10px_rgba(0,255,102,0.15)]"
            >
              <Terminal className="w-3.5 h-3.5 text-[#00ff66]" />
              <span>Shell</span>
            </button>
            <button
              onClick={() => onNavigate('hub', 'morph')}
              className="text-[#c2c6d6] font-medium font-body-md hover:text-[#adc6ff] transition-colors duration-200 cursor-pointer"
            >
              Version Hub
            </button>
            <a
              href="/labs"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('labs', 'push');
              }}
              className="text-[#c2c6d6] font-medium font-body-md hover:text-[#adc6ff] transition-colors duration-200 cursor-pointer flex items-center gap-1.5"
            >
              <FlaskConical className="w-3.5 h-3.5 text-purple-400" />
              <span>Labs</span>
            </a>
            <a
              href="/docs/"
              className="text-[#c2c6d6] font-medium font-body-md hover:text-[#adc6ff] transition-colors duration-200 cursor-pointer flex items-center gap-1.5"
            >
              <BookOpen className="w-3.5 h-3.5 text-blue-400" />
              <span>Docs</span>
            </a>
            <button
              onClick={() => onNavigate('faq', 'morph')}
              className="text-[#c2c6d6] font-medium font-body-md hover:text-[#00e676] transition-colors duration-200 cursor-pointer flex items-center gap-1"
            >
              <HelpCircle className="w-3.5 h-3.5 text-cyan-400" />
              <span>FAQ</span>
            </button>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => onNavigate('desktop', 'morph')}
              className="bg-purple-600/25 hover:bg-purple-600/35 border border-purple-500/40 text-purple-200 font-body-md px-3 py-1.5 md:px-3.5 md:py-2 rounded font-medium transition-colors duration-200 cursor-pointer active:opacity-80 flex items-center gap-1.5 shadow-sm text-xs md:text-sm"
              title="Switch to NBonline OS Desktop with Window Manager and Real Linux Kernel VM"
            >
              <LayoutGrid className="w-3.5 h-3.5 text-purple-400" />
              <span>OS Desktop</span>
            </button>
            <button
              onClick={() => handleLaunchIDE('ide')}
              className="bg-[#adc6ff] text-[#002e6a] font-body-md px-3.5 py-1.5 md:px-4 md:py-2 rounded font-medium hover:bg-[#4d8eff] hover:text-[#00285d] transition-colors duration-200 cursor-pointer active:opacity-80 flex items-center gap-1.5 shadow-md text-xs md:text-sm"
            >
              <Terminal className="w-4 h-4" />
              <span>Launch IDE</span>
            </button>
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 lg:hidden cursor-pointer"
              aria-label="Toggle Menu"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navbar Overlay Drawer */}
        {isMobileMenuOpen && (
          <div className="lg:hidden bg-slate-950/95 border-b border-slate-800 px-4 py-4 space-y-3 font-medium text-sm backdrop-blur-xl">
            <button
              onClick={() => { setIsMobileMenuOpen(false); onNavigate('changelog', 'morph'); }}
              className="w-full text-left py-2 px-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <span>v5.11 What&apos;s New (Changelog)</span>
            </button>
            <button
              onClick={() => { setIsMobileMenuOpen(false); handleLaunchIDE('notebook'); }}
              className="w-full text-left py-2 px-3 rounded-lg hover:bg-slate-900 text-slate-200 flex items-center gap-2"
            >
              <BookOpen className="w-4 h-4 text-emerald-400" />
              <span>Notebook 5.1</span>
            </button>
            <button
              onClick={() => { setIsMobileMenuOpen(false); handleLaunchIDE('files'); }}
              className="w-full text-left py-2 px-3 rounded-lg hover:bg-slate-900 text-slate-200 flex items-center gap-2"
            >
              <FileCode className="w-4 h-4 text-sky-400" />
              <span>Files Manager</span>
            </button>
            <button
              onClick={() => { setIsMobileMenuOpen(false); onNavigate('terminal', 'morph'); }}
              className="w-full text-left py-2 px-3 rounded-lg hover:bg-slate-900 text-emerald-400 flex items-center gap-2 font-mono text-xs"
            >
              <Terminal className="w-4 h-4" />
              <span>Barebones Shell</span>
            </button>
            <button
              onClick={() => { setIsMobileMenuOpen(false); onNavigate('faq', 'morph'); }}
              className="w-full text-left py-2 px-3 rounded-lg hover:bg-slate-900 text-cyan-300 flex items-center gap-2"
            >
              <HelpCircle className="w-4 h-4" />
              <span>FAQ &amp; Q&amp;A Bot</span>
            </button>
            <a
              href="/labs"
              onClick={(e) => {
                e.preventDefault();
                setIsMobileMenuOpen(false);
                onNavigate('labs', 'push');
              }}
              className="w-full text-left py-2 px-3 rounded-lg hover:bg-slate-900 text-purple-300 flex items-center gap-2 block"
            >
              <FlaskConical className="w-4 h-4 text-purple-400" />
              <span>Labs</span>
            </a>
            <a
              href="/docs/"
              onClick={() => setIsMobileMenuOpen(false)}
              className="w-full text-left py-2 px-3 rounded-lg hover:bg-slate-900 text-blue-300 flex items-center gap-2 block"
            >
              <BookOpen className="w-4 h-4 text-blue-400" />
              <span>Documentation &amp; Python Course (/docs)</span>
            </a>
            <button
              onClick={() => { setIsMobileMenuOpen(false); onNavigate('hub', 'morph'); }}
              className="w-full text-left py-2 px-3 rounded-lg hover:bg-slate-900 text-slate-200"
            >
              Version Hub
            </button>
          </div>
        )}
      </nav>

      {/* Main Content */}
      <main className="flex-grow">
        {/* Hero Section */}
        <section className="relative pt-16 pb-20 overflow-hidden">
          <div className="absolute inset-0 bg-grid-pattern pointer-events-none opacity-20"></div>
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[#0b1326] pointer-events-none"></div>

          <div className="max-w-7xl mx-auto px-6 relative z-10 text-center">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 mb-6 rounded-full bg-[#4edea3]/10 text-[#4edea3] font-label-caps border border-[#4edea3]/30 shadow-sm">
              <span className="w-2 h-2 rounded-full bg-[#4edea3] animate-pulse"></span>
              ULTIMATE IN-BROWSER IDE • FULL TKINTER GUI WASM &amp; SQL STUDIO
            </span>

            <h1 className="font-display-lg text-display-lg text-[#adc6ff] mb-6 tracking-tight">
              Python, Tkinter &amp; Web IDE,<br />
              Elevated &amp; 100% Free
            </h1>

            <p className="font-headline-sm text-headline-sm text-[#c2c6d6] max-w-2xl mx-auto mb-10 leading-relaxed">
              The ultimate browser-based development suite. Full Python 3.11 WASM, Tkinter GUI bridge with canvas drawing, SQLite3 SQL Studio, LeetCode arena, and mechanical keyboard audio.
            </p>

            <div className="flex flex-wrap justify-center gap-4 mb-16">
              <button
                onClick={() => onNavigate('desktop', 'morph')}
                className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-body-md px-6 py-3 rounded-lg font-bold hover:from-purple-500 hover:to-indigo-500 transition-all duration-200 shadow-[0_0_20px_rgba(168,85,247,0.4)] hover:shadow-[0_0_30px_rgba(168,85,247,0.6)] cursor-pointer flex items-center gap-2"
              >
                <Monitor className="w-5 h-5 text-cyan-300" />
                OS Desktop &amp; Linux VM
              </button>
              <button
                onClick={() => handleLaunchIDE('notebook')}
                className="bg-[#00e676] text-[#06140d] font-body-md px-6 py-3 rounded-lg font-bold hover:bg-[#00c853] transition-all duration-200 shadow-[0_0_20px_rgba(0,230,118,0.4)] hover:shadow-[0_0_30px_rgba(0,230,118,0.6)] cursor-pointer flex items-center gap-2"
              >
                <BookOpen className="w-5 h-5 text-black" />
                Launch Notebook 5.1
              </button>
              <button
                onClick={() => handleLaunchIDE('files')}
                className="bg-[#0b1f15] border border-[#00e676]/50 text-[#00e676] font-body-md px-6 py-3 rounded-lg font-bold hover:bg-[#00e676]/10 transition-all duration-200 shadow-[0_0_15px_rgba(0,230,118,0.2)] cursor-pointer flex items-center gap-2"
              >
                <Database className="w-5 h-5 text-[#00e676]" />
                Files Manager (/files)
              </button>
              <button
                onClick={() => handleLaunchIDE('ide')}
                className="bg-[#adc6ff] text-[#002e6a] font-body-md px-6 py-3 rounded-lg font-bold hover:bg-[#4d8eff] transition-colors duration-200 shadow-[0_0_20px_rgba(173,198,255,0.4)] hover:shadow-[0_0_30px_rgba(173,198,255,0.6)] cursor-pointer flex items-center gap-2"
              >
                <Play className="w-5 h-5 fill-current" />
                Open Monaco IDE
              </button>
              <button
                onClick={() => onNavigate('hub', 'morph')}
                className="bg-transparent border border-[#424754]/50 text-[#adc6ff] font-body-md px-6 py-3 rounded-lg font-bold hover:bg-[#131b2e] transition-colors duration-200 cursor-pointer flex items-center gap-2"
              >
                <Boxes className="w-5 h-5" />
                Version Hub
              </button>
            </div>

            {/* Interactive Hero IDE Mockup */}
            <div className="max-w-5xl mx-auto bg-[#181818] rounded-xl border border-[#424754]/40 shadow-2xl overflow-hidden text-left">
              {/* Window Controls */}
              <div className="h-9 bg-[#1e1e1e] border-b border-[#2b2b2b] px-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-[#ff5f56]"></span>
                  <span className="w-3 h-3 rounded-full bg-[#ffbd2e]"></span>
                  <span className="w-3 h-3 rounded-full bg-[#27c93f]"></span>
                  <span className="ml-3 font-mono text-[11px] text-[#888888]">NBonline Monaco Studio 5.1</span>
                </div>
                <div className="flex items-center gap-2 font-mono text-[11px] text-[#888888]">
                  <span className="px-2 py-0.5 bg-[#252526] rounded border border-[#333333] text-[#38bdf8]">
                    CPython 3.11 WASM
                  </span>
                </div>
              </div>

              {/* IDE Workspace Area */}
              <div className="flex h-96">
                {/* Sidebar Mock */}
                <div className="w-56 bg-[#181818] border-r border-[#2b2b2b] p-3 text-xs font-mono text-[#aaaaaa]">
                  <div className="text-[10px] text-[#666666] font-bold uppercase tracking-wider mb-2">
                    WORKSPACE EXPLORER
                  </div>
                  <div className="space-y-1">
                    <div
                      onClick={() => setActiveTab('gui_app.py')}
                      className={`px-2 py-1 rounded flex items-center gap-2 cursor-pointer ${
                        activeTab === 'gui_app.py' ? 'bg-[#007acc]/20 text-[#38bdf8]' : 'hover:bg-[#252526]'
                      }`}
                    >
                      <Boxes className="w-3.5 h-3.5" />
                      gui_app.py
                    </div>
                    <div
                      onClick={() => setActiveTab('main.py')}
                      className={`px-2 py-1 rounded flex items-center gap-2 cursor-pointer ${
                        activeTab === 'main.py' ? 'bg-[#007acc]/20 text-[#38bdf8]' : 'hover:bg-[#252526]'
                      }`}
                    >
                      <Code2 className="w-3.5 h-3.5" />
                      main.py
                    </div>
                    <div
                      onClick={() => setActiveTab('sql_query.sql')}
                      className={`px-2 py-1 rounded flex items-center gap-2 cursor-pointer ${
                        activeTab === 'sql_query.sql' ? 'bg-[#007acc]/20 text-[#38bdf8]' : 'hover:bg-[#252526]'
                      }`}
                    >
                      <Database className="w-3.5 h-3.5" />
                      sql_query.sql
                    </div>
                  </div>
                </div>

                {/* Editor Content Mock */}
                <div className="flex-1 bg-[#1e1e1e] flex flex-col">
                  <div className="h-8 bg-[#252526] border-b border-[#2b2b2b] px-3 flex items-center gap-2 font-mono text-xs text-white">
                    <span className="text-[#38bdf8] font-bold">{activeTab}</span>
                  </div>
                  <pre className="p-4 font-mono text-xs text-[#d4d4d4] flex-1 overflow-auto leading-relaxed custom-scrollbar">
                    <code>{codeSnippets[activeTab]}</code>
                  </pre>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Feature Grid Section */}
        <section id="features-section" className="py-20 bg-[#080e1a] border-t border-[#424754]/30">
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-center mb-16">
              <h2 className="font-display-md text-display-md text-[#adc6ff] mb-4">
                Engineered for High-Performance Coding
              </h2>
              <p className="font-body-lg text-[#c2c6d6] max-w-xl mx-auto">
                Built strictly with client-side WebAssembly, IndexedDB persistence, and standard compliance.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Feature 1 */}
              <div className="bg-[#131b2e] border border-[#424754]/30 rounded-xl p-6 flex flex-col hover:border-[#adc6ff] transition-all">
                <div className="w-12 h-12 bg-[#38bdf8]/15 rounded-lg flex items-center justify-center text-[#38bdf8] mb-4">
                  <Boxes className="w-7 h-7" />
                </div>
                <h3 className="font-headline-sm text-[#dae2fd] mb-2">Complete Tkinter GUI Engine</h3>
                <p className="font-body-sm text-[#c2c6d6] leading-relaxed mb-4">
                  Standard Python <code>tkinter</code> and <code>ttk</code> code executes directly into reactive DOM dialogs with Canvas drawings, sliders, buttons, inputs, and events.
                </p>
                <div className="mt-auto pt-4 border-t border-[#424754]/20 text-body-sm text-[#38bdf8] flex items-center gap-1.5 font-mono text-xs">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  tkinter.Canvas &amp; ttk.Button
                </div>
              </div>

              {/* Feature 2 */}
              <div className="bg-[#131b2e] border border-[#424754]/30 rounded-xl p-6 flex flex-col hover:border-[#adc6ff] transition-all">
                <div className="w-12 h-12 bg-[#4edea3]/15 rounded-lg flex items-center justify-center text-[#4edea3] mb-4">
                  <Database className="w-7 h-7" />
                </div>
                <h3 className="font-headline-sm text-[#dae2fd] mb-2">SQLite3 SQL Studio</h3>
                <p className="font-body-sm text-[#c2c6d6] leading-relaxed mb-4">
                  Full relational SQLite WebAssembly engine. Query tables, inspect schemas, benchmark query runtime, and export result grids directly to CSV.
                </p>
                <div className="mt-auto pt-4 border-t border-[#424754]/20 text-body-sm text-[#4edea3] flex items-center gap-1.5 font-mono text-xs">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  In-Memory Relational Engine
                </div>
              </div>

              {/* Feature 3 */}
              <div className="bg-[#131b2e] border border-[#424754]/30 rounded-xl p-6 flex flex-col hover:border-[#adc6ff] transition-all">
                <div className="w-12 h-12 bg-[#d0bcff]/15 rounded-lg flex items-center justify-center text-[#d0bcff] mb-4">
                  <Gamepad2 className="w-7 h-7" />
                </div>
                <h3 className="font-headline-sm text-[#dae2fd] mb-2">LeetCode Challenge Arena</h3>
                <p className="font-body-sm text-[#c2c6d6] leading-relaxed mb-4">
                  10+ classic algorithmic coding interview problems with automated test case validation, difficulty indicators, and 1-click loading into Monaco Editor.
                </p>
                <div className="mt-auto pt-4 border-t border-[#424754]/20 text-body-sm text-[#d0bcff] flex items-center gap-1.5 font-mono text-xs">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  Automated Test Runner
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="w-full py-10 bg-[#060e20] border-t border-[#424754]/30 relative z-30">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 px-6 max-w-7xl mx-auto items-center">
          <div className="flex items-center gap-3">
            <NBLogo size="sm" />
            <div className="font-label-caps text-[#c2c6d6] text-xs">
              © 2026 NBonline. 100% Free Client-Side WebAssembly Python IDE.
            </div>
          </div>
          <div className="flex flex-wrap gap-5 md:justify-end text-xs font-mono">
            <button
              onClick={() => onNavigate('changelog', 'morph')}
              className="text-[#00e676] hover:text-[#00e5ff] font-semibold transition-colors cursor-pointer flex items-center gap-1"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>v5.11 Changelog</span>
            </button>
            <button
              onClick={() => onNavigate('faq', 'morph')}
              className="text-[#c2c6d6] hover:text-[#adc6ff] transition-colors cursor-pointer flex items-center gap-1"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>FAQ &amp; Q&amp;A Bot</span>
            </button>
            <a
              href="/docs/"
              className="text-[#c2c6d6] hover:text-[#adc6ff] transition-colors cursor-pointer flex items-center gap-1"
            >
              <BookOpen className="w-3.5 h-3.5 text-blue-400" />
              <span>Docs</span>
            </a>
            <button
              onClick={() => onNavigate('privacy', 'morph')}
              className="text-[#c2c6d6] hover:text-[#adc6ff] transition-colors cursor-pointer"
            >
              Privacy Policy
            </button>
            <button
              onClick={() => onNavigate('terms', 'morph')}
              className="text-[#c2c6d6] hover:text-[#adc6ff] transition-colors cursor-pointer"
            >
              Terms
            </button>
            <button
              onClick={() => setLegalModalTab('dmca')}
              className="text-[#00e676] hover:text-[#00e5ff] font-semibold transition-colors cursor-pointer flex items-center gap-1"
            >
              <span>DMCA Notice</span>
            </button>
            <button
              onClick={() => onNavigate('hub', 'morph')}
              className="text-[#c2c6d6] hover:text-[#adc6ff] transition-colors cursor-pointer"
            >
              Version Hub
            </button>
            <button
              onClick={() => setLegalModalTab('license')}
              className="text-[#c2c6d6] hover:text-[#adc6ff] transition-colors cursor-pointer"
            >
              Proprietary License
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
