/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useEffect, useRef } from 'react';
import {
  Layers,
  LayoutGrid,
  Search,
  Volume2,
  VolumeX,
  Palette,
  RotateCcw,
  Code2,
  Cpu,
  Monitor,
  Database,
  Terminal,
  Folder,
  Trophy,
  Globe,
  Settings,
} from 'lucide-react';
import { WindowId, WindowState, WallpaperTheme } from './types';
import { NBLogo } from '../NBLogo';
import { getAudioConfig, setAudioConfig, subscribeAudioConfig, playKeyClick } from '../../lib/soundSynthesizer';

interface DesktopTaskbarProps {
  windows: Record<WindowId, WindowState>;
  activeWindowId: WindowId | null;
  wallpaper: WallpaperTheme;
  setWallpaper: (wp: WallpaperTheme) => void;
  onFocusWindow: (id: WindowId) => void;
  onToggleMinimize: (id: WindowId) => void;
  onOpenWindow: (id: WindowId) => void;
  onTileWindows: () => void;
  onCascadeWindows: () => void;
  onMinimizeAll: () => void;
  onSwitchToClassicIDE: () => void;
}

export const DesktopTaskbar: React.FC<DesktopTaskbarProps> = ({
  windows,
  activeWindowId,
  wallpaper,
  setWallpaper,
  onFocusWindow,
  onToggleMinimize,
  onOpenWindow,
  onTileWindows,
  onCascadeWindows,
  onMinimizeAll,
  onSwitchToClassicIDE,
}) => {
  const [isStartOpen, setIsStartOpen] = useState(false);
  const [isWallpaperMenuOpen, setIsWallpaperMenuOpen] = useState(false);
  const [currentTime, setCurrentTime] = useState<string>('');
  const [currentDate, setCurrentDate] = useState<string>('');
  const [soundMuted, setSoundMuted] = useState<boolean>(() => getAudioConfig().muted);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    return subscribeAudioConfig((cfg) => {
      setSoundMuted(cfg.muted);
    });
  }, []);

  const startMenuRef = useRef<HTMLDivElement>(null);
  const wallpaperMenuRef = useRef<HTMLDivElement>(null);

  // Digital clock
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      );
      setCurrentDate(now.toLocaleDateString([], { month: 'short', day: 'numeric' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Close menus on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (startMenuRef.current && !startMenuRef.current.contains(e.target as Node)) {
        setIsStartOpen(false);
      }
      if (wallpaperMenuRef.current && !wallpaperMenuRef.current.contains(e.target as Node)) {
        setIsWallpaperMenuOpen(false);
      }
    };
    window.addEventListener('mousedown', handleClickOutside);
    return () => window.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const openWindows = Object.values(windows).filter((w) => w.isOpen);

  const appLaunchList = [
    {
      id: 'kernel-vm' as WindowId,
      name: 'Real Linux Kernel VM',
      desc: 'x86 Virtual Machine, SeaBIOS & Linux 6.1 Boot',
      icon: <Monitor className="w-5 h-5 text-emerald-400" />,
      badge: 'x86 Real',
    },
    {
      id: 'editor' as WindowId,
      name: 'Monaco Code Studio',
      desc: 'Python, TS, JS, C++, Rust with Pyodide runtime',
      icon: <Code2 className="w-5 h-5 text-cyan-400" />,
      badge: 'IDE',
    },
    {
      id: 'sql-studio' as WindowId,
      name: 'SQLite 3.45 Workbench',
      desc: 'IndexedDB persistent SQL database & schema browser',
      icon: <Database className="w-5 h-5 text-amber-400" />,
      badge: 'SQL',
    },
    {
      id: 'terminal' as WindowId,
      name: 'Linux Terminal Shell',
      desc: 'Ext4 VFS, GNU coreutils, bash, vi, python',
      icon: <Terminal className="w-5 h-5 text-indigo-400" />,
      badge: 'Bash',
    },
    {
      id: 'sysmon' as WindowId,
      name: 'System Monitor & Top',
      desc: 'Live CPU sparkline, memory & process killer',
      icon: <Cpu className="w-5 h-5 text-purple-400" />,
      badge: 'Sys',
    },
    {
      id: 'files' as WindowId,
      name: 'File Explorer',
      desc: 'Browse workspace files, folders, and virtual disk',
      icon: <Folder className="w-5 h-5 text-blue-400" />,
      badge: 'Files',
    },
    {
      id: 'challenges' as WindowId,
      name: 'LeetCode Arena',
      desc: 'Solve algorithm problems and test solutions',
      icon: <Trophy className="w-5 h-5 text-yellow-400" />,
      badge: 'Arena',
    },
    {
      id: 'web-preview' as WindowId,
      name: 'Live Web Sandbox',
      desc: 'HTML, CSS, JS live browser runner with reload',
      icon: <Globe className="w-5 h-5 text-teal-400" />,
      badge: 'Web',
    },
    {
      id: 'settings' as WindowId,
      name: 'OS & System Settings',
      desc: 'Wallpapers, audio, terminal prompts, storage, key shortcuts',
      icon: <Settings className="w-5 h-5 text-zinc-300" />,
      badge: 'Prefs',
    },
  ];

  const filteredApps = appLaunchList.filter((a) =>
    a.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    a.desc.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <>
      {/* Start Menu Popup */}
      {isStartOpen && (
        <div
          ref={startMenuRef}
          className="absolute bottom-12 left-2 w-96 max-w-[calc(100vw-16px)] bg-[#0d1322]/95 backdrop-blur-xl border border-cyan-500/30 rounded-xl shadow-[0_20px_60px_rgba(0,0,0,0.9)] z-[9999] overflow-hidden flex flex-col animate-in fade-in slide-in-from-bottom-2 duration-150"
        >
          {/* Header */}
          <div className="p-3.5 border-b border-zinc-800 bg-[#12192c] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <NBLogo size="sm" showText={false} />
              <div>
                <div className="font-bold text-sm text-white flex items-center gap-1.5">
                  NBonline OS <span className="text-[10px] text-cyan-400 font-mono">v5.11</span>
                </div>
                <div className="text-[10px] text-zinc-400">GNU/Linux 6.1 WebAssembly System</div>
              </div>
            </div>
            <button
              onClick={() => {
                setIsStartOpen(false);
                onSwitchToClassicIDE();
              }}
              className="px-2 py-1 rounded bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/40 text-indigo-300 text-[11px] font-medium flex items-center gap-1 transition-colors cursor-pointer"
              title="Return to classic single-window docked editor"
            >
              <LayoutGrid className="w-3 h-3" />
              <span>Docked IDE</span>
            </button>
          </div>

          {/* Search Box */}
          <div className="p-2.5 border-b border-zinc-800 bg-[#090d16]">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-2.5 top-2 text-zinc-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search applications, tools, system..."
                className="w-full bg-[#141b2e] border border-zinc-700/60 rounded-lg px-2 pl-8 py-1.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-cyan-500"
                autoFocus
              />
            </div>
          </div>

          {/* Applications Grid */}
          <div className="p-2 max-h-80 overflow-y-auto space-y-1">
            <div className="px-2 py-1 text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">
              Installed Applications
            </div>
            {filteredApps.map((app) => (
              <button
                key={app.id}
                onClick={() => {
                  onOpenWindow(app.id);
                  setIsStartOpen(false);
                }}
                className="w-full p-2 rounded-lg hover:bg-[#151e36] text-left flex items-center justify-between group transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="p-2 rounded-lg bg-[#141b2e] group-hover:bg-[#1a2544] transition-colors shrink-0">
                    {app.icon}
                  </div>
                  <div className="min-w-0">
                    <div className="font-semibold text-xs text-zinc-200 group-hover:text-cyan-300 truncate">
                      {app.name}
                    </div>
                    <div className="text-[10px] text-zinc-400 truncate">{app.desc}</div>
                  </div>
                </div>
                <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-400 shrink-0">
                  {app.badge}
                </span>
              </button>
            ))}
          </div>

          {/* Window Organization & System Controls Footer */}
          <div className="p-2.5 bg-[#0b0f1a] border-t border-zinc-800 flex items-center justify-between text-xs">
            <div className="flex items-center gap-1 text-[11px] text-zinc-400">
              <button
                onClick={() => {
                  onTileWindows();
                  setIsStartOpen(false);
                }}
                className="px-2 py-1 rounded hover:bg-zinc-800 text-zinc-300 transition-colors cursor-pointer"
              >
                Tile All
              </button>
              <button
                onClick={() => {
                  onCascadeWindows();
                  setIsStartOpen(false);
                }}
                className="px-2 py-1 rounded hover:bg-zinc-800 text-zinc-300 transition-colors cursor-pointer"
              >
                Cascade
              </button>
              <button
                onClick={() => {
                  onMinimizeAll();
                  setIsStartOpen(false);
                }}
                className="px-2 py-1 rounded hover:bg-zinc-800 text-zinc-300 transition-colors cursor-pointer"
              >
                Minimize All
              </button>
            </div>

            <button
              onClick={() => {
                window.location.reload();
              }}
              className="p-1.5 rounded hover:bg-rose-950/60 text-zinc-400 hover:text-rose-300 transition-colors cursor-pointer"
              title="Restart Desktop OS"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Wallpaper Theme Menu */}
      {isWallpaperMenuOpen && (
        <div
          ref={wallpaperMenuRef}
          className="absolute bottom-12 right-16 w-52 bg-[#0d1322]/95 backdrop-blur-xl border border-cyan-500/30 rounded-xl shadow-2xl z-[9999] p-2 space-y-1 text-xs animate-in fade-in duration-150"
        >
          <div className="px-2 py-1 text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">
            Desktop Wallpaper
          </div>
          {(
            [
              { id: 'cyber-space', label: 'Cyber Space & Grid' },
              { id: 'matrix-rain', label: 'Matrix Digital Rain' },
              { id: 'midnight-nebula', label: 'Midnight Nebula' },
              { id: 'slate-minimal', label: 'Minimal Slate Dark' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              onClick={() => {
                setWallpaper(t.id);
                setIsWallpaperMenuOpen(false);
              }}
              className={`w-full px-2.5 py-1.5 rounded-lg text-left text-xs transition-colors cursor-pointer flex items-center justify-between ${
                wallpaper === t.id
                  ? 'bg-cyan-500/20 text-cyan-300 font-semibold'
                  : 'text-zinc-300 hover:bg-zinc-800/80'
              }`}
            >
              <span>{t.label}</span>
              {wallpaper === t.id && <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />}
            </button>
          ))}
        </div>
      )}

      {/* Main Taskbar Container */}
      <footer className="absolute bottom-0 left-0 right-0 h-11 bg-[#0a0f1c]/90 backdrop-blur-md border-t border-cyan-500/20 flex items-center justify-between px-2 shrink-0 z-[9000] select-none text-xs">
        {/* Left: Start Button & Pinned Quick Launchers */}
        <div className="flex items-center gap-1.5 min-w-0">
          {/* Start Menu Button */}
          <button
            onClick={() => {
              playKeyClick();
              setIsStartOpen(!isStartOpen);
            }}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-2 font-bold tracking-tight text-white transition-all cursor-pointer shadow-sm ${
              isStartOpen
                ? 'bg-gradient-to-r from-cyan-600 to-blue-600 shadow-cyan-500/30 ring-1 ring-cyan-400'
                : 'bg-gradient-to-r from-[#17233e] to-[#121c32] hover:from-[#1e2f54] hover:to-[#172542] border border-cyan-500/30'
            }`}
          >
            <NBLogo size="xs" showText={false} />
            <span className="text-xs">Start</span>
          </button>

          <div className="h-4 w-px bg-zinc-700/60 mx-1" />

          {/* Active / Running Window Pills */}
          <div className="flex items-center gap-1 overflow-x-auto scrollbar-none py-0.5">
            {openWindows.map((win) => {
              const isActive = activeWindowId === win.id && !win.isMinimized;
              return (
                <button
                  key={win.id}
                  onClick={() => {
                    playKeyClick();
                    if (isActive) {
                      onToggleMinimize(win.id);
                    } else if (win.isMinimized) {
                      onToggleMinimize(win.id);
                      onFocusWindow(win.id);
                    } else {
                      onFocusWindow(win.id);
                    }
                  }}
                  className={`px-2.5 py-1 rounded-md text-xs flex items-center gap-1.5 transition-all cursor-pointer max-w-[150px] shrink-0 border ${
                    isActive
                      ? 'bg-cyan-500/20 border-cyan-500/50 text-cyan-200 font-semibold shadow-xs'
                      : win.isMinimized
                      ? 'bg-zinc-900/60 border-zinc-800 text-zinc-500 hover:text-zinc-300'
                      : 'bg-zinc-800/50 border-zinc-700/60 text-zinc-300 hover:bg-zinc-800'
                  }`}
                  title={`${win.title}${win.isMinimized ? ' (Minimized)' : ''}`}
                >
                  <div className="w-3.5 h-3.5 shrink-0">{win.icon}</div>
                  <span className="truncate">{win.title}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: System Tray & Clock */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Quick Wallpaper Switcher */}
          <button
            onClick={() => setIsWallpaperMenuOpen(!isWallpaperMenuOpen)}
            className="p-1.5 rounded-lg hover:bg-zinc-800/80 text-zinc-400 hover:text-cyan-300 transition-colors cursor-pointer"
            title="Change Desktop Wallpaper"
          >
            <Palette className="w-3.5 h-3.5" />
          </button>

          {/* Sound Toggle */}
          <button
            onClick={() => setAudioConfig({ muted: !soundMuted })}
            className="p-1.5 rounded-lg hover:bg-zinc-800/80 text-zinc-400 hover:text-cyan-300 transition-colors cursor-pointer"
            title={soundMuted ? 'Unmute OS Sound Effects' : 'Mute OS Sound Effects'}
          >
            {soundMuted ? <VolumeX className="w-3.5 h-3.5 text-rose-400" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>

          {/* Switch to Classic Docked IDE */}
          <button
            onClick={onSwitchToClassicIDE}
            className="hidden sm:flex items-center gap-1 px-2 py-1 rounded-lg bg-indigo-600/15 hover:bg-indigo-600/25 border border-indigo-500/30 text-indigo-300 text-[11px] font-medium cursor-pointer transition-colors"
            title="Switch back to Classic Docked IDE layout"
          >
            <LayoutGrid className="w-3 h-3" />
            <span>Classic IDE</span>
          </button>

          {/* Digital Clock */}
          <div className="flex flex-col items-end text-[11px] font-mono leading-tight px-1 cursor-default">
            <span className="text-zinc-200 font-semibold">{currentTime}</span>
            <span className="text-[10px] text-zinc-500">{currentDate}</span>
          </div>

          {/* Show Desktop Bar (Windows-style extreme right vertical strip) */}
          <div
            onClick={onMinimizeAll}
            className="w-1.5 h-7 bg-zinc-700/40 hover:bg-cyan-500 rounded-xs cursor-pointer transition-colors ml-1"
            title="Show Desktop (Minimize All Windows)"
          />
        </div>
      </footer>
    </>
  );
};
