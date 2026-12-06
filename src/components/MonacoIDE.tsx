/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useEffect, useRef } from 'react';
import Editor, { OnMount } from '@monaco-editor/react';
import JSZip from 'jszip';
import { ZipProgressModal, ZipStage } from './ZipProgressModal';
import {
  FileItem,
  FolderItem,
  NavigationProps,
  TerminalMessage,
  SupportedLanguage,
  IDESettings,
  CommandPaletteAction,
  PlotData,
  GuiWindow,
  ExtensionItem,
  ChallengeProblem,
  InfoModalType,
} from '../types';
import {
  initIndexedDBWorkspace,
  dbSaveFile,
  dbDeleteFile,
  dbSaveFolder,
  dbDeleteFolder,
  dbLoadSettings,
  dbSaveSettings,
  dbSaveTerminalCommand,
  dbSaveLastOpenedFile,
  dbGetLastOpenedFile,
} from '../lib/db';
import { runPythonCode, subscribePyodideStatus, PyodideStatus } from '../lib/pyodideRunner';
import { runJavaScriptCode } from '../lib/jsRunner';
import { executeSqlQuery, formatSqlTable } from '../lib/sqlRunner';
import { defineCustomMonacoThemes } from '../lib/editorThemes';
import { processShellCommand } from '../lib/terminalShell';
import { playKeyClick } from '../lib/soundSynthesizer';
import { loadExtensions, saveExtensions } from '../lib/extensionsStore';
import { NBLogo } from './NBLogo';
import { AnsiRenderer } from '../lib/ansiParser';

import {
  Terminal,
  Search,
  Hourglass,
  Play,
  Home,
  Folder,
  GitCommit,
  Blocks,
  Database,
  Gamepad2,
  FileEdit,
  BookOpen,
  Scale,
  Settings,
  X,
  Copy,
  Pin,
  Ban,
  ChevronUp,
  ChevronDown,
  CornerDownRight,
  Keyboard,
  Sparkles,
  Check,
  Globe,
  FileText,
  CheckSquare,
  Activity,
  Binary,
  Palette,
  Wand2,
  HardDrive,
  ShieldAlert,
  AlertCircle,
  AlertTriangle,
  FileImage,
  Download,
  Menu,
  Code2,
  SlidersHorizontal,
  Layers,
  LayoutGrid,
  Plus,
  ExternalLink,
} from 'lucide-react';
import { FileTypeIcon } from '../lib/icons';
import { CommandPalette } from './CommandPalette';
import { DocsModal } from './DocsModal';
import { PlotModal } from './PlotModal';
import { GuiWindowModal } from './GuiWindowModal';
import { LegalModal } from './LegalModal';
import { DiffViewerModal } from './DiffViewerModal';
import { FileExplorer } from './FileExplorer';
import { MarkdownRenderer } from './MarkdownRenderer';
import { SearchPanel } from './SearchPanel';
import { GitPanel } from './GitPanel';
import { ExtensionsPanel } from './ExtensionsPanel';
import { SettingsPanel } from './SettingsPanel';
import { SqlStudioPanel } from './SqlStudioPanel';
import { ChallengePanel } from './ChallengePanel';
import { ScratchpadPanel } from './ScratchpadPanel';
import { TodoTreeModal } from './TodoTreeModal';
import { RegexTesterModal } from './RegexTesterModal';
import { JsonConverterModal } from './JsonConverterModal';
import { ColorPaletteModal } from './ColorPaletteModal';
import { ExportCodeModal } from './ExportCodeModal';
import { ProblemsPanel } from './ProblemsPanel';
import { WebPreviewPanel } from './WebPreviewPanel';
import { runRealtimeLint, CodeDiagnostic } from '../lib/realtimeLinter';
import {
  formatCodeWithExtensions,
  extractTodoItems,
  calculateCodeMetrics,
  generatePythonDocstring,
  isExtensionActive,
} from '../lib/extensionFeatures';

export const MonacoIDE: React.FC<NavigationProps> = ({ onNavigate, activeFileId, initialParams, embedded = false }) => {
  // File & Folder Workspace State
  const [files, setFiles] = useState<FileItem[]>([]);
  const [folders, setFolders] = useState<FolderItem[]>([]);
  const [activeTabId, setActiveTabId] = useState<string>(activeFileId || '');
  const [isSidebarOpen, setIsSidebarOpen] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.innerWidth >= 768;
    }
    return true;
  });
  const [isMobileMoreOpen, setIsMobileMoreOpen] = useState(false);
  const [sidebarTab, setSidebarTab] = useState<
    'files' | 'search' | 'git' | 'extensions' | 'sql' | 'challenges' | 'scratchpad' | 'settings'
  >('files');
  const [isSettingsExpanded, setIsSettingsExpanded] = useState(false);

  // IDE Settings State
  const [settings, setSettings] = useState<IDESettings>({
    theme: 'vs-dark',
    fontSize: 14,
    fontFamily: "'JetBrains Mono', 'Fira Code', 'Segoe UI', monospace",
    tabSize: 4,
    minimap: true,
    lineNumbers: 'on',
    wordWrap: 'on',
    autoSave: true,
    formatOnSave: false,
    autoCopyOutput: true,
    autoMinimizeTerminal: false,
    autoMinimizeDelay: 5,
    vimMode: false,
    soundEffects: false,
    soundType: 'cherry-blue',
  });

  // Extensions & Git state
  const [extensions, setExtensions] = useState<ExtensionItem[]>(() => loadExtensions());
  const [currentBranch, setCurrentBranch] = useState('main');
  const [diffFile, setDiffFile] = useState<FileItem | null>(null);

  // Modals & Interactive Overlays
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [isDocsOpen, setIsDocsOpen] = useState(false);
  const [legalModalTab, setLegalModalTab] = useState<InfoModalType | null>(null);
  const [activePlot, setActivePlot] = useState<PlotData | null>(null);
  const [guiWindow, setGuiWindow] = useState<GuiWindow | null>(null);

  // Extension Modals
  const [isTodoTreeOpen, setIsTodoTreeOpen] = useState(false);
  const [isRegexTesterOpen, setIsRegexTesterOpen] = useState(false);
  const [isJsonConverterOpen, setIsJsonConverterOpen] = useState(false);
  const [isColorPaletteOpen, setIsColorPaletteOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [zipProgress, setZipProgress] = useState<{
    isOpen: boolean;
    title: string;
    stage: ZipStage;
    percent: number;
    currentFile?: string;
    totalFiles?: number;
    processedFiles?: number;
    downloadFileName?: string;
    errorMessage?: string | null;
  }>({
    isOpen: false,
    title: 'Exporting Workspace Files (.zip)',
    stage: 'preparing',
    percent: 0,
  });

  const [activeBottomTab, setActiveBottomTab] = useState<'terminal' | 'preview' | 'markdown' | 'problems'>('terminal');
  const [selectedPreviewHtmlFileId, setSelectedPreviewHtmlFileId] = useState<string>('');
  const [diagnostics, setDiagnostics] = useState<CodeDiagnostic[]>([]);

  // Terminal & Shell State
  const [terminalLogs, setTerminalLogs] = useState<TerminalMessage[]>([
    {
      id: 'init_1',
      type: 'system',
      text: '⚡ NBonline Ultimate IDE Engine Initialized. Multi-Language WASM Runtimes Ready.',
      timestamp: new Date().toLocaleTimeString(),
    },
    {
      id: 'init_2',
      type: 'system',
      text: '💡 Features: Tkinter GUI Bridge, SQLite3 SQL Studio, LeetCode Arena, Sound Synthesizer, Git diffs, Extensions & Legal compliance.',
      timestamp: new Date().toLocaleTimeString(),
    },
  ]);

  const [isRunning, setIsRunning] = useState(false);
  const [pyodideStatus, setPyodideStatus] = useState<PyodideStatus>('unloaded');
  const [terminalInputText, setTerminalInputText] = useState('');
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [isReplMode, setIsReplMode] = useState(false);
  const [currentDir, setCurrentDir] = useState('/workspace');

  // Terminal Auto-Copy and Auto-Minimize State
  const [autoMinimizeCountdown, setAutoMinimizeCountdown] = useState<number | null>(null);
  const [isTerminalMinimized, setIsTerminalMinimized] = useState<boolean>(false);
  const [isTerminalPinned, setIsTerminalPinned] = useState<boolean>(true);
  const [renderMarkdownInTerminal] = useState<boolean>(true);
  const [copiedToast, setCopiedToast] = useState<boolean>(false);

  const [pendingInputRequest, setPendingInputRequest] = useState<{
    promptText: string;
    resolve: (val: string) => void;
  } | null>(null);

  // Editor cursor position
  const [cursorPos, setCursorPos] = useState({ line: 1, col: 1, chars: 0 });

  const activeFile = files.find((f) => f.id === activeTabId) || files[0] || {
    id: 'temp',
    name: 'main.py',
    language: 'python',
    content: '# Initializing...',
  };

  const isMarkdownFile = (file?: FileItem | null): boolean => {
    if (!file) return false;
    const name = (file.name || '').toLowerCase();
    return (
      file.language === 'markdown' ||
      name.endsWith('.md') ||
      name.endsWith('.markdown') ||
      name.endsWith('.mdown') ||
      name.endsWith('.mkd')
    );
  };

  const isCurrentActiveMarkdown = isMarkdownFile(activeFile);

  // Real-time Extension Calculations
  const allTodos = React.useMemo(() => {
    return isExtensionActive(extensions, 'ext_todo_highlight') ? extractTodoItems(files) : [];
  }, [files, extensions]);

  const codeMetrics = React.useMemo(() => {
    return isExtensionActive(extensions, 'ext_code_metrics')
      ? calculateCodeMetrics(activeFile.content, activeFile.language)
      : null;
  }, [activeFile.content, activeFile.language, extensions]);

  const editorRef = useRef<any>(null);
  const monacoRef = useRef<any>(null);
  const terminalEndRef = useRef<HTMLDivElement>(null);
  const terminalInputRef = useRef<HTMLInputElement>(null);

  // Load IndexedDB Workspace and Settings
  useEffect(() => {
    async function loadWorkspace() {
      const { files: loadedFiles, folders: loadedFolders } = await initIndexedDBWorkspace();
      setFiles(loadedFiles);
      setFolders(loadedFolders);

      const lastOpened = await dbGetLastOpenedFile();
      const targetId = initialParams?.file || lastOpened;

      if (targetId && (loadedFiles.some((f) => f.id === targetId) || targetId.startsWith('nb_'))) {
        setActiveTabId(targetId);
        dbSaveLastOpenedFile(targetId);
      } else if (loadedFiles.length > 0) {
        setActiveTabId((prev) => prev || loadedFiles[0].id);
        dbSaveLastOpenedFile(loadedFiles[0].id);
      }

      const savedSettings = await dbLoadSettings();
      setSettings((prev) => ({ ...prev, ...savedSettings }));
    }
    loadWorkspace();
  }, [initialParams]);

  useEffect(() => {
    if (initialParams?.tab === 'preview') {
      setActiveBottomTab('preview');
      setIsTerminalMinimized(false);
    } else if (initialParams?.tab === 'markdown') {
      setActiveBottomTab('markdown');
      setIsTerminalMinimized(false);
    }
    if (initialParams?.file) {
      setActiveTabId(initialParams.file);
      dbSaveLastOpenedFile(initialParams.file);
      setSelectedPreviewHtmlFileId(initialParams.file);
    }
  }, [initialParams]);

  useEffect(() => {
    if (activeTabId) {
      dbSaveLastOpenedFile(activeTabId);
    }
  }, [activeTabId]);

  useEffect(() => {
    const handleUnload = () => {
      if (activeTabId) {
        dbSaveLastOpenedFile(activeTabId);
      }
    };
    window.addEventListener('beforeunload', handleUnload);
    return () => window.removeEventListener('beforeunload', handleUnload);
  }, [activeTabId]);

  // Subscribe to Pyodide status
  useEffect(() => {
    const unsubscribe = subscribePyodideStatus((status) => {
      setPyodideStatus(status);
    });
    return unsubscribe;
  }, []);

  // Auto-scroll terminal
  useEffect(() => {
    if (!isTerminalMinimized) {
      terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [terminalLogs, pendingInputRequest, isTerminalMinimized]);

  // Focus terminal when input requested
  useEffect(() => {
    if (pendingInputRequest) {
      setIsTerminalMinimized(false);
      setAutoMinimizeCountdown(null);
      setActiveBottomTab('terminal');
      setTimeout(() => terminalInputRef.current?.focus(), 80);
    }
  }, [pendingInputRequest]);

  // Terminal Auto-Minimize timer countdown
  useEffect(() => {
    if (autoMinimizeCountdown === null) return;
    if (autoMinimizeCountdown <= 0) {
      setIsTerminalMinimized(true);
      setAutoMinimizeCountdown(null);
      return;
    }
    const timer = setTimeout(() => {
      setAutoMinimizeCountdown((prev) => (prev !== null ? prev - 1 : null));
    }, 1000);
    return () => clearTimeout(timer);
  }, [autoMinimizeCountdown]);

  // Keyboard shortcut listener (Ctrl+P, Cmd+P, F5)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'p') {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
      }
      if (e.key === 'F5' || ((e.ctrlKey || e.metaKey) && e.key === 'Enter')) {
        e.preventDefault();
        handleRunCode();
      }
      if ((e.ctrlKey || e.metaKey) && e.key === '`') {
        e.preventDefault();
        setIsTerminalMinimized((prev) => !prev);
      }
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'm') {
        e.preventDefault();
        setActiveBottomTab('markdown');
        setIsTerminalMinimized(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeFile, files]);

  // Real-time ESLint and Python Flake8 Linting Effect
  useEffect(() => {
    const timer = setTimeout(() => {
      if (!activeFile) return;
      const diags = runRealtimeLint(activeFile.content, activeFile.language);
      setDiagnostics(diags);

      if (editorRef.current && monacoRef.current) {
        const monaco = monacoRef.current;
        const model = editorRef.current.getModel();
        if (model) {
          const markers = diags.map((d) => ({
            startLineNumber: d.line,
            startColumn: d.column,
            endLineNumber: d.endLine,
            endColumn: d.endColumn,
            message: `[${d.source.toUpperCase()}: ${d.ruleId}] ${d.message}`,
            severity:
              d.severity === 'error'
                ? monaco.MarkerSeverity.Error
                : d.severity === 'warning'
                ? monaco.MarkerSeverity.Warning
                : monaco.MarkerSeverity.Info,
            source: d.source === 'eslint' ? 'ESLint' : 'Flake8',
          }));
          monaco.editor.setModelMarkers(model, 'eslint_flake8', markers);
        }
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [activeFile.content, activeFile.language, activeFile.id]);

  const handleSelectDiagnostic = (line: number, column: number) => {
    if (editorRef.current) {
      const editor = editorRef.current;
      editor.revealLineInCenter(line);
      editor.setPosition({ lineNumber: line, column: column });
      editor.focus();
    }
  };

  const applyDiagnosticFix = (code: string, diag: CodeDiagnostic): string => {
    const lines = code.split('\n');
    const lineIdx = diag.line - 1;
    if (lineIdx < 0 || lineIdx >= lines.length) return code;
    let lineText = lines[lineIdx];

    if (diag.ruleId === 'eqeqeq') {
      lineText = lineText.replace(/==(?!=)/g, '===').replace(/!=(?!=)/g, '!==');
    } else if (diag.ruleId === 'semi') {
      if (!lineText.trim().endsWith(';')) {
        lineText = lineText + ';';
      }
    } else if (diag.ruleId === 'W291') {
      lineText = lineText.replace(/\s+$/, '');
    } else if (diag.ruleId === 'E711') {
      lineText = lineText
        .replace(/==\s*None\b/g, 'is None')
        .replace(/==\s*True\b/g, 'is True')
        .replace(/==\s*False\b/g, 'is False');
    } else if (diag.ruleId === 'E231') {
      lineText = lineText.replace(/,([^\s\)\],#])/g, ', $1');
    } else if (diag.ruleId === 'E225') {
      lineText = lineText.replace(/([a-zA-Z0-9_])(=|\+|-|\*|\/|==|!=|<=|>=)([a-zA-Z0-9_])/g, '$1 $2 $3');
    }

    lines[lineIdx] = lineText;
    return lines.join('\n');
  };

  const handleFixSingleDiagnostic = (diag: CodeDiagnostic) => {
    const fixed = applyDiagnosticFix(activeFile.content, diag);
    if (fixed !== activeFile.content) {
      handleCodeChange(fixed);
      appendLog('success', `✨ Applied quick fix for [${diag.source.toUpperCase()}: ${diag.ruleId}] at line ${diag.line}.`);
    }
  };

  const handleFixAllDiagnostics = () => {
    let currentCode = activeFile.content;
    let fixCount = 0;
    diagnostics.filter((d) => d.fixable).forEach((diag) => {
      const fixed = applyDiagnosticFix(currentCode, diag);
      if (fixed !== currentCode) {
        currentCode = fixed;
        fixCount++;
      }
    });

    if (fixCount > 0) {
      handleCodeChange(currentCode);
      appendLog('success', `✨ Applied ${fixCount} quick fix(es) across ${activeFile.name}.`);
    } else {
      appendLog('system', 'No auto-fixable rules were found.');
    }
  };

  const appendLog = (type: TerminalMessage['type'], text: string) => {
    setTerminalLogs((prev) => [
      ...prev,
      {
        id: Math.random().toString(36).substring(2, 9),
        type,
        text,
        timestamp: new Date().toLocaleTimeString(),
      },
    ]);
  };

  const looksLikeMarkdown = (text: string): boolean => {
    if (!text) return false;
    return (
      text.includes('# ') ||
      text.includes('## ') ||
      text.includes('```') ||
      text.includes('**') ||
      text.includes('|---') ||
      (text.startsWith('#') && text.length > 2)
    );
  };

  const handleFinishExecution = () => {
    if (settings.autoCopyOutput ?? true) {
      const outputText = terminalLogs
        .filter(
          (l) =>
            l.type === 'stdout' ||
            l.type === 'stderr' ||
            l.type === 'success' ||
            l.type === 'cmd' ||
            l.type === 'markdown'
        )
        .map((l) => l.text)
        .join('\n');
      if (outputText.trim()) {
        navigator.clipboard
          .writeText(outputText)
          .then(() => {
            setCopiedToast(true);
            setTimeout(() => setCopiedToast(false), 3000);
          })
          .catch(() => {});
      }
    }

    if ((settings.autoMinimizeTerminal ?? false) && !isTerminalPinned) {
      const delay = settings.autoMinimizeDelay ?? 5;
      setAutoMinimizeCountdown(delay);
    }
  };

  const handleCopyTerminalOutput = () => {
    const text = terminalLogs.map((l) => l.text).join('\n');
    navigator.clipboard.writeText(text).then(() => {
      setCopiedToast(true);
      setTimeout(() => setCopiedToast(false), 2500);
    });
  };

  const handleCodeChange = (value: string | undefined) => {
    if (value === undefined) return;
    if (settings.soundEffects) {
      playKeyClick(settings.soundType || 'cherry-blue');
    }

    const updated = files.map((f) =>
      f.id === activeFile.id ? { ...f, content: value, isModified: true, updatedAt: Date.now() } : f
    );
    setFiles(updated);

    const fileToSave = updated.find((f) => f.id === activeFile.id);
    if (fileToSave) {
      dbSaveFile(fileToSave);
    }
  };

  const handleCreateFile = async (name: string, folderId?: string, language?: SupportedLanguage) => {
    const trimmedName = name.trim();
    if (!trimmedName) return;

    let lang = language;
    if (!lang) {
      const ext = trimmedName.split('.').pop()?.toLowerCase() || '';
      if (ext === 'js') lang = 'javascript';
      else if (ext === 'ts') lang = 'typescript';
      else if (ext === 'html') lang = 'html';
      else if (ext === 'css') lang = 'css';
      else if (ext === 'json') lang = 'json';
      else if (ext === 'md') lang = 'markdown';
      else if (ext === 'sql') lang = 'sql';
      else if (ext === 'cpp' || ext === 'c') lang = 'cpp';
      else if (ext === 'rs') lang = 'rust';
      else lang = 'python';
    }

    const newFile: FileItem = {
      id: 'file_' + Date.now(),
      name: trimmedName,
      folderId,
      language: lang,
      content:
        lang === 'python'
          ? '# Python script\n'
          : lang === 'markdown'
          ? '# Markdown Document\n\nWelcome to real-time markdown preview in **NBonline**!\n\n- [x] Live formatting\n- [x] GitHub-flavored Markdown\n'
          : '',
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    const updated = [...files, newFile];
    setFiles(updated);
    setActiveTabId(newFile.id);
    await dbSaveFile(newFile);
    appendLog('success', `Created file "${newFile.name}".`);
  };

  const handleCreateFileWithContent = async (name: string, content: string, language: string) => {
    const trimmedName = name.trim();
    if (!trimmedName) return;

    const newFile: FileItem = {
      id: 'file_' + Date.now(),
      name: trimmedName,
      language: language as SupportedLanguage,
      content,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    const updated = [...files, newFile];
    setFiles(updated);
    setActiveTabId(newFile.id);
    if (language === 'html' || trimmedName.endsWith('.html')) {
      setSelectedPreviewHtmlFileId(newFile.id);
    }
    await dbSaveFile(newFile);
    appendLog('success', `Created file "${newFile.name}".`);
  };

  const handleCreateFolder = async (name: string, parentId?: string) => {
    const trimmedName = name.trim();
    if (!trimmedName) return;

    const newFolder: FolderItem = {
      id: 'folder_' + Date.now(),
      name: trimmedName,
      parentId,
      createdAt: Date.now(),
    };

    const updated = [...folders, newFolder];
    setFolders(updated);
    await dbSaveFolder(newFolder);
    appendLog('success', `Created folder "${newFolder.name}".`);
  };

  const handleRenameFile = async (id: string, newName: string) => {
    const trimmed = newName.trim();
    if (!trimmed) return;
    const ext = trimmed.split('.').pop()?.toLowerCase() || '';
    let lang: SupportedLanguage = 'python';
    if (ext === 'js') lang = 'javascript';
    else if (ext === 'ts') lang = 'typescript';
    else if (ext === 'html' || ext === 'htm') lang = 'html';
    else if (ext === 'css') lang = 'css';
    else if (ext === 'json') lang = 'json';
    else if (ext === 'md' || ext === 'markdown') lang = 'markdown';
    else if (ext === 'sql') lang = 'sql';
    else if (ext === 'cpp' || ext === 'c') lang = 'cpp';
    else if (ext === 'rs') lang = 'rust';

    const updated = files.map((f) =>
      f.id === id ? { ...f, name: trimmed, language: lang, updatedAt: Date.now() } : f
    );
    setFiles(updated);
    const target = updated.find((f) => f.id === id);
    if (target) {
      await dbSaveFile(target);
      appendLog('success', `Renamed file to "${target.name}".`);
    }
  };

  const handleRenameFolder = async (id: string, newName: string) => {
    const updated = folders.map((f) => (f.id === id ? { ...f, name: newName } : f));
    setFolders(updated);
    const target = updated.find((f) => f.id === id);
    if (target) await dbSaveFolder(target);
  };

  const handleDeleteFile = async (id: string) => {
    const target = files.find((f) => f.id === id);
    const updated = files.filter((f) => f.id !== id);
    setFiles(updated);
    if (activeTabId === id && updated.length > 0) {
      setActiveTabId(updated[0].id);
    }
    await dbDeleteFile(id);
    if (target) appendLog('system', `Deleted file "${target.name}".`);
  };

  const handleDeleteFolder = async (id: string) => {
    const target = folders.find((f) => f.id === id);
    const updatedFolders = folders.filter((f) => f.id !== id);
    const updatedFiles = files.filter((f) => f.folderId !== id);
    setFolders(updatedFolders);
    setFiles(updatedFiles);
    await dbDeleteFolder(id);
    if (target) appendLog('system', `Deleted folder "${target.name}".`);
  };

  const handleDuplicateFile = async (id: string) => {
    const source = files.find((f) => f.id === id);
    if (!source) return;
    const parts = source.name.split('.');
    const ext = parts.length > 1 ? `.${parts.pop()}` : '';
    const newName = `${parts.join('.')}_copy${ext}`;

    const newFile: FileItem = {
      id: 'file_' + Date.now(),
      name: newName,
      folderId: source.folderId,
      language: source.language,
      content: source.content,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    const updated = [...files, newFile];
    setFiles(updated);
    setActiveTabId(newFile.id);
    await dbSaveFile(newFile);
  };

  const handleUploadFiles = async (uploaded: { name: string; content: string }[]) => {
    const newFiles: FileItem[] = uploaded.map((item) => {
      const ext = item.name.split('.').pop()?.toLowerCase() || '';
      let lang: SupportedLanguage = 'python';
      if (ext === 'js') lang = 'javascript';
      else if (ext === 'ts') lang = 'typescript';
      else if (ext === 'html') lang = 'html';
      else if (ext === 'css') lang = 'css';
      else if (ext === 'json') lang = 'json';
      else if (ext === 'md') lang = 'markdown';
      else if (ext === 'sql') lang = 'sql';
      else if (ext === 'cpp' || ext === 'c') lang = 'cpp';
      else if (ext === 'rs') lang = 'rust';

      return {
        id: 'file_' + Math.random().toString(36).substring(2, 9),
        name: item.name,
        language: lang,
        content: item.content,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
    });

    setFiles((prev) => [...prev, ...newFiles]);
    if (newFiles.length > 0) setActiveTabId(newFiles[0].id);
    for (const f of newFiles) {
      await dbSaveFile(f);
    }
    appendLog('success', `Uploaded ${newFiles.length} file(s) into workspace.`);
  };

  const handleExportWorkspaceZip = async () => {
    const downloadFileName = `nbonline_workspace_${Date.now()}.zip`;
    setZipProgress({
      isOpen: true,
      title: 'Packaging Project Workspace (.zip)',
      stage: 'preparing',
      percent: 15,
      currentFile: 'Collecting project workspace files...',
      totalFiles: files.length,
      processedFiles: 0,
      downloadFileName,
      errorMessage: null,
    });

    try {
      const zip = new JSZip();
      files.forEach((f, idx) => {
        zip.file(f.name, f.content);
        setZipProgress((prev) => ({
          ...prev,
          percent: Math.round(15 + ((idx + 1) / files.length) * 20),
          currentFile: f.name,
          processedFiles: idx + 1,
        }));
      });

      setZipProgress((prev) => ({
        ...prev,
        stage: 'compressing',
        percent: 38,
        currentFile: 'Initiating DEFLATE compression...',
      }));

      const content = await zip.generateAsync(
        {
          type: 'blob',
          compression: 'DEFLATE',
          compressionOptions: { level: 6 },
        },
        (metadata) => {
          setZipProgress((prev) => ({
            ...prev,
            stage: 'compressing',
            percent: Math.min(99, Math.round(38 + (metadata.percent * 0.6))),
            currentFile: metadata.currentFile || 'Compressing project archive...',
          }));
        }
      );

      setZipProgress((prev) => ({
        ...prev,
        stage: 'ready',
        percent: 100,
        currentFile: 'Compression completed',
      }));

      const url = URL.createObjectURL(content);
      const link = document.createElement('a');
      link.href = url;
      link.download = downloadFileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      appendLog('success', `Workspace exported as ${downloadFileName}`);
    } catch (err: any) {
      console.error('Workspace export ZIP error:', err);
      const msg = err?.message || 'Failed to export workspace archive';
      setZipProgress((prev) => ({
        ...prev,
        stage: 'error',
        errorMessage: msg,
      }));
      appendLog('error', `Export failed: ${msg}`);
    }
  };

  const handleImportWorkspace = async (jsonData: string) => {
    try {
      const parsed = JSON.parse(jsonData);
      if (parsed && typeof parsed === 'object') {
        if (Array.isArray(parsed.files)) {
          setFiles(parsed.files);
          if (Array.isArray(parsed.folders)) {
            setFolders(parsed.folders);
          }
          if (parsed.files.length > 0) {
            setActiveTabId(parsed.files[0].id);
          }
          for (const f of parsed.files) {
            await dbSaveFile(f);
          }
          appendLog('success', `Imported workspace backup with ${parsed.files.length} file(s).`);
          return;
        }
      }
    } catch {
      // Not JSON format
    }
    appendLog('error', 'Could not parse workspace JSON backup file.');
  };

  const handleUpdateSettings = (newSettings: Partial<IDESettings>) => {
    setSettings((prev) => {
      const merged = { ...prev, ...newSettings };
      dbSaveSettings(merged);
      return merged;
    });
  };

  const handleToggleExtension = (extId: string) => {
    const updated = extensions.map((e) => (e.id === extId ? { ...e, isEnabled: !e.isEnabled } : e));
    setExtensions(updated);
    saveExtensions(updated);
  };

  const handleInstallExtension = (extId: string) => {
    const updated = extensions.map((e) =>
      e.id === extId ? { ...e, isInstalled: true, isEnabled: true } : e
    );
    setExtensions(updated);
    saveExtensions(updated);
    appendLog('success', 'Extension installed successfully.');
  };

  // Extension action executor
  const handleFormatDocument = () => {
    const res = formatCodeWithExtensions(activeFile.content, activeFile.language, extensions, settings.tabSize);
    if (res.changed) {
      handleCodeChange(res.formatted);
      appendLog('success', `✨ Formatted "${activeFile.name}" with ${res.formatterName}.`);
    } else {
      appendLog('system', `Document "${activeFile.name}" is already formatted (${res.formatterName}).`);
    }
  };

  const handleGenerateDocstring = () => {
    if (activeFile.language !== 'python') {
      appendLog('error', 'Python Docstring Generator requires a Python (.py) file.');
      return;
    }
    const lines = activeFile.content.split('\n');
    const currentLineIndex = Math.max(0, cursorPos.line - 1);
    const targetLine = lines[currentLineIndex] || lines.find((l) => l.trim().startsWith('def ')) || 'def example():';
    const docstring = generatePythonDocstring(targetLine);
    handleInsertSnippet('\n' + docstring + '\n');
    appendLog('success', 'Generated Python PEP 257 docstring.');
  };

  const handleSelectTodo = (fileId: string, line: number) => {
    setActiveTabId(fileId);
    if (editorRef.current) {
      editorRef.current.revealLineInCenter(line);
      editorRef.current.setPosition({ lineNumber: line, column: 1 });
      editorRef.current.focus();
    }
  };

  const handleLaunchExtensionAction = (extId: string) => {
    switch (extId) {
      case 'ext_python_black':
      case 'ext_prettier':
        handleFormatDocument();
        break;
      case 'ext_todo_highlight':
        setIsTodoTreeOpen(true);
        break;
      case 'ext_regex_tester':
        setIsRegexTesterOpen(true);
        break;
      case 'ext_json_converter':
        setIsJsonConverterOpen(true);
        break;
      case 'ext_color_preview':
        setIsColorPaletteOpen(true);
        break;
      case 'ext_sql_studio':
        setIsSidebarOpen(true);
        setSidebarTab('sql');
        break;
      case 'ext_leetcode_runner':
        setIsSidebarOpen(true);
        setSidebarTab('challenges');
        break;
      case 'ext_gitlens':
        setIsSidebarOpen(true);
        setSidebarTab('git');
        break;
      case 'ext_markdown_aio':
        setActiveBottomTab('markdown');
        setIsTerminalMinimized(false);
        break;
      case 'ext_live_server':
        setActiveBottomTab('preview');
        setIsTerminalMinimized(false);
        break;
      case 'ext_python_docstring':
        handleGenerateDocstring();
        break;
      case 'ext_dracula_theme':
        handleUpdateSettings({ theme: 'dracula' });
        appendLog('success', 'Applied Dracula Pro Theme.');
        break;
      case 'ext_one_dark_theme':
        handleUpdateSettings({ theme: 'one-dark' });
        appendLog('success', 'Applied One Dark Pro Theme.');
        break;
      case 'ext_cyberpunk_theme':
        handleUpdateSettings({ theme: 'cyberpunk' });
        appendLog('success', 'Applied Cyberpunk 2077 Theme.');
        break;
      case 'ext_monokai_theme':
        handleUpdateSettings({ theme: 'monokai' });
        appendLog('success', 'Applied Monokai Pro Theme.');
        break;
      case 'ext_vim_mode':
        handleUpdateSettings({ vimMode: !settings.vimMode });
        appendLog('success', `Vim Mode ${!settings.vimMode ? 'Enabled' : 'Disabled'}.`);
        break;
      case 'ext_mechanical_keyboard':
        handleUpdateSettings({ soundEffects: !settings.soundEffects });
        playKeyClick(settings.soundType || 'cherry-blue');
        appendLog('success', `Mechanical Switch Audio ${!settings.soundEffects ? 'Enabled' : 'Disabled'}.`);
        break;
      case 'ext_bracket_colorizer':
        appendLog('success', 'Bracket Pair Colorizer Pro active.');
        break;
      default:
        appendLog('system', `Extension action executed.`);
    }
  };

  const handleReplaceInFiles = (updates: { id: string; content: string }[]) => {
    const updateMap = new Map(updates.map((u) => [u.id, u.content]));
    const newFiles = files.map((f) => {
      if (updateMap.has(f.id)) {
        const updated = { ...f, content: updateMap.get(f.id)!, isModified: true };
        dbSaveFile(updated);
        return updated;
      }
      return f;
    });
    setFiles(newFiles);
    appendLog('success', `Replaced occurrences across ${updates.length} file(s).`);
  };

  const handleLoadChallengeToEditor = (challenge: ChallengeProblem) => {
    const existing = files.find((f) => f.name === `${challenge.id}.py`);
    if (existing) {
      setActiveTabId(existing.id);
    } else {
      const newFile: FileItem = {
        id: 'file_' + Date.now(),
        name: `${challenge.id}.py`,
        language: 'python',
        content: `# LeetCode Challenge: ${challenge.title}\n# Difficulty: ${challenge.difficulty}\n\n${challenge.starterCode}`,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      setFiles((prev) => [...prev, newFile]);
      setActiveTabId(newFile.id);
      dbSaveFile(newFile);
    }
    appendLog('success', `Loaded problem "${challenge.title}" into editor.`);
  };

  useEffect(() => {
    const onLoadChallenge = (e: Event) => {
      const challenge = (e as CustomEvent<ChallengeProblem>).detail;
      if (challenge && challenge.id) {
        handleLoadChallengeToEditor(challenge);
      }
    };
    window.addEventListener('nbonline-load-challenge', onLoadChallenge);
    return () => window.removeEventListener('nbonline-load-challenge', onLoadChallenge);
  });

  const handleInsertSnippet = (snippet: string) => {
    if (editorRef.current) {
      const editor = editorRef.current;
      const position = editor.getPosition();
      editor.executeEdits('insert-snippet', [
        {
          range: {
            startLineNumber: position.lineNumber,
            startColumn: position.column,
            endLineNumber: position.lineNumber,
            endColumn: position.column,
          },
          text: snippet,
          forceMoveMarkers: true,
        },
      ]);
      editor.focus();
    } else {
      handleCodeChange(activeFile.content + '\n' + snippet);
    }
  };

  // Run Active Code in Editor
  const handleRunCode = async () => {
    if (isRunning) return;
    setIsRunning(true);
    setIsTerminalMinimized(false);
    setAutoMinimizeCountdown(null);
    setActiveBottomTab('terminal');

    appendLog('cmd', `▶ Running "${activeFile.name}" [${activeFile.language}]...`);

    try {
      if (activeFile.language === 'python') {
        await runPythonCode({
          code: activeFile.content,
          fileName: activeFile.name,
          files: files,
          onStdout: (text) => appendLog('stdout', text),
          onStderr: (text) => appendLog('stderr', text),
          onShowPlot: (plotDataUrl) => {
            setActivePlot({
              id: Date.now().toString(),
              src: plotDataUrl,
              title: 'Matplotlib Visualization',
              timestamp: new Date().toLocaleTimeString(),
            });
            appendLog('success', `📊 Generated Matplotlib visualization.`);
          },
          onGuiUpdate: (win) => {
            setGuiWindow(win);
            appendLog('success', `🖼️ Opened Tkinter GUI window "${win.title || 'Tkinter App'}".`);
          },
          onRequestInput: async (promptText: string) => {
            return new Promise<string>((resolve) => {
              setPendingInputRequest({ promptText, resolve });
            });
          },
        });
        appendLog('success', `✔ Execution of "${activeFile.name}" finished successfully.`);
      } else if (activeFile.language === 'javascript' || activeFile.language === 'typescript') {
        await runJavaScriptCode({
          code: activeFile.content,
          onStdout: (t) => appendLog('stdout', t),
          onStderr: (e) => appendLog('stderr', e),
        });
        appendLog('success', `✔ JavaScript execution finished.`);
      } else if (activeFile.language === 'sql') {
        const results = await executeSqlQuery(activeFile.content);
        results.forEach((r, idx) => {
          appendLog('success', `✔ Query ${idx + 1} finished in ${r.executionTimeMs}ms (${r.values.length} rows, ${r.rowsAffected || 0} modified):`);
          const tableStr = formatSqlTable(r, 'box');
          appendLog('stdout', tableStr);
        });
      } else if (activeFile.language === 'markdown') {
        setActiveBottomTab('markdown');
        appendLog('markdown', activeFile.content);
      } else if (activeFile.language === 'html' || activeFile.name.toLowerCase().endsWith('.html')) {
        setSelectedPreviewHtmlFileId(activeFile.id);
        setActiveBottomTab('preview');
        setIsTerminalMinimized(false);
        appendLog('success', `Loaded "${activeFile.name}" into live web preview.`);
      } else {
        appendLog('stdout', activeFile.content);
      }
    } catch (err: any) {
      appendLog('error', err.message || String(err));
    } finally {
      setIsRunning(false);
      handleFinishExecution();
    }
  };

  const handleTerminalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!terminalInputText.trim() && !pendingInputRequest) return;

    if (pendingInputRequest) {
      const val = terminalInputText;
      appendLog('input-response', val);
      setTerminalInputText('');
      const resolve = pendingInputRequest.resolve;
      setPendingInputRequest(null);
      resolve(val);
      return;
    }

    const cmd = terminalInputText.trim();
    setTerminalInputText('');
    setCommandHistory((prev) => [...prev, cmd]);
    setHistoryIndex(-1);

    await dbSaveTerminalCommand(cmd);

    await processShellCommand(cmd, {
      files,
      folders,
      setFiles,
      setFolders,
      activeFileId: activeTabId,
      setActiveFileId: (id) => setActiveTabId(id),
      appendLog,
      clearLogs: () => setTerminalLogs([]),
      setTheme: (t) => handleUpdateSettings({ theme: t }),
      onRequestInput: async (promptText) => {
        return new Promise<string>((res) => {
          setPendingInputRequest({ promptText, resolve: res });
        });
      },
      isReplMode,
      setIsReplMode,
      currentDir,
      setCurrentDir,
      setActiveBottomTab,
    });
  };

  const handleTerminalKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (commandHistory.length === 0) return;
      const nextIdx = historyIndex === -1 ? commandHistory.length - 1 : Math.max(0, historyIndex - 1);
      setHistoryIndex(nextIdx);
      setTerminalInputText(commandHistory[nextIdx]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex === -1) return;
      const nextIdx = historyIndex + 1;
      if (nextIdx >= commandHistory.length) {
        setHistoryIndex(-1);
        setTerminalInputText('');
      } else {
        setHistoryIndex(nextIdx);
        setTerminalInputText(commandHistory[nextIdx]);
      }
    }
  };

  const handleEditorMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;
    defineCustomMonacoThemes(monaco);

    // Format Document command in Monaco
    editor.addAction({
      id: 'custom-format-document',
      label: 'Format Document (Black / Prettier)',
      keybindings: [monaco.KeyMod.Shift | monaco.KeyMod.Alt | monaco.KeyCode.KeyF],
      run: () => {
        handleFormatDocument();
      },
    });

    // Run Linter action
    editor.addAction({
      id: 'custom-run-linter',
      label: 'Run ESLint & Python Flake8 Quality Check',
      run: () => {
        const diags = runRealtimeLint(activeFile.content, activeFile.language);
        setDiagnostics(diags);
        setActiveBottomTab('problems');
        setIsTerminalMinimized(false);
        appendLog('success', `🔍 Executed ESLint & Flake8 analysis: ${diags.length} issues found.`);
      },
    });

    // Fix All Linter Issues action
    editor.addAction({
      id: 'custom-fix-linter',
      label: 'Fix All Fixable ESLint & Flake8 Issues',
      run: () => {
        handleFixAllDiagnostics();
      },
    });

    // Export Code as PDF / PNG Image action
    editor.addAction({
      id: 'custom-export-code',
      label: 'Export Code as Formatted PDF / PNG Image',
      keybindings: [monaco.KeyMod.CtrlCmd | monaco.KeyMod.Shift | monaco.KeyCode.KeyE],
      run: () => {
        setIsExportModalOpen(true);
      },
    });

    // Save command
    editor.addAction({
      id: 'custom-save-document',
      label: 'Save Document',
      keybindings: [monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS],
      run: () => {
        if (settings.formatOnSave) {
          handleFormatDocument();
        }
        dbSaveFile(activeFile);
        appendLog('success', `Saved "${activeFile.name}".`);
      },
    });

    editor.onDidChangeCursorPosition((e) => {
      const model = editor.getModel();
      setCursorPos({
        line: e.position.lineNumber,
        col: e.position.column,
        chars: model ? model.getValueLength() : 0,
      });
    });
  };

  const getFileIcon = (lang?: SupportedLanguage) => {
    switch (lang) {
      case 'python':
        return 'code';
      case 'javascript':
      case 'typescript':
        return 'javascript';
      case 'html':
        return 'html';
      case 'css':
        return 'css';
      case 'json':
        return 'data_object';
      case 'markdown':
        return 'article';
      case 'sql':
        return 'database';
      case 'cpp':
        return 'terminal';
      case 'rust':
        return 'shield';
      default:
        return 'draft';
    }
  };

  const paletteActions: CommandPaletteAction[] = [
    {
      id: 'run-code',
      title: 'Run Active File',
      category: 'Run',
      icon: 'play_arrow',
      shortcut: 'F5 / Ctrl+Enter',
      action: handleRunCode,
    },
    {
      id: 'format-document',
      title: 'Format Document (Black / Prettier)',
      category: 'Editor',
      icon: 'format_align_left',
      shortcut: 'Shift+Alt+F',
      action: handleFormatDocument,
    },
    {
      id: 'export-code-image',
      title: 'Export Code as Formatted PDF / PNG Image',
      category: 'File',
      icon: 'image',
      shortcut: 'Ctrl+Shift+E',
      action: () => setIsExportModalOpen(true),
    },
    {
      id: 'open-todo-tree',
      title: 'Open Todo Tree & Task Inspector',
      category: 'Extensions',
      icon: 'checklist',
      action: () => setIsTodoTreeOpen(true),
    },
    {
      id: 'open-regex-tester',
      title: 'Open Regex Tester & Evaluator',
      category: 'Extensions',
      icon: 'code',
      action: () => setIsRegexTesterOpen(true),
    },
    {
      id: 'open-json-converter',
      title: 'Convert JSON to TypeScript / Python Dataclass',
      category: 'Extensions',
      icon: 'transform',
      action: () => setIsJsonConverterOpen(true),
    },
    {
      id: 'open-color-palette',
      title: 'Open CSS Color Swatch & Palette Picker',
      category: 'Extensions',
      icon: 'palette',
      action: () => setIsColorPaletteOpen(true),
    },
    {
      id: 'generate-docstring',
      title: 'Generate Python Docstring (PEP 257)',
      category: 'Extensions',
      icon: 'auto_fix_high',
      action: handleGenerateDocstring,
    },
    {
      id: 'open-settings-tab',
      title: 'Open Settings Sidebar',
      category: 'Preferences',
      icon: 'settings',
      action: () => {
        setIsSidebarOpen(true);
        setSidebarTab('settings');
      },
    },
    {
      id: 'open-sql-studio',
      title: 'Open SQL Studio & Tables',
      category: 'View',
      icon: 'database',
      action: () => {
        setIsSidebarOpen(true);
        setSidebarTab('sql');
      },
    },
    {
      id: 'open-extensions',
      title: 'Open Extensions Marketplace',
      category: 'View',
      icon: 'extension',
      action: () => {
        setIsSidebarOpen(true);
        setSidebarTab('extensions');
      },
    },
    {
      id: 'open-challenges',
      title: 'Open LeetCode Challenges',
      category: 'View',
      icon: 'sports_esports',
      action: () => {
        setIsSidebarOpen(true);
        setSidebarTab('challenges');
      },
    },
    {
      id: 'open-markdown-preview',
      title: 'Markdown: Open Realtime Markdown Preview',
      category: 'View',
      icon: 'article',
      shortcut: 'Ctrl+Shift+M',
      action: () => {
        setActiveBottomTab('markdown');
        setIsTerminalMinimized(false);
      },
    },
    {
      id: 'open-web-preview',
      title: 'Web: Open Live HTML Preview & Inspector',
      category: 'View',
      icon: 'public',
      shortcut: 'Ctrl+Shift+V',
      action: () => {
        setActiveBottomTab('preview');
        setIsTerminalMinimized(false);
      },
    },
    {
      id: 'reload-web-preview',
      title: 'Web: Reload HTML Preview Frame',
      category: 'View',
      icon: 'refresh',
      action: () => {
        setActiveBottomTab('preview');
        setIsTerminalMinimized(false);
      },
    },
    {
      id: 'open-scratchpad',
      title: 'Open Scratchpad & Code Snippets',
      category: 'View',
      icon: 'edit_note',
      action: () => {
        setIsSidebarOpen(true);
        setSidebarTab('scratchpad');
      },
    },
    {
      id: 'export-zip',
      title: 'Export Workspace as ZIP',
      category: 'File',
      icon: 'folder_zip',
      action: () => {
        handleExportWorkspaceZip();
      },
    },
    {
      id: 'open-os-desktop',
      title: 'Open NBonline OS Desktop & Linux VM (/desktop)',
      category: 'Navigation',
      icon: 'desktop_windows',
      action: () => onNavigate('desktop', 'morph'),
    },
    {
      id: 'open-files-manager',
      title: 'Open Universal Files Manager (/files)',
      category: 'Navigation',
      icon: 'folder',
      action: () => onNavigate('files', 'morph'),
    },
    {
      id: 'open-notebook-3',
      title: 'Open Notebook 3.0 (Pyodide WASM & CodeMirror)',
      category: 'Navigation',
      icon: 'auto_stories',
      action: () => onNavigate('notebook', 'morph'),
    },
    {
      id: 'open-version-hub',
      title: 'Open Version Hub & Multi-Launcher',
      category: 'Navigation',
      icon: 'apps',
      action: () => onNavigate('hub', 'morph'),
    },
    {
      id: 'view-dmca',
      title: 'View DMCA Notice & Copyright Policy',
      category: 'Legal',
      icon: 'gavel',
      action: () => setLegalModalTab('dmca'),
    },
    {
      id: 'view-tos',
      title: 'View Terms of Service (/termsofservice)',
      category: 'Legal',
      icon: 'description',
      action: () => onNavigate('terms', 'morph'),
    },
    {
      id: 'view-privacy',
      title: 'View Privacy Policy (/privacy-policy)',
      category: 'Legal',
      icon: 'policy',
      action: () => onNavigate('privacy', 'morph'),
    },
  ];

  type SidebarTab = 'files' | 'search' | 'git' | 'extensions' | 'sql' | 'challenges' | 'scratchpad' | 'settings';

  const mobileNavItems: {
    id: SidebarTab;
    label: string;
    icon: any;
    title: string;
    subtitle: string;
  }[] = [
    { id: 'files', label: 'Files', icon: Folder, title: 'Workspace Explorer', subtitle: `${files.length} files in workspace` },
    { id: 'search', label: 'Search', icon: Search, title: 'Search in Workspace', subtitle: 'Find & replace text' },
    { id: 'git', label: 'Git', icon: GitCommit, title: 'Source Control (Git)', subtitle: `Branch: ${currentBranch}` },
    { id: 'extensions', label: 'Plugins', icon: Blocks, title: 'Extensions', subtitle: 'Marketplace tools & themes' },
    { id: 'sql', label: 'SQL', icon: Database, title: 'SQL Studio & Workbench', subtitle: 'SQLite WASM database' },
    { id: 'challenges', label: 'LeetCode', icon: Gamepad2, title: 'Algorithm Challenges', subtitle: 'Practice coding challenges' },
    { id: 'scratchpad', label: 'Notes', icon: FileEdit, title: 'Scratchpad & Notes', subtitle: 'Snippets & quick scratchpad' },
    { id: 'settings', label: 'Config', icon: Settings, title: 'Editor Preferences', subtitle: 'Themes, fonts & keymaps' },
  ];

  const getActiveTabMeta = (tab: SidebarTab) => {
    return (
      mobileNavItems.find((item) => item.id === tab) || {
        id: 'files' as SidebarTab,
        label: 'Files',
        icon: Folder,
        title: 'Explorer',
        subtitle: 'Workspace',
      }
    );
  };

  const renderSidebarContent = (isMobile: boolean = false) => {
    switch (sidebarTab) {
      case 'files':
        return (
          <FileExplorer
            files={files}
            folders={folders}
            activeFileId={activeTabId}
            onSelectFile={(id) => {
              setActiveTabId(id);
              if (isMobile) setIsSidebarOpen(false);
            }}
            onCreateFile={handleCreateFile}
            onCreateFolder={handleCreateFolder}
            onRenameFile={handleRenameFile}
            onRenameFolder={handleRenameFolder}
            onDeleteFile={handleDeleteFile}
            onDeleteFolder={handleDeleteFolder}
            onDuplicateFile={handleDuplicateFile}
            onUploadFiles={handleUploadFiles}
            onExportWorkspace={handleExportWorkspaceZip}
            onImportWorkspace={handleImportWorkspace}
            onOpenFilesManager={() => onNavigate('files', 'morph')}
            onOpenNotebook={() => onNavigate('notebook', 'morph')}
            onOpenTerminal={() => onNavigate('terminal', 'morph')}
          />
        );
      case 'search':
        return (
          <SearchPanel
            files={files}
            onSelectFile={(id) => {
              setActiveTabId(id);
              if (isMobile) setIsSidebarOpen(false);
            }}
            onReplaceInFiles={handleReplaceInFiles}
          />
        );
      case 'git':
        return (
          <GitPanel
            files={files}
            currentBranch={currentBranch}
            onBranchChange={(b) => setCurrentBranch(b)}
            onSelectFile={(id) => {
              setActiveTabId(id);
              if (isMobile) setIsSidebarOpen(false);
            }}
            onShowDiff={(f) => {
              setDiffFile(f);
              if (isMobile) setIsSidebarOpen(false);
            }}
          />
        );
      case 'extensions':
        return (
          <ExtensionsPanel
            extensions={extensions}
            onToggleExtension={handleToggleExtension}
            onInstallExtension={handleInstallExtension}
            onLaunchExtensionAction={handleLaunchExtensionAction}
          />
        );
      case 'sql':
        return <SqlStudioPanel />;
      case 'challenges':
        return (
          <ChallengePanel
            onLoadProblemToEditor={(prob) => {
              handleLoadChallengeToEditor(prob);
              if (isMobile) setIsSidebarOpen(false);
            }}
          />
        );
      case 'scratchpad':
        return (
          <ScratchpadPanel
            onInsertSnippetToEditor={(snip) => {
              handleInsertSnippet(snip);
              if (isMobile) setIsSidebarOpen(false);
            }}
          />
        );
      case 'settings':
        return (
          <SettingsPanel
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            onOpenLegal={(tab) => setLegalModalTab(tab || 'terms')}
            onExportAllZip={handleExportWorkspaceZip}
            isExpanded={isSettingsExpanded}
            onToggleExpand={() => setIsSettingsExpanded(!isSettingsExpanded)}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className={`flex flex-col ${embedded ? 'h-full w-full' : 'h-screen w-screen'} bg-[#181818] text-[#cccccc] font-sans select-none overflow-hidden`}>
      {/* Top Application Bar */}
      <header className="h-9 bg-[#1e1e1e] border-b border-[#2b2b2b] flex items-center justify-between px-3 shrink-0 text-xs select-none">
        {/* Left branding & menu */}
        <div className="flex items-center gap-3">
          <div
            onClick={() => onNavigate('landing')}
            className="flex items-center gap-1.5 cursor-pointer font-bold tracking-tight text-white hover:opacity-90 transition-opacity"
          >
            <NBLogo size="xs" showText={true} />
          </div>

          <div className="h-3.5 w-px bg-[#333333]" />

          {/* Quick Action Menus */}
          <div className="flex items-center gap-1 text-[11px] text-[#a0a0a0]">
            <button
              onClick={() => handleCreateFile('script.py')}
              className="px-2 py-0.5 rounded hover:bg-[#2e2e2e] hover:text-white cursor-pointer transition-colors"
            >
              New File
            </button>
            <button
              onClick={() => setIsCommandPaletteOpen(true)}
              className="px-2 py-0.5 rounded hover:bg-[#2e2e2e] hover:text-white cursor-pointer transition-colors"
            >
              Command Palette
            </button>
            <button
              onClick={() => {
                setIsSidebarOpen(true);
                setSidebarTab('extensions');
              }}
              className="px-2 py-0.5 rounded hover:bg-[#2e2e2e] hover:text-white cursor-pointer transition-colors"
            >
              Extensions
            </button>
            <button
              onClick={() => setLegalModalTab('terms')}
              className="px-2 py-0.5 rounded hover:bg-[#2e2e2e] hover:text-white cursor-pointer transition-colors"
            >
              Legal & DMCA
            </button>
          </div>
        </div>

        {/* Center Quick Search Button */}
        <button
          onClick={() => setIsCommandPaletteOpen(true)}
          className="px-3 py-1 bg-[#252526] hover:bg-[#2d2d2d] border border-[#3c3c3c] rounded text-[11px] text-[#888888] hover:text-white flex items-center gap-2 cursor-pointer transition-all shadow-xs"
        >
          <Search className="w-3.5 h-3.5" />
          <span>Search files, commands (Ctrl+P)...</span>
          <kbd className="px-1 py-0.2 bg-[#1e1e1e] border border-[#444444] rounded text-[9px] font-mono">
            ⌘P
          </kbd>
        </button>

        {/* Right Action Buttons */}
        <div className="flex items-center gap-2">
          {/* NBonline OS Desktop Switcher */}
          {!embedded && (
            <button
              onClick={() => onNavigate('desktop', 'morph')}
              className="px-2.5 py-1 rounded bg-[#a855f7]/20 hover:bg-[#a855f7]/30 border border-[#a855f7]/40 text-[#d8b4fe] font-medium text-[11px] flex items-center gap-1.5 cursor-pointer transition-all shadow-xs"
              title="Switch to NBonline OS Desktop Mode (Real Linux Kernel VM & Floating Windows)"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">OS Desktop</span>
            </button>
          )}

          {/* Universal Files Manager Switcher */}
          <button
            onClick={() => onNavigate('files', 'morph')}
            className="px-2.5 py-1 rounded bg-[#00e676]/15 hover:bg-[#00e676]/25 border border-[#00e676]/30 text-[#00e676] font-medium text-[11px] flex items-center gap-1.5 cursor-pointer transition-all"
            title="Open Universal Files Manager (/files)"
          >
            <HardDrive className="w-3.5 h-3.5" />
            <span>Files</span>
          </button>

          {/* Export Code as PNG/PDF Button */}
          <button
            onClick={() => setIsExportModalOpen(true)}
            className="px-2.5 py-1 rounded bg-[#38bdf8]/15 hover:bg-[#38bdf8]/25 border border-[#38bdf8]/30 text-[#38bdf8] font-medium text-[11px] flex items-center gap-1.5 cursor-pointer transition-all"
            title="Export code snippet as high-quality PDF or PNG image (Ctrl+Shift+E)"
          >
            <FileImage className="w-3.5 h-3.5" />
            <span>Export Code</span>
          </button>

          {/* Notebook 3.0 Switcher */}
          <button
            onClick={() => onNavigate('notebook', 'morph')}
            className="px-2.5 py-1 rounded bg-[#adc6ff]/15 hover:bg-[#adc6ff]/25 border border-[#adc6ff]/30 text-[#adc6ff] font-medium text-[11px] flex items-center gap-1.5 cursor-pointer transition-all"
            title="Open Notebook 3.0 (/notebook)"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Notebook 3.0</span>
          </button>

          {/* Run Code Button */}
          <button
            onClick={handleRunCode}
            disabled={isRunning}
            className={`px-3 py-1 rounded text-white font-medium flex items-center gap-1.5 cursor-pointer shadow-xs transition-all ${
              isRunning
                ? 'bg-[#ca8a04] cursor-not-allowed'
                : 'bg-[#0e639c] hover:bg-[#1177bb] active:scale-98'
            }`}
            title="Run active script (F5)"
          >
            {isRunning ? (
              <Hourglass className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Play className="w-3.5 h-3.5 fill-current" />
            )}
            <span>{isRunning ? 'Running...' : 'Run'}</span>
          </button>

          <button
            onClick={() => onNavigate('changelog')}
            className="px-2 py-1 text-[11px] font-semibold text-indigo-300 hover:text-indigo-200 bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/30 rounded transition-colors flex items-center gap-1 cursor-pointer"
            title="View What's New in v5.11"
          >
            <Sparkles className="w-3 h-3 text-indigo-400" />
            <span className="hidden sm:inline">v5.11</span>
          </button>

          <button
            onClick={() => onNavigate('landing')}
            className="p-1 text-[#858585] hover:text-white rounded hover:bg-[#2e2e2e] transition-colors"
            title="Exit to Home"
          >
            <Home className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main IDE Body */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Left Activity Bar (Desktop Only) */}
        <div className="hidden md:flex w-12 bg-[#181818] border-r border-[#2b2b2b] flex-col items-center py-2 gap-1.5 shrink-0 z-20 select-none">
          <button
            onClick={() => {
              if (isSidebarOpen && sidebarTab === 'files') {
                setIsSidebarOpen(false);
              } else {
                setIsSidebarOpen(true);
                setSidebarTab('files');
              }
            }}
            className={`p-2 rounded transition-colors cursor-pointer ${
              isSidebarOpen && sidebarTab === 'files'
                ? 'bg-[#252526] text-white border-l-2 border-[#007acc]'
                : 'text-[#858585] hover:text-white'
            }`}
            title="Explorer (Files)"
          >
            <Folder className="w-5 h-5" />
          </button>

          {/* Direct Universal Files Link */}
          <button
            onClick={() => onNavigate('files', 'morph')}
            className="p-2 rounded text-[#858585] hover:text-[#00e676] hover:bg-[#252526] transition-colors cursor-pointer"
            title="Open Universal Directory (/files)"
          >
            <HardDrive className="w-5 h-5" />
          </button>

          <button
            onClick={() => {
              if (isSidebarOpen && sidebarTab === 'search') {
                setIsSidebarOpen(false);
              } else {
                setIsSidebarOpen(true);
                setSidebarTab('search');
              }
            }}
            className={`p-2 rounded transition-colors cursor-pointer ${
              isSidebarOpen && sidebarTab === 'search'
                ? 'bg-[#252526] text-white border-l-2 border-[#007acc]'
                : 'text-[#858585] hover:text-white'
            }`}
            title="Search Workspace"
          >
            <Search className="w-5 h-5" />
          </button>

          <button
            onClick={() => {
              if (isSidebarOpen && sidebarTab === 'git') {
                setIsSidebarOpen(false);
              } else {
                setIsSidebarOpen(true);
                setSidebarTab('git');
              }
            }}
            className={`p-2 rounded transition-colors cursor-pointer ${
              isSidebarOpen && sidebarTab === 'git'
                ? 'bg-[#252526] text-white border-l-2 border-[#007acc]'
                : 'text-[#858585] hover:text-white'
            }`}
            title="Source Control (Git)"
          >
            <GitCommit className="w-5 h-5" />
          </button>

          <button
            onClick={() => {
              if (isSidebarOpen && sidebarTab === 'extensions') {
                setIsSidebarOpen(false);
              } else {
                setIsSidebarOpen(true);
                setSidebarTab('extensions');
              }
            }}
            className={`p-2 rounded transition-colors cursor-pointer ${
              isSidebarOpen && sidebarTab === 'extensions'
                ? 'bg-[#252526] text-white border-l-2 border-[#007acc]'
                : 'text-[#858585] hover:text-white'
            }`}
            title="Extensions Marketplace"
          >
            <Blocks className="w-5 h-5" />
          </button>

          <button
            onClick={() => {
              if (isSidebarOpen && sidebarTab === 'sql') {
                setIsSidebarOpen(false);
              } else {
                setIsSidebarOpen(true);
                setSidebarTab('sql');
              }
            }}
            className={`p-2 rounded transition-colors cursor-pointer ${
              isSidebarOpen && sidebarTab === 'sql'
                ? 'bg-[#252526] text-white border-l-2 border-[#007acc]'
                : 'text-[#858585] hover:text-white'
            }`}
            title="SQL Studio & SQLite Workbench"
          >
            <Database className="w-5 h-5" />
          </button>

          <button
            onClick={() => {
              if (isSidebarOpen && sidebarTab === 'challenges') {
                setIsSidebarOpen(false);
              } else {
                setIsSidebarOpen(true);
                setSidebarTab('challenges');
              }
            }}
            className={`p-2 rounded transition-colors cursor-pointer ${
              isSidebarOpen && sidebarTab === 'challenges'
                ? 'bg-[#252526] text-white border-l-2 border-[#007acc]'
                : 'text-[#858585] hover:text-white'
            }`}
            title="LeetCode & Algorithm Challenges"
          >
            <Gamepad2 className="w-5 h-5" />
          </button>

          <button
            onClick={() => {
              if (isSidebarOpen && sidebarTab === 'scratchpad') {
                setIsSidebarOpen(false);
              } else {
                setIsSidebarOpen(true);
                setSidebarTab('scratchpad');
              }
            }}
            className={`p-2 rounded transition-colors cursor-pointer ${
              isSidebarOpen && sidebarTab === 'scratchpad'
                ? 'bg-[#252526] text-white border-l-2 border-[#007acc]'
                : 'text-[#858585] hover:text-white'
            }`}
            title="Scratchpad & Code Snippets"
          >
            <FileEdit className="w-5 h-5" />
          </button>

          {/* Bottom section of Activity Bar */}
          <div className="mt-auto flex flex-col gap-1.5">
            <button
              onClick={() => setIsDocsOpen(true)}
              className="p-2 text-[#858585] hover:text-white transition-colors cursor-pointer"
              title="Documentation"
            >
              <BookOpen className="w-5 h-5" />
            </button>

            <button
              onClick={() => setLegalModalTab('terms')}
              className="p-2 text-[#858585] hover:text-white transition-colors cursor-pointer"
              title="Legal, Terms, DMCA & Licenses"
            >
              <Scale className="w-5 h-5" />
            </button>

            <button
              onClick={() => {
                if (isSidebarOpen && sidebarTab === 'settings') {
                  setIsSidebarOpen(false);
                } else {
                  setIsSidebarOpen(true);
                  setSidebarTab('settings');
                }
              }}
              className={`p-2 rounded transition-colors cursor-pointer ${
                isSidebarOpen && sidebarTab === 'settings'
                  ? 'bg-[#252526] text-white border-l-2 border-[#007acc]'
                  : 'text-[#858585] hover:text-white'
              }`}
              title="Settings Sidebar (Expands)"
            >
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Mobile Bottom Mini Icons Bar */}
        <nav
          id="monaco-mobile-bottom-bar"
          aria-label="Mobile Navigation Bar"
          className="flex md:hidden fixed bottom-0 left-0 right-0 h-14 bg-[#141414]/98 backdrop-blur-xl border-t border-[#2a2a2a] items-center justify-around px-1 z-40 select-none shadow-[0_-4px_24px_rgba(0,0,0,0.6)]"
        >
          {mobileNavItems.map((item) => {
            const IconComp = item.icon;
            const isActive = isSidebarOpen && sidebarTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  if (isSidebarOpen && sidebarTab === item.id) {
                    setIsSidebarOpen(false);
                  } else {
                    setSidebarTab(item.id);
                    setIsSidebarOpen(true);
                  }
                }}
                className={`relative flex flex-col items-center justify-center py-1 px-1.5 min-w-[38px] rounded-xl transition-all cursor-pointer active:scale-90 ${
                  isActive
                    ? 'text-[#38bdf8] bg-white/[0.08]'
                    : 'text-zinc-400 hover:text-white'
                }`}
                title={item.title}
              >
                {isActive && (
                  <span className="absolute -top-1 w-5 h-0.5 rounded-full bg-[#38bdf8] shadow-[0_0_8px_#38bdf8]" />
                )}
                <IconComp className="w-4 h-4" />
                <span className="text-[9px] font-medium tracking-tight mt-0.5 leading-none">
                  {item.label}
                </span>
              </button>
            );
          })}

          {/* More Actions button */}
          <button
            onClick={() => setIsMobileMoreOpen(true)}
            className={`relative flex flex-col items-center justify-center py-1 px-1.5 min-w-[38px] rounded-xl transition-all cursor-pointer active:scale-90 ${
              isMobileMoreOpen ? 'text-[#00e676] bg-white/[0.08]' : 'text-zinc-400 hover:text-white'
            }`}
            title="More Utilities & Hub"
          >
            <Menu className="w-4 h-4" />
            <span className="text-[9px] font-medium tracking-tight mt-0.5 leading-none">More</span>
          </button>
        </nav>

        {/* Desktop Collapsible / Expandable Sidebar Drawer Panel */}
        {isSidebarOpen && (
          <aside
            style={{
              width:
                sidebarTab === 'settings' && isSettingsExpanded
                  ? '560px'
                  : sidebarTab === 'sql' || sidebarTab === 'extensions'
                  ? '340px'
                  : '280px',
            }}
            className="hidden md:flex bg-[#181818] border-r border-[#2b2b2b] flex-col shrink-0 transition-all duration-150 relative z-30"
          >
            {renderSidebarContent(false)}
          </aside>
        )}

        {/* Mobile Full Screen Menu Overlay (Opens when tapping any mini icon on mobile) */}
        {isSidebarOpen && (
          <div
            id="mobile-fullscreen-menu"
            className="flex md:hidden fixed inset-0 z-50 bg-[#141414] flex-col w-full h-full animate-in fade-in slide-in-from-bottom-3 duration-200"
          >
            {/* Mobile Full Screen Header */}
            <div className="h-14 bg-[#1a1a1a] border-b border-[#2d2d2d] px-3.5 flex items-center justify-between shrink-0 select-none shadow-md">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-[#007acc]/20 text-[#38bdf8] border border-[#007acc]/35 flex items-center justify-center shrink-0 shadow-xs">
                  {(() => {
                    const MetaIcon = getActiveTabMeta(sidebarTab).icon;
                    return <MetaIcon className="w-4 h-4" />;
                  })()}
                </div>
                <div className="min-w-0">
                  <h2 className="text-xs font-bold text-white tracking-wide uppercase truncate">
                    {getActiveTabMeta(sidebarTab).title}
                  </h2>
                  <p className="text-[10px] text-zinc-400 truncate">
                    {getActiveTabMeta(sidebarTab).subtitle}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => setIsSidebarOpen(false)}
                  className="px-2.5 py-1.5 rounded-lg bg-[#007acc] hover:bg-[#006bb3] active:scale-95 text-white text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
                >
                  <Code2 className="w-3.5 h-3.5" />
                  <span>Back to Code</span>
                </button>
                <button
                  onClick={() => setIsSidebarOpen(false)}
                  className="p-1.5 rounded-lg bg-[#272727] hover:bg-[#333333] text-zinc-300 hover:text-white transition-colors cursor-pointer"
                  title="Close Menu"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Mobile Tab Quick-Switcher Strip */}
            <div className="h-10 bg-[#161616] border-b border-[#262626] px-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
              {mobileNavItems.map((item) => {
                const IconComp = item.icon;
                const isActive = sidebarTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setSidebarTab(item.id)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium shrink-0 flex items-center gap-1.5 transition-all cursor-pointer ${
                      isActive
                        ? 'bg-[#252526] text-[#38bdf8] border border-[#007acc]/50 shadow-xs'
                        : 'text-zinc-400 hover:text-white hover:bg-white/[0.04]'
                    }`}
                  >
                    <IconComp className="w-3.5 h-3.5" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Full Screen Menu Content Body */}
            <div className="flex-1 overflow-y-auto flex flex-col min-h-0 bg-[#181818]">
              {renderSidebarContent(true)}
            </div>
          </div>
        )}

        {/* Center & Lower Pane */}
        <div className="flex-1 flex flex-col min-w-0 bg-[#1e1e1e] pb-14 md:pb-0">
          {/* File Tabs Bar */}
          <div className="h-8 bg-[#2d2d2d] border-b border-[#2b2b2b] flex items-center overflow-x-auto no-scrollbar shrink-0">
            {files.map((file) => (
              <div
                key={file.id}
                onClick={() => setActiveTabId(file.id)}
                className={`h-full px-3 font-mono text-[12px] flex items-center gap-2 shrink-0 cursor-pointer transition-colors ${
                  activeTabId === file.id
                    ? 'bg-[#1e1e1e] text-white border-t-2 border-t-[#007acc] font-semibold'
                    : 'text-[#969696] hover:bg-[#2a2d2e] hover:text-[#cccccc]'
                }`}
              >
                <FileTypeIcon language={file.language} className="w-3.5 h-3.5" />
                <span>{file.name}</span>
                {files.length > 1 && (
                  <span
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteFile(file.id);
                    }}
                    className="p-0.5 rounded hover:bg-[#333333] hover:text-[#f14c4c] transition-colors"
                  >
                    <X className="w-3 h-3" />
                  </span>
                )}
              </div>
            ))}

            <div className="ml-auto pr-2 flex items-center gap-2">
              {isCurrentActiveMarkdown && (
                <button
                  onClick={() => {
                    setActiveBottomTab('markdown');
                    setIsTerminalMinimized(false);
                  }}
                  className="px-2 py-0.5 rounded bg-purple-500/15 hover:bg-purple-500/25 border border-purple-500/30 text-purple-300 hover:text-white transition-colors cursor-pointer text-[11px] font-mono flex items-center gap-1.5"
                  title="Open live Markdown preview for active file (Ctrl+Shift+M)"
                >
                  <FileText className="w-3.5 h-3.5 text-purple-400" />
                  <span>Preview Markdown</span>
                </button>
              )}
              <button
                onClick={() => setIsExportModalOpen(true)}
                className="px-2 py-0.5 rounded text-[#888888] hover:text-white hover:bg-[#383838] transition-colors cursor-pointer text-[11px] font-mono flex items-center gap-1"
                title="Export active code file as high-quality PDF or PNG image (Ctrl+Shift+E)"
              >
                <FileImage className="w-3.5 h-3.5 text-sky-400" />
                <span className="hidden sm:inline">Export PDF/PNG</span>
              </button>
            </div>
          </div>

          {/* Monaco Editor Upper Canvas */}
          <div className="flex-1 relative bg-[#1e1e1e] overflow-hidden">
            <Editor
              height="100%"
              language={
                activeFile.language === 'cpp'
                  ? 'cpp'
                  : activeFile.language === 'python'
                  ? 'python'
                  : activeFile.language === 'javascript'
                  ? 'javascript'
                  : activeFile.language === 'typescript'
                  ? 'typescript'
                  : activeFile.language === 'html'
                  ? 'html'
                  : activeFile.language === 'css'
                  ? 'css'
                  : activeFile.language === 'json'
                  ? 'json'
                  : activeFile.language === 'markdown'
                  ? 'markdown'
                  : activeFile.language === 'sql'
                  ? 'sql'
                  : 'python'
              }
              value={activeFile.content}
              onChange={handleCodeChange}
              onMount={handleEditorMount}
              theme={settings.theme}
              options={{
                fontSize: settings.fontSize,
                tabSize: settings.tabSize,
                wordWrap: settings.wordWrap,
                minimap: { enabled: settings.minimap },
                lineNumbers: settings.lineNumbers,
                smoothScrolling: true,
                cursorBlinking: 'smooth',
                automaticLayout: true,
                padding: { top: 8 },
                fontFamily: settings.fontFamily,
                scrollBeyondLastLine: false,
              }}
            />
          </div>

          {/* Lower Terminal & Web Preview Panel */}
          <div
            className={`border-t border-[#2b2b2b] bg-[#1e1e1e] flex flex-col shrink-0 transition-all duration-300 ${
              isTerminalMinimized ? 'h-8' : 'h-64'
            }`}
          >
            {/* VS Code Bottom Panel Tabs */}
            <div className="h-8 bg-[#252526] border-b border-[#2b2b2b] flex items-center justify-between px-3 shrink-0 text-[11px] font-mono select-none">
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => {
                    setActiveBottomTab('problems');
                    setIsTerminalMinimized(false);
                  }}
                  className={`px-2.5 py-1 rounded flex items-center gap-1.5 transition-colors cursor-pointer ${
                    activeBottomTab === 'problems' && !isTerminalMinimized
                      ? 'bg-[#1e1e1e] text-white font-semibold'
                      : 'text-[#858585] hover:text-white'
                  }`}
                >
                  <ShieldAlert className="w-3.5 h-3.5 text-sky-400" />
                  <span>PROBLEMS</span>
                  {diagnostics.length > 0 ? (
                    <span
                      className={`px-1.5 py-0.2 rounded-full text-[9px] font-bold ${
                        diagnostics.some((d) => d.severity === 'error')
                          ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                          : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                      }`}
                    >
                      {diagnostics.length}
                    </span>
                  ) : (
                    <span className="px-1.5 py-0.2 bg-emerald-500/20 text-emerald-300 rounded-full text-[9px] font-bold">
                      0
                    </span>
                  )}
                </button>

                <button
                  onClick={() => {
                    setActiveBottomTab('terminal');
                    setIsTerminalMinimized(false);
                  }}
                  className={`px-2.5 py-1 rounded flex items-center gap-1.5 transition-colors cursor-pointer ${
                    activeBottomTab === 'terminal' && !isTerminalMinimized
                      ? 'bg-[#1e1e1e] text-white font-semibold'
                      : 'text-[#858585] hover:text-white'
                  }`}
                >
                  <Terminal className="w-3.5 h-3.5 text-[#38bdf8]" />
                  <span>TERMINAL</span>
                  {terminalLogs.length > 0 && (
                    <span className="px-1.5 py-0.2 bg-[#333333] text-[#aaaaaa] rounded-full text-[9px]">
                      {terminalLogs.length}
                    </span>
                  )}
                </button>

                <button
                  onClick={() => {
                    setActiveBottomTab('markdown');
                    setIsTerminalMinimized(false);
                  }}
                  className={`px-2.5 py-1 rounded flex items-center gap-1.5 transition-colors cursor-pointer ${
                    activeBottomTab === 'markdown' && !isTerminalMinimized
                      ? 'bg-[#1e1e1e] text-white font-semibold'
                      : 'text-[#858585] hover:text-white'
                  }`}
                  title={
                    isCurrentActiveMarkdown
                      ? `Markdown preview active: ${activeFile.name}`
                      : 'Markdown live preview (open a .md file to render)'
                  }
                >
                  <FileText className="w-3.5 h-3.5 text-[#a78bfa]" />
                  <span>MARKDOWN LIVE</span>
                  {isCurrentActiveMarkdown && (
                    <span className="w-1.5 h-1.5 rounded-full bg-[#a78bfa] animate-pulse" title="Active file is markdown" />
                  )}
                </button>

                <button
                  onClick={() => {
                    setActiveBottomTab('preview');
                    setIsTerminalMinimized(false);
                  }}
                  className={`px-2.5 py-1 rounded flex items-center gap-1.5 transition-colors cursor-pointer ${
                    activeBottomTab === 'preview' && !isTerminalMinimized
                      ? 'bg-[#1e1e1e] text-white font-semibold'
                      : 'text-[#858585] hover:text-white'
                  }`}
                >
                  <Globe className="w-3.5 h-3.5 text-[#f59e0b]" />
                  <span>WEB PREVIEW</span>
                </button>
              </div>

              {/* Terminal Right Controls */}
              <div className="flex items-center gap-2">
                {copiedToast && (
                  <span className="text-[#34d399] font-mono text-[10px] flex items-center gap-1 animate-pulse">
                    <Check className="w-3 h-3" />
                    Copied Output!
                  </span>
                )}

                <button
                  onClick={handleCopyTerminalOutput}
                  className="p-1 text-[#858585] hover:text-white rounded hover:bg-[#333333] transition-colors cursor-pointer"
                  title="Copy All Terminal Output"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>

                <button
                  onClick={() => setIsTerminalPinned(!isTerminalPinned)}
                  className={`p-1 rounded transition-colors cursor-pointer ${
                    isTerminalPinned ? 'text-[#38bdf8]' : 'text-[#858585] hover:text-white'
                  }`}
                  title={isTerminalPinned ? 'Terminal Pinned Open' : 'Pin Terminal Open'}
                >
                  <Pin className="w-3.5 h-3.5" />
                </button>

                <button
                  onClick={() => setTerminalLogs([])}
                  className="p-1 text-[#858585] hover:text-white rounded hover:bg-[#333333] transition-colors cursor-pointer"
                  title="Clear Terminal"
                >
                  <Ban className="w-3.5 h-3.5" />
                </button>

                <button
                  onClick={() => setIsTerminalMinimized(!isTerminalMinimized)}
                  className="p-1 text-[#858585] hover:text-white rounded hover:bg-[#333333] transition-colors cursor-pointer"
                  title={isTerminalMinimized ? 'Restore Terminal' : 'Minimize Terminal'}
                >
                  {isTerminalMinimized ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>

            {/* Bottom Content Body */}
            {!isTerminalMinimized && (
              <div className="flex-1 flex flex-col min-h-0 bg-[#1e1e1e]">
                {activeBottomTab === 'terminal' && (
                  <div className="flex-1 flex flex-col min-h-0">
                    {/* Log Lines Stream */}
                    <div className="flex-1 p-3 overflow-y-auto font-mono text-[12px] space-y-1 custom-scrollbar">
                      {terminalLogs.map((log) => {
                        const isMd =
                          log.type === 'markdown' ||
                          (renderMarkdownInTerminal &&
                            (log.type === 'stdout' || log.type === 'system') &&
                            looksLikeMarkdown(log.text));

                        return (
                          <div key={log.id} className="flex items-start gap-2 leading-relaxed">
                            <span className="text-[#555555] shrink-0 text-[10px] select-none pt-0.5">
                              {log.timestamp}
                            </span>
                            <div className="flex-1 min-w-0">
                              {isMd ? (
                                <div className="bg-[#111827]/70 border border-[#1f2937] rounded-md p-2.5 my-1">
                                  <MarkdownRenderer content={log.text} />
                                </div>
                              ) : log.type === 'stderr' || log.type === 'error' ? (
                                <div className="bg-[#450a0a]/30 border-l-2 border-[#ef4444] pl-2.5 py-1 text-[#fca5a5] whitespace-pre-wrap font-mono text-[12px]">
                                  <AnsiRenderer text={log.text} defaultColor="#fca5a5" />
                                </div>
                              ) : (
                                <span
                                  className={
                                    log.type === 'stdout'
                                      ? 'text-[#cccccc] whitespace-pre-wrap'
                                      : log.type === 'success'
                                      ? 'text-[#4edea3] font-medium'
                                      : log.type === 'cmd'
                                      ? 'text-[#38bdf8] font-bold'
                                      : log.type === 'input-response'
                                      ? 'text-[#93c5fd] font-semibold flex items-center gap-1'
                                      : 'text-[#9ca3af]'
                                  }
                                >
                                  {log.type === 'input-response' && (
                                    <CornerDownRight className="w-3 h-3 text-[#60a5fa] inline mr-1" />
                                  )}
                                  <AnsiRenderer
                                    text={log.text}
                                    defaultColor={
                                      log.type === 'stdout'
                                        ? '#cccccc'
                                        : log.type === 'success'
                                        ? '#4edea3'
                                        : log.type === 'cmd'
                                        ? '#38bdf8'
                                        : undefined
                                    }
                                  />
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}

                      {/* Interactive Prompt Indicator */}
                      {pendingInputRequest && (
                        <div className="p-2.5 bg-[#0284c7]/15 border border-[#0284c7]/40 rounded-md text-[#38bdf8] flex items-center gap-2 animate-pulse my-2">
                          <Keyboard className="w-4 h-4" />
                          <span className="font-semibold">
                            {pendingInputRequest.promptText || 'Input required: Please enter response below'}
                          </span>
                        </div>
                      )}

                      <div ref={terminalEndRef} />
                    </div>

                    {/* Terminal Input Form */}
                    <form
                      onSubmit={handleTerminalSubmit}
                      className="p-2 bg-[#252526] border-t border-[#2b2b2b] flex items-center gap-2"
                    >
                      <span className="text-[#38bdf8] font-bold text-[13px] pl-1 select-none">
                        {pendingInputRequest ? "input>" : `${currentDir} $`}
                      </span>
                      <input
                        ref={terminalInputRef}
                        type="text"
                        value={terminalInputText}
                        onChange={(e) => {
                          setAutoMinimizeCountdown(null);
                          setTerminalInputText(e.target.value);
                        }}
                        onKeyDown={handleTerminalKeyDown}
                        placeholder={
                          pendingInputRequest
                            ? pendingInputRequest.promptText || 'Type response for Python input() and press Enter...'
                            : 'Type command (e.g. python main.py, md README.md, cat utils.py, ls, help)...'
                        }
                        className="flex-1 bg-transparent text-white font-mono text-[12px] focus:outline-none placeholder-[#6b7280]"
                      />
                      <button
                        type="submit"
                        className="px-3 py-1 bg-[#0e639c] text-white hover:bg-[#1177bb] rounded text-[11px] font-semibold cursor-pointer transition-colors shadow-xs"
                      >
                        {pendingInputRequest ? 'Send' : 'Run'}
                      </button>
                    </form>
                  </div>
                )}

                {activeBottomTab === 'problems' && (
                  <ProblemsPanel
                    diagnostics={diagnostics}
                    fileName={activeFile.name}
                    onSelectDiagnostic={handleSelectDiagnostic}
                    onFixAll={handleFixAllDiagnostics}
                    onFixOne={handleFixSingleDiagnostic}
                  />
                )}

                {activeBottomTab === 'markdown' && (
                  <div className="flex-1 flex flex-col overflow-hidden bg-[#0d1117] custom-scrollbar overflow-y-auto">
                    {isCurrentActiveMarkdown ? (
                      <div className="flex-1 flex flex-col p-4">
                        <div className="max-w-4xl mx-auto w-full flex-1 flex flex-col">
                          <div className="flex items-center justify-between pb-2 mb-3 border-b border-[#30363d] text-[11px] text-[#8b949e]">
                            <div className="flex items-center gap-2">
                              <FileText className="w-3.5 h-3.5 text-[#a78bfa]" />
                              <span className="font-semibold text-[#c9d1d9]">Markdown Preview</span>
                              <span className="px-1.5 py-0.5 rounded bg-[#21262d] text-[#58a6ff] font-mono text-[10px] border border-[#30363d]">
                                {activeFile.name}
                              </span>
                            </div>
                            <div className="flex items-center gap-3">
                              <span className="text-[#8b949e] font-mono text-[10px] hidden sm:inline">
                                {activeFile.content.length} chars • {activeFile.content.split(/\s+/).filter(Boolean).length} words
                              </span>
                              <span className="text-[#3fb950] flex items-center gap-1.5 font-mono text-[10px]">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#3fb950] animate-pulse" />
                                Live Sync Active
                              </span>
                            </div>
                          </div>
                          <div className="flex-1">
                            <MarkdownRenderer
                              content={
                                activeFile.content.trim()
                                  ? activeFile.content
                                  : '*Empty markdown file. Type markdown in the editor above to see real-time preview...*'
                              }
                            />
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
                        <div className="max-w-md w-full p-6 rounded-2xl bg-[#161b22] border border-[#30363d] flex flex-col items-center gap-3.5 shadow-xl">
                          <div className="p-3.5 rounded-2xl bg-[#a78bfa]/10 border border-[#a78bfa]/25 text-[#a78bfa]">
                            <FileText className="w-7 h-7" />
                          </div>

                          <div className="space-y-1.5">
                            <h3 className="text-sm md:text-base font-bold text-white tracking-tight">
                              Open a <span className="font-mono text-[#a78bfa] bg-[#21262d] px-1.5 py-0.5 rounded border border-[#30363d]">.md</span> file to use markdown rendering/preview
                            </h3>
                            <p className="text-xs text-[#8b949e] leading-relaxed">
                              Currently active file: <span className="font-mono text-[#c9d1d9] font-medium">{activeFile.name}</span> ({activeFile.language || 'code'}). Real-time markdown rendering displays automatically whenever an active Markdown document is selected in the editor.
                            </p>
                          </div>

                          {/* Quick open list if workspace has markdown files */}
                          {files.filter(isMarkdownFile).length > 0 ? (
                            <div className="w-full pt-3 border-t border-[#30363d] space-y-2">
                              <div className="text-[11px] font-medium text-[#8b949e]">
                                Available workspace markdown files:
                              </div>
                              <div className="flex flex-wrap items-center justify-center gap-1.5">
                                {files.filter(isMarkdownFile).map((mdFile) => (
                                  <button
                                    key={mdFile.id}
                                    onClick={() => setActiveTabId(mdFile.id)}
                                    className="px-2.5 py-1.5 rounded-lg bg-[#21262d] hover:bg-[#30363d] border border-[#30363d] hover:border-[#a78bfa]/50 text-xs font-mono text-[#c9d1d9] hover:text-white flex items-center gap-1.5 transition-all cursor-pointer active:scale-95"
                                    title={`Open and preview ${mdFile.name}`}
                                  >
                                    <FileText className="w-3.5 h-3.5 text-[#a78bfa]" />
                                    <span>{mdFile.name}</span>
                                  </button>
                                ))}
                              </div>
                            </div>
                          ) : (
                            <div className="w-full pt-3 border-t border-[#30363d]">
                              <p className="text-[11px] text-[#8b949e]">
                                No <code className="text-purple-300">.md</code> files currently exist in this project.
                              </p>
                            </div>
                          )}

                          <button
                            onClick={() => handleCreateFile('README.md', undefined, 'markdown')}
                            className="mt-1 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-medium text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-md shadow-indigo-500/20 active:scale-95"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Create New README.md</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {activeBottomTab === 'preview' && (
                  <WebPreviewPanel
                    files={files}
                    activeFile={activeFile}
                    initialHtmlFileId={selectedPreviewHtmlFileId}
                    onSelectEditorFile={(fileId) => setActiveTabId(fileId)}
                    onCreateFile={handleCreateFileWithContent}
                  />
                )}
              </div>
            )}
          </div>

          {/* VS Code Bottom Status Bar */}
          <footer className="h-6 bg-[#007acc] text-white px-3 flex items-center justify-between text-[11px] font-mono shrink-0 select-none overflow-x-auto">
            <div className="flex items-center gap-3 shrink-0">
              <span className="flex items-center gap-1 cursor-pointer hover:underline" onClick={() => setSidebarTab('git')}>
                <GitCommit className="w-3.5 h-3.5" />
                {currentBranch}*
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <span
                  className={`w-2 h-2 rounded-full ${
                    pyodideStatus === 'ready'
                      ? 'bg-[#4ade80]'
                      : pyodideStatus === 'loading'
                      ? 'bg-[#fbbf24] animate-pulse'
                      : 'bg-[#9ca3af]'
                  }`}
                />
                Pyodide WASM ({pyodideStatus})
              </span>
              {allTodos.length > 0 && isExtensionActive(extensions, 'ext_todo_highlight') && (
                <>
                  <span>•</span>
                  <span
                    onClick={() => setIsTodoTreeOpen(true)}
                    className="flex items-center gap-1 cursor-pointer hover:bg-white/20 px-1.5 py-0.5 rounded transition-colors"
                    title="Open Todo Tree Inspector"
                  >
                    <CheckSquare className="w-3.5 h-3.5 text-[#34d399]" />
                    <span>{allTodos.length} Tasks</span>
                  </span>
                </>
              )}

              <span>•</span>
              <button
                onClick={() => {
                  setActiveBottomTab('problems');
                  setIsTerminalMinimized(false);
                }}
                className="flex items-center gap-1.5 px-1.5 py-0.5 rounded hover:bg-white/20 transition-colors cursor-pointer text-white"
                title="Click to open Problems Panel & Code Quality Diagnostics"
              >
                <ShieldAlert className="w-3.5 h-3.5 text-sky-200" />
                {diagnostics.length > 0 ? (
                  <span className="flex items-center gap-1 text-[10px] font-bold">
                    <span className="text-rose-200">{diagnostics.filter((d) => d.severity === 'error').length} E</span>
                    <span className="text-amber-200">{diagnostics.filter((d) => d.severity === 'warning').length} W</span>
                  </span>
                ) : (
                  <span className="text-emerald-200 text-[10px] flex items-center gap-1 font-semibold">
                    <Check className="w-3 h-3 text-emerald-200" />
                    <span>ESLint/Flake8 Passed</span>
                  </span>
                )}
              </button>
              {codeMetrics && isExtensionActive(extensions, 'ext_code_metrics') && (
                <>
                  <span>•</span>
                  <span
                    className="flex items-center gap-1 opacity-90 cursor-default"
                    title={`Code: ${codeMetrics.codeLines}, Comments: ${codeMetrics.commentLines}, Est. read: ${codeMetrics.readingTimeSec}s`}
                  >
                    <Activity className="w-3.5 h-3.5 text-[#93c5fd]" />
                    <span>
                      {codeMetrics.totalLines}L ({codeMetrics.complexityLabel})
                    </span>
                  </span>
                </>
              )}
            </div>

            <div className="flex items-center gap-3 shrink-0">
              {settings.vimMode && (
                <span className="bg-amber-500 text-black px-1.5 py-0.2 rounded text-[10px] font-bold">
                  [VIM]
                </span>
              )}
              {settings.soundEffects && (
                <span className="text-[10px] opacity-80" title="Mechanical Audio Active">
                  🔊 {settings.soundType}
                </span>
              )}
              <span
                onClick={handleFormatDocument}
                className="cursor-pointer hover:underline flex items-center gap-1"
                title="Click to format document with Black or Prettier"
              >
                <Sparkles className="w-3 h-3" />
                <span>{activeFile.language === 'python' ? 'Black' : 'Prettier'}</span>
              </span>
              <span>•</span>
              <span>
                Ln {cursorPos.line}, Col {cursorPos.col}
              </span>
              <span>Spaces: {settings.tabSize}</span>
              <span>{settings.wordWrap === 'on' ? 'Wrap' : 'NoWrap'}</span>
              <span>{activeFile.language.toUpperCase()}</span>
            </div>
          </footer>
        </div>
      </div>

      {/* Global Modals & Popovers */}
      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        actions={paletteActions}
        files={files}
        onSelectFile={(id) => setActiveTabId(id)}
      />

      <TodoTreeModal
        isOpen={isTodoTreeOpen}
        onClose={() => setIsTodoTreeOpen(false)}
        todos={allTodos}
        onSelectTodo={handleSelectTodo}
      />

      <RegexTesterModal
        isOpen={isRegexTesterOpen}
        onClose={() => setIsRegexTesterOpen(false)}
      />

      <JsonConverterModal
        isOpen={isJsonConverterOpen}
        onClose={() => setIsJsonConverterOpen(false)}
        initialJson={activeFile.language === 'json' ? activeFile.content : undefined}
        onInsertCode={(code, lang) => {
          handleInsertSnippet('\n' + code + '\n');
          appendLog('success', `Inserted generated ${lang} code.`);
        }}
      />

      <ColorPaletteModal
        isOpen={isColorPaletteOpen}
        onClose={() => setIsColorPaletteOpen(false)}
        onInsertColor={(c) => {
          handleInsertSnippet(c);
          appendLog('success', `Inserted color code "${c}".`);
        }}
      />

      <DocsModal isOpen={isDocsOpen} onClose={() => setIsDocsOpen(false)} />

      <PlotModal plot={activePlot} onClose={() => setActivePlot(null)} />

      <GuiWindowModal guiWindow={guiWindow} onClose={() => setGuiWindow(null)} />

      <LegalModal
        isOpen={legalModalTab !== null}
        initialTab={legalModalTab || 'terms'}
        onClose={() => setLegalModalTab(null)}
      />

      <DiffViewerModal
        file={diffFile}
        isOpen={diffFile !== null}
        onClose={() => setDiffFile(null)}
      />

      <ExportCodeModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        code={activeFile.content}
        fileName={activeFile.name}
        language={activeFile.language}
      />

      {/* Mobile More Options Full Screen Modal */}
      {isMobileMoreOpen && (
        <div className="flex md:hidden fixed inset-0 z-50 bg-black/75 backdrop-blur-xs items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-150">
          <div className="w-full max-h-[85vh] bg-[#1a1a1a] border-t sm:border border-[#333333] rounded-t-2xl sm:rounded-2xl flex flex-col overflow-hidden shadow-2xl">
            {/* Modal Header */}
            <div className="p-4 border-b border-[#2e2e2e] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-1.5 rounded-lg bg-emerald-500/20 text-[#00e676] border border-emerald-500/30">
                  <Menu className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider">NBonline Mobile Hub</h3>
                  <p className="text-[11px] text-zinc-400">Quick navigations and IDE tools</p>
                </div>
              </div>
              <button
                onClick={() => setIsMobileMoreOpen(false)}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Grid of Actions */}
            <div className="p-4 overflow-y-auto space-y-3.5">
              <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">
                Workspaces & Runtimes
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => {
                    setIsMobileMoreOpen(false);
                    onNavigate('files', 'morph');
                  }}
                  className="p-3 rounded-xl bg-[#232323] hover:bg-[#2b2b2b] active:scale-98 border border-white/5 flex flex-col gap-1 text-left transition-colors cursor-pointer"
                >
                  <HardDrive className="w-5 h-5 text-[#00e676]" />
                  <span className="text-xs font-semibold text-white">Universal Files</span>
                  <span className="text-[10px] text-zinc-400">Directory & storage</span>
                </button>

                <button
                  onClick={() => {
                    setIsMobileMoreOpen(false);
                    onNavigate('notebook', 'morph');
                  }}
                  className="p-3 rounded-xl bg-[#232323] hover:bg-[#2b2b2b] active:scale-98 border border-white/5 flex flex-col gap-1 text-left transition-colors cursor-pointer"
                >
                  <BookOpen className="w-5 h-5 text-[#38bdf8]" />
                  <span className="text-xs font-semibold text-white">Notebook 5.1</span>
                  <span className="text-[10px] text-zinc-400">Jupyter cell runner</span>
                </button>

                <button
                  onClick={() => {
                    setIsMobileMoreOpen(false);
                    onNavigate('terminal', 'morph');
                  }}
                  className="p-3 rounded-xl bg-[#232323] hover:bg-[#2b2b2b] active:scale-98 border border-white/5 flex flex-col gap-1 text-left transition-colors cursor-pointer"
                >
                  <Terminal className="w-5 h-5 text-amber-400" />
                  <span className="text-xs font-semibold text-white">CLI Terminal</span>
                  <span className="text-[10px] text-zinc-400">Bash shell & commands</span>
                </button>

                <button
                  onClick={() => {
                    setIsMobileMoreOpen(false);
                    onNavigate('presentation', 'morph');
                  }}
                  className="p-3 rounded-xl bg-[#232323] hover:bg-[#2b2b2b] active:scale-98 border border-white/5 flex flex-col gap-1 text-left transition-colors cursor-pointer"
                >
                  <Layers className="w-5 h-5 text-purple-400" />
                  <span className="text-xs font-semibold text-white">Slide Deck</span>
                  <span className="text-[10px] text-zinc-400">Interactive presentations</span>
                </button>
              </div>

              <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider pt-2">
                IDE Actions & Tools
              </div>
              <div className="space-y-1.5">
                <button
                  onClick={() => {
                    setIsMobileMoreOpen(false);
                    setIsCommandPaletteOpen(true);
                  }}
                  className="w-full p-2.5 rounded-xl bg-[#232323] hover:bg-[#2b2b2b] border border-white/5 flex items-center justify-between text-xs text-white transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Search className="w-4 h-4 text-zinc-400" />
                    <span>Command Palette</span>
                  </span>
                  <kbd className="text-[10px] px-1.5 py-0.5 rounded bg-black/40 border border-white/10 font-mono">⌘P</kbd>
                </button>

                <button
                  onClick={() => {
                    setIsMobileMoreOpen(false);
                    setIsExportModalOpen(true);
                  }}
                  className="w-full p-2.5 rounded-xl bg-[#232323] hover:bg-[#2b2b2b] border border-white/5 flex items-center gap-2 text-xs text-white transition-colors cursor-pointer"
                >
                  <FileImage className="w-4 h-4 text-sky-400" />
                  <span>Export Code as Image / PDF</span>
                </button>

                <button
                  onClick={() => {
                    setIsMobileMoreOpen(false);
                    setIsDocsOpen(true);
                  }}
                  className="w-full p-2.5 rounded-xl bg-[#232323] hover:bg-[#2b2b2b] border border-white/5 flex items-center gap-2 text-xs text-white transition-colors cursor-pointer"
                >
                  <BookOpen className="w-4 h-4 text-indigo-400" />
                  <span>Documentation & WASM Guide</span>
                </button>

                <a
                  href="/docs/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full p-2.5 rounded-xl bg-[#232323] hover:bg-[#2b2b2b] border border-white/5 flex items-center justify-between text-xs text-blue-300 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-blue-400" />
                    <span>Open /docs Portal</span>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5 opacity-60" />
                </a>

                <button
                  onClick={() => {
                    setIsMobileMoreOpen(false);
                    setLegalModalTab('terms');
                  }}
                  className="w-full p-2.5 rounded-xl bg-[#232323] hover:bg-[#2b2b2b] border border-white/5 flex items-center gap-2 text-xs text-white transition-colors cursor-pointer"
                >
                  <Scale className="w-4 h-4 text-emerald-400" />
                  <span>Legal, DMCA Notice & Licenses</span>
                </button>
              </div>
            </div>

            <div className="p-3 bg-[#141414] border-t border-[#2a2a2a]">
              <button
                onClick={() => setIsMobileMoreOpen(false)}
                className="w-full py-2.5 rounded-xl bg-[#2a2a2a] hover:bg-[#333333] text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                Close Hub
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Visual Progress Indicator Modal for Workspace ZIP Export */}
      <ZipProgressModal
        isOpen={zipProgress.isOpen}
        title={zipProgress.title}
        stage={zipProgress.stage}
        percent={zipProgress.percent}
        currentFile={zipProgress.currentFile}
        totalFiles={zipProgress.totalFiles}
        processedFiles={zipProgress.processedFiles}
        downloadFileName={zipProgress.downloadFileName}
        errorMessage={zipProgress.errorMessage}
        onClose={() => setZipProgress((prev) => ({ ...prev, isOpen: false }))}
      />
    </div>
  );
};
