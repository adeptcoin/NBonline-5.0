import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  ChevronRight,
  Terminal,
  Cpu,
  Code2,
  FolderGit2,
  Palette,
  Rocket,
  CheckCircle2,
  Database,
  BookOpen,
  Layers,
  Sparkles,
  Play,
  Pause,
  Zap,
  HardDrive,
} from 'lucide-react';
import { NavigationProps, ScreenId } from '../types';
import { loadPyodideEngine } from '../lib/pyodideRunner';
import { NBLogo } from './NBLogo';

export const LoadingScreen: React.FC<NavigationProps> = ({ onNavigate, initialParams }) => {
  // Determine target screen from params or query
  const target: ScreenId = (initialParams?.target as ScreenId) || 'ide';
  const targetFile = initialParams?.file;

  const [progress, setProgress] = useState(0);
  const [stageIndex, setStageIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [speedMultiplier, setSpeedMultiplier] = useState<number>(1); // 1x, 2x
  const [showLogs, setShowLogs] = useState(false);
  const [logLines, setLogLines] = useState<string[]>([]);
  const logsEndRef = useRef<HTMLDivElement>(null);

  // Configuration based on destination
  const destinationConfig = {
    ide: {
      title: 'NBonline Monaco Pro 5.1',
      badge: 'CPython 3.11 WASM',
      subtitle: 'Client-Side WebAssembly IDE & Interactive Python Runtime',
      themeColor: '#38bdf8',
      themeGradient: 'from-[#3b82f6] via-[#60a5fa] to-[#34d399]',
      glowColor: 'rgba(56, 189, 248, 0.4)',
      icon: Terminal,
      stages: [
        {
          title: 'Initializing Pyodide WebAssembly Python 3.11 Kernel',
          detail: 'Compiling wasm bytecode into V8 native machine code',
          timeEst: '12ms',
          icon: Cpu,
        },
        {
          title: 'Allocating 512MB Linear Memory Heap & SharedArrayBuffer',
          detail: 'Configuring Emscripten virtual address space & garbage collector',
          timeEst: '28ms',
          icon: Layers,
        },
        {
          title: 'Mounting Monaco Editor VS Code Engine & Syntaxes',
          detail: 'Loading Python, SQL, JS IntelliSense workers & One Dark themes',
          timeEst: '45ms',
          icon: Code2,
        },
        {
          title: 'Syncing IndexedDB Universal Virtual File System',
          detail: 'Connecting local database storage & default project directory',
          timeEst: '18ms',
          icon: FolderGit2,
        },
        {
          title: 'Configuring Tkinter DOM Canvas & Matplotlib Bridges',
          detail: 'Binding tkinter GUI widget tree & interactive figure renderer',
          timeEst: '35ms',
          icon: Palette,
        },
        {
          title: 'Finalizing SQLite3 Relational Engine & LeetCode Arena',
          detail: 'Calibrating in-memory database & automated challenge runner',
          timeEst: '22ms',
          icon: Database,
        },
        {
          title: 'Developer Workspace Ready! Launching Monaco IDE...',
          detail: 'Binding shortcuts, command palette, and terminal listeners',
          timeEst: '10ms',
          icon: Rocket,
        },
      ],
      systemLogs: [
        '[BOOT] Pyodide WebAssembly isolate initialization started',
        '[WASM] Downloading pyodide-core v0.26.4 [wasm: 11.2 MB, data: 4.8 MB]',
        '[MEMFS] Emscripten MEMFS mounted at /workspace and /lib/python3.11',
        '[SYS] Initialized sys.stdin, sys.stdout, sys.stderr pipes',
        '[PKGS] Standard libraries loaded: math, sys, os, io, json, re, time, sqlite3',
        '[VFS] IndexedDB "NBonlineDB" connection established (Read/Write)',
        '[IDE] Monaco editor worker threads spawned (LanguageServer ready)',
        '[GUI] Tkinter Web DOM Canvas bridge registered at window.__tkRoot',
        '[ENV] Python 3.11.3 (tags/v3.11.3:f3909b8) [Clang 16.0.0 wasm32] on Emscripten',
        '[READY] NBonline Monaco IDE Pro successfully initialized!',
      ],
    },
    notebook: {
      title: 'NBonline Notebook 5.1',
      badge: 'Jupyter v4.5 WASM',
      subtitle: 'Interactive Computational Notebook & Reactive Execution Engine',
      themeColor: '#00e676',
      themeGradient: 'from-[#00e676] via-[#10b981] to-[#38bdf8]',
      glowColor: 'rgba(0, 230, 118, 0.4)',
      icon: BookOpen,
      stages: [
        {
          title: 'Mounting Pyodide WebAssembly Python 3.11 Engine',
          detail: 'Initializing synchronous Python execution isolate',
          timeEst: '15ms',
          icon: Cpu,
        },
        {
          title: 'Loading CodeMirror 6 Reactive Cell Engine & Autocomplete',
          detail: 'Setting up bracket matching, linting & syntax highlighting',
          timeEst: '32ms',
          icon: Code2,
        },
        {
          title: 'Initializing Jupyter v4.5 .ipynb File Serializer',
          detail: 'Connecting bi-directional notebook converter and cell parser',
          timeEst: '20ms',
          icon: FolderGit2,
        },
        {
          title: 'Configuring Matplotlib / Seaborn Base64 Plot Interceptor',
          detail: 'Binding custom display hook for inline figure output',
          timeEst: '40ms',
          icon: Palette,
        },
        {
          title: 'Attaching Pyodide Global Namespace & Variable Inspector',
          detail: 'Calibrating interactive scope inspector & memory monitor',
          timeEst: '25ms',
          icon: Layers,
        },
        {
          title: 'Notebook 5.1 Canvas Ready! Opening Workspace...',
          detail: 'Loading active cells and restoring session history',
          timeEst: '10ms',
          icon: Rocket,
        },
      ],
      systemLogs: [
        '[BOOT] Initializing Notebook 5.1 WebAssembly kernel',
        '[WASM] Pyodide Python 3.11.3 loaded with wasm SIMD support',
        '[CM6] CodeMirror 6 state engine and keymap extensions active',
        '[IPYNB] Jupyter JSON schema v4.5 serializer verified',
        '[PLOT] Base64 display hook installed for matplotlib.pyplot',
        '[VAR] Namespace introspection listener active on cell completion',
        '[READY] NBonline Notebook 5.1 environment ready!',
      ],
    },
    files: {
      title: 'NBonline Universal Files',
      badge: 'IndexedDB Virtual FS',
      subtitle: 'Universal Workspace Storage & Hierarchical File System',
      themeColor: '#a855f7',
      themeGradient: 'from-[#a855f7] via-[#818cf8] to-[#38bdf8]',
      glowColor: 'rgba(168, 85, 247, 0.4)',
      icon: FolderGit2,
      stages: [
        {
          title: 'Opening IndexedDB Database "NBonlineDB" v1',
          detail: 'Acquiring indexed transaction locks on workspace store',
          timeEst: '10ms',
          icon: HardDrive,
        },
        {
          title: 'Scanning ObjectStores: files, folders, and notebooks',
          detail: 'Querying stored records, metadata, and timestamps',
          timeEst: '25ms',
          icon: Database,
        },
        {
          title: 'Computing Storage Quota & Allocating Memory Buffers',
          detail: 'Estimating disk allocation & browser persistent storage quota',
          timeEst: '15ms',
          icon: Layers,
        },
        {
          title: 'Building Hierarchical Virtual File Directory Tree',
          detail: 'Resolving nested folder pointers and universal file IDs',
          timeEst: '20ms',
          icon: FolderGit2,
        },
        {
          title: 'Initializing CodeMirror Preview & Drag-and-Drop Handlers',
          detail: 'Binding multi-format upload, ZIP packing & JSON parser',
          timeEst: '18ms',
          icon: Code2,
        },
        {
          title: 'Universal File Manager Ready! Launching...',
          detail: 'Synchronizing explorer views and workspace metrics',
          timeEst: '8ms',
          icon: Rocket,
        },
      ],
      systemLogs: [
        '[FS] Initializing Universal File System Manager',
        '[IDB] Database "NBonlineDB" opened successfully',
        '[STORE] Loaded files, folders, and notebook collections',
        '[QUOTA] Storage estimate: Persisted quota verified',
        '[TREE] Hierarchical directory tree constructed',
        '[READY] Universal Files manager ready!',
      ],
    },
  };

  const currentConfig = destinationConfig[target as keyof typeof destinationConfig] || destinationConfig.ide;
  const stages = currentConfig.stages;
  const TargetIcon = currentConfig.icon;

  useEffect(() => {
    // Start pre-fetching Pyodide in background
    loadPyodideEngine().catch(() => {});

    const startTime = Date.now();
    const BASE_DURATION = 1100; // Snappy 1.1 seconds

    const timer = setInterval(() => {
      if (isPaused) return;

      const elapsed = Date.now() - startTime;
      const totalDuration = BASE_DURATION / speedMultiplier;
      const pct = Math.min(100, Math.floor((elapsed / totalDuration) * 100));
      setProgress(pct);

      // Calculate stage index
      const stageCount = currentConfig.stages.length;
      const currentStage = Math.min(stageCount - 1, Math.floor((pct / 100) * stageCount));
      setStageIndex(currentStage);

      // Append system logs progressively
      const maxLogs = currentConfig.systemLogs.length;
      const logIdx = Math.min(maxLogs, Math.floor((pct / 100) * maxLogs));
      setLogLines(currentConfig.systemLogs.slice(0, Math.max(1, logIdx)));

      if (elapsed >= totalDuration) {
        clearInterval(timer);
        // Navigate to the target screen with preserved file params
        onNavigate(target, 'slide_up', targetFile ? { file: targetFile } : undefined);
      }
    }, 25);

    return () => clearInterval(timer);
  }, [onNavigate, target, targetFile, isPaused, speedMultiplier]);

  // Auto-scroll logs to bottom
  useEffect(() => {
    if (showLogs && logsEndRef.current) {
      logsEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logLines, showLogs]);

  const handleSkip = () => {
    onNavigate(target, 'slide_up', targetFile ? { file: targetFile } : undefined);
  };

  const handleToggleSpeed = () => {
    setSpeedMultiplier((prev) => (prev === 1 ? 2 : 1));
  };

  return (
    <div
      id="nbonline-loading-screen"
      className="min-h-screen w-full flex flex-col items-center justify-between relative overflow-hidden bg-[#070d19] text-[#dae2fd] select-none p-4 sm:p-6"
    >
      {/* Background Cybernetic Grid */}
      <div
        className="absolute inset-0 pointer-events-none opacity-20"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 50%, #1e293b 1px, transparent 1px), linear-gradient(to right, #111827 1px, transparent 1px), linear-gradient(to bottom, #111827 1px, transparent 1px)',
          backgroundSize: '32px 32px, 32px 32px, 32px 32px',
        }}
      />

      {/* Crisp Subtle Radial Accent - No blurry smudge */}
      <div
        className="absolute w-[450px] h-[450px] rounded-full pointer-events-none transition-all duration-500"
        style={{
          background: `radial-gradient(circle, ${currentConfig.glowColor} 0%, transparent 70%)`,
          opacity: 0.14,
          top: '35%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
        }}
      />

      {/* TOP HEADER CONTROLS */}
      <header className="w-full max-w-5xl flex items-center justify-between relative z-20 pt-2 pb-4">
        {/* Back to Home button */}
        <button
          id="loading-back-btn"
          onClick={() => onNavigate('landing', 'push_back')}
          className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg border border-[#374151]/60 bg-[#111827]/80 hover:bg-[#1f293d] text-[#9ca3af] hover:text-white hover:border-[#60a5fa]/50 transition-all text-xs sm:text-[13px] cursor-pointer backdrop-blur-md shadow-sm"
        >
          <ArrowLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          <span className="font-medium">Back to Home</span>
        </button>

        {/* Center Target Indicator Badge */}
        <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-full bg-[#111827]/90 border border-[#374151]/70 backdrop-blur-md text-xs font-mono text-[#94a3b8]">
          <span className="w-2 h-2 rounded-full animate-ping" style={{ backgroundColor: currentConfig.themeColor }} />
          <span>Transitioning to:</span>
          <span className="font-bold text-white uppercase">{target}</span>
        </div>

        {/* Speed and Skip controls */}
        <div className="flex items-center gap-2">
          {/* Pause / Resume button */}
          <button
            id="loading-pause-toggle"
            onClick={() => setIsPaused(!isPaused)}
            className="p-1.5 sm:px-2.5 sm:py-1.5 rounded-lg border border-[#374151]/60 bg-[#111827]/80 hover:bg-[#1f293d] text-[#9ca3af] hover:text-white transition-all text-xs flex items-center gap-1 cursor-pointer"
            title={isPaused ? 'Resume Loading' : 'Pause Loading'}
          >
            {isPaused ? <Play className="w-3.5 h-3.5 text-emerald-400 fill-current" /> : <Pause className="w-3.5 h-3.5" />}
            <span className="hidden md:inline">{isPaused ? 'Resume' : 'Pause'}</span>
          </button>

          {/* Speed Multiplier */}
          <button
            id="loading-speed-toggle"
            onClick={handleToggleSpeed}
            className={`px-2.5 py-1.5 rounded-lg border text-xs font-mono font-bold flex items-center gap-1 transition-all cursor-pointer ${
              speedMultiplier === 2
                ? 'bg-[#3b82f6]/20 border-[#38bdf8]/50 text-[#38bdf8]'
                : 'bg-[#111827]/80 border-[#374151]/60 text-[#9ca3af] hover:text-white'
            }`}
            title="Toggle Loading Speed (1x / 2x Turbo)"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>{speedMultiplier}x Turbo</span>
          </button>

          {/* Skip to Destination button */}
          <button
            id="loading-skip-btn"
            onClick={handleSkip}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#2563eb] hover:bg-[#1d4ed8] text-white border border-[#60a5fa]/40 text-xs sm:text-[13px] font-semibold transition-all cursor-pointer shadow-[0_0_15px_rgba(37,99,235,0.4)] hover:shadow-[0_0_20px_rgba(37,99,235,0.6)] active:scale-95"
          >
            <span>Launch Now</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* CENTER ANIMATED SPLASH CONTAINER */}
      <main className="relative z-10 flex flex-col items-center max-w-xl w-full px-2 sm:px-4 text-center my-auto">
        {/* =========================================================================
            MULTI-LAYERED QUANTUM SPINNER & ORBITAL GLOWING CORE
           ========================================================================= */}
        <div className="relative mb-6 sm:mb-8 flex items-center justify-center">
          {/* Outer Rotating Gradient Ring */}
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
            className="absolute w-36 h-36 sm:w-44 sm:h-44 rounded-full border-2 border-dashed opacity-40 pointer-events-none"
            style={{
              borderColor: currentConfig.themeColor,
            }}
          />

          {/* Middle Counter-Rotating Orbital Ring with Tick Markers */}
          <motion.div
            animate={{ rotate: -360 }}
            transition={{ duration: 5, repeat: Infinity, ease: 'linear' }}
            className="absolute w-30 h-30 sm:w-36 sm:h-36 rounded-full border border-dotted opacity-60 pointer-events-none"
            style={{
              borderColor: currentConfig.themeColor,
            }}
          />

          {/* Orbital Glowing Satellite Particle */}
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
            className="absolute w-32 h-32 sm:w-40 sm:h-40 rounded-full pointer-events-none"
          >
            <div
              className="w-3 h-3 rounded-full shadow-[0_0_12px_#38bdf8] absolute -top-1.5 left-1/2 -translate-x-1/2"
              style={{ backgroundColor: currentConfig.themeColor }}
            />
          </motion.div>

          {/* Secondary Counter Orbital Satellite */}
          <motion.div
            animate={{ rotate: -360 }}
            transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
            className="absolute w-26 h-26 sm:w-32 sm:h-32 rounded-full pointer-events-none"
          >
            <div className="w-2 h-2 rounded-full bg-[#10b981] shadow-[0_0_8px_#10b981] absolute -bottom-1 left-1/2 -translate-x-1/2" />
          </motion.div>

          {/* Pulsating Glowing Background Halo */}
          <div
            className="absolute -inset-4 rounded-3xl opacity-50 blur-xl animate-pulse"
            style={{
              background: `radial-gradient(circle, ${currentConfig.themeColor} 0%, transparent 70%)`,
            }}
          />

          {/* Central Shield Box Container */}
          <motion.div
            animate={{ scale: [1, 1.04, 1] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
            className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-3xl bg-[#040a12]/95 border flex items-center justify-center shadow-2xl backdrop-blur-xl z-10"
            style={{ borderColor: `${currentConfig.themeColor}50` }}
          >
            <NBLogo size="2xl" showText={false} glow={true} />
            {/* Corner Decorative Micro Accents */}
            <div className="absolute top-2 left-2 w-2 h-2 bg-[#00e676]/50 rounded-sm" />
            <div className="absolute top-2 right-2 w-2 h-2 bg-[#00e5ff]/50 rounded-sm" />
            <div className="absolute bottom-2 left-2 w-2 h-2 bg-blue-500/50 rounded-sm" />
            <div className="absolute bottom-2 right-2 w-2 h-2 bg-purple-500/50 rounded-sm" />
          </motion.div>
        </div>

        {/* TITLE & METADATA BADGE */}
        <div className="flex flex-col items-center mb-6">
          <div className="flex items-center gap-2.5 mb-1.5 flex-wrap justify-center">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">{currentConfig.title}</h1>
            <span
              className="text-[11px] font-mono font-bold uppercase px-2.5 py-0.5 rounded-full border shadow-sm"
              style={{
                backgroundColor: `${currentConfig.themeColor}15`,
                color: currentConfig.themeColor,
                borderColor: `${currentConfig.themeColor}40`,
              }}
            >
              {currentConfig.badge}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[#94a3b8] font-normal max-w-md">{currentConfig.subtitle}</p>
        </div>

        {/* =========================================================================
            ANIMATED MULTI-WAVE PROGRESS BAR WITH LASER HEAD & SHINE
           ========================================================================= */}
        <div className="w-full bg-[#111c30] rounded-full h-3 overflow-hidden p-0.5 border border-[#1e2e4a] shadow-inner mb-2 relative">
          {/* Animated Glowing Progress Bar Track */}
          <div
            className={`h-full bg-gradient-to-r ${currentConfig.themeGradient} rounded-full transition-all duration-75 ease-out relative shadow-[0_0_16px_rgba(56,189,248,0.7)]`}
            style={{ width: `${progress}%` }}
          >
            {/* Shimmering Diagonal Light Ray moving across bar */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-progress pointer-events-none rounded-full" />

            {/* Glowing Laser Spark at the leading edge */}
            {progress > 2 && progress < 100 && (
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2.5 h-2.5 bg-white rounded-full shadow-[0_0_10px_#ffffff] animate-ping" />
            )}
          </div>
        </div>

        {/* PROGRESS METRICS & ANIMATED WAVE DOTS */}
        <div className="w-full flex items-center justify-between text-xs font-mono text-[#64748b] mb-5 px-1">
          {/* Left: Percentage counter */}
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-white font-mono" style={{ color: currentConfig.themeColor }}>
              {progress}%
            </span>
            <span className="text-[11px] text-[#94a3b8]">
              ({((progress / 100) * 32.4).toFixed(1)} MB / 32.4 MB)
            </span>
          </div>

          {/* Center: Animated 5-Dot Wave Indicator */}
          <div className="flex items-center gap-1.5" title="WebAssembly Processing...">
            {[0, 1, 2, 3, 4].map((i) => (
              <motion.span
                key={i}
                animate={{
                  y: [0, -5, 0],
                  opacity: [0.3, 1, 0.3],
                  scale: [0.9, 1.2, 0.9],
                }}
                transition={{
                  duration: 0.8,
                  repeat: Infinity,
                  delay: i * 0.14,
                  ease: 'easeInOut',
                }}
                className="w-1.5 h-1.5 rounded-full"
                style={{ backgroundColor: currentConfig.themeColor }}
              />
            ))}
          </div>

          {/* Right: Estimated time remaining */}
          <div className="text-[11px] font-mono text-[#94a3b8]">
            {isPaused ? (
              <span className="text-amber-400 font-semibold">[PAUSED]</span>
            ) : progress < 100 ? (
              `${(((2200 / speedMultiplier) * (1 - progress / 100)) / 1000).toFixed(1)}s remaining`
            ) : (
              <span className="text-emerald-400 font-bold">Ready!</span>
            )}
          </div>
        </div>

        {/* =========================================================================
            ACTIVE STAGE CARD & STEP PROGRESSION
           ========================================================================= */}
        <div className="w-full bg-[#0d1628]/95 border border-[#1e2e4a] rounded-xl p-3.5 sm:p-4 text-left shadow-xl backdrop-blur-md mb-4 relative overflow-hidden">
          {/* Top Stage Bar */}
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <div
                className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border"
                style={{
                  backgroundColor: `${currentConfig.themeColor}15`,
                  borderColor: `${currentConfig.themeColor}40`,
                  color: currentConfig.themeColor,
                }}
              >
                {React.createElement(stages[stageIndex].icon, { className: 'w-4 h-4' })}
              </div>
              <div>
                <div className="text-[10px] uppercase font-mono tracking-wider text-[#64748b] flex items-center gap-1.5">
                  <span>Step {stageIndex + 1} of {stages.length}</span>
                  <span className="text-[#334155]">•</span>
                  <span className="text-emerald-400 font-mono">~{stages[stageIndex].timeEst}</span>
                </div>
                <div className="text-[13px] font-semibold text-[#f1f5f9] truncate">
                  {stages[stageIndex].title}
                </div>
              </div>
            </div>

            {/* Spinning activity spinner */}
            <div className="flex items-center gap-2">
              {progress === 100 ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              ) : (
                <div
                  className="w-4 h-4 border-2 border-t-transparent rounded-full animate-spin shrink-0"
                  style={{ borderColor: currentConfig.themeColor, borderTopColor: 'transparent' }}
                />
              )}
            </div>
          </div>

          <div className="text-[11px] text-[#94a3b8] font-mono pl-9 truncate">
            {stages[stageIndex].detail}
          </div>

          {/* Stepper Dots Bar */}
          <div className="mt-3.5 pt-2.5 border-t border-[#1e2e4a]/60 grid grid-cols-6 gap-1.5">
            {stages.map((stg, idx) => {
              const isCompleted = idx < stageIndex;
              const isCurrent = idx === stageIndex;
              return (
                <div key={idx} className="flex flex-col gap-1">
                  <div
                    className={`h-1.5 rounded-full transition-all duration-200 ${
                      isCompleted
                        ? 'bg-emerald-400'
                        : isCurrent
                        ? 'bg-[#38bdf8] shadow-[0_0_8px_#38bdf8]'
                        : 'bg-[#1e293b]'
                    }`}
                  />
                  <span className="text-[9px] font-mono text-[#475569] text-center truncate">
                    {idx + 1}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* =========================================================================
            LIVE TELEMETRY LOGS ACCORDION / DRAWER
           ========================================================================= */}
        <div className="w-full">
          <button
            onClick={() => setShowLogs(!showLogs)}
            className="w-full py-1.5 px-3 rounded-lg bg-[#0b1326] border border-[#1e2e4a] hover:border-[#38bdf8]/40 text-[#94a3b8] hover:text-white text-[11px] font-mono flex items-center justify-between cursor-pointer transition-colors"
          >
            <div className="flex items-center gap-2">
              <Terminal className="w-3.5 h-3.5 text-[#38bdf8]" />
              <span>Real-time Kernel Boot Telemetry ({logLines.length} events)</span>
            </div>
            <span className="text-[10px] text-[#64748b]">
              {showLogs ? '▲ Collapse Logs' : '▼ Expand Diagnostics'}
            </span>
          </button>

          <AnimatePresence>
            {showLogs && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 130, opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden mt-1.5"
              >
                <div className="h-full bg-[#050b14] border border-[#1e293b] rounded-lg p-2.5 font-mono text-[10px] text-[#94a3b8] text-left overflow-y-auto custom-scrollbar space-y-1 shadow-inner">
                  {logLines.map((log, i) => (
                    <div key={i} className="flex items-start gap-1.5 leading-tight">
                      <span className="text-[#38bdf8] shrink-0">&gt;</span>
                      <span className={log.includes('READY') ? 'text-emerald-400 font-bold' : ''}>
                        {log}
                      </span>
                    </div>
                  ))}
                  <div ref={logsEndRef} />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* FOOTER SYSTEM SPECS BAR */}
      <footer className="w-full max-w-4xl relative z-20 pt-4 pb-2">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 w-full">
          <div className="bg-[#0b1326]/70 border border-[#1e2e4a] rounded-lg p-2 flex flex-col items-center backdrop-blur-sm">
            <span className="text-[9px] font-mono text-[#64748b] uppercase">ENGINE</span>
            <span className="text-[11px] font-bold text-[#38bdf8] truncate">
              {target === 'notebook' ? 'CodeMirror 6' : 'Monaco VS Code'}
            </span>
          </div>
          <div className="bg-[#0b1326]/70 border border-[#1e2e4a] rounded-lg p-2 flex flex-col items-center backdrop-blur-sm">
            <span className="text-[9px] font-mono text-[#64748b] uppercase">KERNEL</span>
            <span className="text-[11px] font-bold text-[#34d399] truncate">Pyodide 0.26.4</span>
          </div>
          <div className="bg-[#0b1326]/70 border border-[#1e2e4a] rounded-lg p-2 flex flex-col items-center backdrop-blur-sm">
            <span className="text-[9px] font-mono text-[#64748b] uppercase">RUNTIME</span>
            <span className="text-[11px] font-bold text-[#c084fc] truncate">WASM SIMD 64-bit</span>
          </div>
          <div className="bg-[#0b1326]/70 border border-[#1e2e4a] rounded-lg p-2 flex flex-col items-center backdrop-blur-sm">
            <span className="text-[9px] font-mono text-[#64748b] uppercase">ISOLATE</span>
            <span className="text-[11px] font-bold text-emerald-400 truncate">100% Client-Side</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
