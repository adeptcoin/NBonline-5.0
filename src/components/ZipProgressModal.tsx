import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Archive,
  CheckCircle2,
  AlertCircle,
  Loader2,
  FileCode,
  Download,
  X,
  Layers,
} from 'lucide-react';

export type ZipStage = 'preparing' | 'compressing' | 'ready' | 'error';

export interface ZipProgressModalProps {
  isOpen: boolean;
  title: string;
  stage: ZipStage;
  percent: number; // 0 - 100
  currentFile?: string;
  totalFiles?: number;
  processedFiles?: number;
  downloadFileName?: string;
  errorMessage?: string | null;
  onClose: () => void;
}

export const ZipProgressModal: React.FC<ZipProgressModalProps> = ({
  isOpen,
  title,
  stage,
  percent,
  currentFile,
  totalFiles,
  processedFiles,
  downloadFileName,
  errorMessage,
  onClose,
}) => {
  if (!isOpen) return null;

  const clampedPercent = Math.min(100, Math.max(0, Math.round(percent)));

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 10 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="relative w-full max-w-md bg-[#1e1e1e] border border-[#383838] rounded-2xl shadow-2xl overflow-hidden text-gray-100"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-[#2b2b2b] bg-[#252526]">
            <div className="flex items-center gap-3">
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                  stage === 'ready'
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                    : stage === 'error'
                    ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                    : 'bg-sky-500/20 text-sky-400 border border-sky-500/30'
                }`}
              >
                {stage === 'ready' ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                ) : stage === 'error' ? (
                  <AlertCircle className="w-5 h-5 text-rose-400" />
                ) : (
                  <Archive className="w-5 h-5 text-sky-400 animate-pulse" />
                )}
              </div>
              <div>
                <h3 className="text-sm font-semibold text-white leading-tight">
                  {title}
                </h3>
                <p className="text-xs text-gray-400">
                  {stage === 'preparing' && 'Gathering & preparing files...'}
                  {stage === 'compressing' && 'Compressing into ZIP archive...'}
                  {stage === 'ready' && 'Compression complete & ready!'}
                  {stage === 'error' && 'Compression encountered an issue'}
                </p>
              </div>
            </div>

            {(stage === 'ready' || stage === 'error') && (
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-[#333333] transition-colors cursor-pointer"
                title="Close"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Body */}
          <div className="p-5 space-y-4">
            {/* Step Indicators */}
            <div className="grid grid-cols-3 gap-2">
              <div
                className={`px-2.5 py-1.5 rounded-lg border text-center transition-all ${
                  stage === 'preparing'
                    ? 'border-sky-500/40 bg-sky-500/10 text-sky-300 font-medium'
                    : stage === 'compressing' || stage === 'ready'
                    ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                    : 'border-[#2d2d2d] bg-[#161616] text-gray-500'
                }`}
              >
                <div className="text-[10px] uppercase tracking-wider font-mono">Step 1</div>
                <div className="text-xs font-semibold mt-0.5 truncate">Prepare</div>
              </div>

              <div
                className={`px-2.5 py-1.5 rounded-lg border text-center transition-all ${
                  stage === 'compressing'
                    ? 'border-sky-500/40 bg-sky-500/10 text-sky-300 font-medium'
                    : stage === 'ready'
                    ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                    : 'border-[#2d2d2d] bg-[#161616] text-gray-500'
                }`}
              >
                <div className="text-[10px] uppercase tracking-wider font-mono">Step 2</div>
                <div className="text-xs font-semibold mt-0.5 truncate">Compress</div>
              </div>

              <div
                className={`px-2.5 py-1.5 rounded-lg border text-center transition-all ${
                  stage === 'ready'
                    ? 'border-emerald-500/50 bg-emerald-500/20 text-emerald-300 font-semibold shadow-xs'
                    : 'border-[#2d2d2d] bg-[#161616] text-gray-500'
                }`}
              >
                <div className="text-[10px] uppercase tracking-wider font-mono">Step 3</div>
                <div className="text-xs font-semibold mt-0.5 truncate">Download</div>
              </div>
            </div>

            {/* Error banner */}
            {stage === 'error' && errorMessage && (
              <div className="p-3 bg-rose-500/15 border border-rose-500/30 rounded-xl text-rose-300 text-xs flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <div className="font-semibold">Compression Failed</div>
                  <div className="text-rose-200/90 leading-relaxed">{errorMessage}</div>
                </div>
              </div>
            )}

            {/* Progress Bar & Numerical Readout */}
            {stage !== 'error' && (
              <div className="space-y-2 bg-[#171717] p-3.5 rounded-xl border border-[#2b2b2b]">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-300 font-medium flex items-center gap-1.5">
                    {stage === 'preparing' && (
                      <>
                        <Loader2 className="w-3.5 h-3.5 text-sky-400 animate-spin" />
                        <span>Rendering &amp; organizing files...</span>
                      </>
                    )}
                    {stage === 'compressing' && (
                      <>
                        <Layers className="w-3.5 h-3.5 text-sky-400 animate-bounce" />
                        <span>DEFLATE compression in progress...</span>
                      </>
                    )}
                    {stage === 'ready' && (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-emerald-300 font-semibold">ZIP file ready for download!</span>
                      </>
                    )}
                  </span>
                  <span
                    className={`font-mono font-bold text-xs ${
                      stage === 'ready' ? 'text-emerald-400' : 'text-sky-400'
                    }`}
                  >
                    {clampedPercent}%
                  </span>
                </div>

                {/* Visual Track */}
                <div className="h-2.5 w-full bg-[#272727] rounded-full overflow-hidden p-0.5 border border-[#333333]">
                  <motion.div
                    className={`h-full rounded-full ${
                      stage === 'ready'
                        ? 'bg-gradient-to-r from-emerald-500 to-teal-400'
                        : 'bg-gradient-to-r from-sky-500 via-indigo-500 to-cyan-400'
                    }`}
                    style={{ width: `${clampedPercent}%` }}
                    initial={{ width: 0 }}
                    animate={{ width: `${clampedPercent}%` }}
                    transition={{ ease: 'easeOut', duration: 0.15 }}
                  />
                </div>

                {/* Current file / detail subtext */}
                <div className="flex items-center justify-between text-[11px] text-gray-400 pt-1">
                  <span className="truncate max-w-[240px] font-mono flex items-center gap-1">
                    {currentFile ? (
                      <>
                        <FileCode className="w-3 h-3 text-gray-500 shrink-0" />
                        <span className="text-gray-300 truncate">{currentFile}</span>
                      </>
                    ) : (
                      <span>Packaging workspace data</span>
                    )}
                  </span>
                  {totalFiles !== undefined && (
                    <span className="text-gray-500 font-mono shrink-0 ml-2">
                      {processedFiles !== undefined ? `${processedFiles}/` : ''}
                      {totalFiles} {totalFiles === 1 ? 'file' : 'files'}
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* Ready State Details */}
            {stage === 'ready' && (
              <motion.div
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl space-y-1.5 text-xs"
              >
                <div className="flex items-center gap-2 text-emerald-300 font-medium">
                  <Download className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Download triggered automatically!</span>
                </div>
                {downloadFileName && (
                  <div className="font-mono text-[11px] text-emerald-200/80 truncate pl-6">
                    File: <span className="text-white font-semibold">{downloadFileName}</span>
                  </div>
                )}
                <div className="text-[11px] text-gray-400 pl-6">
                  Check your browser downloads folder. You can close this dialog at any time.
                </div>
              </motion.div>
            )}
          </div>

          {/* Footer Actions */}
          <div className="px-5 py-3.5 border-t border-[#2b2b2b] bg-[#252526] flex items-center justify-end gap-2.5">
            {stage === 'ready' ? (
              <button
                onClick={onClose}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 active:scale-98 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all shadow-md cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Done</span>
              </button>
            ) : stage === 'error' ? (
              <button
                onClick={onClose}
                className="px-4 py-2 bg-[#333333] hover:bg-[#444444] text-white rounded-lg text-xs font-medium transition-colors cursor-pointer"
              >
                Close
              </button>
            ) : (
              <button
                disabled
                className="px-4 py-2 bg-[#2d2d2d] text-gray-400 rounded-lg text-xs font-medium flex items-center gap-2 cursor-wait opacity-80"
              >
                <Loader2 className="w-3.5 h-3.5 animate-spin text-sky-400" />
                <span>Processing archive...</span>
              </button>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
