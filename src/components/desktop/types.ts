/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';

export type WindowId =
  | 'kernel-vm'
  | 'editor'
  | 'sql-studio'
  | 'terminal'
  | 'sysmon'
  | 'files'
  | 'challenges'
  | 'web-preview'
  | 'settings';

export interface WindowState {
  id: WindowId;
  title: string;
  icon: React.ReactNode;
  category: 'core' | 'development' | 'system' | 'tools';
  description: string;
  isOpen: boolean;
  isMinimized: boolean;
  isMaximized: boolean;
  x: number;
  y: number;
  width: number;
  height: number;
  minWidth: number;
  minHeight: number;
  zIndex: number;
  prevBounds?: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
}

export type WallpaperTheme = 'cyber-space' | 'matrix-rain' | 'midnight-nebula' | 'slate-minimal';

export interface DesktopContextValue {
  windows: Record<WindowId, WindowState>;
  activeWindowId: WindowId | null;
  wallpaper: WallpaperTheme;
  setWallpaper: (wp: WallpaperTheme) => void;
  openWindow: (id: WindowId) => void;
  closeWindow: (id: WindowId) => void;
  minimizeWindow: (id: WindowId) => void;
  restoreWindow: (id: WindowId) => void;
  toggleMaximizeWindow: (id: WindowId) => void;
  focusWindow: (id: WindowId) => void;
  updateWindowBounds: (id: WindowId, bounds: Partial<Pick<WindowState, 'x' | 'y' | 'width' | 'height'>>) => void;
  snapWindow: (id: WindowId, side: 'left' | 'right' | 'full') => void;
  cascadeWindows: () => void;
  tileWindows: () => void;
  minimizeAllWindows: () => void;
}
