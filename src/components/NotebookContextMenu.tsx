import React, { useEffect, useRef } from 'react';
import {
  Play,
  PlaySquare,
  Plus,
  Trash2,
  Copy,
  ChevronUp,
  ChevronDown,
  FileCode,
  FileText,
  Save,
  HardDrive,
  Package,
  Variable,
  LayoutTemplate,
  Eraser,
  FilePlus,
  Download,
  Sparkles,
  Wand2,
  Tv,
  Table,
  History,
} from 'lucide-react';

export interface ContextMenuProps {
  x: number;
  y: number;
  cellId?: string;
  cellType?: 'code' | 'markdown';
  onClose: () => void;
  onRunCell?: (cellId: string) => void;
  onRunAllCells?: () => void;
  onAddCellAbove?: (cellId: string, type: 'code' | 'markdown') => void;
  onAddCellBelow?: (cellId: string, type: 'code' | 'markdown') => void;
  onToggleCellType?: (cellId: string) => void;
  onDuplicateCell?: (cellId: string) => void;
  onMoveCell?: (cellId: string, direction: 'up' | 'down') => void;
  onClearCellOutput?: (cellId: string) => void;
  onDeleteCell?: (cellId: string) => void;
  onFormatCell?: (cellId: string) => void;
  onAiAssist?: (cellId: string) => void;
  onClearAllOutputs?: () => void;
  onNewNotebook?: () => void;
  onSaveNotebook?: () => void;
  onOpenFiles?: () => void;
  onOpenPackages?: () => void;
  onOpenVariables?: () => void;
  onOpenTemplates?: () => void;
  onOpenPresentation?: () => void;
  onOpenDataProfiler?: () => void;
  onOpenSnapshots?: () => void;
  onExportIpynb?: () => void;
}

export const NotebookContextMenu: React.FC<ContextMenuProps> = ({
  x,
  y,
  cellId,
  cellType,
  onClose,
  onRunCell,
  onRunAllCells,
  onAddCellAbove,
  onAddCellBelow,
  onToggleCellType,
  onDuplicateCell,
  onMoveCell,
  onClearCellOutput,
  onDeleteCell,
  onFormatCell,
  onAiAssist,
  onClearAllOutputs,
  onNewNotebook,
  onSaveNotebook,
  onOpenFiles,
  onOpenPackages,
  onOpenVariables,
  onOpenTemplates,
  onOpenPresentation,
  onOpenDataProfiler,
  onOpenSnapshots,
  onExportIpynb,
}) => {
  const menuRef = useRef<HTMLDivElement>(null);

  // Close on outside click or Escape
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('mousedown', handleOutsideClick);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('mousedown', handleOutsideClick);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  // Adjust positioning so menu stays inside viewport
  const menuWidth = 240;
  const menuHeight = cellId ? 440 : 300;
  const adjustedX = Math.min(x, window.innerWidth - menuWidth - 12);
  const adjustedY = Math.min(y, window.innerHeight - menuHeight - 12);

  return (
    <div
      ref={menuRef}
      id="notebook-context-menu"
      style={{ left: `${Math.max(8, adjustedX)}px`, top: `${Math.max(8, adjustedY)}px` }}
      className="fixed z-50 w-60 rounded-xl bg-[#091f14] border border-[#00e676]/40 shadow-[0_10px_30px_rgba(0,0,0,0.8)] py-1.5 px-1 font-sans text-xs select-none backdrop-blur-md animate-in fade-in zoom-in-95 duration-100"
    >
      {/* Cell-specific actions */}
      {cellId && (
        <>
          <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#00e676]/80 flex items-center justify-between">
            <span>Cell Actions</span>
            <span className="font-mono text-white/40">{cellType?.toUpperCase()}</span>
          </div>

          <button
            onClick={() => {
              onRunCell?.(cellId);
              onClose();
            }}
            className="w-full px-2.5 py-1.5 rounded-lg flex items-center justify-between text-white hover:bg-[#00e676]/20 hover:text-[#00e676] transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <Play className="w-3.5 h-3.5 fill-current text-[#00e676]" />
              <span>Run Cell</span>
            </div>
            <kbd className="text-[10px] font-mono text-white/40">Shift+Enter</kbd>
          </button>

          {/* AI Assist */}
          <button
            onClick={() => {
              onAiAssist?.(cellId);
              onClose();
            }}
            className="w-full px-2.5 py-1.5 rounded-lg flex items-center justify-between text-[#00e676] bg-emerald-500/10 hover:bg-emerald-500/20 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-[#00e676]" />
              <span>AI Copilot &amp; Fix</span>
            </div>
            <span className="text-[10px] font-mono text-emerald-400/80">AI</span>
          </button>

          {/* Format Cell */}
          {cellType === 'code' && (
            <button
              onClick={() => {
                onFormatCell?.(cellId);
                onClose();
              }}
              className="w-full px-2.5 py-1.5 rounded-lg flex items-center gap-2 text-amber-300 hover:bg-amber-500/15 transition-colors cursor-pointer"
            >
              <Wand2 className="w-3.5 h-3.5" />
              <span>Format Code (PEP 8)</span>
            </button>
          )}

          <button
            onClick={() => {
              onToggleCellType?.(cellId);
              onClose();
            }}
            className="w-full px-2.5 py-1.5 rounded-lg flex items-center justify-between text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2">
              {cellType === 'code' ? (
                <FileText className="w-3.5 h-3.5 text-blue-400" />
              ) : (
                <FileCode className="w-3.5 h-3.5 text-emerald-400" />
              )}
              <span>Switch to {cellType === 'code' ? 'Markdown' : 'Code'}</span>
            </div>
          </button>

          <button
            onClick={() => {
              onAddCellAbove?.(cellId, 'code');
              onClose();
            }}
            className="w-full px-2.5 py-1.5 rounded-lg flex items-center gap-2 text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-emerald-400" />
            <span>Insert Code Cell Above</span>
          </button>

          <button
            onClick={() => {
              onAddCellBelow?.(cellId, 'code');
              onClose();
            }}
            className="w-full px-2.5 py-1.5 rounded-lg flex items-center gap-2 text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-emerald-400" />
            <span>Insert Code Cell Below</span>
          </button>

          <button
            onClick={() => {
              onAddCellBelow?.(cellId, 'markdown');
              onClose();
            }}
            className="w-full px-2.5 py-1.5 rounded-lg flex items-center gap-2 text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-blue-400" />
            <span>Insert Markdown Below</span>
          </button>

          <button
            onClick={() => {
              onDuplicateCell?.(cellId);
              onClose();
            }}
            className="w-full px-2.5 py-1.5 rounded-lg flex items-center justify-between text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <Copy className="w-3.5 h-3.5 text-teal-400" />
              <span>Duplicate Cell</span>
            </div>
            <kbd className="text-[10px] font-mono text-white/40">Ctrl+D</kbd>
          </button>

          <div className="grid grid-cols-2 gap-1 px-1 py-0.5">
            <button
              onClick={() => {
                onMoveCell?.(cellId, 'up');
                onClose();
              }}
              className="px-2 py-1 rounded bg-white/5 hover:bg-white/10 text-white flex items-center gap-1.5 cursor-pointer"
            >
              <ChevronUp className="w-3 h-3 text-emerald-400" />
              <span>Move Up</span>
            </button>
            <button
              onClick={() => {
                onMoveCell?.(cellId, 'down');
                onClose();
              }}
              className="px-2 py-1 rounded bg-white/5 hover:bg-white/10 text-white flex items-center gap-1.5 cursor-pointer"
            >
              <ChevronDown className="w-3 h-3 text-emerald-400" />
              <span>Move Down</span>
            </button>
          </div>

          <button
            onClick={() => {
              onClearCellOutput?.(cellId);
              onClose();
            }}
            className="w-full px-2.5 py-1.5 rounded-lg flex items-center gap-2 text-amber-300 hover:bg-amber-500/15 transition-colors cursor-pointer"
          >
            <Eraser className="w-3.5 h-3.5" />
            <span>Clear Cell Output</span>
          </button>

          <button
            onClick={() => {
              onDeleteCell?.(cellId);
              onClose();
            }}
            className="w-full px-2.5 py-1.5 rounded-lg flex items-center justify-between text-red-400 hover:bg-red-500/15 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete Cell</span>
            </div>
            <kbd className="text-[10px] font-mono text-red-400/60">Shift+Del</kbd>
          </button>

          <div className="h-px bg-white/10 my-1.5" />
        </>
      )}

      {/* Global Notebook Actions */}
      <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-400/70">
        Notebook Actions
      </div>

      <button
        onClick={() => {
          onRunAllCells?.();
          onClose();
        }}
        className="w-full px-2.5 py-1.5 rounded-lg flex items-center justify-between text-white hover:bg-white/10 transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-2">
          <PlaySquare className="w-3.5 h-3.5 text-emerald-400" />
          <span>Run All Cells</span>
        </div>
        <kbd className="text-[10px] font-mono text-white/40">Ctrl+Shift+Enter</kbd>
      </button>

      <button
        onClick={() => {
          onSaveNotebook?.();
          onClose();
        }}
        className="w-full px-2.5 py-1.5 rounded-lg flex items-center justify-between text-[#00e676] bg-[#00e676]/10 hover:bg-[#00e676]/20 transition-colors cursor-pointer font-semibold"
      >
        <div className="flex items-center gap-2">
          <Save className="w-3.5 h-3.5" />
          <span>Save Notebook (.ipynb)</span>
        </div>
        <kbd className="text-[10px] font-mono text-[#00e676]/80">Ctrl+S</kbd>
      </button>

      <button
        onClick={() => {
          onNewNotebook?.();
          onClose();
        }}
        className="w-full px-2.5 py-1.5 rounded-lg flex items-center justify-between text-white hover:bg-white/10 transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-2">
          <FilePlus className="w-3.5 h-3.5 text-blue-400" />
          <span>New Notebook</span>
        </div>
        <kbd className="text-[10px] font-mono text-white/40">Ctrl+Shift+N</kbd>
      </button>

      <button
        onClick={() => {
          onOpenFiles?.();
          onClose();
        }}
        className="w-full px-2.5 py-1.5 rounded-lg flex items-center justify-between text-white hover:bg-white/10 transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-2">
          <HardDrive className="w-3.5 h-3.5 text-emerald-400" />
          <span>Open Files Manager</span>
        </div>
        <kbd className="text-[10px] font-mono text-white/40">Ctrl+Shift+F</kbd>
      </button>

      <div className="h-px bg-white/10 my-1" />

      <button
        onClick={() => {
          onOpenPackages?.();
          onClose();
        }}
        className="w-full px-2.5 py-1.5 rounded-lg flex items-center gap-2 text-white hover:bg-white/10 transition-colors cursor-pointer"
      >
        <Package className="w-3.5 h-3.5 text-amber-400" />
        <span>Install Packages (PIP)</span>
      </button>

      <button
        onClick={() => {
          onOpenVariables?.();
          onClose();
        }}
        className="w-full px-2.5 py-1.5 rounded-lg flex items-center gap-2 text-white hover:bg-white/10 transition-colors cursor-pointer"
      >
        <Variable className="w-3.5 h-3.5 text-teal-400" />
        <span>Variable Inspector</span>
      </button>

      <button
        onClick={() => {
          onOpenTemplates?.();
          onClose();
        }}
        className="w-full px-2.5 py-1.5 rounded-lg flex items-center gap-2 text-white hover:bg-white/10 transition-colors cursor-pointer"
      >
        <LayoutTemplate className="w-3.5 h-3.5 text-[#00e676]" />
        <span>Starter Templates</span>
      </button>

      <button
        onClick={() => {
          onOpenPresentation?.();
          onClose();
        }}
        className="w-full px-2.5 py-1.5 rounded-lg flex items-center gap-2 text-white hover:bg-purple-500/15 transition-colors cursor-pointer"
      >
        <Tv className="w-3.5 h-3.5 text-purple-400" />
        <span>Presentation Slide Deck</span>
      </button>

      <button
        onClick={() => {
          onOpenDataProfiler?.();
          onClose();
        }}
        className="w-full px-2.5 py-1.5 rounded-lg flex items-center gap-2 text-white hover:bg-cyan-500/15 transition-colors cursor-pointer"
      >
        <Table className="w-3.5 h-3.5 text-cyan-400" />
        <span>Data Table &amp; Profiler</span>
      </button>

      <button
        onClick={() => {
          onOpenSnapshots?.();
          onClose();
        }}
        className="w-full px-2.5 py-1.5 rounded-lg flex items-center gap-2 text-white hover:bg-white/10 transition-colors cursor-pointer"
      >
        <History className="w-3.5 h-3.5 text-emerald-400" />
        <span>Version History &amp; Snapshots</span>
      </button>

      <button
        onClick={() => {
          onExportIpynb?.();
          onClose();
        }}
        className="w-full px-2.5 py-1.5 rounded-lg flex items-center gap-2 text-white hover:bg-white/10 transition-colors cursor-pointer"
      >
        <Download className="w-3.5 h-3.5 text-blue-400" />
        <span>Download .ipynb</span>
      </button>

      <button
        onClick={() => {
          onClearAllOutputs?.();
          onClose();
        }}
        className="w-full px-2.5 py-1.5 rounded-lg flex items-center gap-2 text-white/70 hover:text-red-400 hover:bg-white/5 transition-colors cursor-pointer"
      >
        <Eraser className="w-3.5 h-3.5" />
        <span>Clear All Outputs</span>
      </button>
    </div>
  );
};
