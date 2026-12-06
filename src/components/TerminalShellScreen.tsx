/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Terminal,
  X,
  BookOpen,
  Play,
  Copy,
  Check,
  Edit3,
  Cpu,
  FolderTree,
  Sparkles,
  Sliders,
  FileCode,
  Database,
  RotateCcw,
  HardDrive,
  Shield,
  Activity,
  Layers,
  FileText,
  LayoutGrid,
  Monitor,
} from 'lucide-react';
import { NavigationProps, FileItem } from '../types';
import { dbSaveFile } from '../lib/db';
import { VimEditor } from './VimEditor';
import { AnsiRenderer } from '../lib/ansiParser';
import { bootLinuxKernel, getKernelState, switchKernelUser, rebootKernel, mkfsExt4 } from '../lib/linux/linuxKernel';
import {
  executeLinuxShell,
  ShellSession,
} from '../lib/linux/linuxShell';
import {
  readDir,
  readFile,
  writeFile,
  resolvePath,
  normalizePath,
  getVfsStats,
  VfsNode,
} from '../lib/linux/linuxVfs';

interface TerminalLine {
  id: string;
  type: 'input' | 'output' | 'error' | 'success' | 'info' | 'warning' | 'banner';
  text: string;
  timestamp: string;
  colorClass?: string;
}

export type TermTheme = 'matrix' | 'retro' | 'cyber' | 'dark' | 'ubuntu';

interface VimState {
  path: string;
  name: string;
  content: string;
}

export const TerminalShellScreen: React.FC<NavigationProps> = ({ onNavigate, embedded = false }) => {
  const [lines, setLines] = useState<TerminalLine[]>([]);
  const [inputVal, setInputVal] = useState<string>('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState<number>(-1);
  const [copiedLineId, setCopiedLineId] = useState<string | null>(null);
  const [theme, setTheme] = useState<TermTheme>('matrix');
  const [promptStyle, setPromptStyle] = useState<string>(() => {
    try {
      return localStorage.getItem('nbonline_prompt_style') || 'powerline';
    } catch {
      return 'powerline';
    }
  });
  const [terminalFontSize, setTerminalFontSize] = useState<string>(() => {
    try {
      return localStorage.getItem('nbonline_term_fontsize') || '13';
    } catch {
      return '13';
    }
  });
  const [isKernelReady, setIsKernelReady] = useState<boolean>(false);
  const [currentUser, setCurrentUser] = useState<'user' | 'root'>('user');
  const [currentDir, setCurrentDir] = useState<string>('/home/user');
  const [vfsStats, setVfsStats] = useState<{ totalFiles: number; totalDirs: number; totalBytes: number }>({
    totalFiles: 0,
    totalDirs: 0,
    totalBytes: 0,
  });

  // Active in-terminal editor states
  const [editingFile, setEditingFile] = useState<{ path: string; name: string; content: string } | null>(null);
  const [vimState, setVimState] = useState<VimState | null>(null);

  // Shell Session
  const shellSessionRef = useRef<ShellSession>({
    lastExitCode: 0,
    history: [],
    subshellLevel: 0,
    interactiveApp: 'none',
  });

  const containerRef = useRef<HTMLDivElement>(null);
  const terminalEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const addLine = useCallback((type: TerminalLine['type'], text: string, colorClass?: string) => {
    const timeStr = new Date().toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setLines((prev) => [
      ...prev,
      {
        id: 'line_' + Math.random().toString(36).slice(2, 9),
        type,
        text,
        timestamp: timeStr,
        colorClass,
      },
    ]);
  }, []);

  // Update VFS stats
  const refreshStats = useCallback(() => {
    try {
      const stats = getVfsStats();
      setVfsStats(stats);
      const k = getKernelState();
      setCurrentUser(k.currentUser as any);
      setCurrentDir(k.currentDir);
    } catch {
      // ignore
    }
  }, []);

  // Boot Linux Kernel on Mount
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const kernel = await bootLinuxKernel();
        if (!mounted) return;
        setIsKernelReady(true);
        setCurrentUser(kernel.currentUser as any);
        setCurrentDir(kernel.currentDir);
        refreshStats();

        // Print initial boot dmesg sequence
        kernel.dmesgBuffer.forEach((log) => {
          addLine('banner', log);
        });

        const welcomeBanner = `
\x1b[1;36m========================================================================================\x1b[0m
\x1b[1;32m  MINIMAL LINUX WASM 6.1 (NBonline GNU/Linux POSIX Operating System)\x1b[0m
\x1b[1;36m========================================================================================\x1b[0m
\x1b[0;37m• Storage  : \x1b[1;33mPersistent IndexedDB VFS (/dev/sda1 on /)\x1b[0;37m
• Engine   : \x1b[1;34mWebAssembly Multi-Core CPU @ 3.40GHz | SQLite 3.45 WASM | Python 3.11\x1b[0;37m
• Terminal : \x1b[1;32mBusyBox / GNU Bash 5.2 compatible POSIX shell with pipes & redirects\x1b[0;37m

Type \x1b[1;33m'help'\x1b[0m for all Linux commands. Type \x1b[1;35m'neofetch'\x1b[0m or \x1b[1;36m'dmesg'\x1b[0m for system metrics.
Type \x1b[1;32m'sqlite3'\x1b[0m for interactive SQLite CLI. Type \x1b[1;34m'python3'\x1b[0m for interactive Python REPL.
Press \x1b[1;35mTab\x1b[0m for path and command autocompletion.
`;
        addLine('banner', welcomeBanner);
      } catch (err: any) {
        if (!mounted) return;
        addLine('error', `Kernel boot panic: ${err.message}`);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [addLine, refreshStats]);

  // Auto-scroll
  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [lines, editingFile, vimState]);

  // Sync prompt & font size from OS Settings
  useEffect(() => {
    const syncPrefs = () => {
      try {
        setPromptStyle(localStorage.getItem('nbonline_prompt_style') || 'powerline');
        setTerminalFontSize(localStorage.getItem('nbonline_term_fontsize') || '13');
      } catch {}
    };
    window.addEventListener('nbonline-settings-updated', syncPrefs);
    window.addEventListener('storage', syncPrefs);
    return () => {
      window.removeEventListener('nbonline-settings-updated', syncPrefs);
      window.removeEventListener('storage', syncPrefs);
    };
  }, []);

  // Global Keyboard Shortcuts (Ctrl+C, Nano shortcuts)
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if (embedded && containerRef.current && !containerRef.current.contains(document.activeElement)) {
        return;
      }

      if ((e.ctrlKey || e.metaKey) && (e.key === 'c' || e.key === 'C')) {
        const selectedText = window.getSelection()?.toString();
        if (selectedText && selectedText.length > 0) return;

        e.preventDefault();

        if (editingFile) {
          addLine('info', `[nano] Interrupted: line ${editingFile.content.split('\n').length}`);
          return;
        }

        if (vimState) {
          addLine('info', `[ Vim session closed for '${vimState.name}' ]`);
          setVimState(null);
          return;
        }

        if (shellSessionRef.current.interactiveApp !== 'none') {
          const appName = shellSessionRef.current.interactiveApp;
          shellSessionRef.current.interactiveApp = 'none';
          addLine('error', '^C\nKeyboardInterrupt');
          addLine('info', `[${appName} session terminated by SIGINT]`);
          return;
        }

        const promptLabel = getPromptLabel();
        addLine('input', `${promptLabel}${inputVal}^C`);
        setInputVal('');
      }

      // Nano mode shortcuts
      if (editingFile && (e.ctrlKey || e.metaKey)) {
        if (e.key === 'o' || e.key === 'O') {
          e.preventDefault();
          handleSaveNanoFile();
        } else if (e.key === 'x' || e.key === 'X') {
          e.preventDefault();
          handleExitNano();
        }
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  });

  // Get current prompt string
  const getPromptLabel = () => {
    const session = shellSessionRef.current;
    if (session.interactiveApp === 'sqlite') {
      return 'sqlite> ';
    }
    if (session.interactiveApp === 'python') {
      return '>>> ';
    }
    const user = currentUser;
    const isRoot = user === 'root';
    const symbol = isRoot ? '#' : '$';
    const displayDir = currentDir.startsWith('/home/user')
      ? '~' + currentDir.slice('/home/user'.length)
      : currentDir;

    switch (promptStyle) {
      case 'minimal':
        return `${displayDir} (main) » `;
      case 'phosphor':
        return `${user}@buildroot:${displayDir}${symbol} `;
      case 'kali':
        return `(${user}@nbonline)-[${displayDir}]${symbol} `;
      case 'powerline':
      default:
        return `${user}@nbonline:${displayDir} ${symbol} `;
    }
  };

  // Save Nano file to VFS and IndexedDB
  const handleSaveNanoFile = async () => {
    if (!editingFile) return;
    try {
      await writeFile(editingFile.path, editingFile.content);
      const lineCount = editingFile.content.split('\n').length;
      addLine('success', `[ nano: Wrote ${lineCount} lines to '${editingFile.path}' ]`);
      refreshStats();
    } catch (err: any) {
      addLine('error', `nano: write error: ${err.message}`);
    }
  };

  const handleExitNano = () => {
    if (editingFile) {
      addLine('info', `[ Exited nano editor for '${editingFile.name}' ]`);
      setEditingFile(null);
      refreshStats();
    }
  };

  // Tab autocompletion handler
  const handleTabCompletion = async () => {
    const raw = inputVal;
    if (!raw.trim()) return;

    const builtInCmds = [
      'help', 'ls', 'cd', 'pwd', 'cat', 'head', 'tail', 'wc', 'touch', 'mkdir', 'rm',
      'cp', 'mv', 'chmod', 'chown', 'find', 'tree', 'grep', 'echo', 'base64', 'hexdump',
      'uname', 'whoami', 'id', 'date', 'uptime', 'free', 'df', 'du', 'ps', 'top', 'kill',
      'dmesg', 'neofetch', 'clear', 'history', 'reboot', 'poweroff', 'su', 'sudo', 'mkfs.ext4',
      'sync', 'env', 'export', 'unset', 'sqlite3', 'python3', 'python', 'nano', 'vim', 'vi',
      'wasm-run', 'sh', 'bash', 'curl', 'wget',
    ];

    const tokens = raw.split(' ');
    const lastToken = tokens[tokens.length - 1];

    if (tokens.length === 1) {
      // Command completion
      const matches = builtInCmds.filter((c) => c.startsWith(lastToken.toLowerCase()));
      if (matches.length === 1) {
        setInputVal(matches[0] + ' ');
      } else if (matches.length > 1) {
        addLine('info', `Suggestions: ${matches.join('  ')}`);
      }
    } else {
      // Path completion
      try {
        const full = resolvePath(currentDir, lastToken, '/home/user');
        const dirToSearch = full.endsWith('/') ? full : full.slice(0, full.lastIndexOf('/') + 1) || '/';
        const prefix = full.endsWith('/') ? '' : full.slice(full.lastIndexOf('/') + 1);

        const entries = await readDir(dirToSearch);
        const matches = entries.filter((e) => e.name.toLowerCase().startsWith(prefix.toLowerCase()));

        if (matches.length === 1) {
          const match = matches[0];
          const isDir = match.type === 'dir';
          const completion = (dirToSearch.endsWith('/') ? dirToSearch : dirToSearch + '/') + match.name + (isDir ? '/' : ' ');
          tokens[tokens.length - 1] = completion;
          setInputVal(tokens.join(' '));
        } else if (matches.length > 1) {
          const names = matches.map((m) => (m.type === 'dir' ? m.name + '/' : m.name));
          addLine('info', `Matches: ${names.join('  ')}`);
        }
      } catch {
        // ignore
      }
    }
  };

  // Keyboard navigation for history and tab
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      handleTabCompletion();
      return;
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length > 0) {
        const nextIdx = historyIdx < history.length - 1 ? historyIdx + 1 : historyIdx;
        setHistoryIdx(nextIdx);
        setInputVal(history[history.length - 1 - nextIdx] || '');
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIdx > 0) {
        const nextIdx = historyIdx - 1;
        setHistoryIdx(nextIdx);
        setInputVal(history[history.length - 1 - nextIdx] || '');
      } else if (historyIdx === 0) {
        setHistoryIdx(-1);
        setInputVal('');
      }
    } else if ((e.ctrlKey || e.metaKey) && (e.key === 'l' || e.key === 'L')) {
      e.preventDefault();
      setLines([]);
    }
  };

  // Handle Command Submission
  const handleCommandSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const rawCmd = inputVal.trim();
    if (!rawCmd && shellSessionRef.current.interactiveApp === 'none') return;

    setInputVal('');
    setHistoryIdx(-1);

    if (rawCmd) {
      setHistory((prev) => [...prev, rawCmd]);
    }

    // Echo input with prompt
    const promptLabel = getPromptLabel();
    addLine('input', `${promptLabel}${rawCmd}`);

    // Check for nano / vim intercept
    const tokens = rawCmd.split(/\s+/);
    const cmd = tokens[0]?.toLowerCase();

    if (cmd === 'nano' || cmd === 'edit') {
      const fileName = tokens[1] || 'untitled.py';
      const fullPath = resolvePath(currentDir, fileName, '/home/user');
      let initialContent = '';
      try {
        initialContent = await readFile(fullPath);
      } catch {
        initialContent = '# Minimal Linux WASM\nimport sys\n\nprint("Hello from nano!")\n';
      }
      setEditingFile({ path: fullPath, name: fileName, content: initialContent });
      addLine('info', `Opened '${fileName}' in GNU nano editor.`);
      return;
    }

    if (cmd === 'vim' || cmd === 'vi') {
      const fileName = tokens[1] || 'untitled.py';
      const fullPath = resolvePath(currentDir, fileName, '/home/user');
      let initialContent = '';
      try {
        initialContent = await readFile(fullPath);
      } catch {
        initialContent = '# Minimal Linux WASM Vim\nimport sys\n\nprint("Hello from Vim!")\n';
      }
      setVimState({ path: fullPath, name: fileName, content: initialContent });
      addLine('info', `Opened '${fileName}' in Vim editor.`);
      return;
    }

    // Run command through the Linux operating system engine
    try {
      const res = await executeLinuxShell(rawCmd, shellSessionRef.current);
      if (res.stdout) {
        if (res.stdout.includes('\x1b[2J')) {
          setLines([]);
        } else {
          addLine('output', res.stdout);
        }
      }
      if (res.stderr) {
        addLine('error', res.stderr);
      }
    } catch (err: any) {
      addLine('error', `Kernel execution fault: ${err.message || String(err)}`);
    }

    refreshStats();
  };

  // Quick Action Buttons
  const runQuickCommand = async (cmd: string) => {
    addLine('input', `${getPromptLabel()}${cmd}`);
    const res = await executeLinuxShell(cmd, shellSessionRef.current);
    if (res.stdout) {
      if (res.stdout.includes('\x1b[2J')) {
        setLines([]);
      } else {
        addLine('output', res.stdout);
      }
    }
    if (res.stderr) addLine('error', res.stderr);
    refreshStats();
  };

  // Toggle user (user <-> root)
  const toggleUser = () => {
    const next = currentUser === 'user' ? 'root' : 'user';
    switchKernelUser(next);
    setCurrentUser(next);
    addLine('info', `Switched user to ${next} (${next === 'root' ? '#' : '$'}).`);
  };

  // Theme styling
  const getThemeClasses = () => {
    switch (theme) {
      case 'matrix':
        return {
          bg: 'bg-[#050b07]',
          accent: 'text-[#00ff66]',
          border: 'border-[#00ff66]/20',
        };
      case 'retro':
        return {
          bg: 'bg-[#120a00]',
          accent: 'text-[#ffb000]',
          border: 'border-[#ffb000]/20',
        };
      case 'cyber':
        return {
          bg: 'bg-[#060014]',
          accent: 'text-[#00ffff]',
          border: 'border-[#00ffff]/20',
        };
      case 'ubuntu':
        return {
          bg: 'bg-[#300a24]',
          accent: 'text-[#e95420]',
          border: 'border-[#e95420]/30',
        };
      case 'dark':
      default:
        return {
          bg: 'bg-[#121212]',
          accent: 'text-[#38bdf8]',
          border: 'border-[#333333]',
        };
    }
  };

  const themeStyles = getThemeClasses();

  return (
    <div
      ref={containerRef}
      tabIndex={-1}
      className={`flex flex-col ${embedded ? 'h-full w-full' : 'h-screen w-screen'} ${themeStyles.bg} text-white font-mono select-none overflow-hidden outline-none`}
    >
      {/* Linux Kernel Top Status & Control Bar */}
      <div className="bg-[#18181a] border-b border-[#2d2d2d] px-4 py-2 flex items-center justify-between flex-wrap gap-2 text-xs">
        {/* Left: Branding & Kernel Badge */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 font-bold text-white tracking-wide">
            <Terminal className={`w-4 h-4 ${themeStyles.accent}`} />
            <span>Minimal Linux WASM 6.1</span>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="px-2 py-0.5 rounded text-[10px] bg-[#0284c7]/20 text-[#38bdf8] border border-[#0284c7]/40 flex items-center gap-1 font-mono">
              <HardDrive className="w-3 h-3" />
              <span>ext4 (IndexedDB)</span>
            </span>

            <span className="px-2 py-0.5 rounded text-[10px] bg-[#064e3b]/30 text-[#34d399] border border-[#064e3b]/50 flex items-center gap-1 font-mono">
              <Cpu className="w-3 h-3" />
              <span>VCPU Active</span>
            </span>

            {/* User Toggle */}
            <button
              onClick={toggleUser}
              title="Click to switch between user ($) and root (#)"
              className={`px-2 py-0.5 rounded text-[10px] border flex items-center gap-1 font-mono cursor-pointer transition-colors ${
                currentUser === 'root'
                  ? 'bg-[#7f1d1d]/40 text-[#fca5a5] border-[#ef4444]/60 font-bold'
                  : 'bg-[#1e293b] text-[#93c5fd] border-[#3b82f6]/40'
              }`}
            >
              <Shield className="w-3 h-3" />
              <span>{currentUser === 'root' ? 'root (uid 0)' : 'user (uid 1000)'}</span>
            </button>
          </div>
        </div>

        {/* Center: Quick Linux Action Buttons */}
        <div className="flex items-center gap-1.5 overflow-x-auto">
          <button
            onClick={() => runQuickCommand('neofetch')}
            className="px-2 py-1 bg-[#252528] hover:bg-[#323236] border border-[#3c3c40] rounded text-[11px] text-[#cccccc] hover:text-white flex items-center gap-1 cursor-pointer transition-colors"
          >
            <span>🐧 neofetch</span>
          </button>

          <button
            onClick={() => runQuickCommand('dmesg')}
            className="px-2 py-1 bg-[#252528] hover:bg-[#323236] border border-[#3c3c40] rounded text-[11px] text-[#cccccc] hover:text-white flex items-center gap-1 cursor-pointer transition-colors"
          >
            <span>📋 dmesg</span>
          </button>

          <button
            onClick={() => runQuickCommand('sqlite3')}
            className="px-2 py-1 bg-[#252528] hover:bg-[#323236] border border-[#3c3c40] rounded text-[11px] text-[#38bdf8] hover:text-white flex items-center gap-1 cursor-pointer transition-colors"
          >
            <Database className="w-3 h-3" />
            <span>sqlite3</span>
          </button>

          <button
            onClick={() => runQuickCommand('df -h')}
            className="px-2 py-1 bg-[#252528] hover:bg-[#323236] border border-[#3c3c40] rounded text-[11px] text-[#cccccc] hover:text-white flex items-center gap-1 cursor-pointer transition-colors"
          >
            <span>💾 df -h</span>
          </button>

          <button
            onClick={() => runQuickCommand('top')}
            className="px-2 py-1 bg-[#252528] hover:bg-[#323236] border border-[#3c3c40] rounded text-[11px] text-[#cccccc] hover:text-white flex items-center gap-1 cursor-pointer transition-colors"
          >
            <Activity className="w-3 h-3 text-[#34d399]" />
            <span>top</span>
          </button>

          <button
            onClick={() => runQuickCommand('reboot')}
            className="px-2 py-1 bg-[#252528] hover:bg-[#323236] border border-[#3c3c40] rounded text-[11px] text-[#cccccc] hover:text-[#f59e0b] flex items-center gap-1 cursor-pointer transition-colors"
          >
            <RotateCcw className="w-3 h-3" />
            <span>reboot</span>
          </button>

          <button
            onClick={() => {
              if (window.confirm('Format and reset the IndexedDB virtual filesystem to pristine state?')) {
                runQuickCommand('mkfs.ext4');
              }
            }}
            title="Format virtual ext4 drive on IndexedDB"
            className="px-2 py-1 bg-[#252528] hover:bg-[#323236] border border-[#3c3c40] rounded text-[11px] text-[#cccccc] hover:text-[#ef4444] flex items-center gap-1 cursor-pointer transition-colors"
          >
            <span>🧹 mkfs</span>
          </button>
        </div>

        {/* Right: Theme picker and exit */}
        <div className="flex items-center gap-2">
          {/* OS Desktop Mode Switcher */}
          {!embedded && (
            <button
              onClick={() => onNavigate('desktop', 'morph')}
              className="px-2.5 py-1 rounded bg-[#a855f7]/20 hover:bg-[#a855f7]/30 border border-[#a855f7]/40 text-[#d8b4fe] font-medium text-[11px] flex items-center gap-1.5 cursor-pointer transition-all shadow-xs"
              title="Switch to NBonline OS Desktop Mode with Window Management & Real Linux VM"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>OS Desktop</span>
            </button>
          )}

          <select
            value={theme}
            onChange={(e) => setTheme(e.target.value as any)}
            className="px-2 py-0.5 bg-[#252528] border border-[#3c3c40] rounded text-[11px] text-[#cccccc] focus:outline-none cursor-pointer"
          >
            <option value="matrix">Matrix Green</option>
            <option value="dark">VS Code Dark</option>
            <option value="cyber">Cyberpunk Cyan</option>
            <option value="retro">Retro Amber</option>
            <option value="ubuntu">Ubuntu Purple</option>
          </select>

          {!embedded && (
            <button
              onClick={() => onNavigate('ide')}
              className="px-2.5 py-1 bg-[#2a2a2d] hover:bg-[#3c3c40] text-white rounded text-[11px] flex items-center gap-1 cursor-pointer border border-[#3c3c40]"
            >
              <X className="w-3.5 h-3.5 text-rose-400" />
              <span>Close</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Terminal Stage */}
      <div
        onClick={() => {
          if (!editingFile && !vimState) inputRef.current?.focus();
        }}
        style={{ fontSize: `${terminalFontSize}px` }}
        className="flex-1 p-4 overflow-y-auto custom-scrollbar flex flex-col font-mono leading-relaxed max-w-7xl mx-auto w-full relative"
      >
        {/* IN-TERMINAL VIM EDITOR */}
        {vimState ? (
          <VimEditor
            fileName={vimState.name}
            initialContent={vimState.content}
            onSave={async (newContent) => {
              await writeFile(vimState.path, newContent);
              addLine('success', `[ Vim: Saved '${vimState.path}' to IndexedDB VFS ]`);
              refreshStats();
            }}
            onClose={() => {
              addLine('info', `[ Vim session closed for '${vimState.name}' ]`);
              setVimState(null);
              refreshStats();
            }}
            onNotify={(msg, type) => addLine(type, msg)}
          />
        ) : editingFile ? (
          /* IN-TERMINAL NANO EDITOR */
          <div className="flex-1 flex flex-col bg-[#050505] border border-[#00ff66]/40 rounded-xl overflow-hidden font-mono shadow-2xl my-1 min-h-[500px]">
            <div className="bg-[#1e293b] text-white px-3 py-1.5 flex items-center justify-between text-xs select-none border-b border-[#334155]">
              <span className="font-bold text-[#00ff66] flex items-center gap-1.5">
                <Edit3 className="w-3.5 h-3.5 text-[#00ff66]" />
                GNU nano 7.2 (Minimal Linux WASM)
              </span>
              <span className="font-semibold text-slate-200">
                File: <span className="text-[#38bdf8] font-bold">{editingFile.path}</span>
              </span>
              <span className="text-[11px] text-amber-300 font-mono">[Persistent IndexedDB]</span>
            </div>

            <div className="flex-1 flex bg-[#030712] relative">
              <div className="py-3 px-2.5 text-[#475569] bg-[#020617] border-r border-[#1e293b] select-none text-[11px] font-mono text-right min-w-[38px]">
                {editingFile.content.split('\n').map((_, i) => (
                  <div key={i}>{i + 1}</div>
                ))}
              </div>

              <textarea
                value={editingFile.content}
                onChange={(e) => setEditingFile({ ...editingFile, content: e.target.value })}
                className="flex-1 bg-transparent text-[#00ff66] font-mono text-xs p-3 outline-none border-none resize-none leading-relaxed caret-white focus:ring-0 custom-scrollbar min-h-[350px]"
                placeholder="Type file contents..."
                autoFocus
                spellCheck={false}
              />
            </div>

            <div className="bg-[#0f172a] text-slate-300 p-2.5 border-t border-[#1e293b] flex flex-col gap-2 select-none text-[11px]">
              <div className="flex items-center gap-2 font-mono">
                <button
                  onClick={handleSaveNanoFile}
                  className="px-3 py-1 bg-[#1e293b] hover:bg-[#00ff66] hover:text-black rounded text-[#00ff66] font-bold border border-[#00ff66]/30 flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <span className="text-white bg-slate-800 px-1 rounded text-[10px]">^O</span>
                  <span>WriteOut (Save)</span>
                </button>

                <button
                  onClick={handleExitNano}
                  className="px-3 py-1 bg-[#1e293b] hover:bg-rose-500 hover:text-white rounded text-rose-300 font-bold border border-rose-500/30 flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <span className="text-white bg-slate-800 px-1 rounded text-[10px]">^X</span>
                  <span>Exit</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* STANDARD TERMINAL OUTPUT STREAM */
          <>
            {lines.map((line) => (
              <div key={line.id} className="flex items-start gap-2 group relative">
                <span className="text-[10px] text-gray-600 select-none pt-0.5 font-mono">
                  {line.timestamp}
                </span>
                <div className="flex-1 overflow-x-auto">
                  {line.type === 'banner' ? (
                    <pre style={{ fontSize: `${terminalFontSize}px` }} className={`font-mono leading-relaxed ${themeStyles.accent} whitespace-pre-wrap select-text`}>
                      <AnsiRenderer text={line.text} />
                    </pre>
                  ) : (
                    <span
                      style={{ fontSize: `${terminalFontSize}px` }}
                      className={`font-mono leading-relaxed ${
                        line.colorClass || 'text-[#e0e0e0]'
                      } whitespace-pre-wrap break-all`}
                    >
                      <AnsiRenderer text={line.text} />
                    </span>
                  )}
                </div>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(line.text);
                    setCopiedLineId(line.id);
                    setTimeout(() => setCopiedLineId(null), 2000);
                  }}
                  className="opacity-0 group-hover:opacity-100 p-1 text-gray-500 hover:text-white transition-opacity text-[10px]"
                >
                  {copiedLineId === line.id ? (
                    <Check className="w-3 h-3 text-[#00ff66]" />
                  ) : (
                    <Copy className="w-3 h-3" />
                  )}
                </button>
              </div>
            ))}

            {/* Input Line Form */}
            <form onSubmit={handleCommandSubmit} className="flex items-center gap-2 pt-2">
              <span style={{ fontSize: `${terminalFontSize}px` }} className={`font-bold select-none font-mono whitespace-nowrap ${themeStyles.accent}`}>
                {getPromptLabel()}
              </span>
              <input
                ref={inputRef}
                type="text"
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                onKeyDown={handleKeyDown}
                style={{ fontSize: `${terminalFontSize}px` }}
                className="flex-1 bg-transparent text-white font-mono outline-none border-none caret-[#00ff66] focus:ring-0 p-0"
                placeholder={
                  shellSessionRef.current.interactiveApp === 'sqlite'
                    ? 'Enter SQL query (SELECT, CREATE, etc.) or .help...'
                    : shellSessionRef.current.interactiveApp === 'python'
                    ? 'Enter Python code (exit() to leave)...'
                    : "Type command (Tab to complete, help, sqlite3, python3, ls -la, neofetch)..."
                }
                autoFocus
                spellCheck={false}
                autoComplete="off"
              />
            </form>

            {/* Mobile Touch Keys */}
            <div className="flex sm:hidden items-center gap-1.5 pt-3 overflow-x-auto pb-1 text-[11px] font-mono border-t border-white/10 mt-2">
              <button
                type="button"
                onClick={() => setLines([])}
                className="px-2.5 py-1 rounded bg-slate-800 border border-slate-700 text-slate-200 cursor-pointer"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={() => setInputVal('ls -la')}
                className="px-2.5 py-1 rounded bg-slate-800 border border-slate-700 text-slate-200 cursor-pointer"
              >
                ls -la
              </button>
              <button
                type="button"
                onClick={() => setInputVal('help')}
                className="px-2.5 py-1 rounded bg-slate-800 border border-slate-700 text-slate-200 cursor-pointer"
              >
                help
              </button>
              <button
                type="button"
                onClick={() => setInputVal('sqlite3')}
                className="px-2.5 py-1 rounded bg-slate-800 border border-slate-700 text-slate-200 cursor-pointer"
              >
                sqlite3
              </button>
              <button
                type="button"
                onClick={() => setInputVal('neofetch')}
                className="px-2.5 py-1 rounded bg-slate-800 border border-slate-700 text-slate-200 cursor-pointer"
              >
                neofetch
              </button>
            </div>
          </>
        )}

        <div ref={terminalEndRef} />
      </div>
    </div>
  );
};
