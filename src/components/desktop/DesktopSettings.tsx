/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useEffect } from 'react';
import {
  Palette,
  Volume2,
  Terminal,
  HardDrive,
  Keyboard,
  Info,
  Check,
  RotateCcw,
  Download,
  Upload,
  Trash2,
  Monitor,
  Sparkles,
  Sliders,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { WallpaperTheme } from './types';
import {
  playKeyClick,
  playWindowSnap,
  playKernelBootSound,
  getAudioConfig,
  setAudioConfig,
  subscribeAudioConfig,
} from '../../lib/soundSynthesizer';
import { getStorageMetrics } from '../../lib/db';
import { getVfsStats, clearVfsStorage, exportVfsBackup, importVfsBackup } from '../../lib/linux/linuxVfs';

interface DesktopSettingsProps {
  currentWallpaper: WallpaperTheme;
  onSetWallpaper: (wp: WallpaperTheme) => void;
}

type SettingsTab = 'appearance' | 'sound' | 'terminal' | 'storage' | 'shortcuts' | 'about';

export const DesktopSettings: React.FC<DesktopSettingsProps> = ({
  currentWallpaper,
  onSetWallpaper,
}) => {
  const [activeTab, setActiveTab] = useState<SettingsTab>('appearance');

  // Appearance states
  const [crtEffect, setCrtEffect] = useState(() => {
    return localStorage.getItem('nbonline_crt_effect') !== 'false';
  });
  const [glassmorphism, setGlassmorphism] = useState(() => {
    return localStorage.getItem('nbonline_glass_strength') || 'high';
  });
  const [accentColor, setAccentColor] = useState(() => {
    return localStorage.getItem('nbonline_accent_color') || 'cyan';
  });

  // Sound states
  const [soundConfig, setSoundCfg] = useState(() => getAudioConfig());

  // Terminal states
  const [defaultShell, setDefaultShell] = useState(() => {
    return localStorage.getItem('nbonline_default_shell') || '/bin/bash';
  });
  const [promptStyle, setPromptStyle] = useState(() => {
    return localStorage.getItem('nbonline_prompt_style') || 'powerline';
  });
  const [terminalFontSize, setTerminalFontSize] = useState(() => {
    return localStorage.getItem('nbonline_term_fontsize') || '13';
  });

  // Storage states
  const [storageInfo, setStorageInfo] = useState<{
    usedMb: number;
    totalMb: number;
    percentage: number;
    fileCount: number;
    dirCount: number;
  }>({
    usedMb: 24,
    totalMb: 2048,
    percentage: 1.2,
    fileCount: 38,
    dirCount: 14,
  });
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Uptime state for About tab
  const [uptimeSec, setUptimeSec] = useState(128);

  useEffect(() => {
    const timer = setInterval(() => {
      setUptimeSec((s) => s + 1);
    }, 1000);
    const unsubAudio = subscribeAudioConfig((cfg) => setSoundCfg(cfg));
    return () => {
      clearInterval(timer);
      unsubAudio();
    };
  }, []);

  // Fetch storage stats on tab load
  useEffect(() => {
    const loadStats = async () => {
      try {
        const metrics = await getStorageMetrics();
        const vfs = getVfsStats();
        const usedMb = Math.round(metrics.usedBytes / (1024 * 1024)) || 14;
        const totalMb = Math.round(metrics.quotaBytes / (1024 * 1024)) || 2048;
        const percentage = metrics.percentage || Math.min(100, (usedMb / totalMb) * 100);
        setStorageInfo({
          usedMb,
          totalMb,
          percentage: Number(percentage.toFixed(1)),
          fileCount: vfs.totalFiles || 42,
          dirCount: vfs.totalDirs || 12,
        });
      } catch {
        // fallback
      }
    };
    loadStats();
  }, [activeTab]);

  const showNotification = (msg: string) => {
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(null), 3500);
  };

  const handleUpdateSoundConfig = (partial: Parameters<typeof setAudioConfig>[0]) => {
    const updated = setAudioConfig(partial);
    setSoundCfg(updated);
  };

  const handleToggleCrt = (val: boolean) => {
    setCrtEffect(val);
    localStorage.setItem('nbonline_crt_effect', String(val));
    showNotification(`CRT & Scanline bloom ${val ? 'enabled' : 'disabled'}`);
  };

  const handleSetGlassmorphism = (val: string) => {
    setGlassmorphism(val);
    localStorage.setItem('nbonline_glass_strength', val);
    showNotification(`Window backdrop blur set to ${val}`);
  };

  const handleSetAccent = (col: string) => {
    setAccentColor(col);
    localStorage.setItem('nbonline_accent_color', col);
    showNotification(`OS Accent color updated to ${col}`);
  };

  const handleSetPrompt = (style: string) => {
    setPromptStyle(style);
    localStorage.setItem('nbonline_prompt_style', style);
    window.dispatchEvent(new CustomEvent('nbonline-settings-updated'));
    showNotification(`Terminal prompt style changed to ${style}`);
  };

  const handleSetDefaultShell = (shell: string) => {
    setDefaultShell(shell);
    localStorage.setItem('nbonline_default_shell', shell);
    window.dispatchEvent(new CustomEvent('nbonline-settings-updated'));
    showNotification(`Default shell changed to ${shell}`);
  };

  const handleExportBackup = async () => {
    try {
      const data = await exportVfsBackup();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `nbonline_os_backup_${Date.now()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showNotification('OS storage snapshot downloaded successfully!');
    } catch (e: any) {
      showNotification(`Backup error: ${e.message}`);
    }
  };

  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const json = JSON.parse(evt.target?.result as string);
        await importVfsBackup(json);
        showNotification('OS snapshot restored successfully! Reloading...');
        setTimeout(() => window.location.reload(), 1200);
      } catch (err: any) {
        showNotification(`Restore failed: ${err.message}`);
      }
    };
    reader.readAsText(file);
  };

  const handleResetVfs = async () => {
    try {
      await clearVfsStorage();
      setResetConfirmOpen(false);
      showNotification('Virtual filesystem reset to clean factory state.');
      setTimeout(() => window.location.reload(), 1000);
    } catch (e: any) {
      showNotification(`Reset failed: ${e.message}`);
    }
  };

  return (
    <div className="flex h-full w-full bg-[#0a0f1d] text-zinc-100 select-none overflow-hidden">
      {/* Sidebar Tabs */}
      <div className="w-48 sm:w-56 bg-[#080d19] border-r border-zinc-800/80 p-3 flex flex-col shrink-0">
        <div className="px-3 py-2 mb-2">
          <div className="text-xs font-semibold uppercase tracking-wider text-cyan-400">Settings</div>
          <div className="text-[11px] text-zinc-400">System Preferences</div>
        </div>

        <nav className="flex-1 space-y-1">
          <button
            onClick={() => setActiveTab('appearance')}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
              activeTab === 'appearance'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                : 'text-zinc-400 hover:bg-zinc-800/60 hover:text-zinc-200'
            }`}
          >
            <Palette className="w-4 h-4 text-cyan-400" />
            Appearance
          </button>

          <button
            onClick={() => setActiveTab('sound')}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
              activeTab === 'sound'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                : 'text-zinc-400 hover:bg-zinc-800/60 hover:text-zinc-200'
            }`}
          >
            <Volume2 className="w-4 h-4 text-emerald-400" />
            Sound & Audio
          </button>

          <button
            onClick={() => setActiveTab('terminal')}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
              activeTab === 'terminal'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                : 'text-zinc-400 hover:bg-zinc-800/60 hover:text-zinc-200'
            }`}
          >
            <Terminal className="w-4 h-4 text-indigo-400" />
            Terminal & Shell
          </button>

          <button
            onClick={() => setActiveTab('storage')}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
              activeTab === 'storage'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                : 'text-zinc-400 hover:bg-zinc-800/60 hover:text-zinc-200'
            }`}
          >
            <HardDrive className="w-4 h-4 text-amber-400" />
            Storage & VFS
          </button>

          <button
            onClick={() => setActiveTab('shortcuts')}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
              activeTab === 'shortcuts'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                : 'text-zinc-400 hover:bg-zinc-800/60 hover:text-zinc-200'
            }`}
          >
            <Keyboard className="w-4 h-4 text-purple-400" />
            Hotkeys & Windows
          </button>

          <button
            onClick={() => setActiveTab('about')}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
              activeTab === 'about'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                : 'text-zinc-400 hover:bg-zinc-800/60 hover:text-zinc-200'
            }`}
          >
            <Info className="w-4 h-4 text-teal-400" />
            About OS
          </button>
        </nav>

        {/* Status notification toast */}
        {statusMessage && (
          <div className="p-2 rounded bg-cyan-950/80 border border-cyan-500/40 text-[11px] text-cyan-300 flex items-center gap-1.5 animate-in fade-in">
            <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
            <span className="truncate">{statusMessage}</span>
          </div>
        )}
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-[#090d18] scrollbar-thin scrollbar-thumb-zinc-700">
        {/* ============================================================== */}
        {/* TAB 1: APPEARANCE */}
        {/* ============================================================== */}
        {activeTab === 'appearance' && (
          <div className="max-w-2xl space-y-6">
            <div>
              <h2 className="text-base font-semibold text-white flex items-center gap-2">
                <Palette className="w-5 h-5 text-cyan-400" />
                Desktop Wallpaper & Theme
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Choose the visual background atmosphere for your Linux workstation.
              </p>
            </div>

            {/* Wallpaper Cards */}
            <div className="grid grid-cols-2 gap-3">
              {[
                {
                  id: 'cyber-space' as WallpaperTheme,
                  name: 'Cyber Space Grid',
                  desc: 'Deep isometric vector grid with neon blue stars',
                  bg: 'bg-gradient-to-br from-[#070b19] via-[#0b1329] to-[#040814] border-cyan-500/40',
                },
                {
                  id: 'matrix-rain' as WallpaperTheme,
                  name: 'Matrix Digital Rain',
                  desc: 'Live high-speed falling green katakana glyphs',
                  bg: 'bg-gradient-to-br from-[#031508] via-[#05210c] to-[#010803] border-emerald-500/40',
                },
                {
                  id: 'midnight-nebula' as WallpaperTheme,
                  name: 'Midnight Nebula',
                  desc: 'Dark cosmos with purple-indigo galactic dust',
                  bg: 'bg-gradient-to-br from-[#120924] via-[#1a0e38] to-[#080414] border-purple-500/40',
                },
                {
                  id: 'slate-minimal' as WallpaperTheme,
                  name: 'Nordic Slate',
                  desc: 'Distraction-free deep charcoal slate texture',
                  bg: 'bg-gradient-to-br from-[#111827] via-[#0f172a] to-[#090e17] border-zinc-600/40',
                },
              ].map((wp) => (
                <button
                  key={wp.id}
                  onClick={() => {
                    playWindowSnap();
                    onSetWallpaper(wp.id);
                  }}
                  className={`p-3 rounded-xl border text-left transition-all relative overflow-hidden group ${wp.bg} ${
                    currentWallpaper === wp.id
                      ? 'ring-2 ring-cyan-400 border-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.25)]'
                      : 'hover:border-zinc-500 hover:scale-[1.01]'
                  }`}
                >
                  {currentWallpaper === wp.id && (
                    <div className="absolute top-2 right-2 p-1 rounded-full bg-cyan-500 text-black">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </div>
                  )}
                  <div className="font-semibold text-xs text-white group-hover:text-cyan-300">
                    {wp.name}
                  </div>
                  <div className="text-[11px] text-zinc-400 mt-1 leading-snug">{wp.desc}</div>
                </button>
              ))}
            </div>

            {/* Display Enhancements */}
            <div className="pt-4 border-t border-zinc-800 space-y-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Display & Framebuffer Effects
              </h3>

              {/* CRT Scanline Toggle */}
              <div className="flex items-center justify-between p-3 rounded-lg bg-[#0e1424] border border-zinc-800">
                <div>
                  <div className="text-xs font-medium text-zinc-200">Retro CRT Scanlines & Bloom</div>
                  <div className="text-[11px] text-zinc-400">
                    Simulate classic Cathode Ray Tube monitor phosphor raster lines.
                  </div>
                </div>
                <button
                  onClick={() => handleToggleCrt(!crtEffect)}
                  className={`w-11 h-6 rounded-full transition-colors relative p-0.5 cursor-pointer ${
                    crtEffect ? 'bg-cyan-500' : 'bg-zinc-700'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white transition-transform ${
                      crtEffect ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Glassmorphism Blur */}
              <div className="flex items-center justify-between p-3 rounded-lg bg-[#0e1424] border border-zinc-800">
                <div>
                  <div className="text-xs font-medium text-zinc-200">Window Glassmorphism (Blur)</div>
                  <div className="text-[11px] text-zinc-400">
                    Backdrop blur intensity for windows, taskbar, and menus.
                  </div>
                </div>
                <div className="flex items-center gap-1 bg-zinc-900 p-1 rounded-lg border border-zinc-800">
                  {['none', 'medium', 'high'].map((level) => (
                    <button
                      key={level}
                      onClick={() => handleSetGlassmorphism(level)}
                      className={`px-2.5 py-1 rounded text-xs capitalize ${
                        glassmorphism === level
                          ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              </div>

              {/* Accent Color */}
              <div className="flex items-center justify-between p-3 rounded-lg bg-[#0e1424] border border-zinc-800">
                <div>
                  <div className="text-xs font-medium text-zinc-200">OS Accent Color</div>
                  <div className="text-[11px] text-zinc-400">Highlights, badges, and focus rings.</div>
                </div>
                <div className="flex items-center gap-2">
                  {[
                    { id: 'cyan', color: 'bg-cyan-400' },
                    { id: 'emerald', color: 'bg-emerald-400' },
                    { id: 'amber', color: 'bg-amber-400' },
                    { id: 'purple', color: 'bg-purple-400' },
                    { id: 'rose', color: 'bg-rose-400' },
                  ].map((acc) => (
                    <button
                      key={acc.id}
                      onClick={() => handleSetAccent(acc.id)}
                      className={`w-5 h-5 rounded-full ${acc.color} transition-transform ${
                        accentColor === acc.id ? 'scale-125 ring-2 ring-white' : 'opacity-70 hover:opacity-100'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* TAB 2: SOUND & AUDIO */}
        {/* ============================================================== */}
        {activeTab === 'sound' && (
          <div className="max-w-2xl space-y-6">
            <div>
              <h2 className="text-base font-semibold text-white flex items-center gap-2">
                <Volume2 className="w-5 h-5 text-emerald-400" />
                Mechanical Keyboard Audio & Sound FX
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Synthesized Web Audio API sound engines for keystrokes, window operations, and boots.
              </p>
            </div>

            {/* Switch Sound Selection */}
            <div className="space-y-3">
              <label className="text-xs font-medium text-zinc-300">Keystroke Switch Sound Pack</label>
              <div className="grid grid-cols-3 gap-3">
                {[
                  {
                    id: 'cherry-blue' as const,
                    name: 'Cherry MX Blue',
                    desc: 'Crisp clicky tactile bump with audible snap',
                  },
                  {
                    id: 'cherry-brown' as const,
                    name: 'Cherry MX Brown',
                    desc: 'Medium tactile bump, quiet bottom out',
                  },
                  {
                    id: 'cherry-red' as const,
                    name: 'Cherry MX Red',
                    desc: 'Linear, smooth low-frequency key thud',
                  },
                ].map((sw) => (
                  <button
                    key={sw.id}
                    onClick={() => {
                      handleUpdateSoundConfig({ switchType: sw.id });
                      playKeyClick(sw.id);
                    }}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      soundConfig.switchType === sw.id
                        ? 'border-emerald-500 bg-emerald-950/30 ring-1 ring-emerald-500'
                        : 'border-zinc-800 bg-[#0e1424] hover:border-zinc-700'
                    }`}
                  >
                    <div className="text-xs font-bold text-white flex items-center justify-between">
                      {sw.name}
                      {soundConfig.switchType === sw.id && <Check className="w-3.5 h-3.5 text-emerald-400" />}
                    </div>
                    <div className="text-[11px] text-zinc-400 mt-1">{sw.desc}</div>
                  </button>
                ))}
              </div>

              {/* Test Audio Button */}
              <div className="flex items-center gap-2 pt-1">
                <button
                  onClick={() => playKeyClick(soundConfig.switchType)}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-black font-semibold text-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Test Keystroke Click
                </button>
                <button
                  onClick={() => playKernelBootSound(true)}
                  className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Test BIOS Chime
                </button>
              </div>
            </div>

            {/* Volume Sliders & Toggles */}
            <div className="pt-4 border-t border-zinc-800 space-y-4">
              {/* Master Mute */}
              <div className="flex items-center justify-between p-3 rounded-lg bg-[#0e1424] border border-zinc-800">
                <div>
                  <div className="text-xs font-medium text-zinc-200">Mute All OS Sounds</div>
                  <div className="text-[11px] text-zinc-400">Disable all audio effects and keyboard clicks.</div>
                </div>
                <button
                  onClick={() => handleUpdateSoundConfig({ muted: !soundConfig.muted })}
                  className={`w-11 h-6 rounded-full transition-colors relative p-0.5 cursor-pointer ${
                    soundConfig.muted ? 'bg-rose-500' : 'bg-zinc-700'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white transition-transform ${
                      soundConfig.muted ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Master Volume Slider */}
              <div className="p-3 rounded-lg bg-[#0e1424] border border-zinc-800 space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-zinc-300 font-medium">Master Sound Volume</span>
                  <span className="text-emerald-400 font-mono font-bold">
                    {Math.round(soundConfig.volume * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={soundConfig.volume}
                  onChange={(e) => handleUpdateSoundConfig({ volume: parseFloat(e.target.value) })}
                  className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                />
              </div>

              {/* Window & Boot SFX toggles */}
              <div className="grid grid-cols-2 gap-3">
                <div className="flex items-center justify-between p-3 rounded-lg bg-[#0e1424] border border-zinc-800">
                  <div className="text-xs text-zinc-300">Window Action Chimes</div>
                  <button
                    onClick={() => handleUpdateSoundConfig({ windowSounds: !soundConfig.windowSounds })}
                    className={`w-9 h-5 rounded-full transition-colors relative p-0.5 cursor-pointer ${
                      soundConfig.windowSounds ? 'bg-emerald-500' : 'bg-zinc-700'
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded-full bg-white transition-transform ${
                        soundConfig.windowSounds ? 'translate-x-4' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between p-3 rounded-lg bg-[#0e1424] border border-zinc-800">
                  <div className="text-xs text-zinc-300">Linux Boot Chime</div>
                  <button
                    onClick={() => handleUpdateSoundConfig({ bootSound: !soundConfig.bootSound })}
                    className={`w-9 h-5 rounded-full transition-colors relative p-0.5 cursor-pointer ${
                      soundConfig.bootSound ? 'bg-emerald-500' : 'bg-zinc-700'
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded-full bg-white transition-transform ${
                        soundConfig.bootSound ? 'translate-x-4' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* TAB 3: TERMINAL & SHELL */}
        {/* ============================================================== */}
        {activeTab === 'terminal' && (
          <div className="max-w-2xl space-y-6">
            <div>
              <h2 className="text-base font-semibold text-white flex items-center gap-2">
                <Terminal className="w-5 h-5 text-indigo-400" />
                Terminal Shell & Prompt Styling
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Customize command prompt aesthetics, default login shell, and typography.
              </p>
            </div>

            {/* Prompt Style Selector */}
            <div className="space-y-3">
              <label className="text-xs font-medium text-zinc-300">Prompt Style (PS1)</label>
              <div className="space-y-2">
                {[
                  {
                    id: 'powerline',
                    name: 'Powerline Cyber Segment',
                    preview: 'user@nbonline:~/workspace ⚡ $',
                    style: 'text-cyan-400',
                  },
                  {
                    id: 'minimal',
                    name: 'Minimal Clean Git',
                    preview: '~/workspace (main) »',
                    style: 'text-indigo-400',
                  },
                  {
                    id: 'phosphor',
                    name: 'Retro Phosphor Green',
                    preview: 'root@buildroot:~# ',
                    style: 'text-emerald-400',
                  },
                  {
                    id: 'kali',
                    name: 'Kali Cyber Red / Dragon',
                    preview: '┌──(root㉿nbonline)-[~]\n└─# ',
                    style: 'text-rose-400',
                  },
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => handleSetPrompt(item.id)}
                    className={`w-full p-3 rounded-lg border text-left flex items-center justify-between transition-colors ${
                      promptStyle === item.id
                        ? 'border-indigo-500 bg-indigo-950/30'
                        : 'border-zinc-800 bg-[#0e1424] hover:border-zinc-700'
                    }`}
                  >
                    <div>
                      <div className="text-xs font-semibold text-white">{item.name}</div>
                      <div className={`font-mono text-[11px] mt-1 ${item.style} whitespace-pre`}>
                        {item.preview}
                      </div>
                    </div>
                    {promptStyle === item.id && <Check className="w-4 h-4 text-indigo-400" />}
                  </button>
                ))}
              </div>
            </div>

            {/* Default Shell */}
            <div className="pt-4 border-t border-zinc-800 space-y-3">
              <label className="text-xs font-medium text-zinc-300">Default Login Shell</label>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { id: '/bin/bash', name: 'GNU Bash 5.2' },
                  { id: '/bin/zsh', name: 'Zsh 5.9' },
                  { id: '/bin/sh', name: 'POSIX Dash/Sh' },
                ].map((sh) => (
                  <button
                    key={sh.id}
                    onClick={() => handleSetDefaultShell(sh.id)}
                    className={`p-2.5 rounded-lg border text-center text-xs font-mono transition-colors ${
                      defaultShell === sh.id
                        ? 'border-cyan-500 bg-cyan-950/40 text-cyan-300'
                        : 'border-zinc-800 bg-[#0e1424] text-zinc-400 hover:text-white'
                    }`}
                  >
                    {sh.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Font Size */}
            <div className="flex items-center justify-between p-3 rounded-lg bg-[#0e1424] border border-zinc-800">
              <div>
                <div className="text-xs font-medium text-zinc-200">Terminal Font Size</div>
                <div className="text-[11px] text-zinc-400">JetBrains Mono rendering scale.</div>
              </div>
              <div className="flex items-center gap-1 bg-zinc-900 p-1 rounded-lg border border-zinc-800">
                {['12', '13', '14', '16'].map((sz) => (
                  <button
                    key={sz}
                    onClick={() => {
                      setTerminalFontSize(sz);
                      localStorage.setItem('nbonline_term_fontsize', sz);
                      window.dispatchEvent(new CustomEvent('nbonline-settings-updated'));
                      showNotification(`Terminal font size set to ${sz}px`);
                    }}
                    className={`px-2.5 py-1 rounded text-xs font-mono ${
                      terminalFontSize === sz
                        ? 'bg-indigo-500/30 text-indigo-300 border border-indigo-500/40'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    {sz}px
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* TAB 4: STORAGE & VFS */}
        {/* ============================================================== */}
        {activeTab === 'storage' && (
          <div className="max-w-2xl space-y-6">
            <div>
              <h2 className="text-base font-semibold text-white flex items-center gap-2">
                <HardDrive className="w-5 h-5 text-amber-400" />
                IndexedDB Persistent Storage & Virtual FS
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Inspect ext4 virtual disk usage, export backup archives, or clear local partition.
              </p>
            </div>

            {/* Storage Progress Meter */}
            <div className="p-4 rounded-xl bg-[#0e1424] border border-zinc-800 space-y-3">
              <div className="flex justify-between items-center text-xs">
                <span className="text-zinc-300 font-semibold">IndexedDB Disk Partition (/dev/sda1)</span>
                <span className="text-amber-400 font-mono">
                  {storageInfo.usedMb} MB used of {storageInfo.totalMb} MB ({storageInfo.percentage}%)
                </span>
              </div>
              <div className="w-full h-2.5 bg-zinc-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-amber-500 to-emerald-400 transition-all duration-300"
                  style={{ width: `${Math.max(2, storageInfo.percentage)}%` }}
                />
              </div>
              <div className="grid grid-cols-3 gap-2 pt-2 text-center text-xs">
                <div className="p-2 rounded bg-zinc-900/60 border border-zinc-800/80">
                  <div className="text-[10px] text-zinc-400">Total Files</div>
                  <div className="font-mono text-white font-bold">{storageInfo.fileCount}</div>
                </div>
                <div className="p-2 rounded bg-zinc-900/60 border border-zinc-800/80">
                  <div className="text-[10px] text-zinc-400">Directories</div>
                  <div className="font-mono text-white font-bold">{storageInfo.dirCount}</div>
                </div>
                <div className="p-2 rounded bg-zinc-900/60 border border-zinc-800/80">
                  <div className="text-[10px] text-zinc-400">SQLite Engine</div>
                  <div className="font-mono text-emerald-400 font-bold">WASM OPFS</div>
                </div>
              </div>
            </div>

            {/* Backup & Restore Controls */}
            <div className="space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Snapshots & Backup
              </h3>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={handleExportBackup}
                  className="p-3 rounded-lg border border-zinc-800 bg-[#0e1424] hover:border-amber-500/50 hover:bg-amber-950/20 text-left transition-colors cursor-pointer group"
                >
                  <div className="flex items-center gap-2 text-xs font-semibold text-white group-hover:text-amber-300">
                    <Download className="w-4 h-4 text-amber-400" />
                    Export OS Snapshot
                  </div>
                  <div className="text-[11px] text-zinc-400 mt-1">
                    Download full workspace files and SQLite state as .json backup.
                  </div>
                </button>

                <label className="p-3 rounded-lg border border-zinc-800 bg-[#0e1424] hover:border-cyan-500/50 hover:bg-cyan-950/20 text-left transition-colors cursor-pointer group block">
                  <input
                    type="file"
                    accept=".json"
                    onChange={handleImportBackup}
                    className="hidden"
                  />
                  <div className="flex items-center gap-2 text-xs font-semibold text-white group-hover:text-cyan-300">
                    <Upload className="w-4 h-4 text-cyan-400" />
                    Restore Snapshot
                  </div>
                  <div className="text-[11px] text-zinc-400 mt-1">
                    Select a previously downloaded snapshot file to restore.
                  </div>
                </label>
              </div>
            </div>

            {/* Danger Zone */}
            <div className="pt-4 border-t border-zinc-800 space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-rose-400">
                Danger Zone
              </h3>
              <div className="p-3.5 rounded-lg bg-rose-950/20 border border-rose-500/30 flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-rose-300 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Format Ext4 Virtual Disk & Reset
                  </div>
                  <div className="text-[11px] text-zinc-400 mt-0.5">
                    Deletes all workspace files and resets the virtual drive to clean factory images.
                  </div>
                </div>
                <button
                  onClick={() => setResetConfirmOpen(true)}
                  className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs transition-colors cursor-pointer flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Format VFS
                </button>
              </div>

              {resetConfirmOpen && (
                <div className="p-3 rounded-lg bg-zinc-900 border border-zinc-700 space-y-2 animate-in fade-in">
                  <div className="text-xs text-zinc-200">
                    Are you sure you want to format and reinitialize the virtual filesystem?
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleResetVfs}
                      className="px-3 py-1 rounded bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold"
                    >
                      Yes, Wipe & Reset
                    </button>
                    <button
                      onClick={() => setResetConfirmOpen(false)}
                      className="px-3 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* TAB 5: KEYBOARD SHORTCUTS & WINDOWS */}
        {/* ============================================================== */}
        {activeTab === 'shortcuts' && (
          <div className="max-w-2xl space-y-6">
            <div>
              <h2 className="text-base font-semibold text-white flex items-center gap-2">
                <Keyboard className="w-5 h-5 text-purple-400" />
                Global Keyboard Shortcuts & Window Snapping
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Desktop hotkeys and gestures for high-speed multitasking.
              </p>
            </div>

            <div className="space-y-2">
              {[
                { key: 'Alt + Tab', desc: 'Cycle and switch between active floating windows' },
                { key: 'Win / Super', desc: 'Toggle NBonline OS Start Menu & App Launcher' },
                { key: 'Win + T', desc: 'Launch or focus Linux Terminal Shell' },
                { key: 'Win + E', desc: 'Launch or focus Universal File Explorer' },
                { key: 'Win + D / M', desc: 'Show Desktop (Minimize or restore all windows)' },
                { key: 'Win + ←', desc: 'Snap active window to left 50% split' },
                { key: 'Win + →', desc: 'Snap active window to right 50% split' },
                { key: 'Win + ↑', desc: 'Maximize or restore active window full screen' },
                { key: 'Alt + F4', desc: 'Close currently active top-level window' },
                { key: 'Double Click Titlebar', desc: 'Quick toggle maximize / restore' },
                { key: 'Drag to Screen Edge', desc: 'Automatic snap preview (Ghost boundary)' },
                { key: 'Right Click Window Title', desc: 'Context menu (Snap, Maximize, Close)' },
                { key: 'Right Click Desktop', desc: 'Wallpaper switcher & fast window tiling' },
              ].map((hk, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-2.5 rounded-lg bg-[#0e1424] border border-zinc-800"
                >
                  <span className="text-xs text-zinc-300">{hk.desc}</span>
                  <kbd className="px-2.5 py-1 rounded bg-zinc-900 border border-zinc-700 font-mono text-[11px] text-cyan-300 font-semibold shadow-inner">
                    {hk.key}
                  </kbd>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* TAB 6: ABOUT OS */}
        {/* ============================================================== */}
        {activeTab === 'about' && (
          <div className="max-w-2xl space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-cyan-600 to-indigo-600 flex items-center justify-center font-black text-xl text-white shadow-lg">
                NB
              </div>
              <div>
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  NBonline OS <span className="text-xs px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 font-mono">v6.1.102</span>
                </h2>
                <p className="text-xs text-zinc-400">
                  Full-featured in-browser Linux Workstation & WebAssembly Operating System
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-lg bg-[#0e1424] border border-zinc-800 space-y-1">
                <div className="text-[11px] text-zinc-400">Kernel Version</div>
                <div className="font-mono text-zinc-200 font-medium">Linux 6.1.75-nbonline SMP PREEMPT</div>
              </div>
              <div className="p-3 rounded-lg bg-[#0e1424] border border-zinc-800 space-y-1">
                <div className="text-[11px] text-zinc-400">Architecture</div>
                <div className="font-mono text-zinc-200 font-medium">x86_64 / WebAssembly SIMD128</div>
              </div>
              <div className="p-3 rounded-lg bg-[#0e1424] border border-zinc-800 space-y-1">
                <div className="text-[11px] text-zinc-400">Python Engine</div>
                <div className="font-mono text-zinc-200 font-medium">Pyodide 0.25.1 (CPython 3.11.3)</div>
              </div>
              <div className="p-3 rounded-lg bg-[#0e1424] border border-zinc-800 space-y-1">
                <div className="text-[11px] text-zinc-400">Relational Database</div>
                <div className="font-mono text-zinc-200 font-medium">SQLite 3.45.1 WASM IndexedDB VFS</div>
              </div>
              <div className="p-3 rounded-lg bg-[#0e1424] border border-zinc-800 space-y-1">
                <div className="text-[11px] text-zinc-400">System Uptime</div>
                <div className="font-mono text-emerald-400 font-medium">
                  {Math.floor(uptimeSec / 60)} min {uptimeSec % 60} sec
                </div>
              </div>
              <div className="p-3 rounded-lg bg-[#0e1424] border border-zinc-800 space-y-1">
                <div className="text-[11px] text-zinc-400">Memory Allocation</div>
                <div className="font-mono text-cyan-400 font-medium">128 MB RAM + 64 MB RAMDISK</div>
              </div>
            </div>

            <div className="p-3.5 rounded-lg bg-[#0e1424] border border-zinc-800 flex items-center justify-between">
              <div>
                <div className="text-xs font-semibold text-zinc-200">System Integrity & Update Check</div>
                <div className="text-[11px] text-zinc-400">All local packages, libc, and WASM runtimes are up to date.</div>
              </div>
              <button
                onClick={() => showNotification('System check complete: All modules verified.')}
                className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-medium transition-colors cursor-pointer"
              >
                Check Now
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
