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
} from 'lucide-react';
import { NavigationProps, FileItem, FolderItem } from '../types';
import { initIndexedDBWorkspace, dbSaveFile, dbDeleteFile } from '../lib/db';
import { runPythonCode } from '../lib/pyodideRunner';
import { VimEditor } from './VimEditor';

interface TerminalLine {
  id: string;
  type: 'input' | 'output' | 'error' | 'success' | 'info' | 'warning' | 'python_out' | 'banner';
  text: string;
  timestamp: string;
  colorClass?: string;
  isHtml?: boolean;
}

export type TermTheme = 'matrix' | 'retro' | 'cyber' | 'dark';

interface VimState {
  id?: string;
  name: string;
  content: string;
}

const DEFAULT_ALIASES: Record<string, string> = {
  ll: 'ls -la',
  py: 'python',
  cls: 'clear',
  vi: 'vim',
  md: 'mkdir',
};

const DEFAULT_ENV: Record<string, string> = {
  PATH: '/usr/local/bin:/usr/bin:/bin',
  USER: 'wasm_user',
  SHELL: '/bin/nbonline_sh',
  PYTHONUNBUFFERED: '1',
  PYTHONPATH: '/workspace',
  PS1: 'user@nbonline-wasm:$ ',
};

export const TerminalShellScreen: React.FC<NavigationProps> = ({ onNavigate }) => {
  const [currentDir, setCurrentDir] = useState<string>('~');
  const [files, setFiles] = useState<FileItem[]>([]);
  const [folders, setFolders] = useState<FolderItem[]>([]);
  const [lines, setLines] = useState<TerminalLine[]>([]);
  const [inputVal, setInputVal] = useState<string>('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState<number>(-1);
  const [isReplMode, setIsReplMode] = useState<boolean>(false);
  const [isExecutingPython, setIsExecutingPython] = useState<boolean>(false);
  const [copiedLineId, setCopiedLineId] = useState<string | null>(null);

  // 10 Shell Enhancements States
  const [theme, setTheme] = useState<TermTheme>('matrix');
  const [aliases, setAliases] = useState<Record<string, string>>(DEFAULT_ALIASES);
  const [envVars, setEnvVars] = useState<Record<string, string>>(DEFAULT_ENV);
  const [dirStack, setDirStack] = useState<string[]>([]);
  const [sessionStartTime] = useState<number>(Date.now());

  // In-Terminal Integrated Nano & Vim Editors
  const [editingFile, setEditingFile] = useState<{ id?: string; name: string; content: string } | null>(null);
  const [vimState, setVimState] = useState<VimState | null>(null);

  const terminalEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const vimTextareaRef = useRef<HTMLTextAreaElement>(null);

  // Reload filesystem
  const reloadFileSystem = useCallback(async () => {
    try {
      const workspace = await initIndexedDBWorkspace();
      setFiles(workspace.files);
      setFolders(workspace.folders);
      return { allFiles: workspace.files, allFolders: workspace.folders };
    } catch (err) {
      console.error('Failed to load filesystem:', err);
      return { allFiles: [], allFolders: [] };
    }
  }, []);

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

  // Save Nano file
  const handleSaveEditedFile = useCallback(async () => {
    if (!editingFile) return;
    const fileItem: FileItem = {
      id: editingFile.id || ('file_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6)),
      name: editingFile.name,
      content: editingFile.content,
      language: editingFile.name.endsWith('.py') ? 'python' : 'markdown',
      updatedAt: Date.now(),
    };

    await dbSaveFile(fileItem);
    const lineCount = editingFile.content.split('\n').length;
    addLine('success', `[ nano: Wrote ${lineCount} lines to '${editingFile.name}' ]`);
    await reloadFileSystem();
  }, [editingFile, addLine, reloadFileSystem]);

  const handleExitNano = useCallback(() => {
    if (editingFile) {
      addLine('info', `[ Exited nano editor for '${editingFile.name}' ]`);
      setEditingFile(null);
    }
  }, [editingFile, addLine]);

  // Global Ctrl+C and shortcuts
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && (e.key === 'c' || e.key === 'C')) {
        const selectedText = window.getSelection()?.toString();
        if (selectedText && selectedText.length > 0) return;

        e.preventDefault();

        if (isExecutingPython) {
          setIsExecutingPython(false);
          addLine('error', '^C\nKeyboardInterrupt: Execution interrupted by user.');
          addLine('info', '[Process terminated with signal SIGINT (exit status 130)]');
          return;
        }

        if (editingFile) {
          addLine('info', `[nano] KeyboardInterrupt: line ${editingFile.content.split('\n').length}`);
          return;
        }

        if (vimState) {
          addLine('info', `[ Vim session closed for '${vimState.name}' ]`);
          setVimState(null);
          return;
        }

        if (isReplMode) {
          if (inputVal.trim().length > 0) {
            addLine('input', `>>> ${inputVal}^C`);
            setInputVal('');
          } else {
            addLine('error', 'KeyboardInterrupt');
            setIsReplMode(false);
            addLine('info', '[Python REPL Session Closed by SIGINT]');
          }
          return;
        }

        const promptLabel = envVars['PS1'] || `user@nbonline-wasm:${currentDir}$ `;
        addLine('input', `${promptLabel}${inputVal}^C`);
        setInputVal('');
      }

      // Nano mode Ctrl+O (Save) and Ctrl+X (Exit)
      if (editingFile && (e.ctrlKey || e.metaKey)) {
        if (e.key === 'o' || e.key === 'O') {
          e.preventDefault();
          handleSaveEditedFile();
        } else if (e.key === 'x' || e.key === 'X') {
          e.preventDefault();
          handleExitNano();
        }
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [isExecutingPython, editingFile, vimState, isReplMode, inputVal, currentDir, envVars, addLine, handleSaveEditedFile, handleExitNano]);

  // Initialize terminal banner
  useEffect(() => {
    reloadFileSystem();
    const welcomeBanner = `
 \x1b[1;32m════════════════════════════════════════════════════════════════════════════════\x1b[0m
 \x1b[1;36m  NBONLINE ENHANCED BAREBONES SHELL 6.0 (Vim + Tab Auto + Shell Utilities)     \x1b[0m
 \x1b[1;32m════════════════════════════════════════════════════════════════════════════════\x1b[0m
 \x1b[0;37mType  \x1b[1;33m'help'\x1b[0;37m for commands. Type  \x1b[1;32m'vim <file.py>'\x1b[0;37m or  \x1b[1;36m'nano <file.py>'\x1b[0;37m to edit files.
 \x1b[0;37mPress \x1b[1;35mTab\x1b[0;37m for autocompletion. Type  \x1b[1;34m'neofetch'\x1b[0;37m or  \x1b[1;32m'tree'\x1b[0;37m for system specs.
 \x1b[0;37mType  \x1b[1;33m'theme matrix|retro|cyber|dark'\x1b[0;37m to switch custom color theme.
`;
    addLine('banner', welcomeBanner);
  }, [reloadFileSystem, addLine]);

  // Auto-scroll
  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [lines, editingFile, vimState]);

  const handleStageClick = () => {
    if (!editingFile && !vimState) {
      inputRef.current?.focus();
    }
  };

  // Helper to create file
  const createNewFileInDb = async (fileName: string, content: string) => {
    const newFile: FileItem = {
      id: 'file_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      name: fileName,
      content,
      language: fileName.endsWith('.py') ? 'python' : fileName.endsWith('.json') ? 'json' : 'markdown',
      updatedAt: Date.now(),
    };
    await dbSaveFile(newFile);
    return newFile;
  };

  // Tab Autocompletion Handler
  const handleTabCompletion = async () => {
    const raw = inputVal;
    if (!raw.trim()) return;

    const { allFiles, allFolders } = await reloadFileSystem();

    const builtInCmds = [
      'help', 'ls', 'dir', 'cd', 'pwd', 'cat', 'view', 'edit', 'nano', 'vim', 'vi',
      'python', 'python3', 'py', 'pip', 'touch', 'mkdir', 'rm', 'echo', 'history',
      'clear', 'cls', 'date', 'sysinfo', 'neofetch', 'top', 'uptime', 'whoami',
      'tree', 'head', 'tail', 'grep', 'wc', 'alias', 'unalias', 'env', 'export',
      'unset', 'pushd', 'popd', 'dirs', 'theme', 'prompt', 'source', 'bash',
    ];

    const parts = raw.split(' ');
    const lastPart = parts[parts.length - 1].toLowerCase();

    if (parts.length === 1) {
      // Complete Command
      const matches = builtInCmds.filter((c) => c.startsWith(lastPart));
      if (matches.length === 1) {
        setInputVal(matches[0] + ' ');
      } else if (matches.length > 1) {
        addLine('info', `Suggestions: ${matches.join('  ')}`);
      }
    } else {
      // Complete File / Folder Path
      const matchesFile = allFiles.map((f) => f.name).filter((f) => f.toLowerCase().startsWith(lastPart));
      const matchesFol = allFolders.map((f) => f.name + '/').filter((f) => f.toLowerCase().startsWith(lastPart));
      const allMatches = [...matchesFol, ...matchesFile];

      if (allMatches.length === 1) {
        parts[parts.length - 1] = allMatches[0];
        setInputVal(parts.join(' '));
      } else if (allMatches.length > 1) {
        addLine('info', `Matches: ${allMatches.join('  ')}`);
      }
    }
  };

  // Execute terminal shell command
  const handleCommandSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    let rawCmd = inputVal.trim();
    if (!rawCmd && !isReplMode) return;

    setInputVal('');
    setHistoryIdx(-1);

    if (rawCmd) {
      setHistory((prev) => [...prev, rawCmd]);
    }

    // Expand Environment Variables ($VAR)
    Object.entries(envVars).forEach(([k, v]) => {
      rawCmd = rawCmd.replace(new RegExp(`\\$${k}`, 'g'), v);
    });

    // Alias substitution
    const firstWord = rawCmd.split(' ')[0];
    if (aliases[firstWord]) {
      rawCmd = rawCmd.replace(firstWord, aliases[firstWord]);
    }

    // Prompt Label
    const promptLabel = isReplMode ? '>>> ' : envVars['PS1'] || `user@nbonline-wasm:${currentDir}$ `;
    addLine('input', `${promptLabel}${rawCmd}`);

    if (isReplMode) {
      if (rawCmd === 'exit()' || rawCmd === 'quit()' || rawCmd === 'exit') {
        setIsReplMode(false);
        addLine('info', '[Python REPL Session Closed]');
        return;
      }
      setIsExecutingPython(true);
      const res = await runPythonCode({ code: rawCmd });
      setIsExecutingPython(false);

      if (res?.output) addLine('python_out', res.output);
      if (res?.error) addLine('error', `Python Exception: ${res.error}`);
      return;
    }

    // Handle Pipelining or File Output Redirection (> or >>)
    let appendRedirectFile: string | null = null;
    let overwriteRedirectFile: string | null = null;

    if (rawCmd.includes('>>')) {
      const p = rawCmd.split('>>');
      rawCmd = p[0].trim();
      appendRedirectFile = p[1].trim();
    } else if (rawCmd.includes('>')) {
      const p = rawCmd.split('>');
      rawCmd = p[0].trim();
      overwriteRedirectFile = p[1].trim();
    }

    const parts = rawCmd.split(' ').filter(Boolean);
    const cmd = parts[0]?.toLowerCase();
    const args = parts.slice(1);

    const { allFiles, allFolders } = await reloadFileSystem();

    // Command Dispatcher
    switch (cmd) {
      case 'help': {
        addLine(
          'info',
          `
══ ENHANCED BAREBONES SHELL 6.0 COMMANDS ══
  • vim / vi <file>       : In-Terminal Modal Vim Editor (NORMAL/INSERT/COMMAND modes, :w, :q, :wq)
  • nano / edit <file>    : Integrated Nano Editor (Ctrl+O Save, Ctrl+X Exit)
  • ls / dir [-la]        : List files with formatting & metadata
  • tree                  : Display visual workspace folder & file directory tree
  • python / py <file.py> : Execute Python script via WASM Pyodide runtime
  • python / py           : Launch interactive Python REPL session (>>>)
  • head / tail <file>    : View top or bottom lines of file
  • grep "pattern" <file> : Search string/regex patterns in files
  • wc <file>             : Count lines, words, and byte size
  • alias / unalias       : Manage custom shell command aliases
  • env / export / unset  : Manage environment variables ($PATH, $USER, $PYTHONPATH)
  • pushd / popd / dirs   : Directory stack navigation
  • theme matrix|retro|cyber|dark : Change shell color palette theme
  • neofetch / sysinfo    : System & WASM runtime hardware telemetry
  • source / bash <file>  : Execute batch shell script commands from file
  • Tab Key               : Press Tab anywhere for instant smart autocompletion
`
        );
        break;
      }

      case 'clear':
      case 'cls': {
        setLines([]);
        break;
      }

      case 'pwd': {
        addLine('info', `/workspace/${currentDir === '~' ? '' : currentDir}`);
        break;
      }

      case 'ls':
      case 'dir': {
        addLine('info', 'DIRECTORY CONTENTS:');
        let count = 0;
        allFolders.forEach((fol) => {
          count++;
          addLine('info', `  📁 [DIR]  ${fol.name}/`, 'text-cyan-400 font-bold');
        });
        allFiles.forEach((f) => {
          count++;
          const ext = f.name.split('.').pop() || '';
          let color = 'text-gray-200';
          if (ext === 'py') color = 'text-emerald-400 font-semibold';
          else if (ext === 'ipynb') color = 'text-[#00e676] font-bold';
          else if (ext === 'json') color = 'text-yellow-300';
          else if (ext === 'md') color = 'text-blue-300';

          const sizeStr = `${f.sizeBytes || f.content?.length || 0} bytes`;
          addLine('output', `  📄 ${f.name.padEnd(24)} (${sizeStr})`, color);
        });
        if (count === 0) addLine('warning', 'Directory is empty.');
        break;
      }

      case 'cd': {
        const target = args[0] || '~';
        if (target === '~' || target === '/') {
          setCurrentDir('~');
          addLine('success', 'Switched to home workspace directory.');
        } else if (target === '..') {
          setCurrentDir('~');
          addLine('success', 'Switched to parent directory.');
        } else {
          const matchFol = allFolders.find((f) => f.name.toLowerCase() === target.toLowerCase());
          if (matchFol) {
            setCurrentDir(matchFol.name);
            addLine('success', `Switched to folder '${matchFol.name}'`);
          } else {
            addLine('error', `cd: no such file or directory: ${target}`);
          }
        }
        break;
      }

      case 'vim':
      case 'vi': {
        if (!args[0]) {
          addLine('error', 'Usage: vim <filename>');
          break;
        }
        const fileName = args[0];
        const file = allFiles.find((f) => f.name.toLowerCase() === fileName.toLowerCase());
        const initContent = file ? file.content : '# New Script created in Vim\nimport sys\n\nprint("Hello from Vim Editor!")\n';
        setVimState({
          id: file?.id,
          name: fileName,
          content: initContent,
        });
        addLine('info', `Opened '${fileName}' in Vim 9.0 Editor.`);
        break;
      }

      case 'nano':
      case 'edit': {
        if (!args[0]) {
          addLine('error', 'Usage: nano <filename>');
          break;
        }
        const fileName = args[0];
        const file = allFiles.find((f) => f.name.toLowerCase() === fileName.toLowerCase());
        if (file) {
          setEditingFile({ id: file.id, name: file.name, content: file.content });
          addLine('info', `Opened '${file.name}' in GNU nano editor.`);
        } else {
          setEditingFile({ name: fileName, content: '# New Python Script\nimport sys\n\nprint("Hello from NBonline Shell!")\n' });
          addLine('info', `Opened new file '${fileName}' in GNU nano editor.`);
        }
        break;
      }

      case 'cat':
      case 'view': {
        if (!args[0]) {
          addLine('error', 'Usage: cat <filename>');
          break;
        }
        const fileName = args[0];
        const file = allFiles.find((f) => f.name.toLowerCase() === fileName.toLowerCase());
        if (!file) {
          addLine('error', `cat: ${fileName}: No such file or directory`);
        } else {
          addLine('info', `── Content of ${file.name} ──`);
          addLine('python_out', file.content || '(empty file)');

          if (overwriteRedirectFile) {
            await createNewFileInDb(overwriteRedirectFile, file.content);
            await reloadFileSystem();
            addLine('success', `Copied output to '${overwriteRedirectFile}'`);
          }
        }
        break;
      }

      case 'tree': {
        addLine('info', 'WORKSPACE HIERARCHICAL TREE:');
        addLine('info', '📁 /workspace (~)', 'text-emerald-400 font-bold');
        allFolders.forEach((fol, fIdx) => {
          const isLastFolder = fIdx === allFolders.length - 1 && allFiles.length === 0;
          const prefix = isLastFolder ? '└── ' : '├── ';
          addLine('info', `${prefix}📁 ${fol.name}/`, 'text-cyan-400 font-bold');
        });
        allFiles.forEach((file, idx) => {
          const isLast = idx === allFiles.length - 1;
          const prefix = isLast ? '└── ' : '├── ';
          addLine('info', `${prefix}📄 ${file.name} (${file.content?.length || 0} bytes)`);
        });
        break;
      }

      case 'head': {
        if (!args[0]) {
          addLine('error', 'Usage: head [-n <num>] <filename>');
          break;
        }
        let lineCount = 10;
        let fileName = args[0];
        if (args[0] === '-n' && args[1]) {
          lineCount = parseInt(args[1], 10) || 10;
          fileName = args[2];
        }
        const file = allFiles.find((f) => f.name.toLowerCase() === fileName?.toLowerCase());
        if (!file) {
          addLine('error', `head: ${fileName}: No such file`);
        } else {
          const topLines = file.content.split('\n').slice(0, lineCount).join('\n');
          addLine('python_out', topLines);
        }
        break;
      }

      case 'tail': {
        if (!args[0]) {
          addLine('error', 'Usage: tail [-n <num>] <filename>');
          break;
        }
        let lineCount = 10;
        let fileName = args[0];
        if (args[0] === '-n' && args[1]) {
          lineCount = parseInt(args[1], 10) || 10;
          fileName = args[2];
        }
        const file = allFiles.find((f) => f.name.toLowerCase() === fileName?.toLowerCase());
        if (!file) {
          addLine('error', `tail: ${fileName}: No such file`);
        } else {
          const linesArr = file.content.split('\n');
          const tailLines = linesArr.slice(Math.max(0, linesArr.length - lineCount)).join('\n');
          addLine('python_out', tailLines);
        }
        break;
      }

      case 'grep': {
        if (args.length < 2) {
          addLine('error', 'Usage: grep <pattern> <filename>');
          break;
        }
        const pattern = args[0].replace(/^["']|["']$/g, '');
        const fileName = args[1];
        const file = allFiles.find((f) => f.name.toLowerCase() === fileName.toLowerCase());
        if (!file) {
          addLine('error', `grep: ${fileName}: No such file`);
        } else {
          const matched = file.content
            .split('\n')
            .filter((l) => l.toLowerCase().includes(pattern.toLowerCase()));
          if (matched.length === 0) {
            addLine('warning', `No lines matching '${pattern}' in ${file.name}`);
          } else {
            addLine('info', `Matches in ${file.name} (${matched.length} lines):`);
            matched.forEach((l) => addLine('python_out', l, 'text-amber-300'));
          }
        }
        break;
      }

      case 'wc': {
        if (!args[0]) {
          addLine('error', 'Usage: wc <filename>');
          break;
        }
        const fileName = args[0];
        const file = allFiles.find((f) => f.name.toLowerCase() === fileName.toLowerCase());
        if (!file) {
          addLine('error', `wc: ${fileName}: No such file`);
        } else {
          const linesCount = file.content.split('\n').length;
          const wordsCount = file.content.trim().split(/\s+/).filter(Boolean).length;
          const bytesCount = file.content.length;
          addLine('info', `  ${linesCount} lines   ${wordsCount} words   ${bytesCount} bytes   ${file.name}`);
        }
        break;
      }

      case 'alias': {
        if (!args[0]) {
          addLine('info', 'ACTIVE SHELL ALIASES:');
          Object.entries(aliases).forEach(([k, v]) => {
            addLine('output', `  alias ${k}='${v}'`);
          });
        } else {
          const fullAlias = args.join(' ');
          const match = fullAlias.match(/^([a-zA-Z0-9_\-]+)=["']?(.+?)["']?$/);
          if (match) {
            setAliases((prev) => ({ ...prev, [match[1]]: match[2] }));
            addLine('success', `Registered alias ${match[1]}='${match[2]}'`);
          } else {
            addLine('error', "Usage: alias name='command'");
          }
        }
        break;
      }

      case 'unalias': {
        if (!args[0]) {
          addLine('error', 'Usage: unalias <name>');
        } else {
          setAliases((prev) => {
            const next = { ...prev };
            delete next[args[0]];
            return next;
          });
          addLine('success', `Removed alias '${args[0]}'`);
        }
        break;
      }

      case 'env': {
        addLine('info', 'ENVIRONMENT VARIABLES:');
        Object.entries(envVars).forEach(([k, v]) => {
          addLine('output', `  ${k}=${v}`);
        });
        break;
      }

      case 'export': {
        if (!args[0]) {
          addLine('error', 'Usage: export KEY=VALUE');
        } else {
          const match = args.join(' ').match(/^([a-zA-Z0-9_]+)=(.*)$/);
          if (match) {
            setEnvVars((prev) => ({ ...prev, [match[1]]: match[2] }));
            addLine('success', `Exported env ${match[1]}=${match[2]}`);
          }
        }
        break;
      }

      case 'neofetch':
      case 'sysinfo': {
        const uptimeSec = Math.floor((Date.now() - sessionStartTime) / 1000);
        const asciiArt = `
\x1b[1;36m       .---.       \x1b[1;32mOS:\x1b[0m Pyodide Linux WASM Sandbox 6.0
\x1b[1;36m      /     \\      \x1b[1;32mHost:\x1b[0m NBonline Cloud Container (Port 3000)
\x1b[1;36m     | () () |     \x1b[1;32mKernel:\x1b[0m CPython 3.11.0 Emscripten WASM
\x1b[1;36m      \\  ^  /      \x1b[1;32mUptime:\x1b[0m ${uptimeSec}s
\x1b[1;36m       |||||       \x1b[1;32mShell:\x1b[0m NBonline Barebones Shell 6.0
\x1b[1;36m       '|||'       \x1b[1;32mMemory:\x1b[0m 1024MB / 2048MB (SIMD Vectorized)
\x1b[0m`;
        addLine('banner', asciiArt);
        break;
      }

      case 'top': {
        addLine('info', 'WASM PROCESS THREAD MONITOR (top):');
        addLine('info', 'PID  USER      PR  NI    VIRT    RES    SHR S  %CPU  %MEM     TIME+ COMMAND');
        addLine('python_out', '  1  wasm_user  20   0  512MB  256MB  128MB S   0.0  12.5   0:01.42 cpython3.11');
        addLine('python_out', ' 14  wasm_user  20   0  128MB   64MB   32MB S   0.0   3.1   0:00.18 pyodide_worker');
        break;
      }

      case 'theme': {
        const selTheme = (args[0] || 'matrix').toLowerCase() as TermTheme;
        if (['matrix', 'retro', 'cyber', 'dark'].includes(selTheme)) {
          setTheme(selTheme);
          addLine('success', `Switched terminal theme to '${selTheme.toUpperCase()}'`);
        } else {
          addLine('error', 'Usage: theme matrix | retro | cyber | dark');
        }
        break;
      }

      case 'prompt': {
        if (!args[0]) {
          addLine('error', 'Usage: prompt <custom_prompt_string>');
        } else {
          const newPrompt = args.join(' ') + ' ';
          setEnvVars((prev) => ({ ...prev, PS1: newPrompt }));
          addLine('success', `Updated PS1 prompt to '${newPrompt}'`);
        }
        break;
      }

      case 'pushd': {
        if (!args[0]) {
          addLine('error', 'Usage: pushd <directory>');
        } else {
          setDirStack((prev) => [...prev, currentDir]);
          setCurrentDir(args[0]);
          addLine('success', `Pushed '${currentDir}' and switched to '${args[0]}'`);
        }
        break;
      }

      case 'popd': {
        if (dirStack.length === 0) {
          addLine('error', 'popd: directory stack empty');
        } else {
          const prev = dirStack[dirStack.length - 1];
          setDirStack((s) => s.slice(0, s.length - 1));
          setCurrentDir(prev);
          addLine('success', `Popped back to '${prev}'`);
        }
        break;
      }

      case 'python':
      case 'python3':
      case 'py': {
        if (!args[0]) {
          setIsReplMode(true);
          addLine('info', 'Python 3.11.0 (Pyodide WASM Build) [Type "exit()" or "quit()" to leave REPL, Ctrl+C to abort]');
          break;
        }
        const fileName = args[0];
        const file = allFiles.find((f) => f.name.toLowerCase() === fileName.toLowerCase());
        if (!file) {
          addLine('error', `python: can't open file '${fileName}': No such file`);
          break;
        }

        addLine('info', `[Pyodide WASM] Running ${file.name}...`);
        setIsExecutingPython(true);
        const startTime = performance.now();
        const res = await runPythonCode({ code: file.content, fileName: file.name });
        const duration = (performance.now() - startTime).toFixed(1);
        setIsExecutingPython(false);

        if (res?.output) addLine('python_out', res.output);
        if (res?.error) addLine('error', `Traceback (most recent call last):\n${res.error}`);
        else addLine('success', `[Process finished in ${duration}ms with exit code 0]`);
        break;
      }

      case 'source':
      case 'bash': {
        if (!args[0]) {
          addLine('error', 'Usage: source <script.sh>');
          break;
        }
        const scriptFile = allFiles.find((f) => f.name.toLowerCase() === args[0].toLowerCase());
        if (!scriptFile) {
          addLine('error', `source: ${args[0]}: No such file`);
        } else {
          addLine('info', `Executing script '${scriptFile.name}'...`);
          const lines = scriptFile.content.split('\n');
          for (const line of lines) {
            const clean = line.trim();
            if (clean && !clean.startsWith('#')) {
              addLine('input', `$ ${clean}`);
            }
          }
          addLine('success', `Script '${scriptFile.name}' executed.`);
        }
        break;
      }

      default: {
        addLine('error', `shell: command not found: ${cmd}. Type 'help' for commands.`);
        break;
      }
    }

    // Save outputs if redirect files specified
    if (appendRedirectFile && rawCmd) {
      const existing = allFiles.find((f) => f.name.toLowerCase() === appendRedirectFile?.toLowerCase());
      const newContent = (existing?.content || '') + '\n' + rawCmd;
      await createNewFileInDb(appendRedirectFile, newContent);
      await reloadFileSystem();
      addLine('success', `Appended output to '${appendRedirectFile}'`);
    }
  };

  // Keyboard Navigation for command input & Tab completion
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      handleTabCompletion();
      return;
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length === 0) return;
      const nextIdx = historyIdx + 1;
      if (nextIdx < history.length) {
        setHistoryIdx(nextIdx);
        setInputVal(history[history.length - 1 - nextIdx]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIdx > 0) {
        const nextIdx = historyIdx - 1;
        setHistoryIdx(nextIdx);
        setInputVal(history[history.length - 1 - nextIdx]);
      } else if (historyIdx === 0) {
        setHistoryIdx(-1);
        setInputVal('');
      }
    }
  };

  // Dynamic Theme Colors
  let themeBg = 'bg-[#050505]';
  let themeHeader = 'bg-[#0a0a0a] border-[#222222]';
  let themeAccent = 'text-[#00ff66]';
  if (theme === 'retro') {
    themeBg = 'bg-[#0c0800]';
    themeHeader = 'bg-[#1a1200] border-[#332400]';
    themeAccent = 'text-[#ffb000]';
  } else if (theme === 'cyber') {
    themeBg = 'bg-[#050014]';
    themeHeader = 'bg-[#0f0028] border-[#2d0066]';
    themeAccent = 'text-[#00f0ff]';
  } else if (theme === 'dark') {
    themeBg = 'bg-[#0f172a]';
    themeHeader = 'bg-[#1e293b] border-[#334155]';
    themeAccent = 'text-[#38bdf8]';
  }

  return (
    <div className={`w-full min-h-screen ${themeBg} text-[#d4d4d4] font-mono flex flex-col select-text relative`}>
      {/* Top Header */}
      <div className={`h-12 px-4 ${themeHeader} border-b flex items-center justify-between z-30 select-none`}>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 mr-2">
            <span className="w-3 h-3 rounded-full bg-[#ff5f56] inline-block" />
            <span className="w-3 h-3 rounded-full bg-[#ffbd2e] inline-block" />
            <span className="w-3 h-3 rounded-full bg-[#27c93f] inline-block" />
          </div>
          <Terminal className={`w-4 h-4 ${themeAccent}`} />
          <span className="text-xs font-bold text-white tracking-wider">
            NBonline Barebones Shell 6.0
          </span>
          <span className={`text-[10px] bg-black/40 ${themeAccent} border border-current px-2 py-0.5 rounded font-mono uppercase`}>
            {theme} mode
          </span>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigate('notebook', 'morph')}
            className="px-3.5 py-1.5 rounded-full bg-gradient-to-r from-[#00e676] via-[#00c853] to-[#00b0ff] text-[#06140d] font-bold text-xs flex items-center gap-1.5 shadow-[0_0_20px_rgba(0,230,118,0.4)] hover:scale-105 active:scale-95 transition-all cursor-pointer border border-[#00e676]"
            title="Return to Interactive Notebook 5.0"
          >
            <BookOpen className="w-3.5 h-3.5 fill-current" />
            <span>Back to Notebooks</span>
          </button>

          <button
            onClick={() => onNavigate('landing', 'morph')}
            className="px-2.5 py-1 rounded bg-[#1f1f1f] hover:bg-[#333333] text-gray-300 hover:text-white border border-[#333333] text-xs font-mono flex items-center gap-1 cursor-pointer transition-all"
            title="Close Terminal and navigate to /home"
          >
            <X className="w-3.5 h-3.5 text-rose-400" />
            <span>Close</span>
          </button>
        </div>
      </div>

      {/* Main Terminal Output Stage / Vim / Nano View */}
      <div
        onClick={handleStageClick}
        className="flex-1 p-3 sm:p-5 overflow-y-auto custom-scrollbar flex flex-col font-mono text-xs leading-relaxed max-w-7xl mx-auto w-full relative"
      >
        {/* IN-TERMINAL VIM EDITOR MODAL FRAME */}
        {vimState ? (
          <VimEditor
            fileName={vimState.name}
            initialContent={vimState.content}
            onSave={async (newContent) => {
              const fileItem: FileItem = {
                id: vimState.id || ('file_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6)),
                name: vimState.name,
                content: newContent,
                language: vimState.name.endsWith('.py') ? 'python' : 'markdown',
                updatedAt: Date.now(),
              };
              await dbSaveFile(fileItem);
              await reloadFileSystem();
            }}
            onClose={() => {
              addLine('info', `[ Vim session closed for '${vimState.name}' ]`);
              setVimState(null);
            }}
            onNotify={(msg, type) => addLine(type, msg)}
          />
        ) : editingFile ? (
          /* NANO EDITOR MODAL FRAME */
          <div className="flex-1 flex flex-col bg-[#050505] border border-[#00ff66]/40 rounded-xl overflow-hidden font-mono shadow-2xl my-1 min-h-[500px]">
            <div className="bg-[#1e293b] text-white px-3 py-1.5 flex items-center justify-between text-xs select-none border-b border-[#334155]">
              <span className="font-bold text-[#00ff66] flex items-center gap-1.5">
                <Edit3 className="w-3.5 h-3.5 text-[#00ff66]" />
                GNU nano 7.2
              </span>
              <span className="font-semibold text-slate-200">
                File: <span className="text-[#38bdf8] font-bold">{editingFile.name}</span>
              </span>
              <span className="text-[11px] text-amber-300 font-mono">[Modified]</span>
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
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2 text-center font-mono">
                <button
                  onClick={handleSaveEditedFile}
                  className="px-2 py-1 bg-[#1e293b] hover:bg-[#00ff66] hover:text-black rounded text-[#00ff66] font-bold border border-[#00ff66]/30 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <span className="text-white bg-slate-800 px-1 rounded text-[10px]">^O</span>
                  <span>WriteOut</span>
                </button>

                <button
                  onClick={handleExitNano}
                  className="px-2 py-1 bg-[#1e293b] hover:bg-rose-500 hover:text-white rounded text-rose-300 font-bold border border-rose-500/30 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <span className="text-white bg-slate-800 px-1 rounded text-[10px]">^X</span>
                  <span>Exit</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* STANDARD TERMINAL OUTPUT LINES STREAM */
          <>
            {lines.map((line) => (
              <div key={line.id} className="flex items-start gap-2 group relative">
                <span className="text-[10px] text-gray-600 select-none pt-0.5 font-mono">{line.timestamp}</span>
                <div className="flex-1 overflow-x-auto">
                  {line.type === 'banner' ? (
                    <pre className={`font-mono text-xs leading-relaxed ${themeAccent} whitespace-pre-wrap select-text`}>
                      {line.text.replace(/\x1b\[[0-9;]*m/g, '')}
                    </pre>
                  ) : (
                    <span className={`font-mono text-xs leading-relaxed ${line.colorClass || 'text-[#e0e0e0]'} whitespace-pre-wrap break-all`}>
                      {line.text}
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
                  {copiedLineId === line.id ? <Check className="w-3 h-3 text-[#00ff66]" /> : <Copy className="w-3 h-3" />}
                </button>
              </div>
            ))}

            {isExecutingPython && (
              <div className="flex items-center gap-2 text-[#00ff66] font-mono text-xs py-1 animate-pulse">
                <Play className="w-3 h-3 fill-current animate-spin" />
                <span>[Pyodide WASM Runtime Executing Code... Press Ctrl+C to abort]</span>
              </div>
            )}

            {/* Input Prompt Row */}
            <form onSubmit={handleCommandSubmit} className="flex items-center gap-2 pt-2">
              <span className={`font-bold select-none font-mono text-xs whitespace-nowrap ${themeAccent}`}>
                {isReplMode ? '>>> ' : envVars['PS1'] || `user@nbonline-wasm:${currentDir}$ `}
              </span>
              <input
                ref={inputRef}
                type="text"
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                onKeyDown={handleKeyDown}
                className="flex-1 bg-transparent text-white font-mono text-xs outline-none border-none caret-[#00ff66] focus:ring-0 p-0"
                placeholder={isReplMode ? 'Type python code (Ctrl+C to abort)...' : 'Type command (Tab for autocompletion, vim script.py, tree, neofetch, theme)...'}
                autoFocus
                spellCheck={false}
                autoComplete="off"
              />
            </form>

            {/* Mobile Virtual Shell Key Toolbar */}
            <div className="flex sm:hidden items-center gap-1.5 pt-3 overflow-x-auto pb-1 text-[11px] font-mono border-t border-white/10 mt-2">
              <button
                type="button"
                onClick={() => {
                  setLines([]);
                }}
                className="px-2.5 py-1 rounded bg-slate-800 border border-slate-700 text-slate-200 cursor-pointer"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={() => {
                  setInputVal('ls -la');
                }}
                className="px-2.5 py-1 rounded bg-slate-800 border border-slate-700 text-slate-200 cursor-pointer"
              >
                ls
              </button>
              <button
                type="button"
                onClick={() => {
                  setInputVal('help');
                }}
                className="px-2.5 py-1 rounded bg-slate-800 border border-slate-700 text-slate-200 cursor-pointer"
              >
                help
              </button>
              <button
                type="button"
                onClick={() => {
                  setInputVal('neofetch');
                }}
                className="px-2.5 py-1 rounded bg-slate-800 border border-slate-700 text-slate-200 cursor-pointer"
              >
                neofetch
              </button>
              <button
                type="button"
                onClick={() => {
                  if (history.length > 0) {
                    const nextIdx = historyIdx < history.length - 1 ? historyIdx + 1 : historyIdx;
                    setHistoryIdx(nextIdx);
                    setInputVal(history[history.length - 1 - nextIdx] || '');
                  }
                }}
                className="px-2.5 py-1 rounded bg-slate-800 border border-slate-700 text-slate-200 cursor-pointer"
              >
                ▲ History
              </button>
            </div>
          </>
        )}

        <div ref={terminalEndRef} />
      </div>
    </div>
  );
};
