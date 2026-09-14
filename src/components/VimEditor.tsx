import React, { useState, useEffect, useRef, useCallback } from 'react';
import { FileCode, Save, LogOut, Sparkles, Check, AlertCircle } from 'lucide-react';

export type VimMode = 'NORMAL' | 'INSERT' | 'COMMAND';

interface VimEditorProps {
  fileName: string;
  initialContent: string;
  onSave: (content: string) => Promise<void> | void;
  onClose: () => void;
  onNotify?: (text: string, type: 'info' | 'success' | 'error') => void;
}

export const VimEditor: React.FC<VimEditorProps> = ({
  fileName,
  initialContent,
  onSave,
  onClose,
  onNotify,
}) => {
  const [content, setContent] = useState<string>(initialContent || '');
  const [mode, setMode] = useState<VimMode>('NORMAL');
  const [cursorLine, setCursorLine] = useState<number>(0);
  const [cursorCol, setCursorCol] = useState<number>(0);
  const [cmdInput, setCmdInput] = useState<string>('');
  const [statusMessage, setStatusMessage] = useState<string>(`"${fileName}" [Vim 9.0]`);
  const [yankBuffer, setYankBuffer] = useState<string>('');
  const [undoHistory, setUndoHistory] = useState<string[]>([initialContent || '']);
  const [redoHistory, setRedoHistory] = useState<string[]>([]);
  const [isModified, setIsModified] = useState<boolean>(false);
  const [showLineNumbers, setShowLineNumbers] = useState<boolean>(true);
  const [pendingKey, setPendingKey] = useState<string>('');

  const cmdInputRef = useRef<HTMLInputElement>(null);
  const insertTextareaRef = useRef<HTMLTextAreaElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const lines = content.split('\n');
  const totalLines = lines.length;

  // Push state to undo stack
  const updateContent = useCallback(
    (newContent: string) => {
      setUndoHistory((prev) => [...prev, content]);
      setRedoHistory([]);
      setContent(newContent);
      setIsModified(true);
    },
    [content]
  );

  // Focus command input when entering COMMAND mode
  useEffect(() => {
    if (mode === 'COMMAND') {
      setTimeout(() => cmdInputRef.current?.focus(), 50);
    } else if (mode === 'INSERT') {
      setTimeout(() => insertTextareaRef.current?.focus(), 50);
    } else if (mode === 'NORMAL') {
      containerRef.current?.focus();
    }
  }, [mode]);

  // Keep cursor within valid bounds
  useEffect(() => {
    if (cursorLine >= totalLines) {
      setCursorLine(Math.max(0, totalLines - 1));
    }
    const lineLen = lines[Math.min(cursorLine, totalLines - 1)]?.length || 0;
    if (cursorCol > lineLen) {
      setCursorCol(Math.max(0, lineLen));
    }
  }, [cursorLine, cursorCol, totalLines, lines]);

  // Save File handler
  const handleSave = async () => {
    try {
      await onSave(content);
      setIsModified(false);
      const byteLen = new Blob([content]).size;
      const msg = `"${fileName}" [Written] ${totalLines}L, ${byteLen}B`;
      setStatusMessage(msg);
      if (onNotify) onNotify(msg, 'success');
    } catch (err: any) {
      const errMs = `E212: Can't open file for writing: ${err?.message || err}`;
      setStatusMessage(errMs);
      if (onNotify) onNotify(errMs, 'error');
    }
  };

  // Exit Handler with modified check
  const handleQuit = (force = false) => {
    if (isModified && !force) {
      setStatusMessage('E37: No write since last change (add ! to override or type :wq)');
      return;
    }
    onClose();
  };

  // Process Vim Command Line (`:` input)
  const executeCommand = (cmdStr: string) => {
    const raw = cmdStr.trim();
    setCmdInput('');
    setMode('NORMAL');

    if (!raw) return;

    if (raw === 'w' || raw === 'write') {
      handleSave();
    } else if (raw === 'q' || raw === 'quit') {
      handleQuit(false);
    } else if (raw === 'q!' || raw === 'quit!') {
      handleQuit(true);
    } else if (raw === 'wq' || raw === 'x' || raw === 'wq!') {
      handleSave().then(() => handleQuit(true));
    } else if (raw === 'set nu' || raw === 'set number') {
      setShowLineNumbers(true);
      setStatusMessage(':set number');
    } else if (raw === 'set nonu' || raw === 'set nonumber') {
      setShowLineNumbers(false);
      setStatusMessage(':set nonumber');
    } else if (/^\d+$/.test(raw)) {
      const targetLine = parseInt(raw, 10) - 1;
      const clamped = Math.max(0, Math.min(totalLines - 1, targetLine));
      setCursorLine(clamped);
      setCursorCol(0);
      setStatusMessage(`Line ${clamped + 1}`);
    } else if (raw.startsWith('%s/')) {
      // Substitute search replace: %s/old/new/g
      const parts = raw.split('/');
      if (parts.length >= 3) {
        const search = parts[1];
        const replace = parts[2];
        const isGlobal = parts[3]?.includes('g');
        const reg = new RegExp(search, isGlobal ? 'g' : '');
        const newCont = content.replace(reg, replace);
        updateContent(newCont);
        setStatusMessage(`Substituted '${search}' with '${replace}'`);
      }
    } else {
      setStatusMessage(`E492: Not an editor command: ${raw}`);
    }
  };

  // Handle key combinations in NORMAL mode
  const handleNormalKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (mode !== 'NORMAL') return;

    // Prevent default browser scroll / shortcuts for Vim keys
    if (
      ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'PageUp', 'PageDown', 'Home', 'End'].includes(e.key) ||
      (!e.ctrlKey && !e.metaKey && e.key.length === 1)
    ) {
      e.preventDefault();
      e.stopPropagation();
    }

    const currentLineText = lines[cursorLine] || '';

    // Multi-key sequences (dd, yy, gg)
    if (pendingKey) {
      const combo = pendingKey + e.key;
      setPendingKey('');

      if (combo === 'dd') {
        // Delete line
        setYankBuffer(currentLineText);
        const nextLines = [...lines];
        nextLines.splice(cursorLine, 1);
        const newText = nextLines.length > 0 ? nextLines.join('\n') : '';
        updateContent(newText);
        setStatusMessage('1 line deleted');
        return;
      }
      if (combo === 'yy') {
        // Yank line
        setYankBuffer(currentLineText);
        setStatusMessage('1 line yanked');
        return;
      }
      if (combo === 'gg') {
        // Jump to top
        setCursorLine(0);
        setCursorCol(0);
        setStatusMessage('1L, 1C');
        return;
      }
    }

    // Key handlers
    switch (e.key) {
      // Enter INSERT mode
      case 'i':
        setMode('INSERT');
        setStatusMessage('-- INSERT --');
        break;
      case 'I':
        setCursorCol(0);
        setMode('INSERT');
        setStatusMessage('-- INSERT --');
        break;
      case 'a':
        setCursorCol((c) => Math.min(currentLineText.length, c + 1));
        setMode('INSERT');
        setStatusMessage('-- INSERT --');
        break;
      case 'A':
        setCursorCol(currentLineText.length);
        setMode('INSERT');
        setStatusMessage('-- INSERT --');
        break;
      case 'o': {
        const nextLines = [...lines];
        nextLines.splice(cursorLine + 1, 0, '');
        updateContent(nextLines.join('\n'));
        setCursorLine(cursorLine + 1);
        setCursorCol(0);
        setMode('INSERT');
        setStatusMessage('-- INSERT --');
        break;
      }
      case 'O': {
        const nextLines = [...lines];
        nextLines.splice(cursorLine, 0, '');
        updateContent(nextLines.join('\n'));
        setCursorCol(0);
        setMode('INSERT');
        setStatusMessage('-- INSERT --');
        break;
      }

      // Enter COMMAND mode
      case ':':
        setMode('COMMAND');
        setCmdInput('');
        setStatusMessage('');
        break;

      // Single-character operations
      case 'x':
      case 'Delete': {
        if (currentLineText.length > 0) {
          const charRemoved =
            currentLineText.slice(0, cursorCol) + currentLineText.slice(cursorCol + 1);
          const nextLines = [...lines];
          nextLines[cursorLine] = charRemoved;
          updateContent(nextLines.join('\n'));
        }
        break;
      }

      // Paste
      case 'p': {
        if (yankBuffer) {
          const nextLines = [...lines];
          nextLines.splice(cursorLine + 1, 0, yankBuffer);
          updateContent(nextLines.join('\n'));
          setCursorLine(cursorLine + 1);
          setStatusMessage('Pasted from buffer');
        }
        break;
      }
      case 'P': {
        if (yankBuffer) {
          const nextLines = [...lines];
          nextLines.splice(cursorLine, 0, yankBuffer);
          updateContent(nextLines.join('\n'));
          setStatusMessage('Pasted from buffer');
        }
        break;
      }

      // Undo / Redo
      case 'u': {
        if (undoHistory.length > 0) {
          const prev = undoHistory[undoHistory.length - 1];
          setRedoHistory((r) => [...r, content]);
          setUndoHistory((u) => u.slice(0, u.length - 1));
          setContent(prev);
          setStatusMessage('1 change undone');
        } else {
          setStatusMessage('Already at oldest change');
        }
        break;
      }
      case 'r': {
        if (e.ctrlKey) {
          if (redoHistory.length > 0) {
            const next = redoHistory[redoHistory.length - 1];
            setUndoHistory((u) => [...u, content]);
            setRedoHistory((r) => r.slice(0, r.length - 1));
            setContent(next);
            setStatusMessage('1 change redone');
          }
        }
        break;
      }

      // Motions / Navigation
      case 'h':
      case 'ArrowLeft':
        setCursorCol((c) => Math.max(0, c - 1));
        break;
      case 'l':
      case 'ArrowRight':
        setCursorCol((c) => Math.min(Math.max(0, currentLineText.length - 1), c + 1));
        break;
      case 'j':
      case 'ArrowDown':
        setCursorLine((l) => Math.min(totalLines - 1, l + 1));
        break;
      case 'k':
      case 'ArrowUp':
        setCursorLine((l) => Math.max(0, l - 1));
        break;
      case '0':
      case 'Home':
        setCursorCol(0);
        break;
      case '$':
      case 'End':
        setCursorCol(Math.max(0, currentLineText.length - 1));
        break;
      case 'G':
        setCursorLine(totalLines - 1);
        setCursorCol(0);
        break;

      // Double-key starters
      case 'd':
      case 'y':
      case 'g':
        setPendingKey(e.key);
        break;

      case 'Escape':
        setPendingKey('');
        setStatusMessage(`"${fileName}" [NORMAL]`);
        break;

      default:
        break;
    }
  };

  return (
    <div
      ref={containerRef}
      tabIndex={0}
      onKeyDown={handleNormalKeyDown}
      className="flex-1 flex flex-col bg-[#050505] border border-amber-500/50 rounded-xl overflow-hidden font-mono shadow-2xl my-1 min-h-[520px] outline-none focus:ring-1 focus:ring-amber-500/50 select-text"
    >
      {/* Vim Window Header */}
      <div className="bg-[#18181b] text-white px-3 py-1.5 flex items-center justify-between text-xs select-none border-b border-[#27272a]">
        <div className="flex items-center gap-2">
          <FileCode className="w-4 h-4 text-amber-400" />
          <span className="font-bold text-amber-400">VIM 9.0 Editor</span>
          <span className="text-slate-400 text-[11px]">({fileName})</span>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
              isModified
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
            }`}
          >
            {isModified ? '[Modified]' : '[Saved]'}
          </span>

          <button
            onClick={handleSave}
            className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded font-bold text-[10px] flex items-center gap-1 cursor-pointer transition-colors"
          >
            <Save className="w-3 h-3" />
            <span>:w (Save)</span>
          </button>

          <button
            onClick={() => handleQuit(false)}
            className="px-2.5 py-1 bg-rose-600 hover:bg-rose-500 text-white rounded font-bold text-[10px] flex items-center gap-1 cursor-pointer transition-colors"
          >
            <LogOut className="w-3 h-3" />
            <span>:q (Exit)</span>
          </button>
        </div>
      </div>

      {/* Editor Body Area */}
      <div className="flex-1 flex bg-[#030712] relative overflow-hidden">
        {/* Line Numbers Gutter */}
        {showLineNumbers && (
          <div className="py-3 px-2.5 text-[#475569] bg-[#020617] border-r border-[#1e293b] select-none text-[11px] font-mono text-right min-w-[42px] shrink-0">
            {lines.map((_, i) => (
              <div
                key={i}
                className={i === cursorLine ? 'text-amber-400 font-bold bg-amber-500/10 px-1 rounded' : ''}
              >
                {i + 1}
              </div>
            ))}
          </div>
        )}

        {/* Editor Main Buffer */}
        {mode === 'INSERT' ? (
          <textarea
            ref={insertTextareaRef}
            value={content}
            onChange={(e) => updateContent(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                e.preventDefault();
                setMode('NORMAL');
                setStatusMessage('-- NORMAL --');
              }
            }}
            className="flex-1 bg-transparent text-amber-300 font-mono text-xs p-3 outline-none border-none resize-none leading-relaxed caret-white focus:ring-0 custom-scrollbar min-h-[380px]"
            spellCheck={false}
          />
        ) : (
          <div
            onClick={() => setMode('NORMAL')}
            className="flex-1 p-3 font-mono text-xs leading-relaxed text-amber-200/90 overflow-y-auto custom-scrollbar cursor-text"
          >
            {lines.map((lineText, lIdx) => {
              const isCurrentLine = lIdx === cursorLine;
              if (!isCurrentLine) {
                return (
                  <div key={lIdx} className="min-h-[1.25rem] whitespace-pre">
                    {lineText || ' '}
                  </div>
                );
              }

              // Render line with visual cursor block in NORMAL mode
              const beforeCursor = lineText.slice(0, cursorCol);
              const cursorChar = lineText[cursorCol] || ' ';
              const afterCursor = lineText.slice(cursorCol + 1);

              return (
                <div key={lIdx} className="min-h-[1.25rem] bg-amber-500/10 whitespace-pre flex items-center">
                  <span>{beforeCursor}</span>
                  <span className="bg-amber-400 text-black font-bold animate-pulse px-[1px] rounded-xs">
                    {cursorChar}
                  </span>
                  <span>{afterCursor}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Vim Status Bar & Command Prompt Bar */}
      <div className="bg-[#0f172a] text-slate-200 px-3 py-2 border-t border-[#1e293b] flex flex-col gap-1.5 select-none text-[11px]">
        {mode === 'COMMAND' ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              executeCommand(cmdInput);
            }}
            className="flex items-center gap-1 font-mono text-amber-300"
          >
            <span className="font-bold text-sky-400 text-xs">:</span>
            <input
              ref={cmdInputRef}
              type="text"
              value={cmdInput}
              onChange={(e) => setCmdInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  setMode('NORMAL');
                  setCmdInput('');
                }
              }}
              className="flex-1 bg-transparent border-none outline-none text-sky-300 font-mono text-xs focus:ring-0 p-0"
              placeholder="type w, q, wq, q!, %s/search/replace/g, 15..."
              autoFocus
            />
          </form>
        ) : (
          <div className="flex items-center justify-between font-mono">
            <div className="flex items-center gap-2">
              <span
                className={`px-2 py-0.5 rounded font-bold text-[10px] uppercase ${
                  mode === 'INSERT'
                    ? 'bg-amber-500 text-black shadow-[0_0_10px_rgba(245,158,11,0.5)]'
                    : 'bg-emerald-500 text-black'
                }`}
              >
                -- {mode} --
              </span>
              <span className="text-slate-300 font-semibold">{statusMessage}</span>
            </div>

            <div className="flex items-center gap-3 text-[10.5px] text-slate-400">
              <span>
                Ln <strong className="text-white">{cursorLine + 1}</strong>, Col <strong className="text-white">{cursorCol + 1}</strong>
              </span>
              <span>
                <strong className="text-amber-300">{totalLines}</strong> lines
              </span>
            </div>
          </div>
        )}

        {/* Keybinding Reference Hints */}
        <div className="flex flex-wrap items-center justify-between text-[10px] text-slate-400 border-t border-slate-800/60 pt-1">
          <span>
            <strong className="text-amber-400">i</strong> Insert | <strong className="text-amber-400">Esc</strong> Normal | <strong className="text-amber-400">:</strong> Command | <strong className="text-amber-400">dd</strong> Delete | <strong className="text-amber-400">yy</strong> Yank | <strong className="text-amber-400">p</strong> Paste | <strong className="text-amber-400">u</strong> Undo
          </span>
          <span className="hidden sm:inline">Vim 9.0 WASM Native Engine</span>
        </div>
      </div>
    </div>
  );
};
