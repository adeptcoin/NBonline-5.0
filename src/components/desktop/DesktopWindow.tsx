/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useRef, useState, useEffect } from 'react';
import {
  Minus,
  Square,
  Copy,
  X,
  ArrowLeftToLine,
  ArrowRightToLine,
  Maximize2,
  Minimize2,
} from 'lucide-react';
import { WindowState } from './types';

interface DesktopWindowProps {
  window: WindowState;
  isActive: boolean;
  onFocus: (id: WindowState['id']) => void;
  onClose: (id: WindowState['id']) => void;
  onMinimize: (id: WindowState['id']) => void;
  onToggleMaximize: (id: WindowState['id']) => void;
  onSnap: (id: WindowState['id'], side: 'left' | 'right' | 'full') => void;
  onSnapPreview?: (side: 'left' | 'right' | 'full' | null) => void;
  onUpdateBounds: (id: WindowState['id'], bounds: Partial<Pick<WindowState, 'x' | 'y' | 'width' | 'height'>>) => void;
  children: React.ReactNode;
}

type ResizeDirection = 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw' | null;

export const DesktopWindow: React.FC<DesktopWindowProps> = ({
  window: win,
  isActive,
  onFocus,
  onClose,
  onMinimize,
  onToggleMaximize,
  onSnap,
  onSnapPreview,
  onUpdateBounds,
  children,
}) => {
  const windowRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [resizingDir, setResizingDir] = useState<ResizeDirection>(null);
  const [contextMenuPos, setContextMenuPos] = useState<{ x: number; y: number } | null>(null);

  const pendingSnapRef = useRef<'left' | 'right' | 'full' | null>(null);

  const dragStartRef = useRef<{ mouseX: number; mouseY: number; winX: number; winY: number }>({
    mouseX: 0,
    mouseY: 0,
    winX: 0,
    winY: 0,
  });

  const resizeStartRef = useRef<{
    mouseX: number;
    mouseY: number;
    winX: number;
    winY: number;
    winWidth: number;
    winHeight: number;
  }>({
    mouseX: 0,
    mouseY: 0,
    winX: 0,
    winY: 0,
    winWidth: 0,
    winHeight: 0,
  });

  // Handle Drag Start
  const handleTitleBarMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return; // Only primary button
    if (win.isMaximized) return; // Cannot drag when maximized
    if ((e.target as HTMLElement).closest('button')) return; // Ignore buttons

    onFocus(win.id);
    setIsDragging(true);
    dragStartRef.current = {
      mouseX: e.clientX,
      mouseY: e.clientY,
      winX: win.x,
      winY: win.y,
    };
    e.preventDefault();
  };

  // Titlebar Right-Click Context Menu
  const handleTitleBarContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    onFocus(win.id);
    setContextMenuPos({ x: e.clientX, y: e.clientY });
  };

  // Close context menu on any outside click
  useEffect(() => {
    if (!contextMenuPos) return;
    const handleOutside = () => setContextMenuPos(null);
    window.addEventListener('mousedown', handleOutside);
    return () => window.removeEventListener('mousedown', handleOutside);
  }, [contextMenuPos]);

  // Handle Resize Start
  const handleResizeMouseDown = (e: React.MouseEvent, dir: ResizeDirection) => {
    if (win.isMaximized) return;
    e.stopPropagation();
    e.preventDefault();
    onFocus(win.id);
    setResizingDir(dir);
    resizeStartRef.current = {
      mouseX: e.clientX,
      mouseY: e.clientY,
      winX: win.x,
      winY: win.y,
      winWidth: win.width,
      winHeight: win.height,
    };
  };

  // Global Mouse Move and Mouse Up Listeners for Dragging & Resizing
  useEffect(() => {
    if (!isDragging && !resizingDir) return;

    const handleMouseMove = (e: MouseEvent) => {
      if (isDragging) {
        const dx = e.clientX - dragStartRef.current.mouseX;
        const dy = e.clientY - dragStartRef.current.mouseY;

        const screenW = typeof window !== 'undefined' ? window.innerWidth : 1200;
        const screenH = typeof window !== 'undefined' ? window.innerHeight : 800;
        const maxX = screenW - 80;
        const maxY = screenH - 80;

        const newX = Math.max(0, Math.min(maxX, dragStartRef.current.winX + dx));
        const newY = Math.max(0, Math.min(maxY, dragStartRef.current.winY + dy));

        onUpdateBounds(win.id, { x: newX, y: newY });

        // Edge snap detection
        const edgeThreshold = 35;
        let snapSide: 'left' | 'right' | 'full' | null = null;
        if (e.clientX <= edgeThreshold) {
          snapSide = 'left';
        } else if (e.clientX >= screenW - edgeThreshold) {
          snapSide = 'right';
        } else if (e.clientY <= 25) {
          snapSide = 'full';
        }

        if (pendingSnapRef.current !== snapSide) {
          pendingSnapRef.current = snapSide;
          onSnapPreview?.(snapSide);
        }
      } else if (resizingDir) {
        const dx = e.clientX - resizeStartRef.current.mouseX;
        const dy = e.clientY - resizeStartRef.current.mouseY;

        let { winX, winY, winWidth, winHeight } = resizeStartRef.current;
        const minW = win.minWidth;
        const minH = win.minHeight;

        if (resizingDir.includes('e')) {
          winWidth = Math.max(minW, resizeStartRef.current.winWidth + dx);
        }
        if (resizingDir.includes('s')) {
          winHeight = Math.max(minH, resizeStartRef.current.winHeight + dy);
        }
        if (resizingDir.includes('w')) {
          const possibleW = resizeStartRef.current.winWidth - dx;
          if (possibleW >= minW) {
            winWidth = possibleW;
            winX = resizeStartRef.current.winX + dx;
          }
        }
        if (resizingDir.includes('n')) {
          const possibleH = resizeStartRef.current.winHeight - dy;
          if (possibleH >= minH) {
            winHeight = possibleH;
            winY = resizeStartRef.current.winY + dy;
          }
        }

        onUpdateBounds(win.id, {
          x: winX,
          y: winY,
          width: winWidth,
          height: winHeight,
        });
      }
    };

    const handleMouseUp = () => {
      if (isDragging) {
        if (pendingSnapRef.current) {
          onSnap(win.id, pendingSnapRef.current);
          pendingSnapRef.current = null;
          onSnapPreview?.(null);
        }
      }
      setIsDragging(false);
      setResizingDir(null);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, resizingDir, win.id, win.minWidth, win.minHeight, onUpdateBounds, onSnap, onSnapPreview]);

  if (!win.isOpen || win.isMinimized) {
    return null;
  }

  // Position and Dimension styling
  const style: React.CSSProperties = win.isMaximized
    ? {
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        zIndex: win.zIndex,
      }
    : {
        position: 'absolute',
        left: `${win.x}px`,
        top: `${win.y}px`,
        width: `${win.width}px`,
        height: `${win.height}px`,
        zIndex: win.zIndex,
      };

  return (
    <>
      <div
        ref={windowRef}
        onMouseDown={() => onFocus(win.id)}
        style={style}
        className={`flex flex-col rounded-xl overflow-hidden border transition-[box-shadow,border-color] duration-150 select-none ${
          isActive
            ? 'border-cyan-500/50 shadow-[0_12px_45px_rgba(0,0,0,0.85),0_0_24px_rgba(6,182,212,0.18)] ring-1 ring-cyan-500/30'
            : 'border-zinc-800/80 shadow-[0_8px_30px_rgba(0,0,0,0.7)] opacity-95'
        } bg-[#0b101b]`}
      >
        {/* Titlebar */}
        <div
          onMouseDown={handleTitleBarMouseDown}
          onContextMenu={handleTitleBarContextMenu}
          onDoubleClick={() => onToggleMaximize(win.id)}
          className={`h-9 px-3 flex items-center justify-between shrink-0 cursor-default select-none transition-colors ${
            isActive
              ? 'bg-gradient-to-r from-[#141b2d] via-[#111927] to-[#141b2d] text-zinc-100 border-b border-cyan-500/30'
              : 'bg-[#0f141f] text-zinc-400 border-b border-zinc-800'
          }`}
        >
          {/* Left: Icon + Title */}
          <div className="flex items-center gap-2 min-w-0 pointer-events-none">
            <div className="text-cyan-400 shrink-0">{win.icon}</div>
            <span className="font-semibold text-xs tracking-wide truncate">{win.title}</span>
            {isActive && (
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse hidden sm:inline-block" />
            )}
          </div>

          {/* Right: Window Controls */}
          <div className="flex items-center gap-1 shrink-0">
            {/* Quick Snap Controls */}
            <button
              onClick={() => onSnap(win.id, 'left')}
              className="p-1 rounded hover:bg-zinc-800/80 text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer"
              title="Snap Left (50%)"
            >
              <ArrowLeftToLine className="w-3 h-3" />
            </button>
            <button
              onClick={() => onSnap(win.id, 'right')}
              className="p-1 rounded hover:bg-zinc-800/80 text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer"
              title="Snap Right (50%)"
            >
              <ArrowRightToLine className="w-3 h-3" />
            </button>

            <div className="h-3 w-px bg-zinc-700 mx-0.5" />

            {/* Minimize Button */}
            <button
              onClick={() => onMinimize(win.id)}
              className="p-1 rounded hover:bg-zinc-800/80 text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer"
              title="Minimize"
            >
              <Minus className="w-3 h-3" />
            </button>

            {/* Maximize / Restore Button */}
            <button
              onClick={() => onToggleMaximize(win.id)}
              className="p-1 rounded hover:bg-zinc-800/80 text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer"
              title={win.isMaximized ? 'Restore Window' : 'Maximize Window'}
            >
              {win.isMaximized ? <Copy className="w-3 h-3" /> : <Square className="w-3 h-3" />}
            </button>

            {/* Close Button */}
            <button
              onClick={() => onClose(win.id)}
              className="p-1 rounded hover:bg-rose-600 text-zinc-400 hover:text-white transition-colors cursor-pointer"
              title="Close Window"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Window Body */}
        <div className="flex-1 min-h-0 relative overflow-hidden bg-[#070b13]">{children}</div>

        {/* 8-Direction Resizing Handles (only when not maximized) */}
        {!win.isMaximized && (
          <>
            <div
              onMouseDown={(e) => handleResizeMouseDown(e, 'n')}
              className="absolute top-0 left-2 right-2 h-1 cursor-ns-resize"
            />
            <div
              onMouseDown={(e) => handleResizeMouseDown(e, 's')}
              className="absolute bottom-0 left-2 right-2 h-1 cursor-ns-resize"
            />
            <div
              onMouseDown={(e) => handleResizeMouseDown(e, 'w')}
              className="absolute top-2 bottom-2 left-0 w-1 cursor-ew-resize"
            />
            <div
              onMouseDown={(e) => handleResizeMouseDown(e, 'e')}
              className="absolute top-2 bottom-2 right-0 w-1 cursor-ew-resize"
            />
            <div
              onMouseDown={(e) => handleResizeMouseDown(e, 'nw')}
              className="absolute top-0 left-0 w-2.5 h-2.5 cursor-nwse-resize"
            />
            <div
              onMouseDown={(e) => handleResizeMouseDown(e, 'ne')}
              className="absolute top-0 right-0 w-2.5 h-2.5 cursor-nesw-resize"
            />
            <div
              onMouseDown={(e) => handleResizeMouseDown(e, 'sw')}
              className="absolute bottom-0 left-0 w-2.5 h-2.5 cursor-nesw-resize"
            />
            <div
              onMouseDown={(e) => handleResizeMouseDown(e, 'se')}
              className="absolute bottom-0 right-0 w-2.5 h-2.5 cursor-nwse-resize"
            />
          </>
        )}
      </div>

      {/* Titlebar Right-Click Window Context Menu */}
      {contextMenuPos && (
        <div
          style={{ position: 'fixed', left: `${contextMenuPos.x}px`, top: `${contextMenuPos.y}px`, zIndex: 99999 }}
          className="w-44 bg-[#0d1424]/95 backdrop-blur-xl border border-zinc-700/80 rounded-lg shadow-2xl p-1 text-xs text-zinc-200 animate-in fade-in zoom-in-95 duration-100"
        >
          <button
            onClick={() => {
              onSnap(win.id, 'left');
              setContextMenuPos(null);
            }}
            className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded hover:bg-cyan-500/20 hover:text-cyan-300 text-left transition-colors cursor-pointer"
          >
            <ArrowLeftToLine className="w-3.5 h-3.5 text-cyan-400" />
            Snap Left (50%)
          </button>
          <button
            onClick={() => {
              onSnap(win.id, 'right');
              setContextMenuPos(null);
            }}
            className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded hover:bg-cyan-500/20 hover:text-cyan-300 text-left transition-colors cursor-pointer"
          >
            <ArrowRightToLine className="w-3.5 h-3.5 text-cyan-400" />
            Snap Right (50%)
          </button>
          <button
            onClick={() => {
              onToggleMaximize(win.id);
              setContextMenuPos(null);
            }}
            className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded hover:bg-zinc-800 text-left transition-colors cursor-pointer"
          >
            {win.isMaximized ? (
              <>
                <Minimize2 className="w-3.5 h-3.5 text-zinc-400" />
                Restore Size
              </>
            ) : (
              <>
                <Maximize2 className="w-3.5 h-3.5 text-zinc-400" />
                Maximize
              </>
            )}
          </button>
          <button
            onClick={() => {
              onMinimize(win.id);
              setContextMenuPos(null);
            }}
            className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded hover:bg-zinc-800 text-left transition-colors cursor-pointer"
          >
            <Minus className="w-3.5 h-3.5 text-zinc-400" />
            Minimize
          </button>
          <div className="h-px bg-zinc-800 my-1" />
          <button
            onClick={() => {
              onClose(win.id);
              setContextMenuPos(null);
            }}
            className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded hover:bg-rose-600 hover:text-white text-rose-300 text-left transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            Close Window
          </button>
        </div>
      )}
    </>
  );
};
