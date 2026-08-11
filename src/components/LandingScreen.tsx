import React, { useState } from 'react';
import { NavigationProps } from '../types';

export const LandingScreen: React.FC<NavigationProps> = ({ onNavigate }) => {
  const [activeTab, setActiveTab] = useState<'main.py' | 'utils.py' | 'config.json'>('utils.py');
  const [openFolders, setOpenFolders] = useState<{ src: boolean; data: boolean; tests: boolean }>({
    src: true,
    data: true,
    tests: false,
  });

  const toggleFolder = (folder: 'src' | 'data' | 'tests') => {
    setOpenFolders((prev) => ({ ...prev, [folder]: !prev[folder] }));
  };

  const codeSnippets = {
    'main.py': `import sys
from utils import process_data

def main():
    print("Initializing NBonline Python IDE...")
    raw_data = [{"id": 101}, {"id": 102}, {"id": 101}]
    summary = process_data(raw_data)
    print(f"Data Summary: {summary}")

if __name__ == "__main__":
    main()`,
    'utils.py': `def process_data(data: list) -> dict:
    """
    Analyzes the input data array and returns a summary map.
    Runs entirely client-side for zero latency.
    """
    result = {}
    for item in data:
        if item.id not in result:
            result[item.id] = {
                'count': 0,
                'status': 'active'
            }
        result[item.id]['count'] += 1
    
    return result`,
    'config.json': `{
  "app_name": "NBonline IDE",
  "version": "4.0.0",
  "python_version": "3.11.4",
  "theme": "nb-dark",
  "auto_save": true
}`,
  };

  const handleLaunchIDE = () => {
    onNavigate('ide', 'slide_up');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0b1326] text-[#dae2fd]">
      {/* Top Navigation Bar */}
      <nav className="w-full top-0 sticky bg-[#0b1326]/80 backdrop-blur-md border-b border-[#424754]/30 z-50">
        <div className="flex justify-between items-center h-16 px-6 max-w-7xl mx-auto">
          <div className="font-headline-md text-headline-md font-bold text-[#adc6ff] cursor-pointer hover:opacity-80 transition-opacity">
            NBonline
          </div>
          <div className="hidden md:flex gap-6 items-center">
            <a
              href="#features"
              onClick={(e) => e.preventDefault()}
              className="text-[#c2c6d6] font-medium font-body-md hover:text-[#adc6ff] transition-colors duration-200 cursor-pointer"
            >
              Features
            </a>
            <a
              href="#documentation"
              onClick={(e) => e.preventDefault()}
              className="text-[#c2c6d6] font-medium font-body-md hover:text-[#adc6ff] transition-colors duration-200 cursor-pointer"
            >
              Documentation
            </a>
            <a
              href="#settings"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('settings', 'push');
              }}
              className="text-[#c2c6d6] font-medium font-body-md hover:text-[#adc6ff] transition-colors duration-200 cursor-pointer"
            >
              Settings
            </a>
            <a
              href="#labs"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('labs', 'push');
              }}
              className="text-[#c2c6d6] font-medium font-body-md hover:text-[#adc6ff] transition-colors duration-200 cursor-pointer"
            >
              Labs
            </a>
          </div>
          <div>
            <button
              onClick={handleLaunchIDE}
              className="bg-[#adc6ff] text-[#002e6a] font-body-md px-4 py-2 rounded font-medium hover:bg-[#4d8eff] hover:text-[#00285d] transition-colors duration-200 cursor-pointer active:opacity-80 flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-[18px]">terminal</span>
              Launch Editor
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-grow">
        {/* Hero Section */}
        <section className="relative pt-20 pb-20 overflow-hidden">
          <div className="absolute inset-0 bg-grid-pattern pointer-events-none opacity-20"></div>
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[#0b1326] pointer-events-none"></div>

          <div className="max-w-7xl mx-auto px-6 relative z-10 text-center">
            <span className="inline-block px-3 py-1 mb-6 rounded-full bg-[#4edea3]/10 text-[#4edea3] font-label-caps border border-[#4edea3]/20">
              100% FREE. MONACO IDE &amp; WASM PYTHON 3.11.
            </span>

            <h1 className="font-display-lg text-display-lg text-[#adc6ff] mb-6">
              Python Development,<br />
              Elevated &amp; Free
            </h1>

            <p className="font-headline-sm text-headline-sm text-[#c2c6d6] max-w-2xl mx-auto mb-10">
              The most intuitive cloud-based environment for Python &amp; multi-language developers. Powered by Monaco Editor, real interactive terminal stdin/input handling, and Pyodide WebAssembly.
            </p>

            <div className="flex flex-wrap justify-center gap-4 mb-16">
              <button
                onClick={handleLaunchIDE}
                className="bg-[#adc6ff] text-[#002e6a] font-body-md px-6 py-3 rounded-lg font-bold hover:bg-[#4d8eff] transition-colors duration-200 shadow-[0_0_15px_rgba(173,198,255,0.3)] hover:shadow-[0_0_25px_rgba(173,198,255,0.5)] cursor-pointer flex items-center gap-2"
              >
                <span className="material-symbols-outlined text-[20px]">play_arrow</span>
                Launch Free Monaco Editor
              </button>
              <button
                onClick={() => alert("NBonline documentation is fully built into the editor and Labs screen!")}
                className="bg-transparent border border-[#424754]/40 text-[#adc6ff] font-body-md px-6 py-3 rounded-lg font-bold hover:bg-[#131b2e] transition-colors duration-200 cursor-pointer"
              >
                View Documentation
              </button>
            </div>

            {/* Hero IDE Mockup Graphic - Click to morph */}
            <div
              onClick={handleLaunchIDE}
              className="max-w-5xl mx-auto relative rounded-xl border border-[#adc6ff]/40 overflow-hidden shadow-2xl bg-[#131b2e] p-2 cursor-pointer group hover:border-[#adc6ff] transition-all duration-300"
            >
              <div className="absolute top-4 right-4 z-20 bg-[#002e6a] text-[#adc6ff] border border-[#adc6ff]/40 font-code-sm text-body-sm px-3 py-1.5 rounded-lg shadow-lg flex items-center gap-2 group-hover:scale-105 transition-transform">
                <span className="material-symbols-outlined text-[16px] text-[#4edea3]">open_in_full</span>
                Click to Open Full Monaco IDE
              </div>
              <img
                src="https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1400&q=80"
                alt="Professional IDE Environment"
                className="w-full h-[420px] object-cover rounded-lg opacity-85 group-hover:opacity-100 transition-opacity duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0b1326]/80 via-transparent to-transparent pointer-events-none rounded-lg" />
            </div>
          </div>
        </section>

        {/* Live IDE Preview Section */}
        <section className="py-20 bg-[#060e20] border-t border-[#424754]/20 relative z-20">
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-center mb-12">
              <h2 className="font-headline-md text-headline-md text-[#adc6ff] mb-4">
                Try it now, live in your browser
              </h2>
              <p className="font-body-md text-body-md text-[#c2c6d6] max-w-3xl mx-auto mb-4">
                Experience a multi-layered workspace designed to minimize cognitive fatigue. Our fluid file explorer integrates perfectly with Monaco Editor, offering a border-first layout that maximizes your screen real estate.
              </p>
              <button
                onClick={handleLaunchIDE}
                className="bg-[#4edea3] text-[#003824] px-5 py-2.5 rounded-lg font-bold font-body-md hover:bg-[#00a572] hover:text-white transition-colors cursor-pointer shadow-[0_0_15px_rgba(78,222,163,0.3)] inline-flex items-center gap-2"
              >
                <span className="material-symbols-outlined text-[20px]">open_in_new</span>
                Morph into Full IDE Workspace
              </button>
            </div>

            {/* IDE Interactive Mockup Container */}
            <div
              onClick={handleLaunchIDE}
              className="rounded-xl border border-[#424754]/40 bg-[#131b2e] overflow-hidden shadow-2xl flex flex-col md:flex-row min-h-[520px] cursor-pointer hover:border-[#adc6ff] transition-all group"
            >
              {/* File Explorer Sidebar */}
              <div className="w-full md:w-72 bg-[#0b1326] border-r border-[#424754]/20 flex flex-col">
                <div className="p-4 border-b border-[#424754]/20 flex items-center justify-between bg-[#060e20]">
                  <span className="font-label-caps text-[#c2c6d6] uppercase tracking-wider">
                    PROJECT EXPLORER
                  </span>
                  <span className="material-symbols-outlined text-[16px] text-[#c2c6d6] group-hover:text-[#adc6ff]">
                    folder_open
                  </span>
                </div>

                <div className="p-3 flex-grow overflow-y-auto font-code-sm text-[#c2c6d6] space-y-0.5 select-none">
                  {/* src folder */}
                  <div
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFolder('src');
                    }}
                    className="flex items-center gap-2 p-1.5 hover:bg-[#2d3449]/50 rounded cursor-pointer transition-colors"
                  >
                    <span className="material-symbols-outlined text-[16px] text-[#8c909f]">
                      {openFolders.src ? 'expand_more' : 'chevron_right'}
                    </span>
                    <span className="material-symbols-outlined text-[16px] text-[#adc6ff]">
                      folder
                    </span>
                    src
                  </div>
                  {openFolders.src && (
                    <>
                      <div
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveTab('main.py');
                        }}
                        className={`flex items-center gap-2 p-1.5 pl-8 rounded cursor-pointer transition-colors ${
                          activeTab === 'main.py'
                            ? 'bg-[#2d3449]/60 text-[#adc6ff] font-medium border border-[#adc6ff]/20'
                            : 'hover:bg-[#2d3449]/40'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[16px] text-[#4edea3]">
                          description
                        </span>
                        main.py
                      </div>
                      <div
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveTab('utils.py');
                        }}
                        className={`flex items-center gap-2 p-1.5 pl-8 rounded cursor-pointer transition-colors ${
                          activeTab === 'utils.py'
                            ? 'bg-[#2d3449]/60 text-[#adc6ff] font-medium border border-[#adc6ff]/20'
                            : 'hover:bg-[#2d3449]/40'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[16px] text-[#4edea3]">
                          description
                        </span>
                        utils.py
                      </div>
                    </>
                  )}

                  {/* data folder */}
                  <div
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFolder('data');
                    }}
                    className="flex items-center gap-2 p-1.5 hover:bg-[#2d3449]/50 rounded cursor-pointer transition-colors mt-1"
                  >
                    <span className="material-symbols-outlined text-[16px] text-[#8c909f]">
                      {openFolders.data ? 'expand_more' : 'chevron_right'}
                    </span>
                    <span className="material-symbols-outlined text-[16px] text-[#d0bcff]">
                      folder_data
                    </span>
                    data
                  </div>
                  {openFolders.data && (
                    <>
                      <div className="flex items-center gap-2 p-1.5 pl-8 hover:bg-[#2d3449]/30 rounded cursor-pointer text-[#8c909f]">
                        <span className="material-symbols-outlined text-[16px]">dataset</span>
                        input_records.csv
                      </div>
                      <div
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveTab('config.json');
                        }}
                        className={`flex items-center gap-2 p-1.5 pl-8 rounded cursor-pointer transition-colors ${
                          activeTab === 'config.json'
                            ? 'bg-[#2d3449]/60 text-[#adc6ff] font-medium border border-[#adc6ff]/20'
                            : 'hover:bg-[#2d3449]/40 text-[#8c909f]'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[16px]">data_object</span>
                        config.json
                      </div>
                    </>
                  )}

                  {/* tests folder */}
                  <div
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFolder('tests');
                    }}
                    className="flex items-center gap-2 p-1.5 hover:bg-[#2d3449]/50 rounded cursor-pointer transition-colors mt-1"
                  >
                    <span className="material-symbols-outlined text-[16px] text-[#8c909f]">
                      {openFolders.tests ? 'expand_more' : 'chevron_right'}
                    </span>
                    <span className="material-symbols-outlined text-[16px] text-[#ffb4ab]">
                      folder_special
                    </span>
                    tests
                  </div>

                  {/* root files */}
                  <div className="flex items-center gap-2 p-1.5 hover:bg-[#2d3449]/50 rounded cursor-pointer transition-colors mt-2 text-[#8c909f]">
                    <span className="material-symbols-outlined text-[16px]">article</span>
                    README.md
                  </div>
                  <div className="flex items-center gap-2 p-1.5 hover:bg-[#2d3449]/50 rounded cursor-pointer transition-colors text-[#8c909f]">
                    <span className="material-symbols-outlined text-[16px]">terminal</span>
                    requirements.txt
                  </div>
                </div>
              </div>

              {/* Editor Canvas Area */}
              <div className="flex-grow flex flex-col bg-[#0b1326] relative">
                {/* File Tabs */}
                <div className="flex border-b border-[#424754]/20 bg-[#060e20] overflow-x-auto no-scrollbar">
                  {(['main.py', 'utils.py', 'config.json'] as const).map((filename) => (
                    <div
                      key={filename}
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveTab(filename);
                      }}
                      className={`px-5 py-2.5 border-r border-[#424754]/20 font-code-sm text-code-sm flex items-center gap-3 cursor-pointer transition-colors ${
                        activeTab === filename
                          ? 'text-[#adc6ff] bg-[#0b1326] border-b-2 border-[#adc6ff]'
                          : 'text-[#c2c6d6] hover:bg-[#131b2e]'
                      }`}
                    >
                      {filename}
                      <span className="material-symbols-outlined text-[14px] hover:text-[#ffb4ab] transition-colors">
                        close
                      </span>
                    </div>
                  ))}
                </div>

                {/* Code Area */}
                <div className="p-6 font-code-md text-code-md text-[#dae2fd] overflow-auto flex-grow bg-[#0b1326]/40 leading-relaxed min-h-[320px] relative">
                  <div className="absolute top-3 right-3 bg-[#adc6ff]/10 border border-[#adc6ff]/30 text-[#adc6ff] px-3 py-1 rounded text-code-sm font-code-sm flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[16px]">edit</span>
                    Click anywhere to launch Monaco Editor
                  </div>
                  <pre className="font-code-md">
                    <code>{codeSnippets[activeTab]}</code>
                  </pre>
                </div>

                {/* Status Bar */}
                <div className="h-8 bg-[#060e20] border-t border-[#424754]/20 flex items-center justify-between px-4 font-code-sm text-label-caps text-[#c2c6d6]">
                  <div className="flex items-center gap-6">
                    <span className="flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[14px] text-[#4edea3]">
                        check_circle
                      </span>
                      Pyodide WASM Ready
                    </span>
                    <span className="flex items-center gap-1.5 hover:text-[#adc6ff] cursor-pointer">
                      <span className="material-symbols-outlined text-[14px]">terminal</span>
                      Python 3.11 + Terminal input()
                    </span>
                  </div>
                  <div className="flex items-center gap-6">
                    <span className="hover:text-[#adc6ff] cursor-pointer">Ln 15, Col 5</span>
                    <span>UTF-8</span>
                    <span className="flex items-center gap-1 hover:text-[#adc6ff] cursor-pointer">
                      <span className="material-symbols-outlined text-[14px]">notifications</span>
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="w-full py-12 bg-[#060e20] border-t border-[#424754]/20 relative z-30">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 px-6 max-w-7xl mx-auto">
          <div>
            <div className="font-label-caps text-[#c2c6d6]">
              © 2024 NBonline IDE. Built for Python Developers. 100% Free.
            </div>
          </div>
          <div className="flex flex-wrap gap-6 md:justify-end">
            <a href="#privacy" onClick={(e) => e.preventDefault()} className="font-body-sm text-[#c2c6d6] hover:text-[#adc6ff] transition-colors">
              Privacy Policy
            </a>
            <a href="#terms" onClick={(e) => e.preventDefault()} className="font-body-sm text-[#c2c6d6] hover:text-[#adc6ff] transition-colors">
              Terms of Service
            </a>
            <a href="#github" onClick={(e) => e.preventDefault()} className="font-body-sm text-[#c2c6d6] hover:text-[#adc6ff] transition-colors">
              Github
            </a>
            <a href="#support" onClick={(e) => e.preventDefault()} className="font-body-sm text-[#c2c6d6] hover:text-[#adc6ff] transition-colors">
              Support
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
};
