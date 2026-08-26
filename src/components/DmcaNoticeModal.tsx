import React, { useState } from 'react';
import { Copyright, X, Check, Copy, Send, ShieldAlert, FileText, ExternalLink } from 'lucide-react';
import { NBLogo } from './NBLogo';

interface DmcaNoticeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DmcaNoticeModal: React.FC<DmcaNoticeModalProps> = ({ isOpen, onClose }) => {
  const [copied, setCopied] = useState(false);
  const [activeSubTab, setActiveSubTab] = useState<'policy' | 'generator' | 'counter'>('policy');

  // Interactive Form State for DMCA Claim Generator
  const [ownerName, setOwnerName] = useState('');
  const [ownerEmail, setOwnerEmail] = useState('');
  const [workDescription, setWorkDescription] = useState('');
  const [infringingUrl, setInfringingUrl] = useState('');

  if (!isOpen) return null;

  const generatedNoticeText = `DMCA TAKEDOWN NOTICE
To: Designated Copyright Agent, NBonline Studios (legal.nbonline@outlook.com)
Date: ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}

I, the undersigned, am contacting you to report alleged copyright infringement under 17 U.S.C. § 512.

1. Copyright Owner / Authorized Agent: ${ownerName || '[Your Name / Company Name]'}
2. Email Address: ${ownerEmail || '[Your Contact Email]'}
3. Description of Copyrighted Work: ${workDescription || '[Detailed description of the original copyrighted work/code]'}
4. Location of Allegedly Infringing Content: ${infringingUrl || '[URL or cell/notebook path inside NBonline]'}

STATEMENTS OF GOOD FAITH AND PERJURY:
- I have a good faith belief that use of the material in the manner complained of is not authorized by the copyright owner, its agent, or the law.
- The information in this notification is accurate, and under penalty of perjury, I am authorized to act on behalf of the owner of an exclusive right that is allegedly infringed.

Digital Signature: /s/ ${ownerName || '[Your Full Legal Name]'}`;

  const handleCopyNotice = () => {
    navigator.clipboard.writeText(generatedNoticeText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-3 sm:p-5"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl bg-[#07111e] border border-emerald-500/30 rounded-2xl shadow-[0_0_50px_rgba(0,230,118,0.15)] overflow-hidden flex flex-col max-h-[90vh] text-slate-200 font-sans"
      >
        {/* Header */}
        <div className="bg-[#040a12] border-b border-emerald-500/20 px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <NBLogo size="sm" showText={false} />
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold text-white tracking-tight flex items-center gap-1.5">
                  <Copyright className="w-4 h-4 text-[#00e676]" />
                  <span>DMCA Copyright Notice & Takedown Policy</span>
                </h2>
                <span className="text-[10px] px-2 py-0.5 bg-rose-500/20 text-rose-300 border border-rose-500/30 rounded-full font-mono font-semibold">
                  17 U.S.C. § 512
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Official NBonline Intellectual Property Compliance & Copyright Policy
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
            title="Close Notice"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Sub-Nav Bar */}
        <div className="flex items-center gap-2 px-5 py-2.5 bg-[#081525] border-b border-white/5 text-xs font-mono">
          <button
            onClick={() => setActiveSubTab('policy')}
            className={`px-3 py-1.5 rounded-lg font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
              activeSubTab === 'policy'
                ? 'bg-[#00e676]/20 text-[#00e676] border border-[#00e676]/40 shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            Policy Statement
          </button>

          <button
            onClick={() => setActiveSubTab('generator')}
            className={`px-3 py-1.5 rounded-lg font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
              activeSubTab === 'generator'
                ? 'bg-[#00e676]/20 text-[#00e676] border border-[#00e676]/40 shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            Interactive Claim Generator
          </button>

          <button
            onClick={() => setActiveSubTab('counter')}
            className={`px-3 py-1.5 rounded-lg font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
              activeSubTab === 'counter'
                ? 'bg-[#00e676]/20 text-[#00e676] border border-[#00e676]/40 shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Send className="w-3.5 h-3.5" />
            Counter-Notice
          </button>
        </div>

        {/* Body Content */}
        <div className="p-6 overflow-y-auto flex-1 space-y-4 text-xs leading-relaxed text-slate-300 custom-scrollbar">
          {activeSubTab === 'policy' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-[#040b14] border border-emerald-500/20 space-y-2">
                <h3 className="font-bold text-white text-sm flex items-center gap-2">
                  <span>1. General Copyright Policy</span>
                  <span className="text-[10px] text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-500/30">
                    Expeditious Takedown
                  </span>
                </h3>
                <p className="text-slate-300">
                  NBonline Studio complies fully with the Title II of the Digital Millennium Copyright Act of 1998 (DMCA). It is our policy to respond promptly to notices of alleged copyright infringement and to terminate repeat infringers.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#081525] border border-slate-800 space-y-2">
                <h3 className="font-semibold text-white">2. Requirements for a Valid DMCA Notice</h3>
                <p className="text-slate-400">
                  To file a notice of infringement with our designated agent, you must provide a written communication that includes:
                </p>
                <ul className="list-disc list-inside space-y-1.5 text-slate-300 pl-1">
                  <li>A physical or electronic signature of the copyright owner or authorized representative.</li>
                  <li>Identification of the copyrighted work claimed to have been infringed.</li>
                  <li>Identification of the material that is claimed to be infringing and location details.</li>
                  <li>Sufficient contact information (Name, Email, Address, Phone Number).</li>
                  <li>A statement of good faith belief that the use of the material is unauthorized.</li>
                  <li>A statement made under penalty of perjury that the notice is accurate and authorized.</li>
                </ul>
              </div>

              <div className="p-4 rounded-xl bg-[#031120] border border-cyan-500/30 space-y-1.5 font-mono">
                <div className="text-[#00e5ff] font-bold">Designated Contact Information:</div>
                <div className="text-white">DMCA Email: legal.nbonline@outlook.com</div>
                <div className="text-emerald-400">Support Email: hello.nbonline@outlook.com</div>
                <div className="text-slate-400">Attn: NBonline Copyright Compliance Office</div>
              </div>
            </div>
          )}

          {activeSubTab === 'generator' && (
            <div className="space-y-4">
              <p className="text-slate-300">
                Fill in the details below to generate a standardized DMCA Takedown Notice formatted for submission to our legal office:
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1 font-mono">Copyright Owner / Agent Name</label>
                  <input
                    type="text"
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    placeholder="e.g. Jane Doe / Acme Software Inc."
                    className="w-full px-3 py-2 rounded-lg bg-[#040a12] border border-slate-700 text-white text-xs focus:border-[#00e676] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-slate-400 mb-1 font-mono">Contact Email</label>
                  <input
                    type="email"
                    value={ownerEmail}
                    onChange={(e) => setOwnerEmail(e.target.value)}
                    placeholder="e.g. copyright@acme.com"
                    className="w-full px-3 py-2 rounded-lg bg-[#040a12] border border-slate-700 text-white text-xs focus:border-[#00e676] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[11px] text-slate-400 mb-1 font-mono">Description of Copyrighted Work</label>
                  <input
                    type="text"
                    value={workDescription}
                    onChange={(e) => setWorkDescription(e.target.value)}
                    placeholder="e.g. Proprietary Python ML algorithm library source code"
                    className="w-full px-3 py-2 rounded-lg bg-[#040a12] border border-slate-700 text-white text-xs focus:border-[#00e676] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[11px] text-slate-400 mb-1 font-mono">Infringing URL / Notebook Cell Path</label>
                  <input
                    type="text"
                    value={infringingUrl}
                    onChange={(e) => setInfringingUrl(e.target.value)}
                    placeholder="e.g. https://nbonline.dev/#notebook/cell-123"
                    className="w-full px-3 py-2 rounded-lg bg-[#040a12] border border-slate-700 text-white text-xs focus:border-[#00e676] focus:outline-none"
                  />
                </div>
              </div>

              {/* Generated Text Box */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] text-[#00e676]">Generated DMCA Notice Draft:</span>
                  <button
                    onClick={handleCopyNotice}
                    className="px-3 py-1 rounded bg-[#00e676]/20 hover:bg-[#00e676]/30 text-[#00e676] font-semibold text-xs flex items-center gap-1.5 cursor-pointer border border-[#00e676]/30"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-[#00e676]" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'Copied to Clipboard!' : 'Copy DMCA Notice'}</span>
                  </button>
                </div>

                <pre className="p-3.5 rounded-xl bg-[#030810] border border-slate-800 text-slate-300 font-mono text-[11px] whitespace-pre-wrap overflow-x-auto max-h-48 leading-relaxed">
                  {generatedNoticeText}
                </pre>
              </div>
            </div>
          )}

          {activeSubTab === 'counter' && (
            <div className="space-y-3">
              <h3 className="font-bold text-white text-sm">17 U.S.C. § 512(g)(3) Counter-Notification</h3>
              <p className="text-slate-300">
                If you believe your content was wrongly removed or disabled as a result of mistake or misidentification, you may submit a Counter-Notification containing:
              </p>
              <ul className="list-disc list-inside space-y-1 text-slate-400 pl-1">
                <li>Your physical or electronic signature.</li>
                <li>Identification of the material that was removed or disabled.</li>
                <li>A statement under penalty of perjury that you have a good faith belief the material was removed by mistake.</li>
                <li>Your name, address, telephone number, and consent to federal jurisdiction.</li>
              </ul>
              <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-200 text-[11px]">
                Upon receipt of a valid counter-notification, we will forward it to the original complaining party. If no court action is filed within 10-14 business days, the material may be restored.
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-[#040a12] border-t border-white/10 px-5 py-3 flex items-center justify-between text-xs font-mono">
          <a
            href="/dmca.html"
            target="_blank"
            rel="noopener noreferrer"
            className="text-cyan-400 hover:text-cyan-300 flex items-center gap-1 text-[11px]"
          >
            <span>Open Standalone HTML Policy</span>
            <ExternalLink className="w-3 h-3" />
          </a>

          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-[#00e676] font-semibold cursor-pointer border border-[#00e676]/30 transition-all"
          >
            Close Policy Window
          </button>
        </div>
      </div>
    </div>
  );
};
