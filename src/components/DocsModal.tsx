import React, { useState } from 'react';
import {
  BookOpen,
  X,
  Search,
  Rocket,
  Code2,
  Terminal,
  Keyboard,
  Package,
  Eye,
  Play,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react';

interface DocsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLaunchIDE?: () => void;
}

export const DocsModal: React.FC<DocsModalProps> = ({ isOpen, onClose, onLaunchIDE }) => {
  const [activeCategory, setActiveCategory] = useState<
    'quickstart' | 'python' | 'shell' | 'shortcuts' | 'pip' | 'preview'
  >('quickstart');
  const [searchTerm, setSearchTerm] = useState('');

  if (!isOpen) return null;

  const docsData = {
    quickstart: {
      title: 'Quick Start Guide',
      icon: <Rocket className="w-5 h-5" />,
      content: (
        <div className="space-y-4">
          <p className="text-[#c2c6d6] leading-relaxed">
            Welcome to <strong className="text-[#adc6ff]">NBonline IDE</strong>! A lightweight, zero-install Python and multi-language development environment powered by Monaco Editor, Pyodide WebAssembly, and local IndexedDB workspace persistence.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-4">
            <div className="p-4 bg-[#171f33] border border-[#424754]/30 rounded-lg">
              <div className="flex items-center gap-2 text-[#4edea3] font-bold mb-2">
                <Play className="w-5 h-5 text-[#4edea3]" />
                Running Code
              </div>
              <p className="text-body-sm text-[#c2c6d6]">
                Press <kbd className="px-1.5 py-0.5 bg-[#222a3d] text-[#adc6ff] rounded text-[11px] font-code-sm">Ctrl + Enter</kbd> or click <span className="text-[#4edea3] font-medium">Run</span> to execute Python scripts, JavaScript, or render HTML previews instantly.
              </p>
            </div>
            <div className="p-4 bg-[#171f33] border border-[#424754]/30 rounded-lg">
              <div className="flex items-center gap-2 text-[#adc6ff] font-bold mb-2">
                <Terminal className="w-5 h-5 text-[#adc6ff]" />
                Auto Terminal Copy &amp; Minimize
              </div>
              <p className="text-body-sm text-[#c2c6d6]">
                Terminal logs are <span className="text-[#4edea3] font-medium">auto-copied</span> to your clipboard and the panel <span className="text-[#adc6ff] font-medium">auto-minimizes after 5s</span> so you stay focused on your code.
              </p>
            </div>
          </div>
          <div className="p-4 bg-[#0b1326] border border-[#adc6ff]/20 rounded-lg font-code-sm text-[#d8e2ff]">
            <span className="text-[#8c909f]"># Sample Python Code</span><br />
            name = input(<span className="text-[#4edea3]">"Enter your name: "</span>)<br />
            print(f<span className="text-[#4edea3]">"Hello &#123;name&#125;, welcome to NBonline!"</span>)
          </div>
        </div>
      ),
    },
    python: {
      title: 'Python 3.11 & Pyodide WASM Engine',
      icon: <Code2 className="w-5 h-5" />,
      content: (
        <div className="space-y-4">
          <p className="text-[#c2c6d6] leading-relaxed">
            NBonline runs CPython 3.11 inside your browser via WebAssembly (<a href="https://pyodide.org" target="_blank" rel="noreferrer" className="text-[#adc6ff] underline">Pyodide</a>). This guarantees 100% privacy and zero-latency local execution.
          </p>
          <div className="space-y-3">
            <h4 className="text-[#adc6ff] font-bold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#4edea3]" />
              Supported Capabilities:
            </h4>
            <ul className="list-disc list-inside space-y-1 text-body-sm text-[#c2c6d6]">
              <li>Interactive <code className="text-[#4edea3] bg-[#171f33] px-1 rounded">input()</code> prompts via integrated terminal stdin.</li>
              <li>Standard library modules: <code className="text-[#adc6ff]">sys</code>, <code className="text-[#adc6ff]">math</code>, <code className="text-[#adc6ff]">json</code>, <code className="text-[#adc6ff]">random</code>, <code className="text-[#adc6ff]">datetime</code>, <code className="text-[#adc6ff]">re</code>, etc.</li>
              <li>Scientific packages: <code className="text-[#d0bcff]">numpy</code>, <code className="text-[#d0bcff]">pandas</code>, <code className="text-[#d0bcff]">matplotlib</code>, <code className="text-[#d0bcff]">sympy</code>.</li>
              <li>Multi-file module imports (e.g. <code className="text-[#4edea3]">from utils import process_data</code>).</li>
            </ul>
          </div>
        </div>
      ),
    },
    shell: {
      title: 'Built-in Shell & Unix Commands',
      icon: <Terminal className="w-5 h-5" />,
      content: (
        <div className="space-y-4">
          <p className="text-[#c2c6d6] leading-relaxed">
            The integrated terminal is a full virtual shell supporting file management, REPL modes, and system diagnostics.
          </p>
          <div className="bg-[#0b1326] border border-[#424754]/30 rounded-lg overflow-hidden font-code-sm">
            <table className="w-full text-left text-[#dae2fd]">
              <thead className="bg-[#171f33] text-[#adc6ff] text-label-caps border-b border-[#424754]/30">
                <tr>
                  <th className="p-2.5">Command</th>
                  <th className="p-2.5">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#424754]/20 text-body-sm">
                <tr>
                  <td className="p-2.5 text-[#4edea3] font-bold">ls</td>
                  <td className="p-2.5 text-[#c2c6d6]">List all workspace files and folders</td>
                </tr>
                <tr>
                  <td className="p-2.5 text-[#4edea3] font-bold">cat &lt;file&gt;</td>
                  <td className="p-2.5 text-[#c2c6d6]">Display contents of a file</td>
                </tr>
                <tr>
                  <td className="p-2.5 text-[#4edea3] font-bold">python &lt;file&gt;</td>
                  <td className="p-2.5 text-[#c2c6d6]">Execute Python script</td>
                </tr>
                <tr>
                  <td className="p-2.5 text-[#4edea3] font-bold">pip install &lt;pkg&gt;</td>
                  <td className="p-2.5 text-[#c2c6d6]">Install Pyodide Python package into WASM env</td>
                </tr>
                <tr>
                  <td className="p-2.5 text-[#4edea3] font-bold">clear / cls</td>
                  <td className="p-2.5 text-[#c2c6d6]">Clear terminal console output</td>
                </tr>
                <tr>
                  <td className="p-2.5 text-[#4edea3] font-bold">export</td>
                  <td className="p-2.5 text-[#c2c6d6]">Export workspace as JSON backup file</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      ),
    },
    shortcuts: {
      title: 'Keyboard Shortcuts & Hotkeys',
      icon: <Keyboard className="w-5 h-5" />,
      content: (
        <div className="space-y-4">
          <p className="text-[#c2c6d6] leading-relaxed">
            Boost your productivity with Monaco Editor shortcuts.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 font-body-sm">
            <div className="p-3 bg-[#171f33] rounded border border-[#424754]/30 flex justify-between items-center">
              <span className="text-[#dae2fd]">Run Code</span>
              <kbd className="px-2 py-0.5 bg-[#222a3d] text-[#adc6ff] rounded font-code-sm text-[12px]">Ctrl + Enter</kbd>
            </div>
            <div className="p-3 bg-[#171f33] rounded border border-[#424754]/30 flex justify-between items-center">
              <span className="text-[#dae2fd]">Command Palette</span>
              <kbd className="px-2 py-0.5 bg-[#222a3d] text-[#adc6ff] rounded font-code-sm text-[12px]">Ctrl + K</kbd>
            </div>
            <div className="p-3 bg-[#171f33] rounded border border-[#424754]/30 flex justify-between items-center">
              <span className="text-[#dae2fd]">Format Document</span>
              <kbd className="px-2 py-0.5 bg-[#222a3d] text-[#adc6ff] rounded font-code-sm text-[12px]">Ctrl + Shift + I</kbd>
            </div>
            <div className="p-3 bg-[#171f33] rounded border border-[#424754]/30 flex justify-between items-center">
              <span className="text-[#dae2fd]">Find / Replace</span>
              <kbd className="px-2 py-0.5 bg-[#222a3d] text-[#adc6ff] rounded font-code-sm text-[12px]">Ctrl + F</kbd>
            </div>
          </div>
        </div>
      ),
    },
    pip: {
      title: 'Installing Packages (Pip)',
      icon: <Package className="w-5 h-5" />,
      content: (
        <div className="space-y-4">
          <p className="text-[#c2c6d6] leading-relaxed">
            You can load pure-python wheels or pre-built Pyodide packages directly into your session using the terminal.
          </p>
          <div className="p-4 bg-[#0b1326] border border-[#424754]/30 rounded-lg font-code-sm text-[#adc6ff] space-y-2">
            <div><span className="text-[#4edea3]">NBonline $</span> pip install numpy</div>
            <div><span className="text-[#4edea3]">NBonline $</span> pip install pandas sympy</div>
          </div>
          <p className="text-body-sm text-[#8c909f]">
            Note: Packages are cached locally in your browser memory for superfast subsequent runs.
          </p>
        </div>
      ),
    },
    preview: {
      title: 'Web Preview (HTML / CSS / JS)',
      icon: <Eye className="w-5 h-5" />,
      content: (
        <div className="space-y-4">
          <p className="text-[#c2c6d6] leading-relaxed">
            In addition to Python, NBonline includes a real-time sandboxed Web Preview tab.
          </p>
          <p className="text-body-sm text-[#c2c6d6]">
            When editing HTML, CSS, or JavaScript files, click <strong className="text-[#adc6ff]">Web Preview</strong> in the bottom tab bar to see live rendered DOM output with script execution!
          </p>
        </div>
      ),
    },
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 bg-black/70 backdrop-blur-md z-[100] flex items-center justify-center p-4 animate-fade-in"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl bg-[#131b2e] border border-[#adc6ff]/30 rounded-xl shadow-2xl overflow-hidden flex flex-col h-[85vh] max-h-[700px]"
      >
        {/* Modal Header */}
        <header className="p-4 bg-[#060e20] border-b border-[#424754]/30 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BookOpen className="w-6 h-6 text-[#adc6ff]" />
            <div>
              <h2 className="font-headline-sm text-[#dae2fd] font-bold">NBonline Documentation</h2>
              <p className="text-body-sm text-[#8c909f]">Complete guide to features, WASM, shortcuts, and terminal</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <a
              href="/docs/"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-500/15 hover:bg-blue-500/25 text-blue-300 border border-blue-500/30 text-xs font-medium transition-colors"
              title="Open full interactive documentation website"
            >
              <span>Full Portal (/docs)</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-lg hover:bg-[#2d3449] flex items-center justify-center text-[#c2c6d6] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Search Bar */}
        <div className="p-3 bg-[#0b1326] border-b border-[#424754]/20 flex items-center gap-2">
          <Search className="w-4 h-4 text-[#8c909f]" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search documentation (e.g. input, shortcuts, pip, terminal)..."
            className="w-full bg-transparent font-body-sm text-[#dae2fd] focus:outline-none placeholder-[#8c909f]"
          />
        </div>

        {/* Modal Body: Sidebar Nav + Content */}
        <div className="flex-1 flex overflow-hidden">
          {/* Sidebar Tabs */}
          <aside className="w-64 bg-[#0b1326] border-r border-[#424754]/20 p-2 space-y-1 overflow-y-auto">
            {(Object.keys(docsData) as Array<keyof typeof docsData>).map((key) => {
              const item = docsData[key];
              const isActive = activeCategory === key;
              return (
                <button
                  key={key}
                  onClick={() => setActiveCategory(key)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-colors font-body-sm cursor-pointer ${
                    isActive
                      ? 'bg-[#adc6ff]/15 text-[#adc6ff] font-bold border border-[#adc6ff]/30'
                      : 'text-[#c2c6d6] hover:bg-[#1f293d] hover:text-[#dae2fd]'
                  }`}
                >
                  <div className="shrink-0">{item.icon}</div>
                  <span className="truncate">{item.title}</span>
                </button>
              );
            })}
          </aside>

          {/* Main Content Area */}
          <main className="flex-1 p-6 overflow-y-auto bg-[#060e20] custom-scrollbar">
            <h3 className="font-headline-md text-headline-md text-[#adc6ff] mb-4 flex items-center gap-2">
              {docsData[activeCategory].icon}
              {docsData[activeCategory].title}
            </h3>
            {docsData[activeCategory].content}
          </main>
        </div>

        {/* Modal Footer */}
        <footer className="p-3 bg-[#060e20] border-t border-[#424754]/30 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <span className="text-body-sm text-[#8c909f]">NBonline Docs v5.1 • Pyodide 3.11</span>
            <a
              href="/docs/"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs text-blue-400 hover:text-blue-300 transition-colors underline underline-offset-2"
            >
              <span>Browse /docs portal</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
          <div className="flex gap-2">
            {onLaunchIDE && (
              <button
                onClick={() => {
                  onClose();
                  onLaunchIDE();
                }}
                className="bg-[#adc6ff] text-[#002e6a] font-body-sm px-4 py-1.5 rounded font-bold hover:bg-[#4d8eff] transition-colors cursor-pointer"
              >
                Launch Editor
              </button>
            )}
            <button
              onClick={onClose}
              className="bg-[#2d3449] text-[#dae2fd] font-body-sm px-4 py-1.5 rounded font-medium hover:bg-[#3d455d] transition-colors cursor-pointer"
            >
              Close
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
};
