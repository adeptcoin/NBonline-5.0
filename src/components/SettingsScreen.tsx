import React, { useState } from 'react';
import { NavigationProps } from '../types';

export const SettingsScreen: React.FC<NavigationProps> = ({ onNavigate }) => {
  const [activeTab, setActiveTab] = useState<'editor' | 'terminal' | 'system'>('editor');
  const [theme, setTheme] = useState('nb-dark');
  const [fontFamily, setFontFamily] = useState("'JetBrains Mono', 'Fira Code', monospace");
  const [fontSize, setFontSize] = useState(14);
  const [lineNumbers, setLineNumbers] = useState(true);
  const [wordWrap, setWordWrap] = useState('off');

  return (
    <div className="bg-[#0b1326] text-[#dae2fd] h-screen w-full overflow-hidden flex flex-col font-body-md antialiased">
      {/* Top Header */}
      <header className="h-12 w-full bg-[#060e20] border-b border-[#424754]/30 flex items-center justify-between px-6 shrink-0 z-50">
        <div className="flex items-center gap-4">
          <span className="font-headline-sm text-headline-sm text-[#adc6ff]">NBonline</span>
        </div>
        <div className="flex items-center gap-4">
          <button
            onClick={() => onNavigate('landing', 'push_back')}
            className="w-8 h-8 rounded hover:bg-[#2d3449] flex items-center justify-center text-[#c2c6d6] transition-colors cursor-pointer"
            title="Close Settings"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 flex overflow-hidden">
        {/* Sidebar Navigation */}
        <aside className="w-64 bg-[#131b2e] border-r border-[#424754]/30 flex flex-col pt-6 shrink-0 z-10">
          <div className="px-6 pb-4">
            <h2 className="font-headline-sm text-headline-sm text-[#dae2fd]">Settings</h2>
          </div>
          <nav className="flex-1 px-3 space-y-1 mt-2">
            <button
              onClick={() => setActiveTab('editor')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded text-left transition-colors cursor-pointer ${
                activeTab === 'editor'
                  ? 'bg-[#adc6ff]/10 text-[#adc6ff] font-bold border-l-2 border-[#adc6ff]'
                  : 'hover:bg-[#2d3449] text-[#c2c6d6] hover:text-[#dae2fd]'
              }`}
            >
              <span className="material-symbols-outlined text-[20px]">code</span>
              Editor
            </button>
            <button
              onClick={() => setActiveTab('terminal')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded text-left transition-colors cursor-pointer ${
                activeTab === 'terminal'
                  ? 'bg-[#adc6ff]/10 text-[#adc6ff] font-bold border-l-2 border-[#adc6ff]'
                  : 'hover:bg-[#2d3449] text-[#c2c6d6] hover:text-[#dae2fd]'
              }`}
            >
              <span className="material-symbols-outlined text-[20px]">terminal</span>
              Terminal
            </button>
            <button
              onClick={() => setActiveTab('system')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded text-left transition-colors cursor-pointer ${
                activeTab === 'system'
                  ? 'bg-[#adc6ff]/10 text-[#adc6ff] font-bold border-l-2 border-[#adc6ff]'
                  : 'hover:bg-[#2d3449] text-[#c2c6d6] hover:text-[#dae2fd]'
              }`}
            >
              <span className="material-symbols-outlined text-[20px]">settings_system_daydream</span>
              System
            </button>
          </nav>
        </aside>

        {/* Settings Content Area */}
        <section className="flex-1 overflow-y-auto custom-scrollbar bg-[#060e20] relative">
          <div className="max-w-4xl mx-auto px-6 py-12 space-y-12">
            {activeTab === 'editor' && (
              <>
                {/* Category Header */}
                <div>
                  <h1 className="font-headline-md text-headline-md text-[#dae2fd] mb-2">
                    Editor Settings
                  </h1>
                  <p className="font-body-md text-body-md text-[#c2c6d6]">
                    Customize your coding environment.
                  </p>
                </div>

                {/* Appearance Block */}
                <div className="space-y-6">
                  <h3 className="font-label-caps text-label-caps text-[#adc6ff] uppercase tracking-wider">
                    Appearance
                  </h3>
                  <div className="bg-[#171f33] border border-[#424754]/20 rounded-lg divide-y divide-[#424754]/20">
                    {/* Theme Setting */}
                    <div className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-[#2d3449]/30 transition-colors">
                      <div className="max-w-[70%]">
                        <h4 className="font-headline-sm text-headline-sm text-[#dae2fd]">Theme</h4>
                        <p className="font-body-sm text-body-sm text-[#c2c6d6] mt-1">
                          Select your preferred color theme for the editor workspace.
                        </p>
                      </div>
                      <div className="relative min-w-[220px]">
                        <select
                          value={theme}
                          onChange={(e) => setTheme(e.target.value)}
                          className="w-full bg-[#222a3d] border border-[#424754]/40 rounded px-4 py-2 font-code-md text-[#dae2fd] focus:outline-none focus:border-[#adc6ff] focus:ring-1 focus:ring-[#adc6ff] appearance-none cursor-pointer"
                        >
                          <option value="nb-dark">NBonline Dark (Default)</option>
                          <option value="one-dark">One Dark Pro</option>
                          <option value="dracula">Dracula</option>
                          <option value="github-dark">GitHub Dark</option>
                        </select>
                        <span className="material-symbols-outlined absolute right-3 top-2.5 text-[#c2c6d6] pointer-events-none">
                          expand_more
                        </span>
                      </div>
                    </div>

                    {/* Font Family Setting */}
                    <div className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-[#2d3449]/30 transition-colors">
                      <div className="max-w-[70%]">
                        <h4 className="font-headline-sm text-headline-sm text-[#dae2fd]">Font Family</h4>
                        <p className="font-body-sm text-body-sm text-[#c2c6d6] mt-1">
                          Controls the font family used in the editor.
                        </p>
                      </div>
                      <div className="min-w-[220px]">
                        <input
                          type="text"
                          value={fontFamily}
                          onChange={(e) => setFontFamily(e.target.value)}
                          className="w-full bg-[#222a3d] border border-[#424754]/40 rounded px-4 py-2 font-code-sm text-[#dae2fd] focus:outline-none focus:border-[#adc6ff] focus:ring-1 focus:ring-[#adc6ff]"
                        />
                      </div>
                    </div>

                    {/* Font Size Setting */}
                    <div className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-[#2d3449]/30 transition-colors">
                      <div className="max-w-[70%]">
                        <h4 className="font-headline-sm text-headline-sm text-[#dae2fd]">Font Size</h4>
                        <p className="font-body-sm text-body-sm text-[#c2c6d6] mt-1">
                          Controls the font size in pixels.
                        </p>
                      </div>
                      <div className="flex items-center gap-4 min-w-[220px]">
                        <input
                          type="range"
                          min="10"
                          max="30"
                          value={fontSize}
                          onChange={(e) => setFontSize(Number(e.target.value))}
                          className="w-full h-1 bg-[#2d3449] rounded-lg appearance-none cursor-pointer accent-[#adc6ff]"
                        />
                        <span className="font-code-md text-[#dae2fd] w-8 text-right">{fontSize}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Formatting Block */}
                <div className="space-y-6">
                  <h3 className="font-label-caps text-label-caps text-[#adc6ff] uppercase tracking-wider">
                    Formatting
                  </h3>
                  <div className="bg-[#171f33] border border-[#424754]/20 rounded-lg divide-y divide-[#424754]/20">
                    {/* Line Numbers Toggle */}
                    <div className="p-6 flex items-center justify-between hover:bg-[#2d3449]/30 transition-colors">
                      <div className="max-w-[70%]">
                        <h4 className="font-headline-sm text-headline-sm text-[#dae2fd]">
                          Line Numbers
                        </h4>
                        <p className="font-body-sm text-body-sm text-[#c2c6d6] mt-1">
                          Show line numbers in the editor gutter.
                        </p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={lineNumbers}
                          onChange={(e) => setLineNumbers(e.target.checked)}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-[#2d3449] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-[#dae2fd] after:border-[#424754] after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#adc6ff]"></div>
                      </label>
                    </div>

                    {/* Word Wrap Setting */}
                    <div className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-[#2d3449]/30 transition-colors">
                      <div className="max-w-[70%]">
                        <h4 className="font-headline-sm text-headline-sm text-[#dae2fd]">Word Wrap</h4>
                        <p className="font-body-sm text-body-sm text-[#c2c6d6] mt-1">
                          Controls how lines should wrap.
                        </p>
                      </div>
                      <div className="relative min-w-[220px]">
                        <select
                          value={wordWrap}
                          onChange={(e) => setWordWrap(e.target.value)}
                          className="w-full bg-[#222a3d] border border-[#424754]/40 rounded px-4 py-2 font-code-md text-[#dae2fd] focus:outline-none focus:border-[#adc6ff] focus:ring-1 focus:ring-[#adc6ff] appearance-none cursor-pointer"
                        >
                          <option value="off">Off</option>
                          <option value="on">On</option>
                          <option value="wordWrapColumn">Word Wrap Column</option>
                        </select>
                        <span className="material-symbols-outlined absolute right-3 top-2.5 text-[#c2c6d6] pointer-events-none">
                          expand_more
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}

            {activeTab === 'terminal' && (
              <div>
                <h1 className="font-headline-md text-headline-md text-[#dae2fd] mb-2">
                  Terminal Settings
                </h1>
                <p className="font-body-md text-body-md text-[#c2c6d6] mb-6">
                  Configure shell, cursor style, and integrated terminal environment.
                </p>
                <div className="bg-[#171f33] border border-[#424754]/20 rounded-lg p-6 space-y-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <h4 className="font-headline-sm text-[#dae2fd]">Cursor Style</h4>
                      <p className="font-body-sm text-[#c2c6d6]">Terminal cursor appearance</p>
                    </div>
                    <select className="bg-[#222a3d] border border-[#424754]/40 rounded px-4 py-2 font-code-sm text-[#dae2fd]">
                      <option>Block</option>
                      <option>Underline</option>
                      <option>Line</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'system' && (
              <div>
                <h1 className="font-headline-md text-headline-md text-[#dae2fd] mb-2">
                  System Settings
                </h1>
                <p className="font-body-md text-body-md text-[#c2c6d6] mb-6">
                  Manage Pyodide WebAssembly runtime memory limits and storage persistence.
                </p>
                <div className="bg-[#171f33] border border-[#424754]/20 rounded-lg p-6 space-y-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <h4 className="font-headline-sm text-[#dae2fd]">Memory Allocation</h4>
                      <p className="font-body-sm text-[#c2c6d6]">WASM heap limit</p>
                    </div>
                    <span className="font-code-md text-[#4edea3]">1024 MB</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
};
