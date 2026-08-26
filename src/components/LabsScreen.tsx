import React, { useState } from 'react';
import { Terminal, Code2, FlaskConical, Bot, Cpu, ExternalLink } from 'lucide-react';
import { NavigationProps, InfoModalType } from '../types';
import { DocsModal } from './DocsModal';
import { InfoModal } from './InfoModal';

export const LabsScreen: React.FC<NavigationProps> = ({ onNavigate }) => {
  const [toggles, setToggles] = useState({
    copilot: true,
    wasm: true,
    collab: false,
    gpu: false,
  });
  const [isDocsOpen, setIsDocsOpen] = useState(false);
  const [infoModalType, setInfoModalType] = useState<InfoModalType>(null);

  const handleToggle = (key: keyof typeof toggles) => {
    setToggles((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="min-h-screen flex flex-col font-body-md text-body-md bg-[#0b1326] text-[#dae2fd]">
      <DocsModal
        isOpen={isDocsOpen}
        onClose={() => setIsDocsOpen(false)}
        onLaunchIDE={() => onNavigate('loading', 'morph', { target: 'ide' })}
      />
      <InfoModal type={infoModalType} onClose={() => setInfoModalType(null)} />

      {/* Top Navigation */}
      <nav className="w-full top-0 sticky bg-[#0b1326]/90 backdrop-blur-md border-b border-[#424754]/30 z-50">
        <div className="flex justify-between items-center h-16 px-6 max-w-7xl mx-auto">
          <div
            onClick={() => onNavigate('landing', 'push_back')}
            className="font-headline-md text-headline-md font-bold text-[#adc6ff] cursor-pointer hover:opacity-80 transition-opacity flex items-center gap-2"
          >
            <Terminal className="w-5 h-5 text-[#adc6ff]" />
            NBonline
          </div>
          <div className="hidden md:flex space-x-8 items-center font-body-md">
            <button
              onClick={() => onNavigate('landing')}
              className="text-[#c2c6d6] font-medium hover:text-[#adc6ff] transition-colors cursor-pointer"
            >
              Features
            </button>
            <button
              onClick={() => setIsDocsOpen(true)}
              className="text-[#c2c6d6] font-medium hover:text-[#adc6ff] transition-colors cursor-pointer"
            >
              Documentation
            </button>
            <button
              onClick={() => onNavigate('settings', 'push')}
              className="text-[#c2c6d6] font-medium hover:text-[#adc6ff] transition-colors cursor-pointer"
            >
              Settings
            </button>
            <button
              className="text-[#adc6ff] font-bold border-b-2 border-[#adc6ff] pb-1 cursor-pointer"
            >
              Labs
            </button>
          </div>
          <button
            onClick={() => onNavigate('loading', 'morph', { target: 'ide' })}
            className="bg-[#adc6ff] text-[#002e6a] px-4 py-2 rounded font-bold hover:bg-[#4d8eff] transition-colors cursor-pointer flex items-center gap-1.5 shadow-sm"
          >
            <Code2 className="w-4 h-4" />
            Open Editor
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-grow flex flex-col items-center px-6 py-12">
        <header className="text-center mb-12 max-w-2xl">
          <h1 className="font-display-lg text-display-lg text-[#adc6ff] mb-4 flex items-center justify-center gap-3">
            <FlaskConical className="w-10 h-10 text-[#adc6ff]" />
            NBonline Labs
          </h1>
          <p className="font-body-md text-body-md text-[#c2c6d6]">
            Welcome to the experimental zone. Test-drive cutting-edge features before they hit stable releases. No sign-up required.
          </p>
        </header>

        {/* Bento Grid for Features */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl w-full mb-12">
          {/* Card 1: AI Co-pilot */}
          <div className="bg-[#131b2e] border border-[#424754]/30 rounded-xl p-6 flex flex-col justify-between transition-all duration-300 relative overflow-hidden group hover:border-[#adc6ff]">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Bot className="w-5 h-5 text-[#adc6ff]" />
                <h2 className="font-headline-sm text-headline-sm text-[#dae2fd]">
                  AI Code Assistant{' '}
                  <span className="font-label-caps text-[#4edea3] ml-2 bg-[#4edea3]/10 px-2 py-0.5 rounded border border-[#4edea3]/30">
                    ALPHA
                  </span>
                </h2>
              </div>
              <p className="text-[#c2c6d6] font-body-sm mb-4">
                Context-aware code snippets and refactoring helpers inside the Monaco Editor workspace.
              </p>
            </div>
            <div className="flex items-center justify-between border-t border-[#424754]/20 pt-4 mt-auto">
              <span className="font-body-md text-[#dae2fd] font-medium">Enable in IDE</span>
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
          <div className="bg-[#131b2e] border border-[#424754]/30 rounded-xl p-6 flex flex-col justify-between transition-all duration-300 relative overflow-hidden group hover:border-[#adc6ff]">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Cpu className="w-5 h-5 text-[#a078ff]" />
                <h2 className="font-headline-sm text-headline-sm text-[#dae2fd]">
                  WebAssembly CPython 3.11{' '}
                  <span className="font-label-caps text-[#d0bcff] ml-2 bg-[#d0bcff]/10 px-2 py-0.5 rounded border border-[#d0bcff]/30">
                    STABLE
                  </span>
                </h2>
              </div>
              <p className="text-[#c2c6d6] font-body-sm mb-4">
                Execute Python scripts entirely in your browser with Pyodide 3.11, terminal stdin, and pip package management.
              </p>
            </div>
            <div className="flex items-center justify-between border-t border-[#424754]/20 pt-4 mt-auto">
              <span className="font-body-md text-[#dae2fd] font-medium">Enable in IDE</span>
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
        </div>

        <button
          onClick={() => onNavigate('ide', 'slide_up')}
          className="bg-[#adc6ff] text-[#002e6a] font-bold text-body-md px-8 py-3 rounded-lg hover:bg-[#4d8eff] transition-colors shadow-lg cursor-pointer flex items-center gap-2"
        >
          <ExternalLink className="w-4 h-4" />
          Launch Editor with Active Lab Features
        </button>
      </main>

      {/* Footer */}
      <footer className="w-full py-10 bg-[#060e20] border-t border-[#424754]/20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 px-6 max-w-7xl mx-auto">
          <div className="font-label-caps text-[#c2c6d6]">
            © 2026 NBonline IDE. Built for Python Developers.
          </div>
          <div className="flex space-x-6 md:justify-end">
            <button
              onClick={() => setInfoModalType('privacy')}
              className="font-body-sm text-[#c2c6d6] hover:text-[#4edea3] transition-colors cursor-pointer"
            >
              Privacy Policy
            </button>
            <button
              onClick={() => setInfoModalType('terms')}
              className="font-body-sm text-[#c2c6d6] hover:text-[#4edea3] transition-colors cursor-pointer"
            >
              Terms of Service
            </button>
            <button
              onClick={() => setInfoModalType('github')}
              className="font-body-sm text-[#c2c6d6] hover:text-[#4edea3] transition-colors cursor-pointer"
            >
              Github
            </button>
            <button
              onClick={() => setInfoModalType('support')}
              className="font-body-sm text-[#c2c6d6] hover:text-[#4edea3] transition-colors cursor-pointer"
            >
              Support
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
