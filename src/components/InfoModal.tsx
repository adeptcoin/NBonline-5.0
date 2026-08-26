import React from 'react';
import { Shield, Scale, Code2, HelpCircle, CheckCircle, Terminal, ExternalLink, X } from 'lucide-react';
import { InfoModalType } from '../types';

interface InfoModalProps {
  type: InfoModalType;
  onClose: () => void;
}

export const InfoModal: React.FC<InfoModalProps> = ({ type, onClose }) => {
  if (!type) return null;

  const contentMap = {
    privacy: {
      title: 'Privacy Policy',
      icon: <Shield className="w-5 h-5" />,
      body: (
        <div className="space-y-4 text-body-sm text-[#c2c6d6] leading-relaxed">
          <p>
            At <strong className="text-[#adc6ff]">NBonline IDE</strong>, your privacy is our core engineering principle.
          </p>
          <div className="p-4 bg-[#171f33] rounded-lg border border-[#424754]/30 space-y-2">
            <h4 className="text-[#4edea3] font-bold flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-[#4edea3]" />
              100% Client-Side Execution & Privacy Guarantee
            </h4>
            <p>
              All code execution (Python WASM via Pyodide, JavaScript, HTML rendering) runs directly inside your browser. No source code or terminal output is ever sent to external servers.
            </p>
          </div>
          <p>
            Your workspace files, folders, and settings are saved locally in your browser's <strong className="text-[#adc6ff]">IndexedDB</strong> storage. You have complete ownership and control over your data.
          </p>
        </div>
      ),
    },
    terms: {
      title: 'Terms of Service',
      icon: <Scale className="w-5 h-5" />,
      body: (
        <div className="space-y-4 text-body-sm text-[#c2c6d6] leading-relaxed">
          <p>
            NBonline IDE is provided as a <strong className="text-[#4edea3]">100% free open tool</strong> for students, developers, and researchers.
          </p>
          <ul className="list-disc list-inside space-y-2">
            <li>Free to use for personal, academic, and commercial software development.</li>
            <li>No forced registration, account creation, or hidden subscription fees.</li>
            <li>Provided "as is" with client-side WebAssembly execution.</li>
          </ul>
        </div>
      ),
    },
    github: {
      title: 'GitHub & Open Source',
      icon: <Code2 className="w-5 h-5" />,
      body: (
        <div className="space-y-4 text-body-sm text-[#c2c6d6] leading-relaxed">
          <p>
            NBonline IDE is built on open technology standards including Monaco Editor (the core editor powering VS Code) and Pyodide WebAssembly.
          </p>
          <div className="p-4 bg-[#171f33] rounded-lg border border-[#424754]/30 space-y-3">
            <div className="flex items-center gap-3">
              <Terminal className="w-6 h-6 text-[#adc6ff]" />
              <div>
                <h4 className="font-bold text-[#dae2fd]">NBonline Workspace Architecture</h4>
                <p className="text-[#8c909f] text-[12px]">Version 4.4.0 • Monaco Editor + CPython 3.11 WASM</p>
              </div>
            </div>
            <a
              href="https://github.com"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#adc6ff] text-[#002e6a] rounded font-bold hover:bg-[#4d8eff] transition-colors cursor-pointer"
            >
              <ExternalLink className="w-4 h-4" />
              View GitHub Repository
            </a>
          </div>
        </div>
      ),
    },
    support: {
      title: 'Support & Help Center',
      icon: <HelpCircle className="w-5 h-5" />,
      body: (
        <div className="space-y-4 text-body-sm text-[#c2c6d6] leading-relaxed">
          <p>
            Need help using NBonline? Check out our integrated features:
          </p>
          <div className="space-y-2">
            <div className="p-3 bg-[#171f33] rounded border border-[#424754]/30 flex items-center justify-between">
              <div>
                <strong className="text-[#dae2fd] block">Command Palette</strong>
                <span className="text-[#8c909f] text-[12px]">Press Ctrl + K anytime in the IDE</span>
              </div>
              <kbd className="px-2 py-1 bg-[#222a3d] text-[#adc6ff] rounded font-code-sm text-[11px]">Ctrl + K</kbd>
            </div>
            <div className="p-3 bg-[#171f33] rounded border border-[#424754]/30 flex items-center justify-between">
              <div>
                <strong className="text-[#dae2fd] block font-mono">Official Contact Emails</strong>
                <span className="text-[#4edea3] text-[12px] block">Support: hello.nbonline@outlook.com</span>
                <span className="text-cyan-400 text-[12px] block">DMCA & Legal: legal.nbonline@outlook.com</span>
              </div>
            </div>
          </div>
        </div>
      ),
    },
  };

  const item = contentMap[type];

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 bg-black/75 backdrop-blur-md z-[110] flex items-center justify-center p-4 animate-fade-in"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-[#131b2e] border border-[#adc6ff]/30 rounded-xl shadow-2xl overflow-hidden flex flex-col"
      >
        <header className="p-4 bg-[#060e20] border-b border-[#424754]/30 flex items-center justify-between">
          <div className="flex items-center gap-2 text-[#adc6ff] font-bold text-headline-sm">
            {item.icon}
            {item.title}
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg hover:bg-[#2d3449] flex items-center justify-center text-[#c2c6d6] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </header>
        <main className="p-6 bg-[#060e20]">{item.body}</main>
        <footer className="p-3 bg-[#060e20] border-t border-[#424754]/30 flex justify-end">
          <button
            onClick={onClose}
            className="bg-[#adc6ff] text-[#002e6a] font-body-sm px-5 py-1.5 rounded font-bold hover:bg-[#4d8eff] transition-colors cursor-pointer"
          >
            Got it
          </button>
        </footer>
      </div>
    </div>
  );
};
