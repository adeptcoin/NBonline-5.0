import React from 'react';
import { motion } from 'motion/react';
import { ShieldAlert, Database, Check, Cpu } from 'lucide-react';

interface StorageConsentBannerProps {
  onAgree: () => void;
}

export const StorageConsentBanner: React.FC<StorageConsentBannerProps> = ({ onAgree }) => {
  return (
    <div className="fixed inset-0 z-[9999] bg-[#030712]/95 backdrop-blur-md flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className="w-full max-w-xl bg-[#09111e] border border-emerald-500/30 rounded-2xl p-6 sm:p-8 shadow-[0_0_50px_rgba(16,185,129,0.15)] flex flex-col space-y-6 relative overflow-hidden"
      >
        {/* Background glow lines */}
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 via-cyan-500 to-blue-500" />
        
        <div className="flex items-start gap-4">
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-400 shrink-0">
            <ShieldAlert className="w-8 h-8 animate-pulse" />
          </div>
          <div className="space-y-2">
            <h2 className="text-xl font-extrabold text-white font-sans tracking-tight">
              Storage &amp; Asset Agreement
            </h2>
            <p className="text-emerald-400 font-mono text-[10px] uppercase tracking-wider">
              NBonline 5.0 Compliance Notice
            </p>
          </div>
        </div>

        <div className="space-y-4 text-xs sm:text-sm text-slate-300 leading-relaxed">
          <p>
            By using this website, you explicitly agree and consent to store core session state, computational binaries, and files on your local device for functionality and offline performance.
          </p>
          <div className="p-3 bg-[#040811] rounded-xl border border-slate-800 space-y-2.5">
            <div className="flex items-center gap-2 text-red-400 font-semibold text-xs">
              <Database className="w-4 h-4 shrink-0" />
              <span>Core Offline Storage Guarded</span>
            </div>
            <p className="text-slate-400 text-[11px] leading-relaxed">
              Virtual filesystems (<strong>IndexedDB</strong>) and open-source computational WebAssembly engines (<strong>Pyodide &amp; Monaco</strong>) are locked and will not function until you press "Agree".
            </p>
          </div>

          <div className="p-3 bg-[#040811] rounded-xl border border-slate-800 space-y-2.5">
            <div className="flex items-center gap-2 text-slate-300 font-semibold text-xs">
              <Cpu className="w-4 h-4 shrink-0" />
              <span>Warranty Disclaimer</span>
            </div>
            <p className="text-[#a0a0a0] text-[11px] leading-relaxed font-mono">
              THIS PROPRIETARY SOFTWARE IS PROVIDED "AS IS" WITH ABSOLUTELY NO WARRANTY OF ANY KIND, EXPRESS OR IMPLIED. THE SYSTEM IS WHOLLY RUN ON YOUR LOCAL HARDWARE AS AN ISOLATED WORKSPACE.
            </p>
          </div>
        </div>

        <div className="pt-2">
          <button
            id="btn-agree-storage-consent"
            onClick={onAgree}
            className="w-full bg-emerald-500 text-black hover:bg-emerald-400 font-bold px-5 py-3 rounded-xl transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer text-sm shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:shadow-[0_0_35px_rgba(16,185,129,0.5)]"
          >
            <Check className="w-4 h-4 stroke-[3px]" />
            Agree &amp; Unlock Permanently
          </button>
        </div>
      </motion.div>
    </div>
  );
};
