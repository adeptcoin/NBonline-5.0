import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  History,
  RotateCcw,
  Clock,
  CheckCircle2,
  ChevronRight,
  FileCode,
  Trash2,
  Sparkles,
  Plus,
} from 'lucide-react';
import { NavigationProps, NotebookCell } from '../types';
import { dbGetAllNotebooks, dbSaveNotebook, dbGetLastOpenedFile } from '../lib/db';
import { MarkdownRenderer } from './MarkdownRenderer';

export interface NotebookSnapshot {
  id: string;
  timestamp: number;
  label: string;
  cells: NotebookCell[];
  cellCount: number;
  codeLines: number;
}

export const SnapshotHistoryScreen: React.FC<NavigationProps> = ({ onNavigate, initialParams }) => {
  const notebookId = initialParams?.file || 'default_notebook';
  const [notebookTitle, setNotebookTitle] = useState('Notebook 3.0');
  const [snapshots, setSnapshots] = useState<NotebookSnapshot[]>([]);
  const [selectedSnapshot, setSelectedSnapshot] = useState<NotebookSnapshot | null>(null);
  const [restoredNotice, setRestoredNotice] = useState(false);

  useEffect(() => {
    const loadNotebook = async () => {
      const all = await dbGetAllNotebooks();
      const current = all.find((n) => n.id === notebookId);
      if (current) {
        setNotebookTitle(current.name);
      }

      try {
        const raw = localStorage.getItem(`nbonline_snapshots_${notebookId}`);
        if (raw) {
          const parsed: NotebookSnapshot[] = JSON.parse(raw);
          setSnapshots(parsed);
          if (parsed.length > 0) setSelectedSnapshot(parsed[0]);
        } else if (current) {
          const initial: NotebookSnapshot = {
            id: `snap_${Date.now()}`,
            timestamp: current.updatedAt || Date.now(),
            label: 'Initial Checkpoint',
            cells: current.cells || [],
            cellCount: (current.cells || []).length,
            codeLines: (current.cells || []).reduce(
              (acc, c) => acc + (c.content?.split('\n').length || 0),
              0
            ),
          };
          setSnapshots([initial]);
          setSelectedSnapshot(initial);
          localStorage.setItem(`nbonline_snapshots_${notebookId}`, JSON.stringify([initial]));
        }
      } catch (e) {
        console.error(e);
      }
    };
    loadNotebook();
  }, [notebookId]);

  const handleRestore = async (snap: NotebookSnapshot) => {
    await dbSaveNotebook({
      id: notebookId,
      name: notebookTitle,
      cells: snap.cells,
      updatedAt: Date.now(),
    });
    setRestoredNotice(true);
    setTimeout(() => {
      onNavigate('notebook', 'push_back', { file: notebookId });
    }, 600);
  };

  const handleCreateSnapshot = async () => {
    const all = await dbGetAllNotebooks();
    const current = all.find((n) => n.id === notebookId);
    const cellsToUse = current?.cells || [];

    const newSnap: NotebookSnapshot = {
      id: `snap_${Date.now()}`,
      timestamp: Date.now(),
      label: `Manual Snapshot #${snapshots.length + 1}`,
      cells: cellsToUse,
      cellCount: cellsToUse.length,
      codeLines: cellsToUse.reduce((acc, c) => acc + (c.content?.split('\n').length || 0), 0),
    };

    const updated = [newSnap, ...snapshots].slice(0, 25);
    setSnapshots(updated);
    setSelectedSnapshot(newSnap);
    localStorage.setItem(`nbonline_snapshots_${notebookId}`, JSON.stringify(updated));
  };

  const handleClearSnapshots = () => {
    if (window.confirm('Clear all stored snapshot history for this notebook?')) {
      localStorage.removeItem(`nbonline_snapshots_${notebookId}`);
      setSnapshots([]);
      setSelectedSnapshot(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#070d19] text-slate-100 flex flex-col select-none">
      {/* Header */}
      <header className="h-14 border-b border-slate-800 bg-[#09111c]/90 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <button
            onClick={async () => {
              const fileId = initialParams?.file || (await dbGetLastOpenedFile()) || notebookId;
              onNavigate('notebook', 'push_back', fileId ? { file: fileId } : undefined);
            }}
            className="px-3 py-1.5 rounded-xl bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/30 text-blue-300 hover:text-white transition-all flex items-center gap-1.5 text-xs font-semibold cursor-pointer shadow-[0_0_10px_rgba(59,130,246,0.15)]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Notebook 3.0</span>
          </button>

          <div className="h-4 w-px bg-slate-800 hidden sm:block" />

          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              <History className="w-4 h-4" />
            </div>
            <h1 className="text-sm font-bold text-white flex items-center gap-2">
              Version History &amp; Snapshots
              <span className="text-[10.5px] px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30">
                {snapshots.length} Checkpoints
              </span>
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleCreateSnapshot}
            className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-black font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-all shadow-[0_0_12px_rgba(16,185,129,0.25)]"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Take Checkpoint</span>
          </button>

          {snapshots.length > 0 && (
            <button
              onClick={handleClearSnapshots}
              className="p-1.5 rounded-lg bg-red-500/15 hover:bg-red-500/25 text-red-300 border border-red-500/30 cursor-pointer transition-colors"
              title="Clear History"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </header>

      {/* Main Layout */}
      <div className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 overflow-hidden">
        {/* Left: Snapshots Timeline */}
        <div className="lg:col-span-5 flex flex-col space-y-3">
          <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Timeline Checkpoints
          </h2>

          <div className="flex-1 overflow-y-auto space-y-2.5 custom-scrollbar max-h-[calc(100vh-190px)] pr-1">
            {snapshots.length === 0 ? (
              <div className="p-8 rounded-2xl bg-[#09111c] border border-slate-800 text-center text-slate-500 text-xs">
                No past snapshots saved for this notebook yet.
              </div>
            ) : (
              snapshots.map((snap, idx) => {
                const isSelected = selectedSnapshot?.id === snap.id;
                return (
                  <div
                    key={snap.id}
                    onClick={() => setSelectedSnapshot(snap)}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                      isSelected
                        ? 'bg-blue-950/40 border-blue-500/60 shadow-[0_0_15px_rgba(59,130,246,0.15)]'
                        : 'bg-[#09111c] border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-3 h-3 rounded-full ${
                          idx === 0 ? 'bg-emerald-400 animate-pulse' : 'bg-blue-400'
                        }`}
                      />
                      <div className="min-w-0">
                        <h4 className="text-xs font-bold text-white truncate">{snap.label}</h4>
                        <div className="flex items-center gap-2 text-[10.5px] text-slate-400 font-mono mt-0.5">
                          <Clock className="w-3 h-3 text-slate-500" />
                          <span>{new Date(snap.timestamp).toLocaleTimeString()}</span>
                          <span>•</span>
                          <span>{snap.cellCount} Cells</span>
                        </div>
                      </div>
                    </div>

                    <ChevronRight className="w-4 h-4 text-slate-500 shrink-0" />
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Snapshot Inspector */}
        <div className="lg:col-span-7 flex flex-col bg-[#09111c] border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
          {selectedSnapshot ? (
            <>
              <div className="px-6 py-4 border-b border-slate-800 bg-[#060c14] flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-white">{selectedSnapshot.label}</h3>
                  <p className="text-xs text-slate-400 font-mono">
                    Captured on {new Date(selectedSnapshot.timestamp).toLocaleString()} ({selectedSnapshot.cellCount} Cells, {selectedSnapshot.codeLines} Code Lines)
                  </p>
                </div>

                <button
                  onClick={() => handleRestore(selectedSnapshot)}
                  className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-black font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-all shadow-[0_0_15px_rgba(16,185,129,0.3)]"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{restoredNotice ? 'Restored!' : 'Restore This Snapshot'}</span>
                </button>
              </div>

              <div className="flex-1 p-6 overflow-y-auto space-y-4 custom-scrollbar max-h-[calc(100vh-210px)] bg-[#070d16]">
                {selectedSnapshot.cells.map((cell, cIdx) => (
                  <div
                    key={cell.id || cIdx}
                    className="rounded-xl border border-slate-800/80 bg-[#09111c] overflow-hidden"
                  >
                    <div className="px-3 py-1 bg-[#0b1320] border-b border-slate-800/80 text-[10.5px] font-mono text-slate-400 flex items-center justify-between">
                      <span className="text-blue-400 font-semibold">
                        Cell [{cIdx + 1}] • {cell.type.toUpperCase()}
                      </span>
                    </div>

                    {cell.type === 'markdown' ? (
                      <div className="p-4">
                        <MarkdownRenderer content={cell.content} />
                      </div>
                    ) : (
                      <pre className="p-4 text-xs font-mono text-emerald-300 overflow-x-auto whitespace-pre-wrap">
                        {cell.content}
                      </pre>
                    )}
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center p-8 text-slate-500 text-xs">
              Select a snapshot to preview its contents.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
