import React, { useState, useEffect } from 'react';
import { NavigationProps } from '../types';
import { loadPyodideEngine } from '../lib/pyodideRunner';

export const LoadingScreen: React.FC<NavigationProps> = ({ onNavigate }) => {
  const loadingTexts = [
    'Initializing Python Environment...',
    'Loading Monaco Editor Engine...',
    'Mounting Pyodide WebAssembly Kernel...',
    'Starting interactive terminal...',
    'Opening IDE workspace...',
  ];

  const [textIndex, setTextIndex] = useState(0);
  const [fade, setFade] = useState(true);

  useEffect(() => {
    // Preload Pyodide engine in background while displaying splash
    loadPyodideEngine().catch(() => {});

    const interval = setInterval(() => {
      setFade(false);
      setTimeout(() => {
        setTextIndex((prev) => (prev + 1) % loadingTexts.length);
        setFade(true);
      }, 200);
    }, 600);

    // Auto navigate to IDE after 1.8s
    const timer = setTimeout(() => {
      onNavigate('ide', 'slide_up');
    }, 1800);

    return () => {
      clearInterval(interval);
      clearTimeout(timer);
    };
  }, [onNavigate]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden bg-[#0b1326] text-[#dae2fd]">
      {/* Background grid decoration */}
      <div
        className="absolute inset-0 pointer-events-none opacity-10"
        style={{
          backgroundImage:
            'linear-gradient(#2d3449 1px, transparent 1px), linear-gradient(90deg, #2d3449 1px, transparent 1px)',
          backgroundSize: '32px 32px',
        }}
      ></div>

      {/* Top back button */}
      <button
        onClick={() => onNavigate('landing', 'push_back')}
        className="absolute top-6 left-6 flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[#424754]/30 bg-[#131b2e] text-[#c2c6d6] text-body-sm hover:text-[#adc6ff] transition-colors z-20 cursor-pointer"
      >
        <span className="material-symbols-outlined text-[16px]">arrow_back</span>
        Return to Landing
      </button>

      <div className="relative z-10 flex flex-col items-center max-w-md w-full px-6">
        {/* Logo Container */}
        <div className="relative mb-12">
          <div className="absolute inset-0 rounded-full animate-pulse-glow bg-[#adc6ff]/20 blur-xl"></div>
          <div className="relative bg-[#171f33] h-32 w-32 rounded-2xl flex items-center justify-center border border-[#424754]/30 shadow-[0_0_15px_rgba(173,198,255,0.1)]">
            <span
              className="material-symbols-outlined text-[64px] text-[#adc6ff]"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              code
            </span>
          </div>
        </div>

        {/* Typography */}
        <h1 className="font-headline-md text-headline-md text-[#dae2fd] mb-2 tracking-tight">
          NBonline v4
        </h1>
        <p
          className="font-code-sm text-code-sm text-[#4edea3] mb-8 h-5 flex items-center transition-opacity duration-300"
          style={{ opacity: fade ? 1 : 0 }}
        >
          {loadingTexts[textIndex]}
        </p>

        {/* Progress Bar */}
        <div className="w-full max-w-[240px] h-[2px] bg-[#2d3449] rounded-full overflow-hidden relative mb-8">
          <div className="absolute top-0 left-0 h-full w-1/2 bg-[#4edea3] rounded-full animate-progress"></div>
        </div>

        {/* Environment Details */}
        <div className="grid grid-cols-2 gap-4 w-full opacity-80 mb-6">
          <div className="flex flex-col items-center justify-center bg-[#131b2e] rounded border border-[#424754]/20 p-2.5">
            <span className="font-label-caps text-label-caps text-[#c2c6d6] mb-1 uppercase">
              RUNTIME
            </span>
            <span className="font-code-sm text-code-sm text-[#dae2fd]">Python 3.11</span>
          </div>
          <div className="flex flex-col items-center justify-center bg-[#131b2e] rounded border border-[#424754]/20 p-2.5">
            <span className="font-label-caps text-label-caps text-[#c2c6d6] mb-1 uppercase">
              MONACO IDE
            </span>
            <span className="font-code-sm text-code-sm text-[#4edea3]">Initializing</span>
          </div>
        </div>
      </div>
    </div>
  );
};
