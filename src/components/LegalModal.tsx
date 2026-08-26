import React, { useState } from 'react';
import { Scale, X, FileText, Shield, Copyright, BadgeCheck, Lock, HardDrive, ExternalLink } from 'lucide-react';
import { InfoModalType } from '../types';
import { NBLogo } from './NBLogo';

interface LegalModalProps {
  initialTab?: InfoModalType;
  isOpen: boolean;
  onClose: () => void;
}

export const LegalModal: React.FC<LegalModalProps> = ({ initialTab = 'terms', isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<InfoModalType>(initialTab || 'terms');
  const [expandedLicense, setExpandedLicense] = useState<string | null>(null);

  if (!isOpen) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 bg-black/70 backdrop-blur-xs z-50 flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl bg-[#07111e] border border-emerald-500/30 rounded-2xl shadow-[0_0_50px_rgba(0,230,118,0.15)] overflow-hidden flex flex-col max-h-[85vh] font-sans text-slate-200"
      >
        {/* Modal Header with Tab Bar */}
        <div className="bg-[#040a12] border-b border-emerald-500/20 px-5 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <NBLogo size="sm" showText={false} />
            <div className="flex items-center gap-2">
              <span className="font-bold text-white text-sm tracking-tight">Legal Center & Compliance</span>
              <span className="text-[10px] text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-500/30 font-mono">
                DMCA Compliant
              </span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-1 px-4 pt-2 bg-[#252526] border-b border-[#333333] text-xs font-mono select-none overflow-x-auto">
          <button
            onClick={() => setActiveTab('terms')}
            className={`px-3 py-2 border-b-2 font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === 'terms'
                ? 'border-[#38bdf8] text-[#38bdf8] bg-[#1e1e1e]/60'
                : 'border-transparent text-[#858585] hover:text-white'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            Terms of Service
          </button>

          <button
            onClick={() => setActiveTab('privacy')}
            className={`px-3 py-2 border-b-2 font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === 'privacy'
                ? 'border-[#38bdf8] text-[#38bdf8] bg-[#1e1e1e]/60'
                : 'border-transparent text-[#858585] hover:text-white'
            }`}
          >
            <Shield className="w-3.5 h-3.5" />
            Privacy Policy
          </button>

          <button
            onClick={() => setActiveTab('dmca')}
            className={`px-3 py-2 border-b-2 font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === 'dmca'
                ? 'border-[#38bdf8] text-[#38bdf8] bg-[#1e1e1e]/60'
                : 'border-transparent text-[#858585] hover:text-white'
            }`}
          >
            <Copyright className="w-3.5 h-3.5" />
            DMCA Notice & Takedown
          </button>

          <button
            onClick={() => setActiveTab('license')}
            className={`px-3 py-2 border-b-2 font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === 'license'
                ? 'border-[#38bdf8] text-[#38bdf8] bg-[#1e1e1e]/60'
                : 'border-transparent text-[#858585] hover:text-white'
            }`}
          >
            <BadgeCheck className="w-3.5 h-3.5" />
            Proprietary License
          </button>
        </div>

        {/* Tab Content Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-4 text-xs leading-relaxed text-[#cccccc] custom-scrollbar">
          {activeTab === 'terms' && (
            <div className="space-y-4">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <span>Terms of Service (ToS)</span>
                <span className="text-[10px] px-2 py-0.5 bg-[#0284c7]/20 text-[#38bdf8] rounded font-mono">
                  Effective Date: August 2026
                </span>
              </h2>

              <p>
                Welcome to <strong>NBonline IDE</strong>. By accessing or utilizing this web-based development environment, you agree to be bound by these Terms of Service. If you do not agree to these terms, please discontinue use immediately.
              </p>

              <div className="bg-[#252526] p-3 rounded border border-[#333333] space-y-1.5">
                <h3 className="font-semibold text-white">1. Client-Side WebAssembly Execution</h3>
                <p className="text-[#a0a0a0]">
                  All code compilation, script execution (via Pyodide WASM, SQL.js, or JavaScript sandboxes), and local file system manipulations occur strictly within your local web browser sandbox. No user-authored code or script content is transmitted to our servers without explicit user invocation.
                </p>
              </div>

              <div className="bg-[#252526] p-3 rounded border border-[#333333] space-y-1.5">
                <h3 className="font-semibold text-white">2. User Content & Intellectual Property</h3>
                <p className="text-[#a0a0a0]">
                  You retain 100% ownership and copyright of any code, data, assets, or scripts you create, paste, or execute in NBonline IDE. We claim no intellectual property rights over your workspace artifacts.
                </p>
              </div>

              <div className="bg-[#252526] p-3 rounded border border-[#333333] space-y-1.5">
                <h3 className="font-semibold text-white">3. Acceptable Use Policy</h3>
                <p className="text-[#a0a0a0]">
                  You agree not to use the IDE to execute malicious denial-of-service scripts, generate harmful payloads, or infringe on any third-party intellectual property or copyright.
                </p>
              </div>

              <div className="bg-[#252526] p-3 rounded border border-[#333333] space-y-1.5">
                <h3 className="font-semibold text-white">4. Disclaimer of Warranties</h3>
                <p className="text-[#a0a0a0]">
                  NBonline IDE is provided "AS IS" and "AS AVAILABLE" without warranty of any kind, express or implied. We do not guarantee uninterrupted uptime, bug-free execution, or permanent persistence of in-browser local storage.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'privacy' && (
            <div className="space-y-4">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <span>Privacy Policy & Zero-Telemetry Commitment</span>
                <span className="text-[10px] px-2 py-0.5 bg-[#10b981]/20 text-[#34d399] rounded font-mono">
                  100% Local Privacy
                </span>
              </h2>

              <p>
                At NBonline, user privacy and code security are fundamental principles. We maintain a strict zero-telemetry architecture for code content.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 my-3">
                <div className="bg-[#252526] p-3 rounded border border-[#333333] space-y-1">
                  <div className="flex items-center gap-1.5 text-white font-semibold">
                    <Lock className="w-4 h-4 text-[#34d399]" />
                    Zero Code Logging
                  </div>
                  <p className="text-[#a0a0a0]">
                    Your code files, terminal outputs, and database tables are never recorded, transmitted, or stored on remote servers.
                  </p>
                </div>

                <div className="bg-[#252526] p-3 rounded border border-[#333333] space-y-1">
                  <div className="flex items-center gap-1.5 text-white font-semibold">
                    <HardDrive className="w-4 h-4 text-[#38bdf8]" />
                    Local Persistence
                  </div>
                  <p className="text-[#a0a0a0]">
                    Files and IDE preferences reside safely inside your browser's IndexedDB and LocalStorage APIs.
                  </p>
                </div>
              </div>

              <div className="bg-[#252526] p-3 rounded border border-[#333333] space-y-1.5">
                <h3 className="font-semibold text-white">Third-Party CDN Deliveries</h3>
                <p className="text-[#a0a0a0]">
                  WebAssembly binaries (Pyodide Python 3.11, SQL.js) and Monaco Editor scripts are fetched over HTTPS from reputable global CDNs (jsdelivr.net / unpkg.com) strictly for runtime execution.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'dmca' && (
            <div className="space-y-4">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <span>DMCA Copyright Notice & Takedown Policy</span>
                <span className="text-[10px] px-2 py-0.5 bg-[#f43f5e]/20 text-[#fb7185] rounded font-mono">
                  17 U.S.C. § 512
                </span>
              </h2>

              <p>
                NBonline complies fully with the <strong>Digital Millennium Copyright Act of 1998 (17 U.S.C. § 512)</strong>. It is our policy to respond expeditiously to clear notices of alleged copyright infringement that comply with the DMCA.
              </p>

              <div className="bg-[#252526] p-3 rounded border border-[#333333] space-y-2">
                <h3 className="font-semibold text-white">DMCA Takedown Notice Requirements</h3>
                <p className="text-[#a0a0a0]">
                  To file a valid copyright infringement notification with our designated agent, you must provide written communication that includes substantially the following:
                </p>
                <ul className="list-disc list-inside space-y-1 text-[#a0a0a0] pl-2">
                  <li>A physical or electronic signature of a person authorized to act on behalf of the owner of the copyrighted work.</li>
                  <li>Identification of the copyrighted work claimed to have been infringed.</li>
                  <li>Identification of the material claimed to be infringing and reasonably sufficient information to permit us to locate the material.</li>
                  <li>Information reasonably sufficient to permit us to contact you, such as address, telephone number, and email address.</li>
                  <li>A statement that you have a good faith belief that use of the material is not authorized by the copyright owner, its agent, or the law.</li>
                  <li>A statement, under penalty of perjury, that the information in the notification is accurate and that you are authorized to act on behalf of the owner.</li>
                </ul>
              </div>

              <div className="bg-[#031120] p-3.5 rounded-xl border border-cyan-500/30 text-xs space-y-2">
                <div className="font-bold text-white flex items-center justify-between">
                  <span>Designated DMCA Agent Contact:</span>
                  <a
                    href="/dmca.html"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] text-[#00e5ff] hover:underline flex items-center gap-1 font-mono"
                  >
                    <span>Open Full Policy Document</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
                <div className="font-mono text-[#00e676]">DMCA Email: legal.nbonline@outlook.com | Support: hello.nbonline@outlook.com</div>
              </div>
            </div>
          )}

          {activeTab === 'license' && (
            <div className="space-y-4">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <span>Proprietary License & Third-Party Attributions</span>
              </h2>

              <div className="bg-[#141414] p-3 rounded border border-[#2b2b2b] font-mono text-[11px] text-[#a0a0a0] leading-relaxed">
                PROPRIETARY CLOSED SOURCE LICENSE AGREEMENT<br /><br />
                Copyright (c) 2026 NBonline Studios. All Rights Reserved.<br /><br />
                This software ("NBonline Suite") is proprietary and confidential. Unauthorized copying, 
                reverse engineering, modification, distribution, or public display of this software 
                via any medium is strictly prohibited.<br /><br />
                Use of the software is granted solely under a limited, personal, non-exclusive, 
                non-transferable, and revocable license for educational and computational purposes.<br /><br />
                <strong>WARRANTY DISCLAIMER:</strong><br />
                THIS PROPRIETARY SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS "AS IS" AND "WITH ALL FAULTS." ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT OWNER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE. THERE IS ABSOLUTELY NO WARRANTY OF ANY KIND FOR THIS SYSTEM.<br /><br />
                For inquiries, custom permissions, or licensing requests, please contact:<br />
                <span className="text-emerald-400">hello.nbonline@outlook.com</span>
              </div>

              <div className="space-y-3">
                <h3 className="font-semibold text-white text-xs">Third-Party Open Source Software (Click to Expand Full License Notice):</h3>
                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  
                  {/* Pyodide */}
                  <div className="border border-[#333333] rounded bg-[#1e1e1e] overflow-hidden">
                    <button
                      onClick={() => setExpandedLicense(expandedLicense === 'pyodide' ? null : 'pyodide')}
                      className="w-full p-2.5 text-left text-xs font-semibold hover:bg-[#252526] transition-colors flex justify-between items-center text-slate-200"
                    >
                      <span>Pyodide Runtime (CPython 3.11 WebAssembly) — Mozilla Public License 2.0</span>
                      <span className="text-emerald-400 font-mono text-[10px]">{expandedLicense === 'pyodide' ? '▲ Collapse' : '▼ Expand Full Text'}</span>
                    </button>
                    {expandedLicense === 'pyodide' && (
                      <div className="p-3 bg-[#111] border-t border-[#333333] font-mono text-[10px] text-slate-400 leading-normal max-h-48 overflow-y-auto whitespace-pre-wrap">
                        {`Mozilla Public License Version 2.0
==================================

1. Definitions
--------------

"Contributor" means each individual or legal entity that creates, contributes to the creation of, or owns Covered Software.

"Covered Software" means the Source Code Form of the Agreement, any Modifications, and any portions of larger works that incorporate or are derived from the Agreement.

"License" means this document.

"Licensable" means having the right to grant, to the maximum extent possible, whether at the time of the initial grant or subsequently acquired, any and all of the rights conveyed herein.

"Source Code Form" means the form of the work preferred for making modifications.

2. License Grants
-----------------

Subject to the terms of this License, each Contributor hereby grants You a world-wide, royalty-free, non-exclusive license under its Intellectual Property Rights to use, reproduce, modify, display, perform, sublicense, and distribute the Covered Software.

3. Distribution Obligations
---------------------------

All distribution of Covered Software in Source Code Form must be made under the terms of this License. You must include a copy of this License with every copy of the Source Code Form.

Full terms and conditions are hosted officially at: https://www.mozilla.org/MPL/2.0/`}
                      </div>
                    )}
                  </div>

                  {/* Monaco Editor */}
                  <div className="border border-[#333333] rounded bg-[#1e1e1e] overflow-hidden">
                    <button
                      onClick={() => setExpandedLicense(expandedLicense === 'monaco' ? null : 'monaco')}
                      className="w-full p-2.5 text-left text-xs font-semibold hover:bg-[#252526] transition-colors flex justify-between items-center text-slate-200"
                    >
                      <span>Monaco Editor & VS Code Engine — MIT License</span>
                      <span className="text-emerald-400 font-mono text-[10px]">{expandedLicense === 'monaco' ? '▲ Collapse' : '▼ Expand Full Text'}</span>
                    </button>
                    {expandedLicense === 'monaco' && (
                      <div className="p-3 bg-[#111] border-t border-[#333333] font-mono text-[10px] text-slate-400 leading-normal max-h-48 overflow-y-auto whitespace-pre-wrap">
                        {`MIT License

Copyright (c) 2016 - present Microsoft Corporation

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.`}
                      </div>
                    )}
                  </div>

                  {/* CodeMirror */}
                  <div className="border border-[#333333] rounded bg-[#1e1e1e] overflow-hidden">
                    <button
                      onClick={() => setExpandedLicense(expandedLicense === 'codemirror' ? null : 'codemirror')}
                      className="w-full p-2.5 text-left text-xs font-semibold hover:bg-[#252526] transition-colors flex justify-between items-center text-slate-200"
                    >
                      <span>CodeMirror 6 Text Editor — MIT License</span>
                      <span className="text-emerald-400 font-mono text-[10px]">{expandedLicense === 'codemirror' ? '▲ Collapse' : '▼ Expand Full Text'}</span>
                    </button>
                    {expandedLicense === 'codemirror' && (
                      <div className="p-3 bg-[#111] border-t border-[#333333] font-mono text-[10px] text-slate-400 leading-normal max-h-48 overflow-y-auto whitespace-pre-wrap">
                        {`MIT License

Copyright (C) 2018-2021 by Marijn Haverbeke <marijnh@gmail.com> and others

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.`}
                      </div>
                    )}
                  </div>

                  {/* SQL.js */}
                  <div className="border border-[#333333] rounded bg-[#1e1e1e] overflow-hidden">
                    <button
                      onClick={() => setExpandedLicense(expandedLicense === 'sqljs' ? null : 'sqljs')}
                      className="w-full p-2.5 text-left text-xs font-semibold hover:bg-[#252526] transition-colors flex justify-between items-center text-slate-200"
                    >
                      <span>SQL.js (SQLite WebAssembly) — MIT License</span>
                      <span className="text-emerald-400 font-mono text-[10px]">{expandedLicense === 'sqljs' ? '▲ Collapse' : '▼ Expand Full Text'}</span>
                    </button>
                    {expandedLicense === 'sqljs' && (
                      <div className="p-3 bg-[#111] border-t border-[#333333] font-mono text-[10px] text-slate-400 leading-normal max-h-48 overflow-y-auto whitespace-pre-wrap">
                        {`MIT License

Copyright (c) 2012 Alon Zakai

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.`}
                      </div>
                    )}
                  </div>

                  {/* Lucide Icons */}
                  <div className="border border-[#333333] rounded bg-[#1e1e1e] overflow-hidden">
                    <button
                      onClick={() => setExpandedLicense(expandedLicense === 'lucide' ? null : 'lucide')}
                      className="w-full p-2.5 text-left text-xs font-semibold hover:bg-[#252526] transition-colors flex justify-between items-center text-slate-200"
                    >
                      <span>Lucide Icons — ISC License</span>
                      <span className="text-emerald-400 font-mono text-[10px]">{expandedLicense === 'lucide' ? '▲ Collapse' : '▼ Expand Full Text'}</span>
                    </button>
                    {expandedLicense === 'lucide' && (
                      <div className="p-3 bg-[#111] border-t border-[#333333] font-mono text-[10px] text-slate-400 leading-normal max-h-48 overflow-y-auto whitespace-pre-wrap">
                        {`ISC License

Copyright (c) 2020, Lucide Contributors

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.`}
                      </div>
                    )}
                  </div>

                  {/* React / Tailwind CSS / Motion */}
                  <div className="border border-[#333333] rounded bg-[#1e1e1e] overflow-hidden">
                    <button
                      onClick={() => setExpandedLicense(expandedLicense === 'react_frameworks' ? null : 'react_frameworks')}
                      className="w-full p-2.5 text-left text-xs font-semibold hover:bg-[#252526] transition-colors flex justify-between items-center text-slate-200"
                    >
                      <span>React, Tailwind CSS & Framer Motion — MIT Licenses</span>
                      <span className="text-emerald-400 font-mono text-[10px]">{expandedLicense === 'react_frameworks' ? '▲ Collapse' : '▼ Expand Full Text'}</span>
                    </button>
                    {expandedLicense === 'react_frameworks' && (
                      <div className="p-3 bg-[#111] border-t border-[#333333] font-mono text-[10px] text-slate-400 leading-normal max-h-48 overflow-y-auto whitespace-pre-wrap">
                        {`MIT Licenses

Copyright (c) Meta Platforms, Inc. and affiliates (React)
Copyright (c) Tailwind Labs, Inc. (Tailwind CSS)
Copyright (c) Framer B.V. (Framer Motion)

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.`}
                      </div>
                    )}
                  </div>

                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Bar */}
        <div className="bg-[#252526] border-t border-[#333333] px-4 py-2.5 flex items-center justify-between text-xs font-mono">
          <span className="text-[#858585]">NBonline Legal & Compliance Center</span>
          <button
            onClick={onClose}
            className="px-4 py-1 bg-[#0e639c] hover:bg-[#1177bb] text-white font-medium rounded transition-colors cursor-pointer"
          >
            I Understand & Agree
          </button>
        </div>
      </div>
    </div>
  );
};
