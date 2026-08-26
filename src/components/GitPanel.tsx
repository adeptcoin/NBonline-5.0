import React, { useState } from 'react';
import {
  GitBranch,
  Plus,
  CheckCheck,
  CheckCircle2,
  Minus,
  RefreshCw,
  GitCompare,
  History,
} from 'lucide-react';
import { FileItem, GitCommit } from '../types';

interface GitPanelProps {
  files: FileItem[];
  currentBranch: string;
  onBranchChange: (branch: string) => void;
  onSelectFile: (fileId: string) => void;
  onShowDiff?: (file: FileItem) => void;
}

export const GitPanel: React.FC<GitPanelProps> = ({
  files,
  currentBranch,
  onBranchChange,
  onSelectFile,
  onShowDiff,
}) => {
  const [commitMessage, setCommitMessage] = useState('');
  const [branches, setBranches] = useState<string[]>(['main', 'feat/tkinter-bridge', 'release/v4.4']);
  const [newBranchInput, setNewBranchInput] = useState('');
  const [showNewBranch, setShowNewBranch] = useState(false);
  const [commits, setCommits] = useState<GitCommit[]>([
    {
      id: 'c1',
      hash: 'a9f3b21',
      message: 'feat: Complete Python Tkinter WASM rendering engine & canvas support',
      author: 'Alex Rivera <alex@nbonline.dev>',
      timestamp: Date.now() - 3600000 * 2,
      filesChanged: 4,
    },
    {
      id: 'c2',
      hash: '8d21c4e',
      message: 'feat: Add in-browser SQLite3 SQL Studio & table visualizer',
      author: 'Sarah Chen <sarah@nbonline.dev>',
      timestamp: Date.now() - 3600000 * 8,
      filesChanged: 3,
    },
    {
      id: 'c3',
      hash: '5b10a99',
      message: 'docs: Add comprehensive DMCA notice, Terms of Service, and MIT License',
      author: 'Compliance Lead',
      timestamp: Date.now() - 3600000 * 24,
      filesChanged: 2,
    },
  ]);

  const [stagedFileIds, setStagedFileIds] = useState<Set<string>>(new Set());

  const modifiedFiles = files.filter((f) => f.isModified || f.name === 'main.py' || f.name === 'gui_app.py');

  const handleStageAll = () => {
    setStagedFileIds(new Set(modifiedFiles.map((f) => f.id)));
  };

  const handleUnstageAll = () => {
    setStagedFileIds(new Set());
  };

  const handleToggleStage = (fileId: string) => {
    setStagedFileIds((prev) => {
      const next = new Set(prev);
      if (next.has(fileId)) {
        next.delete(fileId);
      } else {
        next.add(fileId);
      }
      return next;
    });
  };

  const handleCommit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commitMessage.trim()) return;

    const count = stagedFileIds.size > 0 ? stagedFileIds.size : modifiedFiles.length;
    const newCommit: GitCommit = {
      id: 'c_' + Date.now(),
      hash: Math.random().toString(16).substring(2, 9),
      message: commitMessage.trim(),
      author: 'You <developer@nbonline.dev>',
      timestamp: Date.now(),
      filesChanged: Math.max(1, count),
    };

    setCommits([newCommit, ...commits]);
    setCommitMessage('');
    setStagedFileIds(new Set());
  };

  const handleCreateBranch = (e: React.FormEvent) => {
    e.preventDefault();
    if (newBranchInput.trim() && !branches.includes(newBranchInput.trim())) {
      const bName = newBranchInput.trim();
      setBranches([...branches, bName]);
      onBranchChange(bName);
      setNewBranchInput('');
      setShowNewBranch(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-[#1e1e1e] text-[#cccccc] font-sans text-xs select-none overflow-hidden">
      {/* Branch Selector Header */}
      <div className="p-3 bg-[#252526] border-b border-[#2b2b2b] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <GitBranch className="w-4 h-4 text-[#38bdf8] shrink-0" />
          <select
            value={currentBranch}
            onChange={(e) => onBranchChange(e.target.value)}
            className="bg-[#1e1e1e] border border-[#3c3c3c] text-white text-[11px] rounded px-2 py-1 font-mono focus:outline-none focus:border-[#007acc] cursor-pointer"
          >
            {branches.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </div>

        <button
          onClick={() => setShowNewBranch(!showNewBranch)}
          className="p-1 text-[#858585] hover:text-white rounded hover:bg-[#333333] transition-colors"
          title="Create New Branch"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      {showNewBranch && (
        <form onSubmit={handleCreateBranch} className="p-2.5 bg-[#2a2d2e] border-b border-[#3c3c3c] flex gap-1.5">
          <input
            type="text"
            placeholder="New branch name..."
            value={newBranchInput}
            onChange={(e) => setNewBranchInput(e.target.value)}
            className="flex-1 px-2 py-1 bg-[#1e1e1e] border border-[#3c3c3c] rounded text-white text-[11px] focus:outline-none"
            autoFocus
          />
          <button
            type="submit"
            className="px-2.5 py-1 bg-[#0e639c] hover:bg-[#1177bb] text-white rounded text-[11px] font-semibold"
          >
            Create
          </button>
        </form>
      )}

      {/* Commit Input Box */}
      <form onSubmit={handleCommit} className="p-3 border-b border-[#2b2b2b] space-y-2 bg-[#1e1e1e]">
        <textarea
          rows={2}
          value={commitMessage}
          onChange={(e) => setCommitMessage(e.target.value)}
          placeholder="Message (Cmd+Enter to commit on 'main')"
          className="w-full p-2 bg-[#252526] border border-[#3c3c3c] focus:border-[#007acc] rounded text-white text-[11px] font-mono focus:outline-none resize-none placeholder-[#666666]"
          onKeyDown={(e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
              handleCommit(e);
            }
          }}
        />
        <div className="flex items-center justify-between gap-2">
          <button
            type="submit"
            disabled={!commitMessage.trim()}
            className="flex-1 py-1.5 bg-[#0e639c] hover:bg-[#1177bb] disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold rounded text-[11px] flex items-center justify-center gap-1.5 cursor-pointer shadow-xs transition-colors"
          >
            <CheckCheck className="w-4 h-4" />
            Commit to {currentBranch}
          </button>
        </div>
      </form>

      {/* Staged & Modified Files List */}
      <div className="flex-1 overflow-y-auto p-2 space-y-3 custom-scrollbar">
        {/* Staged Changes */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[11px] font-semibold text-[#858585] px-1">
            <span className="flex items-center gap-1 uppercase tracking-wider text-[10px]">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#4edea3]" />
              Staged Changes ({stagedFileIds.size})
            </span>
            {stagedFileIds.size > 0 && (
              <button onClick={handleUnstageAll} className="hover:text-white cursor-pointer text-[10px]">
                Unstage All
              </button>
            )}
          </div>

          {stagedFileIds.size === 0 ? (
            <div className="text-[#555555] text-[11px] px-2 py-1 italic">No staged changes</div>
          ) : (
            Array.from(stagedFileIds).map((id) => {
              const f = files.find((item) => item.id === id);
              if (!f) return null;
              return (
                <div
                  key={f.id}
                  className="flex items-center justify-between px-2 py-1 rounded hover:bg-[#2a2d2e] cursor-pointer group"
                >
                  <span onClick={() => onSelectFile(f.id)} className="text-[#4edea3] font-mono text-[11px]">
                    {f.name}
                  </span>
                  <div className="flex items-center gap-1">
                    <span className="text-[10px] text-[#4edea3] font-bold">M</span>
                    <button
                      onClick={() => handleToggleStage(f.id)}
                      className="opacity-0 group-hover:opacity-100 text-[#858585] hover:text-white p-0.5"
                      title="Unstage"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Changes / Modified Files */}
        <div className="space-y-1 pt-2 border-t border-[#2b2b2b]">
          <div className="flex items-center justify-between text-[11px] font-semibold text-[#858585] px-1">
            <span className="flex items-center gap-1 uppercase tracking-wider text-[10px]">
              <RefreshCw className="w-3.5 h-3.5 text-[#e5c07b]" />
              Changes ({modifiedFiles.length})
            </span>
            {modifiedFiles.length > 0 && (
              <button onClick={handleStageAll} className="hover:text-white cursor-pointer text-[10px]">
                Stage All
              </button>
            )}
          </div>

          {modifiedFiles.map((f) => (
            <div
              key={f.id}
              className="flex items-center justify-between px-2 py-1 rounded hover:bg-[#2a2d2e] cursor-pointer group"
            >
              <div onClick={() => onSelectFile(f.id)} className="flex items-center gap-1.5 flex-1 min-w-0">
                <span className="text-[#cccccc] hover:text-white font-mono text-[11px] truncate">
                  {f.name}
                </span>
              </div>
              <div className="flex items-center gap-1">
                {onShowDiff && (
                  <button
                    onClick={() => onShowDiff(f)}
                    className="opacity-0 group-hover:opacity-100 text-[#858585] hover:text-[#38bdf8] p-0.5"
                    title="View Diff"
                  >
                    <GitCompare className="w-3.5 h-3.5" />
                  </button>
                )}
                <span className="text-[10px] text-[#e5c07b] font-bold">M</span>
                <button
                  onClick={() => handleToggleStage(f.id)}
                  className="opacity-0 group-hover:opacity-100 text-[#858585] hover:text-white p-0.5"
                  title="Stage Change"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Commit Log History */}
        <div className="space-y-1.5 pt-3 border-t border-[#2b2b2b]">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-[#858585] px-1 flex items-center gap-1">
            <History className="w-3.5 h-3.5 text-[#38bdf8]" />
            Commit History ({commits.length})
          </div>

          {commits.map((c) => (
            <div key={c.id} className="p-2 bg-[#252526] rounded border border-[#2d2d2d] space-y-1">
              <div className="flex items-center justify-between text-[10px]">
                <span className="font-mono text-[#38bdf8] font-semibold">{c.hash}</span>
                <span className="text-[#777777]">
                  {new Date(c.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              <div className="text-white text-[11px] font-medium leading-snug">{c.message}</div>
              <div className="text-[#888888] text-[10px] truncate">{c.author}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
