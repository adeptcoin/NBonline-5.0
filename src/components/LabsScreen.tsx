import React, { useState } from 'react';
import { Terminal, Code2, FlaskConical, Bot, Cpu, ExternalLink, Sparkles, Check, Zap, Layers } from 'lucide-react';
import { NavigationProps, InfoModalType } from '../types';
import { DocsModal } from './DocsModal';
import { InfoModal } from './InfoModal';

export const LabsScreen: React.FC<NavigationProps> = ({ onNavigate }) => {
  const [toggles, setToggles] = useState({
    copilot: false,
    wasm: true,
    collab: false,
    gpu: false,
  });
  const [selectedAiModel, setSelectedAiModel] = useState<'gemini-flash' | 'gemini-pro' | 'pyodide-local' | 'qwen-coder'>('gemini-flash');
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
            <a
              href="/docs/"
              className="text-[#c2c6d6] font-medium hover:text-[#adc6ff] transition-colors cursor-pointer"
            >
              Documentation
            </a>
            <button
              onClick={() => onNavigate('settings', 'push')}
              className="text-[#c2c6d6] font-medium hover:text-[#adc6ff] transition-colors cursor-pointer"
            >
              Settings
            </button>
            <a
              href="/labs"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('labs', 'push');
              }}
              className="text-[#adc6ff] font-bold border-b-2 border-[#adc6ff] pb-1 cursor-pointer"
            >
              Labs
            </a>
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
      <main className="flex-grow flex flex-col items-center px-6 py-12 max-w-5xl mx-auto w-full">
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full mb-8">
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
                Context-aware code snippets, dynamic inline completions, and refactoring helpers inside the Monaco Editor workspace.
              </p>
            </div>
            <div className="flex items-center justify-between border-t border-[#424754]/20 pt-4 mt-auto">
              <span className="font-body-md text-[#dae2fd] font-medium">Enable AI Assistant in Labs</span>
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

        {/* AI Models Selection Card - ONLY visible if AI Assistant (copilot) is enabled in Labs */}
        {toggles.copilot && (
          <div className="w-full bg-[#131b2e] border border-[#4d8eff]/40 rounded-xl p-6 mb-12 transition-all duration-300 animate-fade-in shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5 border-b border-[#424754]/30 pb-4">
              <div className="flex items-center gap-2.5">
                <Sparkles className="w-5 h-5 text-[#4d8eff]" />
                <h2 className="font-headline-sm text-headline-sm text-[#dae2fd]">
                  AI Models Engine Selection
                </h2>
                <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-[#4d8eff]/20 text-[#adc6ff] border border-[#4d8eff]/40 font-semibold">
                  Labs Active
                </span>
              </div>
              <p className="text-xs text-[#c2c6d6] font-mono">
                Choose active LLM model engine for Monaco code assistant
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div
                onClick={() => setSelectedAiModel('gemini-flash')}
                className={`p-4 rounded-xl border cursor-pointer transition-all flex flex-col justify-between ${
                  selectedAiModel === 'gemini-flash'
                    ? 'bg-[#1e2942] border-[#4d8eff] shadow-md ring-1 ring-[#4d8eff]/50'
                    : 'bg-[#0b1326]/60 border-[#424754]/30 hover:border-[#adc6ff]/50'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold text-sm text-[#dae2fd] flex items-center gap-1.5">
                      <Zap className="w-4 h-4 text-amber-400" />
                      Gemini 2.5 Flash
                    </span>
                    {selectedAiModel === 'gemini-flash' && (
                      <Check className="w-4 h-4 text-[#4edea3]" />
                    )}
                  </div>
                  <p className="text-xs text-[#c2c6d6] leading-relaxed mb-3">
                    Sub-100ms streaming completion with optimized Python AST analysis and docstring generation.
                  </p>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 w-max">
                  Recommended
                </span>
              </div>

              <div
                onClick={() => setSelectedAiModel('gemini-pro')}
                className={`p-4 rounded-xl border cursor-pointer transition-all flex flex-col justify-between ${
                  selectedAiModel === 'gemini-pro'
                    ? 'bg-[#1e2942] border-[#4d8eff] shadow-md ring-1 ring-[#4d8eff]/50'
                    : 'bg-[#0b1326]/60 border-[#424754]/30 hover:border-[#adc6ff]/50'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold text-sm text-[#dae2fd] flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-purple-400" />
                      Gemini 1.5 Pro
                    </span>
                    {selectedAiModel === 'gemini-pro' && (
                      <Check className="w-4 h-4 text-[#4edea3]" />
                    )}
                  </div>
                  <p className="text-xs text-[#c2c6d6] leading-relaxed mb-3">
                    Deep multi-file reasoning, automated unit test synthesis, and full codebase architecture review.
                  </p>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-purple-500/10 text-purple-300 border border-purple-500/20 w-max">
                  Deep Context
                </span>
              </div>

              <div
                onClick={() => setSelectedAiModel('pyodide-local')}
                className={`p-4 rounded-xl border cursor-pointer transition-all flex flex-col justify-between ${
                  selectedAiModel === 'pyodide-local'
                    ? 'bg-[#1e2942] border-[#4d8eff] shadow-md ring-1 ring-[#4d8eff]/50'
                    : 'bg-[#0b1326]/60 border-[#424754]/30 hover:border-[#adc6ff]/50'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold text-sm text-[#dae2fd] flex items-center gap-1.5">
                      <Cpu className="w-4 h-4 text-cyan-400" />
                      Local WebGPU LLM
                    </span>
                    {selectedAiModel === 'pyodide-local' && (
                      <Check className="w-4 h-4 text-[#4edea3]" />
                    )}
                  </div>
                  <p className="text-xs text-[#c2c6d6] leading-relaxed mb-3">
                    Transformers.js zero-server model running completely offline inside client WebAssembly.
                  </p>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-300 border border-cyan-500/20 w-max">
                  Offline Ready
                </span>
              </div>

              <div
                onClick={() => setSelectedAiModel('qwen-coder')}
                className={`p-4 rounded-xl border cursor-pointer transition-all flex flex-col justify-between ${
                  selectedAiModel === 'qwen-coder'
                    ? 'bg-[#1e2942] border-[#4d8eff] shadow-md ring-1 ring-[#4d8eff]/50'
                    : 'bg-[#0b1326]/60 border-[#424754]/30 hover:border-[#adc6ff]/50'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold text-sm text-[#dae2fd] flex items-center gap-1.5">
                      <Layers className="w-4 h-4 text-indigo-400" />
                      Qwen 2.5 Coder
                    </span>
                    {selectedAiModel === 'qwen-coder' && (
                      <Check className="w-4 h-4 text-[#4edea3]" />
                    )}
                  </div>
                  <p className="text-xs text-[#c2c6d6] leading-relaxed mb-3">
                    Fine-tuned code generation model optimized for PyTorch, NumPy, and Data Science algorithms.
                  </p>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 w-max">
                  Data Science
                </span>
              </div>
            </div>
          </div>
        )}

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
