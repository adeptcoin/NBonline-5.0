/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useEffect, useCallback, useMemo } from 'react';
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
  LayoutGrid,
  Layers,
  Minimize2,
} from 'lucide-react';
import { NavigationProps } from '../../types';
import { WindowId, WindowState, WallpaperTheme } from './types';
import { DesktopWindow } from './DesktopWindow';
import { DesktopTaskbar } from './DesktopTaskbar';
import { DesktopWallpaper } from './DesktopWallpaper';
import { DesktopSysMon } from './DesktopSysMon';
import { DesktopSettings } from './DesktopSettings';
import { LinuxKernelVM } from '../LinuxKernelVM';
import { MonacoIDE } from '../MonacoIDE';
import { SqlStudioPanel } from '../SqlStudioPanel';
import { TerminalShellScreen } from '../TerminalShellScreen';
import { ChallengePanel } from '../ChallengePanel';
import { WebPreviewPanel } from '../WebPreviewPanel';
import { FilesScreen } from '../FilesScreen';
import { playWindowOpen, playWindowClose, playWindowSnap } from '../../lib/soundSynthesizer';

export const DesktopScreen: React.FC<NavigationProps> = ({ onNavigate, initialParams }) => {
  const [wallpaper, setWallpaper] = useState<WallpaperTheme>(() => {
    try {
      return (localStorage.getItem('nbonline_os_wallpaper') as WallpaperTheme) || 'cyber-space';
    } catch {
      return 'cyber-space';
    }
  });

  const handleSetWallpaper = (wp: WallpaperTheme) => {
    setWallpaper(wp);
    try {
      localStorage.setItem('nbonline_os_wallpaper', wp);
    } catch {}
  };

  // Initial Window Layout Setup
  const screenW = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const screenH = typeof window !== 'undefined' ? window.innerHeight : 800;

  const initialWindows: Record<WindowId, WindowState> = useMemo(() => {
    const isWide = screenW >= 1200;
    return {
      'kernel-vm': {
        id: 'kernel-vm',
        title: 'Linux Kernel 6.1 (x86 Virtual Machine)',
        icon: <Monitor className="w-4 h-4 text-emerald-400" />,
        category: 'core',
        description: 'True x86 Linux machine with SeaBIOS, TTY console & VGA framebuffer',
        isOpen: true,
        isMinimized: false,
        isMaximized: false,
        x: isWide ? 40 : 20,
        y: 20,
        width: isWide ? Math.floor(screenW * 0.48) : Math.min(screenW - 40, 720),
        height: Math.floor(screenH * 0.75),
        minWidth: 420,
        minHeight: 320,
        zIndex: 10,
      },
      editor: {
        id: 'editor',
        title: 'Monaco Code Studio',
        icon: <Code2 className="w-4 h-4 text-cyan-400" />,
        category: 'development',
        description: 'Multi-language code editor with Python & Pyodide runtime',
        isOpen: true,
        isMinimized: false,
        isMaximized: false,
        x: isWide ? Math.floor(screenW * 0.5) : 60,
        y: isWide ? 20 : 60,
        width: isWide ? Math.floor(screenW * 0.47) : Math.min(screenW - 80, 750),
        height: Math.floor(screenH * 0.78),
        minWidth: 450,
        minHeight: 350,
        zIndex: 11,
      },
      'sql-studio': {
        id: 'sql-studio',
        title: 'SQLite 3.45 Workbench',
        icon: <Database className="w-4 h-4 text-amber-400" />,
        category: 'development',
        description: 'IndexedDB persistent SQL database studio & schema viewer',
        isOpen: false,
        isMinimized: false,
        isMaximized: false,
        x: 100,
        y: 100,
        width: 700,
        height: 520,
        minWidth: 450,
        minHeight: 340,
        zIndex: 5,
      },
      terminal: {
        id: 'terminal',
        title: 'Linux Terminal Shell (IndexedDB VFS)',
        icon: <Terminal className="w-4 h-4 text-indigo-400" />,
        category: 'core',
        description: 'Minimal Linux WASM subsystem with bash and ext4 file system',
        isOpen: false,
        isMinimized: false,
        isMaximized: false,
        x: 120,
        y: 80,
        width: 750,
        height: 500,
        minWidth: 450,
        minHeight: 300,
        zIndex: 6,
      },
      sysmon: {
        id: 'sysmon',
        title: 'System Monitor & Task Manager',
        icon: <Cpu className="w-4 h-4 text-purple-400" />,
        category: 'system',
        description: 'Process manager, CPU load graph, and memory distribution',
        isOpen: false,
        isMinimized: false,
        isMaximized: false,
        x: 160,
        y: 120,
        width: 680,
        height: 480,
        minWidth: 420,
        minHeight: 320,
        zIndex: 7,
      },
      files: {
        id: 'files',
        title: 'Universal File Manager',
        icon: <Folder className="w-4 h-4 text-blue-400" />,
        category: 'tools',
        description: 'Browse workspace files, folders, and virtual disk storage',
        isOpen: false,
        isMinimized: false,
        isMaximized: false,
        x: 140,
        y: 90,
        width: 720,
        height: 500,
        minWidth: 440,
        minHeight: 320,
        zIndex: 8,
      },
      challenges: {
        id: 'challenges',
        title: 'LeetCode Challenge Arena',
        icon: <Trophy className="w-4 h-4 text-yellow-400" />,
        category: 'development',
        description: 'Algorithm problems, coding challenges, and test cases',
        isOpen: false,
        isMinimized: false,
        isMaximized: false,
        x: 180,
        y: 110,
        width: 650,
        height: 500,
        minWidth: 400,
        minHeight: 320,
        zIndex: 9,
      },
      'web-preview': {
        id: 'web-preview',
        title: 'Live Web Sandbox',
        icon: <Globe className="w-4 h-4 text-teal-400" />,
        category: 'development',
        description: 'HTML5, CSS, and JavaScript real-time preview frame',
        isOpen: false,
        isMinimized: false,
        isMaximized: false,
        x: 200,
        y: 130,
        width: 650,
        height: 460,
        minWidth: 380,
        minHeight: 300,
        zIndex: 4,
      },
      settings: {
        id: 'settings',
        title: 'OS & System Settings',
        icon: <Settings className="w-4 h-4 text-zinc-400" />,
        category: 'system',
        description: 'Configure desktop environment, wallpaper, audio and shell',
        isOpen: false,
        isMinimized: false,
        isMaximized: false,
        x: 220,
        y: 100,
        width: 680,
        height: 520,
        minWidth: 460,
        minHeight: 360,
        zIndex: 12,
      },
    };
  }, [screenW, screenH]);

  const [windows, setWindows] = useState<Record<WindowId, WindowState>>(initialWindows);
  const [activeWindowId, setActiveWindowId] = useState<WindowId | null>('kernel-vm');
  const [maxZIndex, setMaxZIndex] = useState(25);

  // Snapping ghost preview
  const [snapPreviewSide, setSnapPreviewSide] = useState<'left' | 'right' | 'full' | null>(null);

  // Desktop right-click context menu
  const [desktopContextMenu, setDesktopContextMenu] = useState<{ x: number; y: number } | null>(null);

  // Alt + Tab switcher state
  const [isAltTabOpen, setIsAltTabOpen] = useState(false);
  const [altTabIndex, setAltTabIndex] = useState(0);

  // Desktop Marquee Drag Selection
  const [marqueeSelection, setMarqueeSelection] = useState<{
    startX: number;
    startY: number;
    currX: number;
    currY: number;
  } | null>(null);

  // Keep activeWindowId synced with topmost visible window when closing/minimizing
  const findTopVisibleWindow = useCallback(
    (wins: Record<WindowId, WindowState>, excludeId?: WindowId): WindowId | null => {
      let bestId: WindowId | null = null;
      let bestZ = -1;
      (Object.values(wins) as WindowState[]).forEach((w) => {
        if (w.id !== excludeId && w.isOpen && !w.isMinimized && w.zIndex > bestZ) {
          bestZ = w.zIndex;
          bestId = w.id;
        }
      });
      return bestId;
    },
    []
  );

  // Bring window to front
  const focusWindow = useCallback((id: WindowId) => {
    setMaxZIndex((prev) => {
      const nextZ = prev + 1;
      setWindows((wins) => {
        if (!wins[id]) return wins;
        return {
          ...wins,
          [id]: {
            ...wins[id],
            zIndex: nextZ,
            isMinimized: false,
          },
        };
      });
      setActiveWindowId(id);
      return nextZ;
    });
  }, []);

  // Open window
  const openWindow = useCallback(
    (id: WindowId) => {
      playWindowOpen();
      setWindows((wins) => {
        if (!wins[id]) return wins;
        return {
          ...wins,
          [id]: {
            ...wins[id],
            isOpen: true,
            isMinimized: false,
          },
        };
      });
      focusWindow(id);
    },
    [focusWindow]
  );

  // Close window
  const closeWindow = useCallback(
    (id: WindowId) => {
      playWindowClose();
      setWindows((wins) => {
        if (!wins[id]) return wins;
        const nextWins = {
          ...wins,
          [id]: {
            ...wins[id],
            isOpen: false,
            isMinimized: false,
          },
        };
        setActiveWindowId((curr) => (curr === id ? findTopVisibleWindow(nextWins, id) : curr));
        return nextWins;
      });
    },
    [findTopVisibleWindow]
  );

  // Minimize window
  const minimizeWindow = useCallback(
    (id: WindowId) => {
      setWindows((wins) => {
        if (!wins[id]) return wins;
        const nextWins = {
          ...wins,
          [id]: {
            ...wins[id],
            isMinimized: true,
          },
        };
        setActiveWindowId((curr) => (curr === id ? findTopVisibleWindow(nextWins, id) : curr));
        return nextWins;
      });
    },
    [findTopVisibleWindow]
  );

  // Toggle minimize
  const toggleMinimize = useCallback(
    (id: WindowId) => {
      setWindows((wins) => {
        if (!wins[id]) return wins;
        const nextMin = !wins[id].isMinimized;
        const nextWins = {
          ...wins,
          [id]: {
            ...wins[id],
            isMinimized: nextMin,
          },
        };
        if (nextMin) {
          setActiveWindowId((curr) => (curr === id ? findTopVisibleWindow(nextWins, id) : curr));
        } else {
          focusWindow(id);
        }
        return nextWins;
      });
    },
    [findTopVisibleWindow, focusWindow]
  );

  // Maximize / Restore
  const toggleMaximize = useCallback(
    (id: WindowId) => {
      playWindowSnap();
      setWindows((wins) => {
        if (!wins[id]) return wins;
        const win = wins[id];
        if (win.isMaximized) {
          return {
            ...wins,
            [id]: {
              ...win,
              isMaximized: false,
              x: win.prevBounds?.x ?? win.x,
              y: win.prevBounds?.y ?? win.y,
              width: win.prevBounds?.width ?? win.width,
              height: win.prevBounds?.height ?? win.height,
            },
          };
        } else {
          return {
            ...wins,
            [id]: {
              ...win,
              isMaximized: true,
              prevBounds: {
                x: win.x,
                y: win.y,
                width: win.width,
                height: win.height,
              },
            },
          };
        }
      });
      focusWindow(id);
    },
    [focusWindow]
  );

  // Snap Window (Left 50%, Right 50%, Full)
  const snapWindow = useCallback(
    (id: WindowId, side: 'left' | 'right' | 'full') => {
      playWindowSnap();
      const sw = typeof window !== 'undefined' ? window.innerWidth : 1200;
      const sh = typeof window !== 'undefined' ? window.innerHeight : 800;
      const availableH = sh - 44; // taskbar height

      setWindows((wins) => {
        if (!wins[id]) return wins;
        const win = wins[id];
        const prev = win.prevBounds || { x: win.x, y: win.y, width: win.width, height: win.height };

        if (side === 'left') {
          return {
            ...wins,
            [id]: {
              ...win,
              isMaximized: false,
              prevBounds: prev,
              x: 0,
              y: 0,
              width: Math.floor(sw / 2),
              height: availableH,
            },
          };
        } else if (side === 'right') {
          return {
            ...wins,
            [id]: {
              ...win,
              isMaximized: false,
              prevBounds: prev,
              x: Math.floor(sw / 2),
              y: 0,
              width: Math.floor(sw / 2),
              height: availableH,
            },
          };
        } else {
          return {
            ...wins,
            [id]: {
              ...win,
              isMaximized: true,
              prevBounds: prev,
            },
          };
        }
      });
      focusWindow(id);
    },
    [focusWindow]
  );

  // Update bounds
  const updateWindowBounds = useCallback(
    (id: WindowId, bounds: Partial<Pick<WindowState, 'x' | 'y' | 'width' | 'height'>>) => {
      setWindows((wins) => {
        if (!wins[id]) return wins;
        return {
          ...wins,
          [id]: {
            ...wins[id],
            ...bounds,
          },
        };
      });
    },
    []
  );

  // Cascade Windows
  const cascadeWindows = useCallback(() => {
    playWindowSnap();
    setWindows((wins) => {
      const updated = { ...wins };
      const openWinKeys = (Object.keys(updated) as WindowId[]).filter((k) => updated[k].isOpen);
      openWinKeys.forEach((k, index) => {
        const offset = (index % 8) * 35;
        updated[k] = {
          ...updated[k],
          isMinimized: false,
          isMaximized: false,
          x: 40 + offset,
          y: 30 + offset,
          width: 720,
          height: 520,
          zIndex: 10 + index,
        };
      });
      return updated;
    });
  }, []);

  // Tile Windows Side-by-Side
  const tileWindows = useCallback(() => {
    playWindowSnap();
    const sw = typeof window !== 'undefined' ? window.innerWidth : 1200;
    const sh = typeof window !== 'undefined' ? window.innerHeight : 800;
    const availableH = sh - 44;

    setWindows((wins) => {
      const updated = { ...wins };
      const openWinKeys = (Object.keys(updated) as WindowId[]).filter(
        (k) => updated[k].isOpen && !updated[k].isMinimized
      );

      if (openWinKeys.length === 0) return wins;

      if (openWinKeys.length === 1) {
        updated[openWinKeys[0]] = {
          ...updated[openWinKeys[0]],
          isMaximized: true,
        };
      } else if (openWinKeys.length === 2) {
        const halfW = Math.floor(sw / 2);
        updated[openWinKeys[0]] = {
          ...updated[openWinKeys[0]],
          isMaximized: false,
          x: 0,
          y: 0,
          width: halfW,
          height: availableH,
        };
        updated[openWinKeys[1]] = {
          ...updated[openWinKeys[1]],
          isMaximized: false,
          x: halfW,
          y: 0,
          width: halfW,
          height: availableH,
        };
      } else {
        const cols = Math.ceil(Math.sqrt(openWinKeys.length));
        const rows = Math.ceil(openWinKeys.length / cols);
        const tileW = Math.floor(sw / cols);
        const tileH = Math.floor(availableH / rows);

        openWinKeys.forEach((k, idx) => {
          const c = idx % cols;
          const r = Math.floor(idx / cols);
          updated[k] = {
            ...updated[k],
            isMaximized: false,
            x: c * tileW,
            y: r * tileH,
            width: tileW,
            height: tileH,
          };
        });
      }
      return updated;
    });
  }, []);

  // Minimize All
  const minimizeAllWindows = useCallback(() => {
    setWindows((wins) => {
      const updated = { ...wins };
      (Object.keys(updated) as WindowId[]).forEach((k) => {
        updated[k] = {
          ...updated[k],
          isMinimized: true,
        };
      });
      return updated;
    });
    setActiveWindowId(null);
  }, []);

  // Open windows list for Alt+Tab
  const openWindowsList = useMemo(() => {
    return (Object.values(windows) as WindowState[]).filter((w) => w.isOpen);
  }, [windows]);

  // Listen for in-app window launch events (from shell commands like settings/vm/desktop)
  useEffect(() => {
    const handleOpenWindowEvent = (e: Event) => {
      const detail = (e as CustomEvent<{ windowId?: WindowId }>).detail;
      if (detail?.windowId && detail.windowId in windows) {
        openWindow(detail.windowId);
      }
    };
    window.addEventListener('nbonline-open-window', handleOpenWindowEvent);
    return () => window.removeEventListener('nbonline-open-window', handleOpenWindowEvent);
  }, [openWindow, windows]);

  // Global Keyboard Shortcuts (Alt+Tab, Super+T, etc.)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Alt + Tab
      if (e.altKey && e.key === 'Tab') {
        e.preventDefault();
        if (openWindowsList.length > 0) {
          setIsAltTabOpen(true);
          setAltTabIndex((prev) => (prev + 1) % openWindowsList.length);
        }
        return;
      }

      // Close active window on Alt + F4
      if (e.altKey && e.key === 'F4') {
        e.preventDefault();
        if (activeWindowId) {
          closeWindow(activeWindowId);
        }
        return;
      }

      // Escape closes menus
      if (e.key === 'Escape') {
        setIsAltTabOpen(false);
        setDesktopContextMenu(null);
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'Alt' && isAltTabOpen) {
        setIsAltTabOpen(false);
        if (openWindowsList[altTabIndex]) {
          focusWindow(openWindowsList[altTabIndex].id);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [isAltTabOpen, altTabIndex, openWindowsList, activeWindowId, closeWindow, focusWindow]);

  // Desktop Right-Click Context Menu handler
  const handleDesktopContextMenu = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('.pointer-events-auto')) return;
    e.preventDefault();
    setDesktopContextMenu({ x: e.clientX, y: e.clientY });
  };

  // Close desktop context menu on click
  useEffect(() => {
    if (!desktopContextMenu) return;
    const handleOutside = () => setDesktopContextMenu(null);
    window.addEventListener('mousedown', handleOutside);
    return () => window.removeEventListener('mousedown', handleOutside);
  }, [desktopContextMenu]);

  // Desktop Marquee Drag Selection
  const handleDesktopMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return;
    if ((e.target as HTMLElement).closest('.pointer-events-auto') || (e.target as HTMLElement).closest('button')) {
      return;
    }
    setMarqueeSelection({
      startX: e.clientX,
      startY: e.clientY,
      currX: e.clientX,
      currY: e.clientY,
    });
  };

  const handleDesktopMouseMove = (e: React.MouseEvent) => {
    if (!marqueeSelection) return;
    setMarqueeSelection((prev) => (prev ? { ...prev, currX: e.clientX, currY: e.clientY } : null));
  };

  const handleDesktopMouseUp = () => {
    setMarqueeSelection(null);
  };

  return (
    <div
      onContextMenu={handleDesktopContextMenu}
      onMouseDown={handleDesktopMouseDown}
      onMouseMove={handleDesktopMouseMove}
      onMouseUp={handleDesktopMouseUp}
      className="relative w-screen h-screen overflow-hidden bg-[#070b15] select-none"
    >
      {/* Desktop Wallpaper & Shortcuts */}
      <DesktopWallpaper theme={wallpaper} onOpenWindow={openWindow} />

      {/* Marquee Selection Rectangle */}
      {marqueeSelection && (
        <div
          style={{
            left: `${Math.min(marqueeSelection.startX, marqueeSelection.currX)}px`,
            top: `${Math.min(marqueeSelection.startY, marqueeSelection.currY)}px`,
            width: `${Math.abs(marqueeSelection.currX - marqueeSelection.startX)}px`,
            height: `${Math.abs(marqueeSelection.currY - marqueeSelection.startY)}px`,
          }}
          className="absolute border border-cyan-400/80 bg-cyan-500/15 rounded pointer-events-none z-10"
        />
      )}

      {/* Snap Ghost Preview Overlay */}
      {snapPreviewSide && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            bottom: '44px',
            left: snapPreviewSide === 'right' ? '50%' : 0,
            width: snapPreviewSide === 'full' ? '100%' : '50%',
            height: 'calc(100% - 44px)',
            zIndex: 9998,
          }}
          className="bg-cyan-500/15 border-2 border-cyan-400/70 rounded-xl backdrop-blur-[2px] transition-all duration-150 pointer-events-none shadow-[0_0_40px_rgba(6,182,212,0.3)] animate-pulse"
        />
      )}

      {/* Floating Windows Layer */}
      <div className="absolute inset-0 bottom-11 pointer-events-none">
        {/* Real Linux Kernel VM Window */}
        <div className="pointer-events-auto">
          <DesktopWindow
            window={windows['kernel-vm']}
            isActive={activeWindowId === 'kernel-vm'}
            onFocus={focusWindow}
            onClose={closeWindow}
            onMinimize={minimizeWindow}
            onToggleMaximize={toggleMaximize}
            onSnap={snapWindow}
            onSnapPreview={setSnapPreviewSide}
            onUpdateBounds={updateWindowBounds}
          >
            <LinuxKernelVM />
          </DesktopWindow>
        </div>

        {/* Monaco Code Studio Window */}
        <div className="pointer-events-auto">
          <DesktopWindow
            window={windows.editor}
            isActive={activeWindowId === 'editor'}
            onFocus={focusWindow}
            onClose={closeWindow}
            onMinimize={minimizeWindow}
            onToggleMaximize={toggleMaximize}
            onSnap={snapWindow}
            onSnapPreview={setSnapPreviewSide}
            onUpdateBounds={updateWindowBounds}
          >
            <MonacoIDE onNavigate={onNavigate} initialParams={initialParams} embedded={true} />
          </DesktopWindow>
        </div>

        {/* SQLite 3.45 Workbench Window */}
        <div className="pointer-events-auto">
          <DesktopWindow
            window={windows['sql-studio']}
            isActive={activeWindowId === 'sql-studio'}
            onFocus={focusWindow}
            onClose={closeWindow}
            onMinimize={minimizeWindow}
            onToggleMaximize={toggleMaximize}
            onSnap={snapWindow}
            onSnapPreview={setSnapPreviewSide}
            onUpdateBounds={updateWindowBounds}
          >
            <SqlStudioPanel />
          </DesktopWindow>
        </div>

        {/* Linux Terminal Shell Window */}
        <div className="pointer-events-auto">
          <DesktopWindow
            window={windows.terminal}
            isActive={activeWindowId === 'terminal'}
            onFocus={focusWindow}
            onClose={closeWindow}
            onMinimize={minimizeWindow}
            onToggleMaximize={toggleMaximize}
            onSnap={snapWindow}
            onSnapPreview={setSnapPreviewSide}
            onUpdateBounds={updateWindowBounds}
          >
            <TerminalShellScreen onNavigate={onNavigate} embedded={true} />
          </DesktopWindow>
        </div>

        {/* System Monitor & Process Manager Window */}
        <div className="pointer-events-auto">
          <DesktopWindow
            window={windows.sysmon}
            isActive={activeWindowId === 'sysmon'}
            onFocus={focusWindow}
            onClose={closeWindow}
            onMinimize={minimizeWindow}
            onToggleMaximize={toggleMaximize}
            onSnap={snapWindow}
            onSnapPreview={setSnapPreviewSide}
            onUpdateBounds={updateWindowBounds}
          >
            <DesktopSysMon />
          </DesktopWindow>
        </div>

        {/* Universal File Manager Window */}
        <div className="pointer-events-auto">
          <DesktopWindow
            window={windows.files}
            isActive={activeWindowId === 'files'}
            onFocus={focusWindow}
            onClose={closeWindow}
            onMinimize={minimizeWindow}
            onToggleMaximize={toggleMaximize}
            onSnap={snapWindow}
            onSnapPreview={setSnapPreviewSide}
            onUpdateBounds={updateWindowBounds}
          >
            <FilesScreen onNavigate={onNavigate} embedded={true} />
          </DesktopWindow>
        </div>

        {/* LeetCode Challenge Arena Window */}
        <div className="pointer-events-auto">
          <DesktopWindow
            window={windows.challenges}
            isActive={activeWindowId === 'challenges'}
            onFocus={focusWindow}
            onClose={closeWindow}
            onMinimize={minimizeWindow}
            onToggleMaximize={toggleMaximize}
            onSnap={snapWindow}
            onSnapPreview={setSnapPreviewSide}
            onUpdateBounds={updateWindowBounds}
          >
            <ChallengePanel
              onLoadProblemToEditor={(problem) => {
                openWindow('editor');
                window.dispatchEvent(new CustomEvent('nbonline-load-challenge', { detail: problem }));
              }}
            />
          </DesktopWindow>
        </div>

        {/* Live Web Sandbox Window */}
        <div className="pointer-events-auto">
          <DesktopWindow
            window={windows['web-preview']}
            isActive={activeWindowId === 'web-preview'}
            onFocus={focusWindow}
            onClose={closeWindow}
            onMinimize={minimizeWindow}
            onToggleMaximize={toggleMaximize}
            onSnap={snapWindow}
            onSnapPreview={setSnapPreviewSide}
            onUpdateBounds={updateWindowBounds}
          >
            <WebPreviewPanel
              files={[
                {
                  id: 'desktop-preview-html',
                  name: 'index.html',
                  language: 'html',
                  content:
                    '<!DOCTYPE html><html><head><style>body{background:#070b15;color:#38bdf8;font-family:system-ui,sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;height:100vh;margin:0;}h1{font-size:24px;margin-bottom:8px;color:#a855f7;}p{color:#94a3b8;font-size:13px;}.box{border:1px solid rgba(56,189,248,0.3);padding:24px;border-radius:12px;background:rgba(15,23,42,0.8);text-align:center;}</style></head><body><div class="box"><h1>NBonline OS Web Sandbox</h1><p>Real-time live HTML5, CSS & JS preview environment.</p></div></body></html>',
                  createdAt: Date.now(),
                  updatedAt: Date.now(),
                },
              ]}
            />
          </DesktopWindow>
        </div>

        {/* OS & System Settings Window */}
        <div className="pointer-events-auto">
          <DesktopWindow
            window={windows.settings}
            isActive={activeWindowId === 'settings'}
            onFocus={focusWindow}
            onClose={closeWindow}
            onMinimize={minimizeWindow}
            onToggleMaximize={toggleMaximize}
            onSnap={snapWindow}
            onSnapPreview={setSnapPreviewSide}
            onUpdateBounds={updateWindowBounds}
          >
            <DesktopSettings
              currentWallpaper={wallpaper}
              onSetWallpaper={handleSetWallpaper}
            />
          </DesktopWindow>
        </div>
      </div>

      {/* Alt + Tab Window Switcher Overlay */}
      {isAltTabOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[99999] flex items-center justify-center pointer-events-auto animate-in fade-in duration-100">
          <div className="bg-[#0b1222]/95 border border-cyan-500/40 rounded-2xl p-5 shadow-[0_25px_80px_rgba(0,0,0,0.95)] max-w-2xl w-full mx-4">
            <div className="text-xs font-semibold text-cyan-400 mb-3 flex items-center gap-2">
              <Layers className="w-4 h-4" />
              Switch Active Window (Press Tab or Click)
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
              {openWindowsList.map((win, idx) => (
                <button
                  key={win.id}
                  onClick={() => {
                    focusWindow(win.id);
                    setIsAltTabOpen(false);
                  }}
                  className={`p-3.5 rounded-xl border flex flex-col items-center text-center gap-2 transition-all cursor-pointer ${
                    idx === altTabIndex
                      ? 'border-cyan-400 bg-cyan-500/20 ring-2 ring-cyan-400 scale-105'
                      : 'border-zinc-800 bg-[#0f172a]/70 hover:border-zinc-600'
                  }`}
                >
                  <div className="text-cyan-300 p-2 rounded-lg bg-zinc-900/80">{win.icon}</div>
                  <div className="text-xs font-semibold text-white truncate max-w-full">{win.title}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Desktop Right-Click Context Menu */}
      {desktopContextMenu && (
        <div
          style={{
            position: 'fixed',
            left: `${Math.min(desktopContextMenu.x, screenW - 220)}px`,
            top: `${Math.min(desktopContextMenu.y, screenH - 320)}px`,
            zIndex: 99999,
          }}
          className="w-52 bg-[#0d1424]/95 backdrop-blur-xl border border-zinc-700/80 rounded-xl shadow-2xl p-1.5 text-xs text-zinc-200 animate-in fade-in zoom-in-95 duration-100"
        >
          <div className="px-2.5 py-1 text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">
            NBonline OS Desktop
          </div>
          <button
            onClick={() => {
              openWindow('terminal');
              setDesktopContextMenu(null);
            }}
            className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded hover:bg-cyan-500/20 hover:text-cyan-300 text-left transition-colors cursor-pointer"
          >
            <Terminal className="w-3.5 h-3.5 text-indigo-400" />
            New Terminal Shell
          </button>
          <button
            onClick={() => {
              openWindow('editor');
              setDesktopContextMenu(null);
            }}
            className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded hover:bg-cyan-500/20 hover:text-cyan-300 text-left transition-colors cursor-pointer"
          >
            <Code2 className="w-3.5 h-3.5 text-cyan-400" />
            Monaco Code Studio
          </button>
          <button
            onClick={() => {
              openWindow('settings');
              setDesktopContextMenu(null);
            }}
            className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded hover:bg-cyan-500/20 hover:text-cyan-300 text-left transition-colors cursor-pointer"
          >
            <Settings className="w-3.5 h-3.5 text-zinc-400" />
            OS & System Settings
          </button>
          <button
            onClick={() => {
              openWindow('sysmon');
              setDesktopContextMenu(null);
            }}
            className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded hover:bg-cyan-500/20 hover:text-cyan-300 text-left transition-colors cursor-pointer"
          >
            <Cpu className="w-3.5 h-3.5 text-purple-400" />
            System Monitor
          </button>

          <div className="h-px bg-zinc-800 my-1" />

          <button
            onClick={() => {
              tileWindows();
              setDesktopContextMenu(null);
            }}
            className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded hover:bg-zinc-800 text-left transition-colors cursor-pointer"
          >
            <LayoutGrid className="w-3.5 h-3.5 text-cyan-400" />
            Tile Windows (Split Grid)
          </button>
          <button
            onClick={() => {
              cascadeWindows();
              setDesktopContextMenu(null);
            }}
            className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded hover:bg-zinc-800 text-left transition-colors cursor-pointer"
          >
            <Layers className="w-3.5 h-3.5 text-amber-400" />
            Cascade All Windows
          </button>
          <button
            onClick={() => {
              minimizeAllWindows();
              setDesktopContextMenu(null);
            }}
            className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded hover:bg-zinc-800 text-left transition-colors cursor-pointer"
          >
            <Minimize2 className="w-3.5 h-3.5 text-zinc-400" />
            Show Desktop (Minimize All)
          </button>

          <div className="h-px bg-zinc-800 my-1" />

          <div className="px-2.5 py-1 text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">
            Switch Wallpaper
          </div>
          <div className="grid grid-cols-2 gap-1 px-1">
            {[
              { id: 'cyber-space' as WallpaperTheme, label: 'Cyber' },
              { id: 'matrix-rain' as WallpaperTheme, label: 'Matrix' },
              { id: 'midnight-nebula' as WallpaperTheme, label: 'Nebula' },
              { id: 'slate-minimal' as WallpaperTheme, label: 'Slate' },
            ].map((wp) => (
              <button
                key={wp.id}
                onClick={() => {
                  handleSetWallpaper(wp.id);
                  setDesktopContextMenu(null);
                }}
                className={`px-2 py-1 rounded text-center text-[11px] font-medium transition-colors ${
                  wallpaper === wp.id
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                    : 'text-zinc-400 hover:bg-zinc-800/80 hover:text-white'
                }`}
              >
                {wp.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Desktop Taskbar / Dock at Bottom */}
      <DesktopTaskbar
        windows={windows}
        activeWindowId={activeWindowId}
        wallpaper={wallpaper}
        setWallpaper={handleSetWallpaper}
        onFocusWindow={focusWindow}
        onToggleMinimize={toggleMinimize}
        onOpenWindow={openWindow}
        onTileWindows={tileWindows}
        onCascadeWindows={cascadeWindows}
        onMinimizeAll={minimizeAllWindows}
        onSwitchToClassicIDE={() => onNavigate('ide', 'morph')}
      />
    </div>
  );
};
