import React from 'react';
import { ArrowLeft, FileCheck, Code2, AlertTriangle, ShieldCheck, Scale, Cpu, HelpCircle, BookOpen } from 'lucide-react';
import { NavigationProps } from '../types';

export const TermsOfServiceScreen: React.FC<NavigationProps> = ({ onNavigate }) => {
  return (
    <div className="min-h-screen bg-[#0f1724] text-[#e6eef8] font-sans antialiased selection:bg-[#7c5cff] selection:text-white p-6 md:p-12 relative overflow-x-hidden">
      {/* Ambient glow */}
      <div className="fixed inset-0 pointer-events-none -z-10">
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-[#7c5cff]/10 rounded-full blur-3xl" />
        <div className="absolute bottom-10 left-1/4 w-96 h-96 bg-[#10b981]/10 rounded-full blur-3xl" />
      </div>

      <div className="max-w-4xl mx-auto">
        {/* Nav */}
        <div className="flex items-center justify-between gap-4 mb-8">
          <button
            onClick={() => onNavigate('landing', 'push_back')}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#7c5cff] hover:text-[#9b82ff] transition-colors py-2 px-3 rounded-lg hover:bg-white/5"
            id="terms-back-btn"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Hub</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onNavigate('notebook', 'morph')}
              className="text-xs px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-[#e6eef8] border border-white/10 transition-all flex items-center gap-1.5"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#00e676]" />
              <span>Open Notebook</span>
            </button>
            <button
              onClick={() => onNavigate('ide', 'morph')}
              className="text-xs px-3 py-1.5 rounded-lg bg-[#7c5cff] hover:bg-[#6d4bff] text-white font-medium shadow-lg shadow-[#7c5cff]/20 transition-all flex items-center gap-1.5"
            >
              <Code2 className="w-3.5 h-3.5" />
              <span>Launch IDE</span>
            </button>
          </div>
        </div>

        {/* Page Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-[#7c5cff] to-[#10b981] text-white shadow-lg shadow-[#7c5cff]/30 mb-4">
            <FileCheck className="w-7 h-7" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-[#e6eef8] mb-2">
            Terms of Service
          </h1>
          <p className="text-sm md:text-base text-[#9fb0c8]">
            NBonline Studios • Client-Side Python & Developer Tooling Agreement
          </p>
          <div className="mt-3 inline-block px-3 py-1 rounded-full text-xs font-mono bg-white/5 border border-white/10 text-[#86efac]">
            Last updated: September 2026 • Notebook 5.1 • Effective Worldwide
          </div>
        </div>

        {/* Terms Sections */}
        <div className="space-y-6">
          {/* 1. Acceptance */}
          <div className="rounded-2xl bg-white/[0.06] backdrop-blur-xl border border-white/10 p-6 md:p-8 shadow-2xl transition-all hover:border-[#7c5cff]/30">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-[#7c5cff]/20 text-[#c4b5fd] flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h2 className="text-xl font-bold text-[#e6eef8]">1. Acceptance of Terms</h2>
            </div>
            <p className="text-sm md:text-base text-[#9fb0c8] leading-relaxed">
              By accessing, browsing, or using NBonline, the Monaco Web IDE, and associated notebook environments (the "Service"), you agree to be bound by these Terms of Service. If you disagree with any portion of these terms, please discontinue using the service.
            </p>
          </div>

          {/* 2. Description */}
          <div className="rounded-2xl bg-white/[0.06] backdrop-blur-xl border border-white/10 p-6 md:p-8 shadow-2xl transition-all hover:border-[#7c5cff]/30">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-[#00d4ff]/20 text-[#38bdf8] flex items-center justify-center">
                <Cpu className="w-5 h-5" />
              </div>
              <h2 className="text-xl font-bold text-[#e6eef8]">2. Description of Service</h2>
            </div>
            <p className="text-sm md:text-base text-[#9fb0c8] leading-relaxed mb-3">
              NBonline provides browser-based Python notebook execution via WebAssembly (Pyodide), an interactive Monaco editor suite, SQLite relational database engine, Tkinter WASM GUI window previewer, and client-side debugging tools.
            </p>
            <p className="text-sm md:text-base text-[#9fb0c8] leading-relaxed">
              All code compilation, script execution, data querying, and graphics plotting execute client-side directly within your browser sandboxed sandbox.
            </p>
          </div>

          {/* 3. User Responsibilities */}
          <div className="rounded-2xl bg-white/[0.06] backdrop-blur-xl border border-white/10 p-6 md:p-8 shadow-2xl transition-all hover:border-[#7c5cff]/30">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-[#ef4444]/20 text-[#fca5a5] flex items-center justify-center">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <h2 className="text-xl font-bold text-[#e6eef8]">3. User Responsibilities & Acceptable Use</h2>
            </div>
            <p className="text-sm md:text-base text-[#9fb0c8] mb-3 leading-relaxed">
              As a user of the Service, you agree not to:
            </p>
            <ul className="space-y-2 text-sm md:text-base text-[#9fb0c8] list-disc list-inside">
              <li>Use the Service for any unlawful or unauthorized activity.</li>
              <li>Attempt to compromise container boundaries, inject malicious browser payloads, or tamper with WebAssembly runtimes.</li>
              <li>Interfere with or degrade the experience of other local or shared runtime sessions.</li>
              <li>Redistribute malicious software disguised as pre-compiled modules or notebook extensions.</li>
            </ul>
          </div>

          {/* 4. Intellectual Property */}
          <div className="rounded-2xl bg-white/[0.06] backdrop-blur-xl border border-white/10 p-6 md:p-8 shadow-2xl transition-all hover:border-[#7c5cff]/30">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-[#10b981]/20 text-[#6ee7b7] flex items-center justify-center">
                <Scale className="w-5 h-5" />
              </div>
              <h2 className="text-xl font-bold text-[#e6eef8]">4. Intellectual Property & Your Code</h2>
            </div>
            <p className="text-sm md:text-base text-[#9fb0c8] leading-relaxed mb-3">
              <strong className="text-white">You own your code:</strong> Any algorithms, models, notebooks, scripts, or datasets you author or import into NBonline remain your exclusive intellectual property.
            </p>
            <p className="text-sm md:text-base text-[#9fb0c8] leading-relaxed">
              The NBonline branding, UI layouts, icons, custom extensions, and documentation are the property of NBonline Studios. Open-source dependencies (Pyodide, Monaco Editor, React, Tailwind CSS, sql.js) are governed by their respective licenses (MIT / BSD / Apache).
            </p>
          </div>

          {/* 5, 6, 7 in grid */}
          <div className="grid md:grid-cols-2 gap-6">
            <div className="rounded-2xl bg-white/[0.06] backdrop-blur-xl border border-white/10 p-6 shadow-2xl">
              <h3 className="text-lg font-bold text-[#e6eef8] mb-2">5. Disclaimer of Warranties</h3>
              <p className="text-sm text-[#9fb0c8] leading-relaxed">
                THE SERVICE IS PROVIDED ON AN "AS IS" AND "AS AVAILABLE" BASIS WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO MERCHANTABILITY OR FITNESS FOR A PARTICULAR PURPOSE.
              </p>
            </div>

            <div className="rounded-2xl bg-white/[0.06] backdrop-blur-xl border border-white/10 p-6 shadow-2xl">
              <h3 className="text-lg font-bold text-[#e6eef8] mb-2">6. Limitation of Liability</h3>
              <p className="text-sm text-[#9fb0c8] leading-relaxed">
                IN NO EVENT SHALL NBONLINE STUDIOS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL LOSSES RESULTING FROM DATA LOSS, CODE COMPILATION ERRORS, OR BROWSER TERMINATION.
              </p>
            </div>
          </div>

          {/* 7 & 8 */}
          <div className="rounded-2xl bg-white/[0.06] backdrop-blur-xl border border-white/10 p-6 md:p-8 shadow-2xl">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 rounded-lg bg-[#8b5cf6]/20 text-[#c4b5fd] flex items-center justify-center">
                <HelpCircle className="w-4 h-4" />
              </div>
              <h3 className="text-lg font-bold text-[#e6eef8]">7. Amendments & Inquiries</h3>
            </div>
            <p className="text-sm text-[#9fb0c8] leading-relaxed">
              We reserve the right to revise these Terms of Service at any time. For questions, legal notifications, or inquiries, contact <strong className="text-cyan-400">legal.nbonline@outlook.com</strong> or support at <strong className="text-emerald-400">hello.nbonline@outlook.com</strong>.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-12 pt-8 border-t border-white/10 text-center flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-[#9fb0c8]">
          <div>© 2026 NBonline Studios. All rights reserved.</div>
          <div className="flex items-center gap-6">
            <button
              onClick={() => onNavigate('privacy', 'morph')}
              className="hover:text-white underline underline-offset-4 transition-colors"
            >
              Privacy Policy
            </button>
            <button
              onClick={() => onNavigate('hub', 'morph')}
              className="hover:text-white underline underline-offset-4 transition-colors"
            >
              Version Hub
            </button>
            <button
              onClick={() => onNavigate('ide', 'morph')}
              className="hover:text-white underline underline-offset-4 transition-colors"
            >
              Open IDE
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
