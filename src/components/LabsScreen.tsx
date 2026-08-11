import React, { useState } from 'react';
import { NavigationProps } from '../types';

export const LabsScreen: React.FC<NavigationProps> = ({ onNavigate }) => {
  const [toggles, setToggles] = useState({
    copilot: false,
    wasm: true,
    collab: false,
    gpu: false,
  });

  const handleToggle = (key: keyof typeof toggles) => {
    setToggles((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="min-h-screen flex flex-col font-body-md text-body-md bg-[#0b1326] text-[#dae2fd]">
      {/* TopNavBar Shared Component */}
      <nav className="w-full top-0 sticky bg-[#0b1326] border-b border-[#424754]/30 z-50">
        <div className="flex justify-between items-center h-16 px-6 max-w-7xl mx-auto">
          <div
            onClick={() => onNavigate('landing', 'push_back')}
            className="font-headline-md text-headline-md font-bold text-[#adc6ff] cursor-pointer hover:opacity-80 transition-opacity"
          >
            NBonline
          </div>
          <div className="hidden md:flex space-x-8 items-center">
            <a
              href="#features"
              onClick={(e) => e.preventDefault()}
              className="text-[#c2c6d6] font-medium hover:text-[#adc6ff] transition-colors duration-200 cursor-pointer"
            >
              Features
            </a>
            <a
              href="#versions"
              onClick={(e) => e.preventDefault()}
              className="text-[#c2c6d6] font-medium hover:text-[#adc6ff] transition-colors duration-200 cursor-pointer"
            >
              Versions
            </a>
            <a
              href="#documentation"
              onClick={(e) => e.preventDefault()}
              className="text-[#c2c6d6] font-medium hover:text-[#adc6ff] transition-colors duration-200 cursor-pointer"
            >
              Documentation
            </a>
            <a
              href="#labs"
              onClick={(e) => e.preventDefault()}
              className="text-[#adc6ff] font-bold border-b-2 border-[#adc6ff] pb-1 cursor-pointer"
            >
              Labs
            </a>
          </div>
          <button
            onClick={() => alert("NBonline is 100% free and requires no account or sign-up!")}
            className="bg-[#4d8eff] text-[#00285d] px-4 py-2 rounded font-medium hover:opacity-90 transition-opacity cursor-pointer"
          >
            Sign Up
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-grow flex flex-col items-center px-6 py-12">
        <header className="text-center mb-12 max-w-2xl">
          <h1 className="font-display-lg text-display-lg text-[#adc6ff] mb-4 flex items-center justify-center gap-3">
            <span
              className="material-symbols-outlined"
              style={{ fontSize: '40px', fontVariationSettings: "'FILL' 1" }}
            >
              science
            </span>
            NBonline Labs
          </h1>
          <p className="font-body-md text-body-md text-[#c2c6d6]">
            Welcome to the experimental zone. Here you can test-drive cutting-edge features before they hit the stable release. These features are in active development. No sign-up required to experiment locally.
          </p>
        </header>

        {/* Bento Grid for Features */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl w-full">
          {/* Card 1: AI Co-pilot */}
          <div className="glass-panel rounded-lg p-6 flex flex-col justify-between transition-all duration-300 glow-hover relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <span className="material-symbols-outlined text-6xl text-[#adc6ff]">smart_toy</span>
            </div>
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="material-symbols-outlined text-[#adc6ff]">smart_toy</span>
                <h2 className="font-headline-sm text-headline-sm text-[#dae2fd]">
                  AI Co-pilot{' '}
                  <span className="font-label-caps text-[#4edea3] ml-2 bg-[#4edea3]/10 px-2 py-1 rounded">
                    ALPHA
                  </span>
                </h2>
              </div>
              <p className="text-[#c2c6d6] font-body-sm mb-4">
                Context-aware code suggestions and refactoring powered by a specialized Python LLM. Integrates directly into the editor pane.
              </p>
              <div className="bg-[#060e20] p-3 rounded border border-[#424754]/20 font-code-sm text-[#d8e2ff] mb-6">
                &gt; Initializing language server...<br />
                &gt; Loading model weights...
              </div>
            </div>
            <div className="flex items-center justify-between border-t border-[#424754]/20 pt-4 mt-auto">
              <span className="font-body-md text-[#dae2fd] font-medium">Try it out</span>
              <button
                onClick={() => handleToggle('copilot')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
                  toggles.copilot ? 'bg-[#4d8eff]' : 'bg-[#2d3449]'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                    toggles.copilot ? 'translate-x-5' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Card 2: WebAssembly Kernel */}
          <div className="glass-panel rounded-lg p-6 flex flex-col justify-between transition-all duration-300 glow-hover relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <span className="material-symbols-outlined text-6xl text-[#a078ff]">memory</span>
            </div>
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="material-symbols-outlined text-[#a078ff]">memory</span>
                <h2 className="font-headline-sm text-headline-sm text-[#dae2fd]">
                  WebAssembly Kernel{' '}
                  <span className="font-label-caps text-[#d0bcff] ml-2 bg-[#d0bcff]/10 px-2 py-1 rounded">
                    BETA
                  </span>
                </h2>
              </div>
              <p className="text-[#c2c6d6] font-body-sm mb-4">
                Run Python entirely in the browser using Pyodide. No backend required. Perfect for isolated, client-side data analysis.
              </p>
              <div className="flex gap-2 mb-6">
                <span className="font-label-caps text-[#c2c6d6] bg-[#171f33] px-2 py-1 rounded border border-[#424754]/30">
                  Zero-latency
                </span>
                <span className="font-label-caps text-[#c2c6d6] bg-[#171f33] px-2 py-1 rounded border border-[#424754]/30">
                  Offline Mode
                </span>
              </div>
            </div>
            <div className="flex items-center justify-between border-t border-[#424754]/20 pt-4 mt-auto">
              <span className="font-body-md text-[#dae2fd] font-medium">Try it out</span>
              <button
                onClick={() => handleToggle('wasm')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
                  toggles.wasm ? 'bg-[#4d8eff]' : 'bg-[#2d3449]'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                    toggles.wasm ? 'translate-x-5' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Card 3: Collaborative Coding */}
          <div className="glass-panel rounded-lg p-6 flex flex-col justify-between transition-all duration-300 glow-hover relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <span className="material-symbols-outlined text-6xl text-[#4edea3]">group</span>
            </div>
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="material-symbols-outlined text-[#4edea3]">group</span>
                <h2 className="font-headline-sm text-headline-sm text-[#dae2fd]">
                  Collaborative Coding{' '}
                  <span className="font-label-caps text-[#4edea3] ml-2 bg-[#4edea3]/10 px-2 py-1 rounded">
                    EXPERIMENTAL
                  </span>
                </h2>
              </div>
              <p className="text-[#c2c6d6] font-body-sm mb-4">
                Real-time multiplayer editing using CRDTs. Share a session link and code together with live cursors and shared terminal state.
              </p>
            </div>
            <div className="flex items-center justify-between border-t border-[#424754]/20 pt-4 mt-auto">
              <span className="font-body-md text-[#dae2fd] font-medium">Try it out</span>
              <button
                onClick={() => handleToggle('collab')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
                  toggles.collab ? 'bg-[#4d8eff]' : 'bg-[#2d3449]'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                    toggles.collab ? 'translate-x-5' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Card 4: Direct GPU Access */}
          <div className="glass-panel rounded-lg p-6 flex flex-col justify-between transition-all duration-300 glow-hover relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <span className="material-symbols-outlined text-6xl text-[#ffb4ab]">speed</span>
            </div>
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="material-symbols-outlined text-[#ffb4ab]">speed</span>
                <h2 className="font-headline-sm text-headline-sm text-[#dae2fd]">
                  Direct GPU Access{' '}
                  <span className="font-label-caps text-[#ffb4ab] ml-2 bg-[#ffb4ab]/10 px-2 py-1 rounded">
                    PRE-ALPHA
                  </span>
                </h2>
              </div>
              <p className="text-[#c2c6d6] font-body-sm mb-4">
                Leverage WebGPU for high-performance tensor operations directly in the browser environment. Warning: highly unstable.
              </p>
              <div className="bg-[#93000a]/20 p-2 rounded border border-[#ffb4ab]/30 font-code-sm text-[#ffdad6] mb-6 flex items-start gap-2">
                <span className="material-symbols-outlined text-[16px]">warning</span>
                Requires latest Chrome Canary
              </div>
            </div>
            <div className="flex items-center justify-between border-t border-[#424754]/20 pt-4 mt-auto">
              <span className="font-body-md text-[#dae2fd] font-medium">Try it out</span>
              <button
                onClick={() => handleToggle('gpu')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
                  toggles.gpu ? 'bg-[#4d8eff]' : 'bg-[#2d3449]'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                    toggles.gpu ? 'translate-x-5' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Footer Shared Component */}
      <footer className="w-full py-12 bg-[#060e20] border-t border-[#424754]/20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 px-6 max-w-7xl mx-auto">
          <div className="font-label-caps text-[#c2c6d6]">
            © 2024 NBonline IDE. Built for Python Developers.
          </div>
          <div className="flex space-x-6 md:justify-end">
            <a href="#privacy" onClick={(e) => e.preventDefault()} className="font-body-sm text-[#c2c6d6] hover:text-[#4edea3] transition-colors">
              Privacy Policy
            </a>
            <a href="#terms" onClick={(e) => e.preventDefault()} className="font-body-sm text-[#c2c6d6] hover:text-[#4edea3] transition-colors">
              Terms of Service
            </a>
            <a href="#github" onClick={(e) => e.preventDefault()} className="font-body-sm text-[#c2c6d6] hover:text-[#4edea3] transition-colors">
              Github
            </a>
            <a href="#support" onClick={(e) => e.preventDefault()} className="font-body-sm text-[#c2c6d6] hover:text-[#4edea3] transition-colors">
              Support
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
};
