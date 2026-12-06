import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
  X,
  Maximize2,
  Minimize2,
  Eye,
  Sparkles,
  Terminal,
  Code2,
  FileText,
  CheckCircle2,
  Grid,
  FileQuestion,
  Volume2,
  Clock,
  LayoutGrid,
} from 'lucide-react';
import { NotebookCell } from '../types';
import { MarkdownRenderer } from './MarkdownRenderer';
import { AnsiRenderer } from '../lib/ansiParser';

interface PresentationModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  cells: NotebookCell[];
  onRunCell?: (cellId: string) => Promise<void>;
  isKernelBusy?: boolean;
}

export const PresentationModal: React.FC<PresentationModalProps> = ({
  isOpen,
  onClose,
  title,
  cells,
  onRunCell,
  isKernelBusy = false,
}) => {
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [laserPointer, setLaserPointer] = useState(false);
  const [laserPos, setLaserPos] = useState({ x: -100, y: -100 });
  const [hasExecuted, setHasExecuted] = useState<Record<string, boolean>>({});
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);
  const [showGridDrawer, setShowGridDrawer] = useState(false);
  const [showPresenterNotes, setShowPresenterNotes] = useState(false);

  // Slide items
  const slides = cells.filter((c) => c.content && c.content.trim().length > 0);

  // Keyboard navigation
  const nextSlide = useCallback(() => {
    setCurrentSlideIndex((prev) => Math.min(slides.length - 1, prev + 1));
  }, [slides.length]);

  const prevSlide = useCallback(() => {
    setCurrentSlideIndex((prev) => Math.max(0, prev - 1));
  }, []);

  // Auto-Play Slideshow Effect
  useEffect(() => {
    if (!isOpen || !isAutoPlaying) return;
    const interval = setInterval(() => {
      setCurrentSlideIndex((prev) => {
        if (prev >= slides.length - 1) {
          setIsAutoPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 5000);
    return () => clearInterval(interval);
  }, [isOpen, isAutoPlaying, slides.length]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'Space' || e.key === 'PageDown') {
        e.preventDefault();
        nextSlide();
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        prevSlide();
      } else if (e.key === 'Escape') {
        if (isFullscreen) {
          if (document.fullscreenElement) {
            document.exitFullscreen().catch(() => {});
          }
          setIsFullscreen(false);
        } else {
          onClose();
        }
      } else if (e.key === 'l' || e.key === 'L') {
        setLaserPointer((prev) => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, nextSlide, prevSlide, isFullscreen, onClose]);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (laserPointer) {
      setLaserPos({ x: e.clientX, y: e.clientY });
    }
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  if (!isOpen || slides.length === 0) return null;

  const currentCell = slides[currentSlideIndex] || slides[0];

  return (
    <div
      onMouseMove={handleMouseMove}
      className="fixed inset-0 z-[9999] bg-[#050b14] text-white flex flex-col select-none overflow-hidden"
    >
      {/* Top Animated Progress Bar */}
      <div
        className="absolute top-0 left-0 h-1 bg-gradient-to-r from-emerald-400 via-teal-300 to-blue-500 transition-all duration-300 z-50 shadow-[0_0_10px_rgba(0,230,118,0.5)]"
        style={{ width: `${((currentSlideIndex + 1) / slides.length) * 100}%` }}
      />

      {/* Laser Pointer Effect */}
      {laserPointer && (
        <div
          className="fixed w-4 h-4 rounded-full bg-rose-500 pointer-events-none z-[10000] -translate-x-1/2 -translate-y-1/2 shadow-[0_0_15px_#ff0055,0_0_30px_#ff0055]"
          style={{ left: `${laserPos.x}px`, top: `${laserPos.y}px` }}
        />
      )}

      {/* Top Header Bar */}
      <div className="h-14 px-6 border-b border-white/10 flex items-center justify-between bg-[#081322]/80 backdrop-blur-md relative z-40">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-[#00e676]/20 text-[#00e676]">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white tracking-wide flex items-center gap-2">
              {title}
              <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-white/10 text-emerald-300 border border-emerald-500/30">
                Slide {currentSlideIndex + 1} / {slides.length}
              </span>
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Auto-Play Toggle */}
          <button
            onClick={() => setIsAutoPlaying(!isAutoPlaying)}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-mono flex items-center gap-1.5 transition-all cursor-pointer ${
              isAutoPlaying
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-[0_0_10px_rgba(16,185,129,0.2)]'
                : 'bg-white/5 text-gray-300 hover:bg-white/10'
            }`}
            title="Auto-play slideshow (5s interval)"
          >
            {isAutoPlaying ? <Pause className="w-3.5 h-3.5 text-emerald-400" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isAutoPlaying ? 'Playing' : 'Auto-Play'}</span>
          </button>

          {/* Slide Grid Overview Drawer Toggle */}
          <button
            onClick={() => setShowGridDrawer(!showGridDrawer)}
            className={`p-2 rounded-lg text-xs transition-all cursor-pointer ${
              showGridDrawer ? 'bg-blue-500/20 text-blue-300 border border-blue-500/40' : 'bg-white/5 text-gray-300 hover:bg-white/10'
            }`}
            title="All Slides Grid Overview"
          >
            <LayoutGrid className="w-4 h-4" />
          </button>

          {/* Presenter Notes Toggle */}
          <button
            onClick={() => setShowPresenterNotes(!showPresenterNotes)}
            className={`p-2 rounded-lg text-xs transition-all cursor-pointer ${
              showPresenterNotes ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40' : 'bg-white/5 text-gray-300 hover:bg-white/10'
            }`}
            title="Toggle Speaker Notes"
          >
            <FileText className="w-4 h-4" />
          </button>

          {/* Laser Pointer Toggle */}
          <button
            onClick={() => setLaserPointer((p) => !p)}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-mono flex items-center gap-1.5 transition-all cursor-pointer ${
              laserPointer ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40' : 'bg-white/5 text-gray-300 hover:bg-white/10'
            }`}
            title="Toggle Laser Pointer (Press L)"
          >
            <span className={`w-2 h-2 rounded-full ${laserPointer ? 'bg-rose-400 animate-ping' : 'bg-gray-400'}`} />
            Laser Pointer
          </button>

          {/* Fullscreen Toggle */}
          <button
            onClick={toggleFullscreen}
            className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 transition-colors cursor-pointer"
            title="Toggle Fullscreen"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          {/* Close */}
          <button
            onClick={onClose}
            className="p-2 rounded-lg bg-white/5 hover:bg-rose-500/20 hover:text-rose-300 text-gray-300 transition-colors cursor-pointer"
            title="Exit Presentation (Esc)"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Slide Content Stage */}
      <div className="flex-1 relative flex items-center justify-center p-6 md:p-12 overflow-y-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentCell.id}
            initial={{ opacity: 0, x: 40, scale: 0.98 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -40, scale: 0.98 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-4xl max-h-full flex flex-col gap-6"
          >
            {/* Cell Type Pill */}
            <div className="flex items-center justify-between">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold tracking-wider uppercase ${
                  currentCell.type === 'code'
                    ? 'bg-[#00e676]/20 text-[#00e676] border border-[#00e676]/30'
                    : 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                }`}
              >
                {currentCell.type === 'code' ? <Code2 className="w-3.5 h-3.5" /> : <FileText className="w-3.5 h-3.5" />}
                {currentCell.type === 'code' ? 'Executable Python Code' : 'Rich Documentation'}
              </span>

              {currentCell.type === 'code' && onRunCell && (
                <button
                  onClick={async () => {
                    await onRunCell(currentCell.id);
                    setHasExecuted((prev) => ({ ...prev, [currentCell.id]: true }));
                  }}
                  disabled={isKernelBusy}
                  className="px-3.5 py-1.5 rounded-lg bg-[#00e676] hover:bg-[#00c853] text-[#06140d] text-xs font-bold flex items-center gap-1.5 shadow-[0_0_15px_rgba(0,230,118,0.3)] transition-all cursor-pointer active:scale-95 disabled:opacity-50"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  {isKernelBusy ? 'Executing...' : 'Run Live'}
                </button>
              )}
            </div>

            {/* Slide Body */}
            {currentCell.type === 'markdown' ? (
              <div className="p-8 rounded-2xl bg-[#0a1526]/80 border border-white/10 shadow-2xl backdrop-blur-xl">
                <MarkdownRenderer content={currentCell.content} />
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {/* Code Block Presentation */}
                <div className="p-6 rounded-2xl bg-[#091522] border border-white/10 shadow-2xl overflow-hidden font-mono text-sm leading-relaxed text-[#00e676]/90 relative">
                  <div className="flex items-center justify-between text-xs text-gray-400 pb-3 mb-3 border-b border-white/10">
                    <span className="flex items-center gap-1.5 font-sans">
                      <Terminal className="w-3.5 h-3.5 text-[#00e676]" />
                      In [{currentCell.executionCount || ' '}]
                    </span>
                    {currentCell.executionTimeMs && (
                      <span className="text-[11px] font-mono text-gray-400">
                        {currentCell.executionTimeMs}ms execution time
                      </span>
                    )}
                  </div>
                  <pre className="whitespace-pre-wrap overflow-x-auto selection:bg-[#00e676]/30">
                    {currentCell.content}
                  </pre>
                </div>

                {/* Output View if available */}
                {(currentCell.output || currentCell.plotUrl) && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-6 rounded-2xl bg-[#06101c] border border-[#00e676]/20 shadow-xl flex flex-col gap-3"
                  >
                    <div className="flex items-center gap-2 text-xs font-bold text-gray-300">
                      <CheckCircle2 className="w-4 h-4 text-[#00e676]" />
                      Output / Results
                    </div>
                    {currentCell.output && (
                      <pre className="font-mono text-xs text-emerald-300 bg-black/40 p-4 rounded-xl whitespace-pre-wrap max-h-60 overflow-y-auto">
                        <AnsiRenderer text={currentCell.output} defaultColor="#6ee7b7" />
                      </pre>
                    )}
                    {currentCell.plotUrl && (
                      <div className="rounded-xl overflow-hidden bg-black/40 p-2 border border-white/10 flex justify-center">
                        <img
                          src={currentCell.plotUrl}
                          alt="Live Chart"
                          className="max-h-72 object-contain rounded-lg"
                        />
                      </div>
                    )}
                  </motion.div>
                )}
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Slide Grid Overview Drawer Overlay */}
        <AnimatePresence>
          {showGridDrawer && (
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 50 }}
              className="absolute inset-x-6 top-6 bottom-6 bg-[#081322]/95 border border-blue-500/30 rounded-2xl backdrop-blur-2xl p-6 z-50 flex flex-col shadow-2xl overflow-hidden"
            >
              <div className="flex items-center justify-between pb-4 border-b border-white/10">
                <div className="flex items-center gap-2 text-blue-300 font-bold text-sm">
                  <LayoutGrid className="w-5 h-5 text-blue-400" />
                  <span>All Slides Grid Overview ({slides.length} Slides)</span>
                </div>
                <button
                  onClick={() => setShowGridDrawer(false)}
                  className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 p-2 overflow-y-auto flex-1 mt-4 custom-scrollbar">
                {slides.map((s, idx) => (
                  <div
                    key={s.id}
                    onClick={() => {
                      setCurrentSlideIndex(idx);
                      setShowGridDrawer(false);
                    }}
                    className={`p-4 rounded-xl border text-xs cursor-pointer transition-all flex flex-col justify-between h-36 ${
                      idx === currentSlideIndex
                        ? 'border-[#00e676] bg-[#00e676]/10 shadow-[0_0_15px_rgba(0,230,118,0.2)]'
                        : 'border-white/10 bg-black/40 hover:border-white/30'
                    }`}
                  >
                    <div className="flex items-center justify-between font-mono text-[10px] text-slate-400 mb-1">
                      <span>Slide {idx + 1}</span>
                      <span className="uppercase text-[9px] px-1.5 py-0.5 rounded bg-white/5 text-emerald-300">
                        {s.type}
                      </span>
                    </div>
                    <div className="text-slate-200 line-clamp-3 font-mono text-[11px] opacity-80 leading-relaxed">
                      {s.content}
                    </div>
                    <div className="text-[10px] text-blue-400 font-medium pt-2 border-t border-white/5">
                      Click to jump →
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Presenter Notes Overlay */}
        <AnimatePresence>
          {showPresenterNotes && (
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 50 }}
              className="absolute right-6 top-6 bottom-6 w-80 bg-[#060c16]/95 border border-purple-500/30 rounded-2xl backdrop-blur-2xl p-5 z-40 flex flex-col shadow-2xl overflow-hidden"
            >
              <div className="flex items-center justify-between pb-3 border-b border-purple-900/40">
                <div className="flex items-center gap-2 text-purple-300 font-bold text-xs">
                  <FileText className="w-4 h-4 text-purple-400" />
                  <span>Speaker Notes & Metadata</span>
                </div>
                <button
                  onClick={() => setShowPresenterNotes(false)}
                  className="p-1 rounded bg-white/5 hover:bg-white/10 text-slate-300"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="space-y-4 overflow-y-auto flex-1 mt-3 custom-scrollbar text-xs">
                <div className="p-3 rounded-xl bg-purple-950/30 border border-purple-500/20 space-y-1">
                  <div className="text-purple-300 font-semibold text-[11px]">Active Slide Type</div>
                  <div className="text-slate-300 font-mono text-[11px] capitalize">{currentCell.type} Cell</div>
                </div>

                <div className="p-3 rounded-xl bg-black/40 border border-white/10 space-y-2">
                  <div className="text-slate-300 font-semibold text-[11px]">Content Preview</div>
                  <pre className="text-[10px] text-slate-400 font-mono whitespace-pre-wrap max-h-40 overflow-y-auto">
                    {currentCell.content}
                  </pre>
                </div>

                <div className="p-3 rounded-xl bg-blue-950/30 border border-blue-500/20 text-slate-300 space-y-1 text-[11px]">
                  <div className="font-semibold text-blue-300">Presentation Hotline</div>
                  <p className="text-[10.5px] text-slate-400">
                    Use <kbd className="px-1 bg-white/10 rounded">L</kbd> for laser pointer, <kbd className="px-1 bg-white/10 rounded">Space</kbd> or arrow keys to navigate.
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Slide Navigation Bottom Bar */}
      <div className="h-16 px-6 border-t border-white/10 flex items-center justify-between bg-[#081322]/80 backdrop-blur-md">
        <div className="text-xs text-gray-400 font-mono hidden sm:block">
          Use <kbd className="px-1.5 py-0.5 bg-white/10 rounded">←</kbd> /{' '}
          <kbd className="px-1.5 py-0.5 bg-white/10 rounded">→</kbd> or{' '}
          <kbd className="px-1.5 py-0.5 bg-white/10 rounded">Space</kbd> to navigate
        </div>

        {/* Progress Dots */}
        <div className="flex items-center gap-1.5 overflow-x-auto max-w-xs py-1">
          {slides.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentSlideIndex(idx)}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                idx === currentSlideIndex
                  ? 'w-6 bg-[#00e676] shadow-[0_0_8px_#00e676]'
                  : 'w-2 bg-white/20 hover:bg-white/40'
              }`}
              title={`Jump to slide ${idx + 1}`}
            />
          ))}
        </div>

        {/* Prev / Next Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={prevSlide}
            disabled={currentSlideIndex === 0}
            className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-1 text-xs font-semibold transition-all cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            Prev
          </button>
          <button
            onClick={nextSlide}
            disabled={currentSlideIndex === slides.length - 1}
            className="px-3.5 py-1.5 rounded-lg bg-[#00e676] hover:bg-[#00c853] text-[#06140d] disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-1 text-xs font-bold transition-all cursor-pointer shadow-[0_0_10px_rgba(0,230,118,0.2)]"
          >
            Next
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
