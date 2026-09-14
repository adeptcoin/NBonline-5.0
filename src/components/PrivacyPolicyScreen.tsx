import React from 'react';
import { ArrowLeft, Shield, Lock, HardDrive, Globe, Users, Clock, Mail, Code2, BookOpen } from 'lucide-react';
import { NavigationProps } from '../types';

export const PrivacyPolicyScreen: React.FC<NavigationProps> = ({ onNavigate }) => {
  return (
    <div className="min-h-screen bg-[#0f1724] text-[#e6eef8] font-sans antialiased selection:bg-[#7c5cff] selection:text-white p-6 md:p-12 relative overflow-x-hidden">
      {/* Background gradients */}
      <div className="fixed inset-0 pointer-events-none -z-10">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-[#7c5cff]/10 rounded-full blur-3xl" />
        <div className="absolute bottom-10 right-1/4 w-96 h-96 bg-[#00d4ff]/10 rounded-full blur-3xl" />
      </div>

      <div className="max-w-4xl mx-auto">
        {/* Navigation bar */}
        <div className="flex items-center justify-between gap-4 mb-8">
          <button
            onClick={() => onNavigate('landing', 'push_back')}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#7c5cff] hover:text-[#9b82ff] transition-colors py-2 px-3 rounded-lg hover:bg-white/5"
            id="privacy-back-btn"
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
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-[#7c5cff] to-[#00d4ff] text-white shadow-lg shadow-[#7c5cff]/30 mb-4">
            <Shield className="w-7 h-7" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-[#e6eef8] mb-2">
            Privacy Policy
          </h1>
          <p className="text-sm md:text-base text-[#9fb0c8]">
            NBonline Studios • Client-Side Architecture & Zero-Tracking Guarantee
          </p>
          <div className="mt-3 inline-block px-3 py-1 rounded-full text-xs font-mono bg-white/5 border border-white/10 text-[#86efac]">
            Last updated: September 2026 • Notebook 5.0 • 100% In-Browser Execution
          </div>
        </div>

        {/* Content Cards */}
        <div className="space-y-6">
          {/* Section 1 */}
          <div className="rounded-2xl bg-white/[0.06] backdrop-blur-xl border border-white/10 p-6 md:p-8 shadow-2xl transition-all hover:border-[#7c5cff]/30">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-[#7c5cff]/20 text-[#c4b5fd] flex items-center justify-center">
                <Lock className="w-5 h-5" />
              </div>
              <h2 className="text-xl font-bold text-[#e6eef8]">1. Information We Do Not Collect (Zero-Telemetry)</h2>
            </div>
            <p className="text-sm md:text-base text-[#9fb0c8] mb-4 leading-relaxed">
              NBonline Notebook 5.0 is engineered to run <strong className="text-white">100% in your browser</strong> using client-side WebAssembly (Pyodide) and local storage engines. We do not operate surveillance servers or track personal data:
            </p>
            <ul className="space-y-2 text-sm md:text-base text-[#9fb0c8] list-disc list-inside">
              <li><strong className="text-white">Zero Telemetry:</strong> We do not collect names, email addresses, phone numbers, or credentials.</li>
              <li><strong className="text-white">No Tracking Cookies:</strong> No invasive ad trackers, analytics beacons, or fingerprinting scripts.</li>
              <li><strong className="text-white">Private Code Sandbox:</strong> Your Python scripts, notebook cells, SQL queries, and outputs execute in local WebAssembly.</li>
              <li><strong className="text-white">Optional AI Assistant:</strong> AI Copilot can be toggled on or off at any time in Notebook Settings. When disabled, zero outgoing AI network requests are initiated.</li>
            </ul>
          </div>

          {/* Section 2 */}
          <div className="rounded-2xl bg-white/[0.06] backdrop-blur-xl border border-white/10 p-6 md:p-8 shadow-2xl transition-all hover:border-[#7c5cff]/30">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-[#00d4ff]/20 text-[#38bdf8] flex items-center justify-center">
                <HardDrive className="w-5 h-5" />
              </div>
              <h2 className="text-xl font-bold text-[#e6eef8]">2. Local Storage & IndexedDB</h2>
            </div>
            <p className="text-sm md:text-base text-[#9fb0c8] mb-4 leading-relaxed">
              The service utilizes your browser's native client-side storage technologies (localStorage and IndexedDB) exclusively on your machine to save:
            </p>
            <ul className="space-y-2 text-sm md:text-base text-[#9fb0c8] list-disc list-inside">
              <li>Notebook files, workspace projects, and code cells created by you.</li>
              <li>UI configurations (editor themes, font sizes, tab settings, autosave preferences).</li>
              <li>Extension activation state and customized command shortcuts.</li>
            </ul>
            <p className="text-sm text-[#9fb0c8] mt-4 italic bg-white/5 p-3 rounded-lg border border-white/5">
              💡 You have full control: clearing your browser cache or using the in-app export/clean tools will instantly delete all local records.
            </p>
          </div>

          {/* Section 3 */}
          <div className="rounded-2xl bg-white/[0.06] backdrop-blur-xl border border-white/10 p-6 md:p-8 shadow-2xl transition-all hover:border-[#7c5cff]/30">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-[#10b981]/20 text-[#6ee7b7] flex items-center justify-center">
                <Globe className="w-5 h-5" />
              </div>
              <h2 className="text-xl font-bold text-[#e6eef8]">3. Third-Party CDNs & Resources</h2>
            </div>
            <p className="text-sm md:text-base text-[#9fb0c8] leading-relaxed mb-3">
              To deliver high performance and WebAssembly runtimes, static assets are delivered via trusted public CDNs:
            </p>
            <ul className="space-y-2 text-sm md:text-base text-[#9fb0c8] list-disc list-inside">
              <li><strong className="text-white">Google Fonts:</strong> Web fonts (Outfit, JetBrains Mono, Inter) for clean typography.</li>
              <li><strong className="text-white">Pyodide / WASM Packages:</strong> Official pre-compiled WebAssembly binaries and pure Python wheels via CDN or PyPI/micropip.</li>
            </ul>
            <p className="text-xs text-[#9fb0c8] mt-3">
              These external content delivery networks operate under their standard caching and privacy guidelines.
            </p>
          </div>

          {/* Section 4 */}
          <div className="rounded-2xl bg-white/[0.06] backdrop-blur-xl border border-white/10 p-6 md:p-8 shadow-2xl transition-all hover:border-[#7c5cff]/30">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-[#f59e0b]/20 text-[#fcd34d] flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
              <h2 className="text-xl font-bold text-[#e6eef8]">4. Children's Privacy</h2>
            </div>
            <p className="text-sm md:text-base text-[#9fb0c8] leading-relaxed">
              NBonline is a developer coding environment and educational sandbox. We do not knowingly solicit or harvest personal identifiable information from anyone, including children under 13.
            </p>
          </div>

          {/* Section 5 & 6 */}
          <div className="grid md:grid-cols-2 gap-6">
            <div className="rounded-2xl bg-white/[0.06] backdrop-blur-xl border border-white/10 p-6 shadow-2xl">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-8 h-8 rounded-lg bg-[#ec4899]/20 text-[#f472b6] flex items-center justify-center">
                  <Clock className="w-4 h-4" />
                </div>
                <h3 className="text-lg font-bold text-[#e6eef8]">5. Policy Updates</h3>
              </div>
              <p className="text-sm text-[#9fb0c8] leading-relaxed">
                As new browser features or WebAssembly engines are introduced, we may update this document. Any revisions will always be published directly here with a transparent changelog date.
              </p>
            </div>

            <div className="rounded-2xl bg-white/[0.06] backdrop-blur-xl border border-white/10 p-6 shadow-2xl">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-8 h-8 rounded-lg bg-[#8b5cf6]/20 text-[#c4b5fd] flex items-center justify-center">
                  <Mail className="w-4 h-4" />
                </div>
                <h3 className="text-lg font-bold text-[#e6eef8]">6. Contact & Support</h3>
              </div>
              <p className="text-sm text-[#9fb0c8] leading-relaxed">
                For questions regarding data security, bug reports, or feature proposals, reach us at <strong className="text-emerald-400">hello.nbonline@outlook.com</strong> (Support) or <strong className="text-cyan-400">legal.nbonline@outlook.com</strong> (Legal & DMCA).
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-12 pt-8 border-t border-white/10 text-center flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-[#9fb0c8]">
          <div>© 2026 NBonline Studios. All rights reserved.</div>
          <div className="flex items-center gap-6">
            <button
              onClick={() => onNavigate('terms', 'morph')}
              className="hover:text-white underline underline-offset-4 transition-colors"
            >
              Terms of Service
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
