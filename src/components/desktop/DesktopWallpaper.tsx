/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useRef } from 'react';
import { WallpaperTheme, WindowId } from './types';
import {
  Monitor,
  Code2,
  Database,
  Terminal,
  Cpu,
  Folder,
  Trophy,
  Globe,
  Settings,
} from 'lucide-react';

interface DesktopWallpaperProps {
  theme: WallpaperTheme;
  onOpenWindow: (id: WindowId) => void;
}

export const DesktopWallpaper: React.FC<DesktopWallpaperProps> = ({ theme, onOpenWindow }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Matrix Rain Canvas Animation (when theme === 'matrix-rain')
  useEffect(() => {
    if (theme !== 'matrix-rain' || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const chars = '0123456789ABCDEFΣΠλμπxyzΩ01'.split('');
    const fontSize = 14;
    const columns = Math.floor(canvas.width / fontSize);
    const drops: number[] = Array(columns).fill(1);

    let animId: number;

    const draw = () => {
      ctx.fillStyle = 'rgba(7, 13, 25, 0.08)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = '#00ff66';
      ctx.font = `${fontSize}px monospace`;

      for (let i = 0; i < drops.length; i++) {
        const text = chars[Math.floor(Math.random() * chars.length)];
        ctx.fillText(text, i * fontSize, drops[i] * fontSize);

        if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
          drops[i] = 0;
        }
        drops[i]++;
      }
      animId = requestAnimationFrame(draw);
    };

    draw();

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, [theme]);

  const desktopShortcuts = [
    {
      id: 'kernel-vm' as WindowId,
      name: 'Linux Kernel VM',
      icon: <Monitor className="w-8 h-8 text-emerald-400 group-hover:scale-110 transition-transform" />,
      color: 'hover:bg-emerald-500/10 hover:border-emerald-500/40',
    },
    {
      id: 'editor' as WindowId,
      name: 'Monaco IDE',
      icon: <Code2 className="w-8 h-8 text-cyan-400 group-hover:scale-110 transition-transform" />,
      color: 'hover:bg-cyan-500/10 hover:border-cyan-500/40',
    },
    {
      id: 'sql-studio' as WindowId,
      name: 'SQLite Studio',
      icon: <Database className="w-8 h-8 text-amber-400 group-hover:scale-110 transition-transform" />,
      color: 'hover:bg-amber-500/10 hover:border-amber-500/40',
    },
    {
      id: 'terminal' as WindowId,
      name: 'Linux Shell',
      icon: <Terminal className="w-8 h-8 text-indigo-400 group-hover:scale-110 transition-transform" />,
      color: 'hover:bg-indigo-500/10 hover:border-indigo-500/40',
    },
    {
      id: 'sysmon' as WindowId,
      name: 'System Monitor',
      icon: <Cpu className="w-8 h-8 text-purple-400 group-hover:scale-110 transition-transform" />,
      color: 'hover:bg-purple-500/10 hover:border-purple-500/40',
    },
    {
      id: 'files' as WindowId,
      name: 'File Manager',
      icon: <Folder className="w-8 h-8 text-blue-400 group-hover:scale-110 transition-transform" />,
      color: 'hover:bg-blue-500/10 hover:border-blue-500/40',
    },
    {
      id: 'challenges' as WindowId,
      name: 'LeetCode Arena',
      icon: <Trophy className="w-8 h-8 text-yellow-400 group-hover:scale-110 transition-transform" />,
      color: 'hover:bg-yellow-500/10 hover:border-yellow-500/40',
    },
    {
      id: 'web-preview' as WindowId,
      name: 'Web Sandbox',
      icon: <Globe className="w-8 h-8 text-teal-400 group-hover:scale-110 transition-transform" />,
      color: 'hover:bg-teal-500/10 hover:border-teal-500/40',
    },
    {
      id: 'settings' as WindowId,
      name: 'OS Settings',
      icon: <Settings className="w-8 h-8 text-zinc-300 group-hover:scale-110 transition-transform" />,
      color: 'hover:bg-zinc-500/10 hover:border-zinc-500/40',
    },
  ];

  return (
    <div className="absolute inset-0 overflow-hidden select-none">
      {/* Background Layer according to Theme */}
      {theme === 'cyber-space' && (
        <div className="absolute inset-0 bg-[#070b15]">
          {/* Cyan Perspective Grid */}
          <div
            className="absolute inset-0 opacity-20 pointer-events-none"
            style={{
              backgroundImage:
                'linear-gradient(to right, #00f2fe 1px, transparent 1px), linear-gradient(to bottom, #00f2fe 1px, transparent 1px)',
              backgroundSize: '40px 40px',
            }}
          />
          {/* Subtle Glowing Radial Nebula */}
          <div className="absolute -top-40 -left-40 w-96 h-96 bg-cyan-600/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
        </div>
      )}

      {theme === 'matrix-rain' && (
        <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none" />
      )}

      {theme === 'midnight-nebula' && (
        <div className="absolute inset-0 bg-gradient-to-br from-[#090b16] via-[#101026] to-[#0a0518]">
          <div className="absolute top-1/4 left-1/3 w-80 h-80 bg-purple-600/15 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-1/3 right-1/4 w-96 h-96 bg-indigo-600/15 rounded-full blur-3xl pointer-events-none" />
        </div>
      )}

      {theme === 'slate-minimal' && (
        <div className="absolute inset-0 bg-[#0f141f]">
          <div
            className="absolute inset-0 opacity-10 pointer-events-none"
            style={{
              backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)',
              backgroundSize: '24px 24px',
            }}
          />
        </div>
      )}

      {/* Desktop Watermark Branding */}
      <div className="absolute right-8 bottom-16 pointer-events-none opacity-20 flex flex-col items-end">
        <div className="text-4xl font-extrabold tracking-tighter text-white font-mono">
          NBonline OS
        </div>
        <div className="text-xs font-mono text-cyan-400">GNU/Linux 6.1 • WebAssembly</div>
      </div>

      {/* Desktop Shortcut Icons Grid */}
      <div className="relative z-10 p-4 grid grid-cols-1 auto-rows-max gap-3 w-32">
        {desktopShortcuts.map((item) => (
          <button
            key={item.id}
            onClick={() => onOpenWindow(item.id)}
            className={`flex flex-col items-center justify-center p-2 rounded-xl border border-transparent transition-all group cursor-pointer ${item.color} active:scale-95`}
          >
            <div className="p-2 rounded-lg bg-zinc-900/60 backdrop-blur-md shadow-md mb-1">
              {item.icon}
            </div>
            <span className="text-[11px] font-medium text-zinc-300 group-hover:text-white text-center leading-tight drop-shadow-md">
              {item.name}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};
