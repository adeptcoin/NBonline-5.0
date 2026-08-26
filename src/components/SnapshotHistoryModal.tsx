import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { History, X, RotateCcw, Clock, CheckCircle2, ChevronRight, FileCode, Trash2, Sparkles } from 'lucide-react';
import { NotebookCell } from '../types';

export interface NotebookSnapshot {
  id: string;
  timestamp: number;
  label: string;
  cells: NotebookCell[];
  cellCount: number;
  codeLines: number;
}

interface SnapshotHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  notebookId: string;
  currentCells: NotebookCell[];
  onRestoreSnapshot: (cells: NotebookCell[]) => void;
}

export const SnapshotHistoryModal: React.FC<SnapshotHistoryModalProps> = ({
  isOpen,
  onClose,
  notebookId,
  currentCells,
  onRestoreSnapshot,
}) => {
  const [snapshots, setSnapshots] = useState<NotebookSnapshot[]>([]);
  const [selectedSnapshot, setSelectedSnapshot] = useState<NotebookSnapshot | null>(null);

  // Load snapshots from localStorage
  useEffect(() => {
    if (!isOpen) return;
    try {
      const raw = localStorage.getItem(`nbonline_snapshots_${notebookId}`);
      if (raw) {
        const parsed: NotebookSnapshot[] = JSON.parse(raw);
        setSnapshots(parsed);
        if (parsed.length > 0) setSelectedSnapshot(parsed[0]);
      } else {
        // Initialize with current snapshot
        const initial: NotebookSnapshot = {
          id: `snap_${Date.now()}`,
          timestamp: Date.now(),
          label: 'Current Workspace State',
          cells: currentCells,
          cellCount: currentCells.length,
          codeLines: currentCells.reduce((acc, c) => acc + (c.content?.split('\n').length || 0), 0),
        };
        setSnapshots([initial]);
        setSelectedSnapshot(initial);
        localStorage.setItem(`nbonline_snapshots_${notebookId}`, JSON.stringify([initial]));
      }
    } catch (_) {}
  }, [isOpen, notebookId, currentCells]);

  const handleCreateSnapshot = () => {
    const newSnap: NotebookSnapshot = {
      id: `snap_${Date.now()}`,
      timestamp: Date.now(),
      label: `Manual Snapshot #${snapshots.length + 1}`,
      cells: currentCells,
      cellCount: currentCells.length,
      codeLines: currentCells.reduce((acc, c) => acc + (c.content?.split('\n').length || 0), 0),
    };

    const updated = [newSnap, ...snapshots].slice(0, 20); // Keep max 20 snapshots
    setSnapshots(updated);
    setSelectedSnapshot(newSnap);
    localStorage.setItem(`nbonline_snapshots_${notebookId}`, JSON.stringify(updated));
  };

  const handleClearSnapshots = () => {
    localStorage.removeItem(`nbonline_snapshots_${notebookId}`);
    setSnapshots([]);
    setSelectedSnapshot(null);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[9999] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        className="bg-[#091522] border border-[#00e676]/30 rounded-2xl w-full max-w-3xl max-h-[85vh] overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.8),0_0_30px_rgba(0,230,118,0.15)] flex flex-col"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between bg-[#0b1b2d]">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-[#00e676]/20 text-[#00e676]">
              <History className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                Version History & Snapshots
                <span className="text-[10px] px-2 py-0.5 rounded bg-white/10 text-gray-300 font-mono">
                  {snapshots.length} Snapshots
                </span>
              </h3>
              <p className="text-xs text-gray-400">Restore or compare historical cell versions and undo regressions</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCreateSnapshot}
              className="px-3 py-1.5 rounded-lg bg-[#00e676] hover:bg-[#00c853] text-[#06140d] text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer active:scale-95 shadow-[0_0_10px_rgba(0,230,118,0.2)]"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Take Snapshot Now
            </button>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-white p-1.5 rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content Body: Left Timeline / Right Preview */}
        <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
          {/* Left Timeline List */}
          <div className="w-full md:w-64 border-b md:border-b-0 md:border-r border-white/10 bg-[#07101c] overflow-y-auto p-3 flex flex-col gap-2">
            {snapshots.length === 0 ? (
              <p className="text-xs text-gray-500 text-center py-6">No snapshots saved yet.</p>
            ) : (
              snapshots.map((snap) => {
                const isSelected = selectedSnapshot?.id === snap.id;
                return (
                  <button
                    key={snap.id}
                    onClick={() => setSelectedSnapshot(snap)}
                    className={`p-3 rounded-xl text-left flex flex-col gap-1 transition-all cursor-pointer border ${
                      isSelected
                        ? 'bg-[#00e676]/10 border-[#00e676]/40 text-white'
                        : 'bg-white/5 border-transparent text-gray-300 hover:bg-white/10'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs truncate max-w-[130px]">{snap.label}</span>
                      <span className="text-[10px] text-gray-400 flex items-center gap-1 font-mono">
                        <Clock className="w-3 h-3" />
                        {new Date(snap.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <div className="text-[10px] text-gray-400 flex items-center gap-2 font-mono">
                      <span>{snap.cellCount} Cells</span>
                      <span>•</span>
                      <span>{snap.codeLines} Lines</span>
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Right Preview Panel */}
          <div className="flex-1 overflow-y-auto p-5 bg-[#050c14] flex flex-col gap-4">
            {selectedSnapshot ? (
              <>
                <div className="flex items-center justify-between pb-3 border-b border-white/10">
                  <div>
                    <h4 className="text-xs font-bold text-white flex items-center gap-2">
                      <FileCode className="w-4 h-4 text-[#00e676]" />
                      {selectedSnapshot.label}
                    </h4>
                    <p className="text-[11px] text-gray-400 font-mono mt-0.5">
                      Captured: {new Date(selectedSnapshot.timestamp).toLocaleString()}
                    </p>
                  </div>

                  <button
                    onClick={() => {
                      onRestoreSnapshot(selectedSnapshot.cells);
                      onClose();
                    }}
                    className="px-3.5 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-black text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer active:scale-95 shadow-[0_0_10px_rgba(6,182,212,0.3)]"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Restore This Snapshot
                  </button>
                </div>

                {/* Cells List Preview */}
                <div className="flex flex-col gap-3">
                  {selectedSnapshot.cells.map((cell, idx) => (
                    <div
                      key={cell.id || idx}
                      className="p-3 rounded-xl bg-[#091522] border border-white/10 flex flex-col gap-1.5"
                    >
                      <div className="flex items-center justify-between text-[10px] font-mono text-gray-400">
                        <span className="text-[#00e676]">Cell {idx + 1} ({cell.type.toUpperCase()})</span>
                        <span>{cell.content?.split('\n').length || 0} lines</span>
                      </div>
                      <pre className="font-mono text-[11px] text-gray-200 bg-black/40 p-2.5 rounded-lg overflow-x-auto max-h-32 whitespace-pre-wrap">
                        {cell.content}
                      </pre>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="text-xs text-gray-400 flex items-center justify-center h-full">
                Select a snapshot from the timeline to preview.
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-white/10 flex items-center justify-between bg-[#0b1b2d]">
          <button
            onClick={handleClearSnapshots}
            className="text-[11px] text-rose-400 hover:text-rose-300 flex items-center gap-1 transition-colors cursor-pointer"
          >
            <Trash2 className="w-3 h-3" />
            Clear All Snapshots
          </button>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 text-xs transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </motion.div>
    </div>
  );
};
