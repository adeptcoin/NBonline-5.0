import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Play,
  ChevronLeft,
  ChevronRight,
  ArrowLeft,
  Maximize2,
  Minimize2,
  Sparkles,
  Terminal,
  Code2,
  CheckCircle2,
  HelpCircle,
  FileCode,
  HardDrive,
} from 'lucide-react';
import { NavigationProps, NotebookCell } from '../types';
import { MarkdownRenderer } from './MarkdownRenderer';
import { dbGetAllNotebooks, dbGetLastOpenedFile } from '../lib/db';
import { runPythonCode } from '../lib/pyodideRunner';
import { AnsiRenderer } from '../lib/ansiParser';

export const PresentationScreen: React.FC<NavigationProps> = ({ onNavigate, initialParams }) => {
  const [notebookTitle, setNotebookTitle] = useState('Presentation Deck 5.1');
  const [slides, setSlides] = useState<NotebookCell[]>([
    {
      id: 'slide_1',
      type: 'markdown',
      content: `# 🚀 NBonline Notebook 5.1 Slide Deck\n\n### Interactive Python & WebAssembly Runtime\n- Native in-browser execution with **Pyodide WASM**\n- No server configuration or cloud GPU latency required\n- Real-time plotting with **Matplotlib** and high-speed data science`,
    },
    {
      id: 'slide_2',
      type: 'code',
      content: `import numpy as np\nimport matplotlib.pyplot as plt\n\nx = np.linspace(0, 4*np.pi, 200)\ny = np.sin(x) * np.exp(-x/8)\n\nplt.figure(figsize=(8, 3.5), facecolor='#09111c')\nplt.plot(x, y, color='#38bdf8', lw=2.5, label='Damped Sine Wave')\nplt.title('Real-Time WASM Signal Computation', color='#ffffff')\nplt.grid(True, linestyle=':', alpha=0.3, color='#38bdf8')\nplt.legend()\nplt.show()`,
      output: `[Matplotlib Interactive Plot Ready]`,
      outputType: 'text',
    },
    {
      id: 'slide_3',
      type: 'markdown',
      content: `## ⚡ Core Features of Notebook 5.1\n\n1. **Zero Setup**: Instant browser sandbox backed by IndexedDB.\n2. **Rich Typography**: High-contrast markdown with blue \`#\` headings.\n3. **Dedicated Pages**: Full web routes for settings, templates, profiler, and presentation.\n4. **Universal Export**: One-click download as \`.ipynb\`, \`.py\`, or zipped workspace.`,
    },
  ]);

  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [laserPointer, setLaserPointer] = useState(false);
  const [laserPos, setLaserPos] = useState({ x: -100, y: -100 });
  const [isExecuting, setIsExecuting] = useState(false);

  // Load notebook if file param provided
  useEffect(() => {
    const loadData = async () => {
      if (initialParams?.file) {
        const allNbs = await dbGetAllNotebooks();
        const found = allNbs.find((n) => n.id === initialParams.file);
        if (found) {
          setNotebookTitle(found.name.replace('.ipynb', ''));
          if (found.cells && found.cells.length > 0) {
            setSlides(found.cells.filter((c) => c.content && c.content.trim().length > 0));
          }
        }
      }
    };
    loadData();
  }, [initialParams?.file]);

  const nextSlide = useCallback(() => {
    setCurrentSlideIndex((prev) => Math.min(slides.length - 1, prev + 1));
  }, [slides.length]);

  const prevSlide = useCallback(() => {
    setCurrentSlideIndex((prev) => Math.max(0, prev - 1));
  }, []);

  useEffect(() => {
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
        }
      } else if (e.key === 'l' || e.key === 'L') {
        setLaserPointer((prev) => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [nextSlide, prevSlide, isFullscreen]);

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

  const handleRunCurrentSlide = async () => {
    const curr = slides[currentSlideIndex];
    if (!curr || curr.type !== 'code' || isExecuting) return;
    setIsExecuting(true);
    let stdoutText = '';
    let stderrText = '';
    let plotUrlStr: string | undefined = undefined;
    try {
      await runPythonCode({
        code: curr.content,
        fileName: `slide_${currentSlideIndex + 1}.py`,
        onStdout: (str) => { stdoutText += str + '\n'; },
        onStderr: (str) => { stderrText += str + '\n'; },
        onRequestInput: async () => '',
        onShowPlot: (url) => { plotUrlStr = url; },
      });
      setSlides((prev) =>
        prev.map((c, i) =>
          i === currentSlideIndex
            ? {
                ...c,
                output: stderrText || stdoutText || (plotUrlStr ? '[Plot Rendered]' : '[Executed successfully]'),
                outputType: stderrText ? 'error' : 'text',
                plotUrl: plotUrlStr,
              }
            : c
        )
      );
    } catch (err: any) {
      setSlides((prev) =>
        prev.map((c, i) =>
          i === currentSlideIndex
            ? {
                ...c,
                output: err?.message || String(err),
                outputType: 'error',
              }
            : c
        )
      );
    } finally {
      setIsExecuting(false);
    }
  };

  const currentCell = slides[currentSlideIndex] || slides[0];

  return (
    <div
      onMouseMove={handleMouseMove}
      className="min-h-screen bg-[#050b14] text-white flex flex-col select-none overflow-hidden"
    >
      {/* Laser Pointer Effect */}
      {laserPointer && (
        <div
          className="fixed w-4 h-4 rounded-full bg-rose-500 pointer-events-none z-[10000] -translate-x-1/2 -translate-y-1/2 shadow-[0_0_15px_#ff0055,0_0_30px_#ff0055]"
          style={{ left: `${laserPos.x}px`, top: `${laserPos.y}px` }}
        />
      )}

      {/* Top Header Bar */}
      <header className="h-14 px-4 sm:px-6 border-b border-slate-800 flex items-center justify-between bg-[#081322]/90 backdrop-blur-md sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <button
            onClick={async () => {
              const fileId = initialParams?.file || (await dbGetLastOpenedFile());
              onNavigate('notebook', 'push_back', fileId ? { file: fileId } : undefined);
            }}
            className="px-3 py-1.5 rounded-xl bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/30 text-blue-300 hover:text-white transition-all flex items-center gap-1.5 text-xs font-semibold cursor-pointer shadow-[0_0_10px_rgba(59,130,246,0.15)]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Notebook 5.1</span>
          </button>

          <div className="h-4 w-px bg-slate-800 hidden sm:block" />

          <div className="flex items-center gap-2">
            <h1 className="text-sm font-bold text-white tracking-wide truncate max-w-[200px] sm:max-w-md">
              {notebookTitle}
            </h1>
            <span className="text-[10.5px] uppercase font-mono px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30">
              Slide {currentSlideIndex + 1} of {slides.length}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Laser Pointer Toggle */}
          <button
            onClick={() => setLaserPointer((p) => !p)}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-mono flex items-center gap-1.5 transition-all cursor-pointer ${
              laserPointer
                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40 shadow-[0_0_10px_rgba(244,63,94,0.3)]'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
            title="Toggle Laser Pointer (Press L)"
          >
            <span className={`w-2 h-2 rounded-full ${laserPointer ? 'bg-rose-400 animate-ping' : 'bg-slate-400'}`} />
            <span className="hidden sm:inline">Laser (L)</span>
          </button>

          {/* Fullscreen Toggle */}
          <button
            onClick={toggleFullscreen}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors cursor-pointer"
            title="Toggle Fullscreen"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Main Slide Canvas */}
      <div className="flex-1 flex flex-col items-center justify-center p-4 sm:p-8 max-w-5xl w-full mx-auto relative overflow-y-auto custom-scrollbar">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlideIndex}
            initial={{ opacity: 0, scale: 0.96, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 1.03, y: -15 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="w-full min-h-[420px] max-h-[75vh] p-6 sm:p-10 rounded-3xl bg-[#081220]/95 border border-slate-700/80 shadow-[0_20px_50px_rgba(0,0,0,0.6)] flex flex-col justify-between overflow-y-auto custom-scrollbar"
          >
            {/* Slide Body */}
            <div className="flex-1 flex flex-col justify-center">
              {currentCell.type === 'markdown' ? (
                <div className="prose prose-invert max-w-none text-slate-200">
                  <MarkdownRenderer content={currentCell.content} />
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs font-mono text-blue-400">
                      <Code2 className="w-4 h-4" />
                      <span>Python 3.11 WASM Slide Executable</span>
                    </div>

                    <button
                      onClick={handleRunCurrentSlide}
                      disabled={isExecuting}
                      className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-black font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-[0_0_15px_rgba(16,185,129,0.3)] disabled:opacity-50 transition-all"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>{isExecuting ? 'Running...' : 'Run Slide Code'}</span>
                    </button>
                  </div>

                  <pre className="p-4 rounded-xl bg-[#040810] border border-slate-800 text-emerald-300 font-mono text-xs overflow-x-auto whitespace-pre-wrap leading-relaxed">
                    {currentCell.content}
                  </pre>

                  {/* Output Preview */}
                  {currentCell.plotUrl && (
                    <div className="p-3 bg-black/60 rounded-xl border border-slate-800 flex justify-center">
                      <img src={currentCell.plotUrl} alt="Matplotlib output" className="max-h-64 object-contain rounded-lg" />
                    </div>
                  )}

                  {currentCell.output && !currentCell.plotUrl && (
                    <div className="p-3 rounded-xl bg-black/60 border border-slate-800 font-mono text-xs text-blue-300 whitespace-pre-wrap">
                      <AnsiRenderer text={currentCell.output} defaultColor="#93c5fd" />
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom Floating Navigation Toolbar */}
      <footer className="h-16 border-t border-slate-800 bg-[#070f1a]/95 px-6 flex items-center justify-between sticky bottom-0 z-40">
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400 font-mono hidden sm:inline">Use Arrow Keys or Space to navigate</span>
        </div>

        {/* Center Arrows */}
        <div className="flex items-center gap-3">
          <button
            onClick={prevSlide}
            disabled={currentSlideIndex === 0}
            className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer"
            title="Previous Slide (Left Arrow)"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          {/* Dots Indicator */}
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900 border border-slate-800">
            {slides.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentSlideIndex(idx)}
                className={`transition-all rounded-full cursor-pointer ${
                  idx === currentSlideIndex
                    ? 'w-6 h-2 bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]'
                    : 'w-2 h-2 bg-slate-700 hover:bg-slate-500'
                }`}
                title={`Go to Slide ${idx + 1}`}
              />
            ))}
          </div>

          <button
            onClick={nextSlide}
            disabled={currentSlideIndex === slides.length - 1}
            className="p-2.5 rounded-xl bg-blue-500 hover:bg-blue-600 text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer shadow-[0_0_12px_rgba(59,130,246,0.3)]"
            title="Next Slide (Right Arrow / Space)"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-slate-400">
            {currentSlideIndex + 1} / {slides.length}
          </span>
        </div>
      </footer>
    </div>
  );
};
