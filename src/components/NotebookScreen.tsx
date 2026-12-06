/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Play,
  PlaySquare,
  Plus,
  Trash2,
  ChevronUp,
  ChevronDown,
  RotateCcw,
  Download,
  Upload,
  Copy,
  ArrowLeft,
  Package,
  Cpu,
  Variable,
  Keyboard,
  X,
  BookOpen,
  LayoutTemplate,
  CodeXml,
  FolderOpen,
  Clock,
  Check,
  Eye,
  EyeOff,
  Save,
  FilePlus,
  Sparkles,
  Wand2,
  Tv,
  Table,
  History,
  Copyright,
  Maximize2,
  Minimize2,
  SlidersHorizontal,
  FileText,
  Search,
  ChevronRight,
  MoreHorizontal,
  Settings,
  Hash,
  HelpCircle,
  CornerDownLeft,
  Code2,
  Menu,
} from 'lucide-react';
import CodeMirror from '@uiw/react-codemirror';
import { python } from '@codemirror/lang-python';
import { markdown } from '@codemirror/lang-markdown';
import { oneDark } from '@codemirror/theme-one-dark';
import { EditorView } from '@codemirror/view';
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { tags as t } from '@lezer/highlight';
import { motion, AnimatePresence } from 'motion/react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { NavigationProps, NotebookCell, StoredNotebook } from '../types';
import { runPythonCode, loadPyodideEngine, subscribePyodideStatus, installPyodidePackage } from '../lib/pyodideRunner';
import {
  dbSaveNotebook,
  dbGetNotebookById,
  dbGetAllNotebooks,
  dbDeleteNotebook,
  dbSaveFile,
  dbGetFileById,
  dbSaveLastOpenedFile,
  dbGetLastOpenedFile,
  dbSaveOpenFiles,
  dbGetOpenFiles,
} from '../lib/db';
import { cellsToIpynbJson, ipynbJsonToCells } from '../lib/ipynbConverter';
import { ansiToHtml } from '../lib/ansiParser';
import {
  NOTEBOOK_TEMPLATES,
  NotebookTemplate,
  CODE_SNIPPETS,
  CodeSnippet,
} from '../lib/notebookTemplates';
import { NotebookContextMenu } from './NotebookContextMenu';
import { NotebookPipModal } from './NotebookPipModal';
import { PresentationModal } from './PresentationModal';
import { AiAssistantModal } from './AiAssistantModal';
import { cleanCellCode } from '../lib/codeCleaner';
import { DataProfilerModal } from './DataProfilerModal';
import { SnapshotHistoryModal } from './SnapshotHistoryModal';
import { MarkdownRenderer } from './MarkdownRenderer';
import { NotebookCellCard } from './NotebookCellCard';
import { NBLogo } from './NBLogo';
import { DmcaNoticeModal } from './DmcaNoticeModal';
import {
  NotebookSettingsModal,
  NotebookCustomSettings,
  DEFAULT_NOTEBOOK_SETTINGS,
} from './NotebookSettingsModal';

// CodeMirror syntax highlight extension for Markdown headings (# Heading in Blue)
const markdownHighlightStyle = syntaxHighlighting(
  HighlightStyle.define([
    { tag: t.heading1, color: '#60a5fa', fontWeight: 'bold', fontSize: '1.25em' },
    { tag: t.heading2, color: '#38bdf8', fontWeight: 'bold', fontSize: '1.12em' },
    { tag: t.heading3, color: '#22d3ee', fontWeight: 'bold', fontSize: '1.05em' },
    { tag: t.heading4, color: '#a5b4fc', fontWeight: 'bold' },
    { tag: t.emphasis, fontStyle: 'italic', color: '#a7f3d0' },
    { tag: t.strong, fontWeight: 'bold', color: '#ffffff' },
    { tag: t.link, color: '#60a5fa', textDecoration: 'underline' },
  ])
);

const DEFAULT_CELLS: NotebookCell[] = [
  {
    id: 'cell-md-1',
    type: 'markdown',
    content: `# 🚀 NBonline Notebook 5.1
Interactive Python 3.11 environment running in your browser via **Pyodide WebAssembly**.

- ⚡ **Zero Setup**: Preloaded with NumPy and Matplotlib. Install any package via **PIP** or \`%pip install <pkg>\`.
- 💾 **Universal Auto-Save**: Real-time IndexedDB synchronization across \`/files\` and Notebook 5.1.
- 🖱️ **Right-Click Context Menu**: Right-click anywhere or on any cell for quick actions.
`,
  },
  {
    id: 'cell-code-1',
    type: 'code',
    content: `# Quick Calculation & Matrix Operations
import sys
import numpy as np

print(f"🐍 Python Engine: {sys.version.split()[0]} (Pyodide WASM)")

# Generate sample sine values
x = np.linspace(0, 10, 6)
y = np.sin(x)

for xi, yi in zip(x, y):
    print(f"x = {xi:4.1f}  ->  sin(x) = {yi:+.4f}")`,
    executionCount: 1,
    executionTimeMs: 38,
    output: `🐍 Python Engine: 3.11.3 (Pyodide WASM)\nx =  0.0  ->  sin(x) = +0.0000\nx =  2.0  ->  sin(x) = +0.9093\nx =  4.0  ->  sin(x) = -0.7568\nx =  6.0  ->  sin(x) = -0.2794\nx =  8.0  ->  sin(x) = +0.9894\nx = 10.0  ->  sin(x) = -0.5440`,
    outputType: 'text',
  },
  {
    id: 'cell-code-2',
    type: 'code',
    content: `# High-Resolution Matplotlib Visualization
import matplotlib.pyplot as plt
import numpy as np

plt.figure(figsize=(7.5, 3.6), facecolor='#06140d')
ax = plt.axes()
ax.set_facecolor('#091f14')

t = np.linspace(0, 10, 300)
signal = np.sin(t) * np.exp(-0.25 * t)
envelope = np.exp(-0.25 * t)

plt.plot(t, signal, color='#00e676', lw=2.5, label='Damped Wave')
plt.plot(t, envelope, color='#00e5ff', lw=1.5, linestyle='--', label='Decay Envelope')
plt.plot(t, -envelope, color='#00e5ff', lw=1.5, linestyle='--')

plt.title('Damped Harmonic Oscillator', color='#ECFDF5', fontsize=12, pad=10)
plt.xlabel('Time (s)', color='#a7f3d0')
plt.ylabel('Amplitude', color='#a7f3d0')
plt.tick_params(colors='#34d399')
plt.grid(True, linestyle=':', alpha=0.3, color='#00e676')
plt.legend(facecolor='#06140d', edgecolor='#00e676', labelcolor='#ECFDF5')
plt.tight_layout()
plt.show()`,
    executionCount: 2,
    executionTimeMs: 110,
    output: `[Matplotlib Plot Rendered]`,
    outputType: 'text',
  },
];

export const NotebookScreen: React.FC<NavigationProps> = ({ onNavigate, initialParams }) => {
  // Check if notebook was opened with a file or explicit creation
  const hasExplicitFile = Boolean(
    initialParams?.file ||
    initialParams?.notebookId ||
    initialParams?.templateId ||
    initialParams?.isNew === 'true'
  );

  const [isRedirectingToFiles, setIsRedirectingToFiles] = useState(!hasExplicitFile);

  useEffect(() => {
    if (!hasExplicitFile) {
      setIsRedirectingToFiles(true);
      const timer = setTimeout(() => {
        onNavigate('files', 'morph');
      }, 700);
      return () => clearTimeout(timer);
    }
  }, [hasExplicitFile, onNavigate]);

  // State
  const [notebookId, setNotebookId] = useState<string>(
    initialParams?.file || `nb_${Date.now()}`
  );
  const [notebookTitle, setNotebookTitle] = useState('Untitled_Notebook_5.1');
  const [cells, setCells] = useState<NotebookCell[]>(DEFAULT_CELLS);
  const [activeCellId, setActiveCellId] = useState<string | null>(null);
  const [executionIndex, setExecutionIndex] = useState(3);
  const [isKernelReady, setIsKernelReady] = useState(false);
  const [kernelStatusText, setKernelStatusText] = useState('Initializing WASM...');
  const [isKernelBusy, setIsKernelBusy] = useState(false);
  const [isAutoSaveEnabled, setIsAutoSaveEnabled] = useState(true);
  const [lastSavedTime, setLastSavedTime] = useState<string>('Just now');
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'dirty'>('saved');

  // Unified Dropdowns & Sidebar Tab
  const [isToolsDropdownOpen, setIsToolsDropdownOpen] = useState(false);
  const [isFileDropdownOpen, setIsFileDropdownOpen] = useState(false);
  const [isRunDropdownOpen, setIsRunDropdownOpen] = useState(false);
  const [activeSidebarTab, setActiveSidebarTab] = useState<'variables' | 'snippets' | null>(null);
  const [snippetSearch, setSnippetSearch] = useState('');

  // Modals & Panels
  const [isShortcutsModalOpen, setIsShortcutsModalOpen] = useState(false);
  const [isNotebookSettingsOpen, setIsNotebookSettingsOpen] = useState(false);
  const [notebookSettings, setNotebookSettings] = useState<NotebookCustomSettings>(() => {
    try {
      const saved = localStorage.getItem('nbonline_notebook_settings_v3');
      if (saved) return { ...DEFAULT_NOTEBOOK_SETTINGS, ...JSON.parse(saved) };
    } catch (e) {
      console.error('Failed to load notebook settings', e);
    }
    return DEFAULT_NOTEBOOK_SETTINGS;
  });

  const handleUpdateNotebookSettings = (newSettings: NotebookCustomSettings) => {
    setNotebookSettings(newSettings);
    try {
      localStorage.setItem('nbonline_notebook_settings_v3', JSON.stringify(newSettings));
    } catch (e) {
      console.error('Failed to save notebook settings', e);
    }
  };

  const [isPackageModalOpen, setIsPackageModalOpen] = useState(false);
  const [isInstallingPackage, setIsInstallingPackage] = useState(false);
  const [packageInstallLogs, setPackageInstallLogs] = useState<string[]>([]);
  const [activeVariables, setActiveVariables] = useState<{ name: string; type: string; value: string }[]>([]);

  // Extra Panels
  const [isTemplatesModalOpen, setIsTemplatesModalOpen] = useState(false);
  const [isStorageModalOpen, setIsStorageModalOpen] = useState(false);
  const [storedNotebooks, setStoredNotebooks] = useState<StoredNotebook[]>([]);
  const [copiedNotification, setCopiedNotification] = useState<string | null>(null);

  // New Sleek Modals & Zen Mode
  const [isPresentationOpen, setIsPresentationOpen] = useState(false);
  const [aiAssistantCell, setAiAssistantCell] = useState<NotebookCell | null>(null);
  const [isDataProfilerOpen, setIsDataProfilerOpen] = useState(false);
  const [isSnapshotHistoryOpen, setIsSnapshotHistoryOpen] = useState(false);
  const [isZenMode, setIsZenMode] = useState(false);
  const [isDmcaOpen, setIsDmcaOpen] = useState(false);

  // Inline Input Prompt State
  const [activeInputPrompt, setActiveInputPrompt] = useState<{
    cellId: string;
    promptText: string;
    resolve: (val: string) => void;
  } | null>(null);
  const [inputInputValue, setInputInputValue] = useState('');

  const handleInputSubmit = () => {
    if (!activeInputPrompt) return;
    const answer = inputInputValue;
    setInputInputValue('');
    const resolveFn = activeInputPrompt.resolve;
    setActiveInputPrompt(null);
    resolveFn(answer);
  };

  // Right-Click Context Menu State
  const [contextMenu, setContextMenu] = useState<{
    x: number;
    y: number;
    cellId?: string;
    cellType?: 'code' | 'markdown';
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Pyodide Engine Initialization
  useEffect(() => {
    const unsub = subscribePyodideStatus((status) => {
      setKernelStatusText(
        status === 'ready'
          ? 'Pyodide 3.11 Ready'
          : status === 'loading'
          ? 'Loading Kernel...'
          : status
      );
      if (status === 'ready') setIsKernelReady(true);
    });

    loadPyodideEngine()
      .then(() => setIsKernelReady(true))
      .catch((err) => console.error('Pyodide load error:', err));

    return unsub;
  }, []);

  // Global click listener to close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest('[data-dropdown-container]')) {
        setIsToolsDropdownOpen(false);
        setIsFileDropdownOpen(false);
        setIsRunDropdownOpen(false);
      }
    };
    window.addEventListener('click', handleClickOutside);
    return () => window.removeEventListener('click', handleClickOutside);
  }, []);

  // Ref to track latest state for clean async/interval saves without race conditions
  const notebookStateRef = useRef({ id: notebookId, title: notebookTitle, cells });
  const isDirtyRef = useRef(false);
  const isSavingRef = useRef(false);

  useEffect(() => {
    notebookStateRef.current = { id: notebookId, title: notebookTitle, cells };
  }, [notebookId, notebookTitle, cells]);

  // Save Notebook to IndexedDB helper
  const saveNotebookToDB = useCallback(
    async (currentCells: NotebookCell[], currentTitle: string, explicitId?: string): Promise<boolean> => {
      if (isSavingRef.current) return false;
      const idToSave = explicitId || notebookStateRef.current.id;
      isSavingRef.current = true;
      setSaveStatus('saving');

      try {
        const formattedName = currentTitle.endsWith('.ipynb') ? currentTitle : `${currentTitle}.ipynb`;
        await dbSaveNotebook({
          id: idToSave,
          name: formattedName,
          cells: currentCells,
          updatedAt: Date.now(),
        });
        await dbSaveLastOpenedFile(idToSave);
        await dbSaveOpenFiles([idToSave]);
        setSaveStatus('saved');
        isDirtyRef.current = false;
        setLastSavedTime(
          new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
        );
        return true;
      } catch (err) {
        console.error('Failed to save notebook to IndexedDB:', err);
        setSaveStatus('dirty');
        return false;
      } finally {
        isSavingRef.current = false;
      }
    },
    []
  );

  // Load Notebook from IndexedDB or URL param
  useEffect(() => {
    let isMounted = true;
    const loadInitial = async () => {
      const urlTarget = initialParams?.file || new URLSearchParams(window.location.search).get('file');
      const lastOpened = await dbGetLastOpenedFile();
      const targetId = urlTarget || lastOpened;

      if (targetId) {
        setNotebookId(targetId);
        await dbSaveLastOpenedFile(targetId);
        await dbSaveOpenFiles([targetId]);
        const stored = await dbGetNotebookById(targetId);
        if (!isMounted) return;
        if (stored && stored.cells && stored.cells.length > 0) {
          setNotebookTitle(stored.name.replace(/\.ipynb$/, ''));
          setCells(stored.cells);
          setSaveStatus('saved');
          isDirtyRef.current = false;
          return;
        }
        const file = await dbGetFileById(targetId);
        if (!isMounted) return;
        if (file) {
          const parsed = ipynbJsonToCells(file.content || '');
          setNotebookTitle(file.name.replace(/\.ipynb$/, ''));
          setCells(parsed.cells);
          setSaveStatus('saved');
          isDirtyRef.current = false;
          return;
        }
      }

      // Check existing notebooks
      const all = await dbGetAllNotebooks();
      if (!isMounted) return;
      if (all && all.length > 0) {
        const latest = all.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))[0];
        setNotebookId(latest.id);
        setNotebookTitle(latest.name.replace(/\.ipynb$/, ''));
        await dbSaveLastOpenedFile(latest.id);
        await dbSaveOpenFiles([latest.id]);
        if (latest.cells && latest.cells.length > 0) {
          setCells(latest.cells);
        } else if (latest.content) {
          const parsed = ipynbJsonToCells(latest.content);
          setCells(parsed.cells);
        }
        setSaveStatus('saved');
        isDirtyRef.current = false;
      } else {
        // Seed first notebook
        const seedId = `nb_${Date.now()}`;
        const seedTitle = 'Untitled_Notebook_5.1';
        setNotebookId(seedId);
        setNotebookTitle(seedTitle);
        setCells(DEFAULT_CELLS);
        await saveNotebookToDB(DEFAULT_CELLS, seedTitle, seedId);
        await dbSaveLastOpenedFile(seedId);
        await dbSaveOpenFiles([seedId]);
      }
    };

    loadInitial();
    return () => {
      isMounted = false;
    };
  }, [initialParams, saveNotebookToDB]);

  // Persist opened file ID and open files list on page unload / leave
  useEffect(() => {
    const handleUnload = () => {
      if (notebookId) {
        dbSaveLastOpenedFile(notebookId);
        dbSaveOpenFiles([notebookId]);
      }
    };
    window.addEventListener('beforeunload', handleUnload);
    return () => window.removeEventListener('beforeunload', handleUnload);
  }, [notebookId]);

  // Load stored notebooks list
  const refreshStoredNotebooks = useCallback(async () => {
    const list = await dbGetAllNotebooks();
    setStoredNotebooks(list);
  }, []);

  useEffect(() => {
    if (isStorageModalOpen) {
      refreshStoredNotebooks();
    }
  }, [isStorageModalOpen, refreshStoredNotebooks]);

  // Autosave based on customizable interval setting
  useEffect(() => {
    if (!isAutoSaveEnabled || notebookSettings.autoSaveInterval <= 0) return;

    const interval = setInterval(async () => {
      if (isDirtyRef.current && !isSavingRef.current) {
        const { cells: currentCells, title: currentTitle, id: currentId } = notebookStateRef.current;
        await saveNotebookToDB(currentCells, currentTitle, currentId);
      }
    }, notebookSettings.autoSaveInterval * 1000);

    return () => clearInterval(interval);
  }, [isAutoSaveEnabled, notebookSettings.autoSaveInterval, saveNotebookToDB]);

  // Save on unmount if dirty
  useEffect(() => {
    return () => {
      if (isDirtyRef.current) {
        const { cells: currentCells, title: currentTitle, id: currentId } = notebookStateRef.current;
        saveNotebookToDB(currentCells, currentTitle, currentId).catch(() => {});
      }
    };
  }, [saveNotebookToDB]);

  const showNotification = (msg: string) => {
    setCopiedNotification(msg);
    setTimeout(() => setCopiedNotification(null), 2500);
  };

  // Manual save action
  const handleManualSave = async () => {
    const { cells: currentCells, title: currentTitle, id: currentId } = notebookStateRef.current;
    const ok = await saveNotebookToDB(currentCells, currentTitle, currentId);
    if (ok) {
      showNotification(`Saved "${currentTitle}.ipynb" to Workspace!`);
    } else {
      showNotification(`Save failed. Retrying...`);
    }
  };

  // New Notebook Handler
  const handleNewNotebook = async () => {
    const newId = `nb_${Date.now()}`;
    const timestampStr = new Date().toISOString().slice(5, 10).replace(/-/g, '_');
    const newTitle = `Notebook_${timestampStr}_${Math.random().toString(36).substring(2, 6)}`;
    const newCells: NotebookCell[] = [
      {
        id: `cell_md_${Date.now()}`,
        type: 'markdown',
        content: `# ${newTitle}\nCreated in **NBonline Notebook 5.1**.\nRun code with **Shift+Enter** or use the context menu.`,
      },
      {
        id: `cell_code_${Date.now() + 1}`,
        type: 'code',
        content: `# Write Python code here\nimport numpy as np\n\nprint("Hello from NBonline Notebook 5.1!")`,
      },
    ];

    setNotebookId(newId);
    setNotebookTitle(newTitle);
    setCells(newCells);
    setActiveCellId(newCells[1].id);
    setExecutionIndex(1);

    await saveNotebookToDB(newCells, newTitle, newId);
    await refreshStoredNotebooks();
    showNotification(`Created & saved "${newTitle}.ipynb"`);
  };

  // Keyboard Shortcuts Listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl+Shift+F -> Open Files Manager
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'F' || e.key === 'f')) {
        e.preventDefault();
        onNavigate('files', 'morph');
        return;
      }
      // Ctrl+S / Cmd+S -> Save .ipynb
      if ((e.ctrlKey || e.metaKey) && (e.key === 'S' || e.key === 's')) {
        e.preventDefault();
        handleManualSave();
        return;
      }
      // Ctrl+Shift+N -> New notebook
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'N' || e.key === 'n')) {
        e.preventDefault();
        handleNewNotebook();
        return;
      }
      // Ctrl+Shift+/ -> Show shortcuts
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === '?' || e.key === '/')) {
        e.preventDefault();
        setIsShortcutsModalOpen(true);
        return;
      }
      // Ctrl+, or Cmd+, -> Open Settings Menu
      if ((e.ctrlKey || e.metaKey) && e.key === ',') {
        e.preventDefault();
        onNavigate('settings', 'push', { tab: 'notebook', file: notebookId });
        return;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onNavigate, handleManualSave]);

  // Load Template
  const handleLoadTemplate = async (tpl: NotebookTemplate) => {
    const newId = `nb_${Date.now()}`;
    const cleanTitle = tpl.title.replace(/[^a-zA-Z0-9_-]/g, '_');
    setNotebookId(newId);
    setNotebookTitle(cleanTitle);
    setCells(tpl.cells);
    setExecutionIndex(1);
    await saveNotebookToDB(tpl.cells, cleanTitle, newId);
    await refreshStoredNotebooks();
    setIsTemplatesModalOpen(false);
    showNotification(`Loaded template: ${tpl.title}`);
  };

  // Insert Snippet into active cell or new cell
  const handleInsertSnippet = (snippet: CodeSnippet) => {
    if (activeCellId) {
      setCells((prev) =>
        prev.map((c) => (c.id === activeCellId ? { ...c, content: `${c.content}\n\n${snippet.code}` } : c))
      );
    } else {
      const newCellId = `cell_${Date.now()}`;
      setCells((prev) => [
        ...prev,
        {
          id: newCellId,
          type: 'code',
          content: snippet.code,
        },
      ]);
      setActiveCellId(newCellId);
    }
    isDirtyRef.current = true;
    setSaveStatus('dirty');
    showNotification(`Inserted snippet: ${snippet.title}`);
  };

  // Run a specific cell with support for %pip and !pip
  const handleRunCell = async (cellId: string, advance = false) => {
    const targetCell = cells.find((c) => c.id === cellId);
    if (!targetCell) return;

    if (targetCell.type === 'markdown') {
      setActiveCellId(null);
      if (advance) advanceToNextCell(cellId);
      return;
    }

    setCells((prev) =>
      prev.map((c) => (c.id === cellId ? { ...c, isRunning: true, output: undefined, plotUrl: undefined } : c))
    );
    setIsKernelBusy(true);

    const currentExecNum = executionIndex;
    setExecutionIndex((prev) => prev + 1);

    const outputLogs: string[] = [];
    let plotImage: string | undefined = undefined;
    let isError = false;
    const startTime = performance.now();

    // Check for inline %pip install or !pip install commands
    let executionCode = targetCell.content;
    const pipMatch = executionCode.match(/^(?:%pip|!pip)\s+install\s+([a-zA-Z0-9_\-,\s]+)/m);
    if (pipMatch) {
      const packages = pipMatch[1]
        .split(/[,\s]+/)
        .map((p) => p.trim())
        .filter(Boolean);
      for (const pkg of packages) {
        outputLogs.push(`[pip] Installing ${pkg}...`);
        try {
          await installPyodidePackage(pkg, (msg) => outputLogs.push(msg));
        } catch {
          isError = true;
        }
      }
      executionCode = executionCode.replace(
        pipMatch[0],
        `print("📦 Installed packages: ${packages.join(', ')}")`
      );
    }

    try {
      await runPythonCode({
        code: executionCode,
        fileName: `cell_${cellId}.py`,
        onStdout: (text) => {
          outputLogs.push(text);
          setCells((prev) =>
            prev.map((c) =>
              c.id === cellId
                ? {
                    ...c,
                    output: outputLogs.join('\n').trim(),
                    outputType: isError ? 'error' : 'text',
                  }
                : c
            )
          );
        },
        onStderr: (text) => {
          outputLogs.push(text);
          isError = true;
          setCells((prev) =>
            prev.map((c) =>
              c.id === cellId
                ? {
                    ...c,
                    output: outputLogs.join('\n').trim(),
                    outputType: 'error',
                  }
                : c
            )
          );
        },
        onRequestInput: async (promptText) => {
          return new Promise<string>((resolve) => {
            const cleanPrompt = promptText || 'Enter input: ';
            const currentLogs = outputLogs.join('\n').trim();
            setCells((prev) =>
              prev.map((c) =>
                c.id === cellId
                  ? {
                      ...c,
                      output: currentLogs,
                      outputType: 'text',
                    }
                  : c
              )
            );

            setActiveInputPrompt({
              cellId,
              promptText: cleanPrompt,
              resolve: (userAnswer: string) => {
                outputLogs.push(`${cleanPrompt}${userAnswer}`);
                const updatedLogs = outputLogs.join('\n').trim();
                setCells((prev) =>
                  prev.map((c) =>
                    c.id === cellId
                      ? {
                          ...c,
                          output: updatedLogs,
                          outputType: 'text',
                        }
                      : c
                  )
                );
                resolve(userAnswer);
              },
            });
          });
        },
        onShowPlot: (plotUrl) => {
          plotImage = plotUrl;
        },
      });

      const elapsedMs = Math.round(performance.now() - startTime);
      const combinedText = outputLogs.join('\n').trim();

      setCells((prev) =>
        prev.map((c) =>
          c.id === cellId
            ? {
                ...c,
                isRunning: false,
                executionCount: currentExecNum,
                executionTimeMs: elapsedMs,
                output: combinedText || (plotImage ? undefined : '(Executed with no output)'),
                outputType: isError ? 'error' : plotImage ? 'image' : 'text',
                plotUrl: plotImage,
              }
            : c
        )
      );

      if (activeSidebarTab === 'variables') {
        refreshVariableInspector();
      }
      isDirtyRef.current = true;
      setSaveStatus('dirty');
    } catch (err: any) {
      const elapsedMs = Math.round(performance.now() - startTime);
      setCells((prev) =>
        prev.map((c) =>
          c.id === cellId
            ? {
                ...c,
                isRunning: false,
                executionCount: currentExecNum,
                executionTimeMs: elapsedMs,
                output: String(err.message || err),
                outputType: 'error',
              }
            : c
        )
      );
    } finally {
      setIsKernelBusy(false);
      setActiveInputPrompt((prev) => (prev?.cellId === cellId ? null : prev));
      if (advance) advanceToNextCell(cellId);
    }
  };

  // Advance to next cell or create one
  const advanceToNextCell = (currentId: string) => {
    const idx = cells.findIndex((c) => c.id === currentId);
    if (idx !== -1 && idx < cells.length - 1) {
      setActiveCellId(cells[idx + 1].id);
    } else {
      handleAddCell('code', currentId);
    }
  };

  // Run all cells
  const handleRunAllCells = async () => {
    for (const cell of cells) {
      if (cell.type === 'code') {
        await handleRunCell(cell.id);
      }
    }
  };

  // Restart Kernel
  const handleRestartKernel = () => {
    setCells((prev) =>
      prev.map((c) => ({
        ...c,
        isRunning: false,
        output: undefined,
        plotUrl: undefined,
        executionCount: null,
      }))
    );
    setExecutionIndex(1);
    isDirtyRef.current = true;
    setSaveStatus('dirty');
    showNotification('Kernel outputs cleared & reset');
  };

  // Clear single cell output
  const handleClearCellOutput = useCallback((cellId: string) => {
    setCells((prev) =>
      prev.map((c) => (c.id === cellId ? { ...c, output: undefined, plotUrl: undefined, executionCount: null } : c))
    );
    isDirtyRef.current = true;
    setSaveStatus('dirty');
  }, []);

  // Clear all cell outputs
  const handleClearAllOutputs = useCallback(() => {
    setCells((prev) =>
      prev.map((c) => ({ ...c, output: undefined, plotUrl: undefined, executionCount: null }))
    );
    isDirtyRef.current = true;
    setSaveStatus('dirty');
    showNotification('Cleared all outputs');
  }, []);

  // Add cell
  const handleAddCell = useCallback((type: 'code' | 'markdown', afterId?: string) => {
    const newCell: NotebookCell = {
      id: `cell_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      type,
      content: type === 'code' ? '# Enter python code\n' : '### Markdown Note\n',
    };

    setCells((prev) => {
      if (afterId) {
        const idx = prev.findIndex((c) => c.id === afterId);
        const copy = [...prev];
        copy.splice(idx + 1, 0, newCell);
        return copy;
      }
      return [...prev, newCell];
    });
    setActiveCellId(newCell.id);
    isDirtyRef.current = true;
    setSaveStatus('dirty');
  }, []);

  // Delete cell
  const handleDeleteCell = useCallback((cellId: string) => {
    setCells((prev) => {
      if (prev.length <= 1) {
        showNotification('Notebook must have at least one cell');
        return prev;
      }
      isDirtyRef.current = true;
      setSaveStatus('dirty');
      return prev.filter((c) => c.id !== cellId);
    });
  }, []);

  // Duplicate cell
  const handleDuplicateCell = useCallback((cellId: string) => {
    setCells((prev) => {
      const idx = prev.findIndex((c) => c.id === cellId);
      if (idx === -1) return prev;
      const target = prev[idx];
      const duplicated: NotebookCell = {
        ...target,
        id: `cell_${Date.now()}_dup`,
        executionCount: null,
        output: undefined,
        plotUrl: undefined,
      };
      const copy = [...prev];
      copy.splice(idx + 1, 0, duplicated);
      setActiveCellId(duplicated.id);
      isDirtyRef.current = true;
      setSaveStatus('dirty');
      return copy;
    });
  }, []);

  // Move cell up / down
  const handleMoveCell = useCallback((cellId: string, direction: 'up' | 'down') => {
    setCells((prev) => {
      const idx = prev.findIndex((c) => c.id === cellId);
      if (idx === -1) return prev;
      if (direction === 'up' && idx === 0) return prev;
      if (direction === 'down' && idx === prev.length - 1) return prev;

      const copy = [...prev];
      const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
      const [moved] = copy.splice(idx, 1);
      copy.splice(targetIdx, 0, moved);
      isDirtyRef.current = true;
      setSaveStatus('dirty');
      return copy;
    });
  }, []);

  // Toggle cell type (Code <-> Markdown)
  const handleToggleCellType = useCallback((cellId: string) => {
    setCells((prev) =>
      prev.map((c) =>
        c.id === cellId
          ? {
              ...c,
              type: c.type === 'code' ? 'markdown' : 'code',
              output: undefined,
              plotUrl: undefined,
              executionCount: null,
            }
          : c
      )
    );
    isDirtyRef.current = true;
    setSaveStatus('dirty');
  }, []);

  // Toggle fold code
  const handleToggleCollapseCode = useCallback((cellId: string) => {
    setCells((prev) =>
      prev.map((c) => (c.id === cellId ? { ...c, isCollapsed: !c.isCollapsed } : c))
    );
  }, []);

  // Toggle fold output
  const handleToggleCollapseOutput = useCallback((cellId: string) => {
    setCells((prev) =>
      prev.map((c) => (c.id === cellId ? { ...c, isOutputCollapsed: !c.isOutputCollapsed } : c))
    );
  }, []);

  // Format Code in Cell (PEP8 standard cleanup)
  const handleFormatCell = useCallback((cellId: string) => {
    setCells((prev) =>
      prev.map((c) => {
        if (c.id !== cellId || c.type !== 'code') return c;
        const formatted = c.content
          .split('\n')
          .map((line) => line.trimEnd())
          .join('\n')
          .replace(/\t/g, '    ');
        return { ...c, content: formatted.endsWith('\n') ? formatted : `${formatted}\n` };
      })
    );
    isDirtyRef.current = true;
    setSaveStatus('dirty');
    showNotification('Formatted Python code (PEP 8 standards)');
  }, []);

  // Fast Cell Content Change Callback (Zero Input Delay for CodeMirror)
  const handleCellContentChange = useCallback((id: string, newContent: string) => {
    setCells((prev) =>
      prev.map((c) => (c.id === id ? { ...c, content: newContent } : c))
    );
    isDirtyRef.current = true;
    setSaveStatus('dirty');
  }, []);

  const handleOpenAiAssistant = useCallback((cell: NotebookCell) => {
    setAiAssistantCell(cell);
  }, []);

  const handleOpenPlotModal = useCallback((_url: string) => {
    showNotification('Enlarged plot viewer active');
  }, []);

  const handleSetActiveCellId = useCallback((id: string | null) => {
    setActiveCellId(id);
  }, []);

  // Format all code cells
  const handleFormatAllCells = () => {
    setCells((prev) =>
      prev.map((c) => {
        if (c.type !== 'code') return c;
        const formatted = c.content
          .split('\n')
          .map((line) => line.trimEnd())
          .join('\n')
          .replace(/\t/g, '    ');
        return { ...c, content: formatted.endsWith('\n') ? formatted : `${formatted}\n` };
      })
    );
    isDirtyRef.current = true;
    setSaveStatus('dirty');
    showNotification('Formatted all code cells in notebook');
  };

  // Variable Inspector Query
  const refreshVariableInspector = async () => {
    try {
      const varScript = `
import json, sys
vars_list = []
for k, v in list(globals().items()):
    if not k.startswith('_') and k not in ['In', 'Out', 'exit', 'quit', 'sys', 'json', 'vars_list', 'micropip']:
        val_str = str(v)
        if len(val_str) > 100:
            val_str = val_str[:100] + '...'
        type_str = type(v).__name__
        vars_list.append({'name': k, 'type': type_str, 'value': val_str})
print(json.dumps(vars_list))
`;
      const logs: string[] = [];
      await runPythonCode({
        code: varScript,
        onStdout: (t) => {
          logs.push(t);
        },
        onStderr: () => {},
        onRequestInput: async () => '',
      });
      const parsed = JSON.parse(logs[logs.length - 1] || '[]');
      setActiveVariables(parsed);
    } catch (err) {
      console.warn('Variable inspector query error:', err);
    }
  };

  // Install micropip package handler
  const handleInstallPackage = async (packageName: string) => {
    const pkg = packageName.trim();
    if (!pkg) return;
    setIsInstallingPackage(true);
    setPackageInstallLogs((prev) => [...prev, `[micropip] Installing "${pkg}" into WASM runtime...`]);

    try {
      await installPyodidePackage(pkg, (msg) => {
        setPackageInstallLogs((prev) => [...prev, msg]);
      });
      setPackageInstallLogs((prev) => [...prev, `✅ Package "${pkg}" is ready!`]);
      showNotification(`Installed ${pkg} successfully`);
    } catch (err: any) {
      setPackageInstallLogs((prev) => [...prev, `❌ Failed to install ${pkg}: ${err.message || err}`]);
    } finally {
      setIsInstallingPackage(false);
    }
  };

  // Export handlers
  const handleExportIpynb = () => {
    const ipynbJson = cellsToIpynbJson(cells, notebookTitle);
    const blob = new Blob([ipynbJson], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${notebookTitle.endsWith('.ipynb') ? notebookTitle : `${notebookTitle}.ipynb`}`;
    a.click();
    URL.revokeObjectURL(url);
    setIsFileDropdownOpen(false);
    showNotification('Exported .ipynb');
  };

  const handleExportPy = () => {
    const pyCode = cells
      .filter((c) => c.type === 'code')
      .map((c) => `# %% [Cell ${c.executionCount || ''}]\n${c.content}\n`)
      .join('\n');
    const blob = new Blob([pyCode], { type: 'text/x-python' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${notebookTitle.replace(/\.ipynb$/, '')}.py`;
    a.click();
    URL.revokeObjectURL(url);
    setIsFileDropdownOpen(false);
    showNotification('Exported .py');
  };

  const handleExportHtml = () => {
    let htmlContent = `<!DOCTYPE html><html><head><title>${notebookTitle}</title><style>body{font-family:sans-serif;padding:30px;background:#06140d;color:#ecfdf5;}pre{background:#091f14;padding:15px;border-radius:8px;border:1px solid #00e676;color:#a7f3d0;}.output{background:#020a06;padding:10px;margin-top:5px;border-radius:4px;color:#34d399;font-family:monospace;}</style></head><body><h1>${notebookTitle}</h1>`;
    cells.forEach((c) => {
      if (c.type === 'markdown') {
        htmlContent += `<div>${c.content}</div>`;
      } else {
        htmlContent += `<pre><code>${c.content}</code></pre>`;
        if (c.output) htmlContent += `<div class="output">${ansiToHtml(c.output, '#34d399')}</div>`;
      }
    });
    htmlContent += '</body></html>';

    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${notebookTitle.replace(/\.ipynb$/, '')}.html`;
    a.click();
    URL.revokeObjectURL(url);
    setIsFileDropdownOpen(false);
    showNotification('Exported .html');
  };

  const handleExportMarkdown = () => {
    let mdContent = `# ${notebookTitle}\n\n`;
    cells.forEach((c) => {
      if (c.type === 'markdown') {
        mdContent += `${c.content}\n\n`;
      } else {
        mdContent += `\`\`\`python\n${c.content}\n\`\`\`\n\n`;
        if (c.output) {
          mdContent += `*Output:*\n\`\`\`\n${c.output}\n\`\`\`\n\n`;
        }
      }
    });
    const blob = new Blob([mdContent], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${notebookTitle.replace(/\.ipynb$/, '')}.md`;
    a.click();
    URL.revokeObjectURL(url);
    setIsFileDropdownOpen(false);
    showNotification('Exported .md');
  };

  const handleSaveToFilesAsIpynb = async () => {
    const ipynbJson = cellsToIpynbJson(cells, notebookTitle);
    const fileName = `${notebookTitle.endsWith('.ipynb') ? notebookTitle : `${notebookTitle}.ipynb`}`;
    await dbSaveFile({
      id: notebookId,
      name: fileName,
      language: 'json',
      content: ipynbJson,
    });
    setIsFileDropdownOpen(false);
    showNotification(`Synced "${fileName}" to /files!`);
  };

  // Import .ipynb file
  const handleImportIpynb = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (ev) => {
      const text = ev.target?.result as string;
      const parsed = ipynbJsonToCells(text);
      const newId = `nb_${Date.now()}`;
      const cleanTitle = file.name.replace(/\.ipynb$/, '');
      setNotebookId(newId);
      setNotebookTitle(cleanTitle);
      setCells(parsed.cells);
      setExecutionIndex(1);
      await saveNotebookToDB(parsed.cells, cleanTitle, newId);
      await refreshStoredNotebooks();
      showNotification(`Imported: ${file.name}`);
    };
    reader.readAsText(file);
  };

  if (isRedirectingToFiles) {
    return (
      <div className="min-h-screen w-full flex flex-col items-center justify-center bg-[#070d19] text-white select-none p-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          className="flex flex-col items-center space-y-6 max-w-sm text-center"
        >
          <div className="p-4 rounded-3xl bg-blue-500/10 border border-blue-500/30 text-blue-400 shadow-[0_0_30px_rgba(59,130,246,0.2)]">
            <BookOpen className="w-8 h-8" />
          </div>

          {/* Minimalist 3-Dot Animated Pulse */}
          <div className="flex items-center gap-2.5">
            <motion.span
              className="w-2.5 h-2.5 rounded-full bg-blue-400"
              animate={{ scale: [1, 1.5, 1], opacity: [0.35, 1, 0.35] }}
              transition={{ duration: 0.9, repeat: Infinity, delay: 0 }}
            />
            <motion.span
              className="w-2.5 h-2.5 rounded-full bg-emerald-400"
              animate={{ scale: [1, 1.5, 1], opacity: [0.35, 1, 0.35] }}
              transition={{ duration: 0.9, repeat: Infinity, delay: 0.2 }}
            />
            <motion.span
              className="w-2.5 h-2.5 rounded-full bg-cyan-400"
              animate={{ scale: [1, 1.5, 1], opacity: [0.35, 1, 0.35] }}
              transition={{ duration: 0.9, repeat: Infinity, delay: 0.4 }}
            />
          </div>

          <div className="space-y-1.5">
            <h2 className="text-sm font-bold text-white tracking-wide">Opening File Explorer</h2>
            <p className="text-xs text-slate-400 font-mono leading-relaxed">
              No active notebook open. Redirecting to workspace directory...
            </p>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div
      id="notebook-screen-container"
      onContextMenu={(e) => {
        e.preventDefault();
        setContextMenu({ x: e.clientX, y: e.clientY });
      }}
      className="min-h-screen w-full flex flex-col bg-[#050e09] text-[#dae2fd] select-none relative overflow-hidden"
    >
      {/* Toast Notification */}
      <AnimatePresence>
        {copiedNotification && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-4 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-xl bg-[#091f14] border border-[#00e676]/60 text-white font-medium text-xs shadow-[0_0_20px_rgba(0,230,118,0.4)] flex items-center gap-2"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#00e676]" />
            <span>{copiedNotification}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* CONSOLIDATED UNIFIED HEADER */}
      <header className="w-full border-b border-[#00e676]/20 bg-[#06140d]/95 backdrop-blur-md px-3 sm:px-4 py-2 flex items-center justify-between z-30 shrink-0 h-13 gap-2">
        {/* Left: Back + Title + AutoSave */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            onClick={() => onNavigate('landing', 'push_back')}
            className="p-1.5 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 text-white/80 hover:text-white transition-all cursor-pointer shrink-0"
            title="Back to Workspace Hub"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-1.5 min-w-0">
            <div className="shrink-0 flex items-center justify-center">
              <NBLogo size="xs" showText={false} />
            </div>

            <div className="flex items-center gap-1 min-w-0">
              <input
                type="text"
                value={notebookTitle}
                onChange={(e) => {
                  setNotebookTitle(e.target.value);
                  isDirtyRef.current = true;
                  setSaveStatus('dirty');
                }}
                className="bg-transparent border-b border-transparent hover:border-white/20 focus:border-[#00e676] text-sm font-semibold text-white focus:outline-none px-1 py-0.5 max-w-[120px] sm:max-w-[180px] md:max-w-[240px] truncate"
                title="Click to rename notebook"
              />
              <span className="text-[10px] font-mono text-white/40 shrink-0">.ipynb</span>
            </div>

            {/* Autosave Status Pill */}
            <button
              onClick={() => {
                setIsAutoSaveEnabled((prev) => {
                  const next = !prev;
                  showNotification(next ? 'Autosave enabled (30s)' : 'Autosave disabled');
                  return next;
                });
              }}
              className="hidden lg:flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-mono border border-white/10 bg-black/40 hover:border-white/20 transition-all cursor-pointer select-none"
              title={`Click to toggle autosave (currently ${isAutoSaveEnabled ? 'ON - 30s' : 'OFF'})`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  saveStatus === 'saved'
                    ? 'bg-[#00e676]'
                    : saveStatus === 'saving'
                    ? 'bg-amber-400 animate-pulse'
                    : 'bg-yellow-400'
                }`}
              />
              <span className="text-white/60">
                {saveStatus === 'saved' ? 'Saved' : saveStatus === 'saving' ? 'Saving...' : 'Unsaved'}
              </span>
            </button>
          </div>
        </div>

        {/* Center: Kernel Status Indicator */}
        <div
          className="hidden md:flex items-center gap-2 px-2.5 py-1 rounded-full bg-black/50 border border-white/10 text-xs font-mono select-none"
          title="Python 3.11 WASM Engine"
        >
          <span
            className={`w-2 h-2 rounded-full ${
              isKernelBusy
                ? 'bg-amber-400 animate-ping'
                : isKernelReady
                ? 'bg-[#00e676]'
                : 'bg-red-400 animate-pulse'
            }`}
          />
          <span className="text-white/80 text-[11px]">
            {isKernelBusy ? 'Kernel Busy...' : kernelStatusText}
          </span>
        </div>

        {/* Right: Consolidated Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Run Split Button */}
          <div className="relative flex items-center" data-dropdown-container>
            <button
              onClick={() => activeCellId && handleRunCell(activeCellId, true)}
              disabled={!activeCellId || isKernelBusy}
              className="px-2.5 py-1.5 rounded-l-lg bg-[#00e676] hover:bg-[#00c853] text-[#06140d] font-bold text-xs flex items-center gap-1 transition-all cursor-pointer disabled:opacity-40 shadow-[0_0_12px_rgba(0,230,118,0.2)]"
              title="Run active cell and advance (Shift+Enter)"
            >
              <Play className="w-3 h-3 fill-current" />
              <span className="hidden sm:inline">Run</span>
            </button>
            <button
              onClick={() => setIsRunDropdownOpen(!isRunDropdownOpen)}
              className="px-1.5 py-1.5 rounded-r-lg bg-[#00c853] hover:bg-[#00b34a] text-[#06140d] font-bold border-l border-black/20 text-xs cursor-pointer transition-all"
              title="Run Options"
            >
              <ChevronDown className="w-3 h-3" />
            </button>

            {isRunDropdownOpen && (
              <div className="absolute right-0 top-full mt-1.5 w-48 rounded-xl bg-[#091f14] border border-[#00e676]/30 shadow-2xl p-1 z-50 space-y-0.5 text-xs font-medium">
                <button
                  onClick={() => {
                    if (activeCellId) handleRunCell(activeCellId, true);
                    setIsRunDropdownOpen(false);
                  }}
                  className="w-full px-2.5 py-1.5 rounded-lg text-left text-white hover:bg-white/10 flex items-center justify-between cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Play className="w-3.5 h-3.5 text-[#00e676]" />
                    Run Cell
                  </span>
                  <kbd className="text-[10px] font-mono text-white/40">Shift+↵</kbd>
                </button>
                <button
                  onClick={() => {
                    handleRunAllCells();
                    setIsRunDropdownOpen(false);
                  }}
                  className="w-full px-2.5 py-1.5 rounded-lg text-left text-white hover:bg-white/10 flex items-center justify-between cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <PlaySquare className="w-3.5 h-3.5 text-emerald-400" />
                    Run All
                  </span>
                  <kbd className="text-[10px] font-mono text-white/40">Ctrl+Shift+↵</kbd>
                </button>
                <button
                  onClick={() => {
                    handleRestartKernel();
                    setIsRunDropdownOpen(false);
                  }}
                  className="w-full px-2.5 py-1.5 rounded-lg text-left text-red-300 hover:bg-red-950/40 flex items-center gap-2 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Restart Kernel
                </button>
              </div>
            )}
          </div>

          {/* Quick Add Cell */}
          <button
            onClick={() => handleAddCell('code', activeCellId || undefined)}
            className="px-2 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-white text-xs font-medium flex items-center gap-1 cursor-pointer transition-all"
            title="Insert Code Cell"
          >
            <Plus className="w-3.5 h-3.5 text-[#00e676]" />
            <span className="hidden sm:inline">Code</span>
          </button>
          <button
            onClick={() => handleAddCell('markdown', activeCellId || undefined)}
            className="px-2 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-white text-xs font-medium flex items-center gap-1 cursor-pointer transition-all"
            title="Insert Text Cell"
          >
            <Plus className="w-3.5 h-3.5 text-blue-400" />
            <span className="hidden sm:inline">Text</span>
          </button>

          {/* Tools Menu Dropdown */}
          <div className="relative" data-dropdown-container>
            <button
              onClick={() => setIsToolsDropdownOpen(!isToolsDropdownOpen)}
              className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-white/80 hover:text-white text-xs font-medium flex items-center gap-1.5 cursor-pointer transition-all"
              title="Tools & Analyzers"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#00e676]" />
              <span className="hidden md:inline">Tools</span>
              <ChevronDown className="w-3 h-3 text-white/40" />
            </button>

            {isToolsDropdownOpen && (
              <div className="absolute right-0 top-full mt-1.5 w-56 rounded-xl bg-[#091f14] border border-[#00e676]/30 shadow-2xl p-1 z-50 space-y-0.5 text-xs font-medium">
                <button
                  onClick={() => {
                    onNavigate('presentation', 'push', { file: notebookId });
                    setIsToolsDropdownOpen(false);
                  }}
                  className="w-full px-2.5 py-1.5 rounded-lg text-left text-purple-300 hover:bg-purple-500/15 flex items-center gap-2.5 cursor-pointer"
                >
                  <Tv className="w-3.5 h-3.5 text-purple-400" />
                  <span>Present Slides (Web Page)</span>
                </button>
                <button
                  onClick={() => {
                    onNavigate('profiler', 'push', { file: notebookId });
                    setIsToolsDropdownOpen(false);
                  }}
                  className="w-full px-2.5 py-1.5 rounded-lg text-left text-cyan-300 hover:bg-cyan-500/15 flex items-center gap-2.5 cursor-pointer"
                >
                  <Table className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Data Profiler (Web Page)</span>
                </button>
                <button
                  onClick={() => {
                    setActiveSidebarTab((prev) => (prev === 'variables' ? null : 'variables'));
                    refreshVariableInspector();
                    setIsToolsDropdownOpen(false);
                  }}
                  className="w-full px-2.5 py-1.5 rounded-lg text-left text-teal-300 hover:bg-teal-500/15 flex items-center justify-between cursor-pointer"
                >
                  <span className="flex items-center gap-2.5">
                    <Variable className="w-3.5 h-3.5 text-teal-400" />
                    <span>Variables Inspector</span>
                  </span>
                  <span className="text-[10px] font-mono text-white/40">
                    {activeVariables.length > 0 ? `(${activeVariables.length})` : ''}
                  </span>
                </button>
                <button
                  onClick={() => {
                    setActiveSidebarTab((prev) => (prev === 'snippets' ? null : 'snippets'));
                    setIsToolsDropdownOpen(false);
                  }}
                  className="w-full px-2.5 py-1.5 rounded-lg text-left text-blue-300 hover:bg-blue-500/15 flex items-center gap-2.5 cursor-pointer"
                >
                  <CodeXml className="w-3.5 h-3.5 text-blue-400" />
                  <span>Snippets Library</span>
                </button>
                <button
                  onClick={() => {
                    onNavigate('templates', 'push', { file: notebookId });
                    setIsToolsDropdownOpen(false);
                  }}
                  className="w-full px-2.5 py-1.5 rounded-lg text-left text-emerald-300 hover:bg-emerald-500/15 flex items-center gap-2.5 cursor-pointer"
                >
                  <LayoutTemplate className="w-3.5 h-3.5 text-[#00e676]" />
                  <span>Starter Templates (Web Page)</span>
                </button>
                <button
                  onClick={() => {
                    onNavigate('pip', 'push', { file: notebookId });
                    setIsToolsDropdownOpen(false);
                  }}
                  className="w-full px-2.5 py-1.5 rounded-lg text-left text-amber-300 hover:bg-amber-500/15 flex items-center gap-2.5 cursor-pointer"
                >
                  <Package className="w-3.5 h-3.5 text-amber-400" />
                  <span>PIP Packages Hub (Web Page)</span>
                </button>
                <button
                  onClick={() => {
                    onNavigate('history', 'push', { file: notebookId });
                    setIsToolsDropdownOpen(false);
                  }}
                  className="w-full px-2.5 py-1.5 rounded-lg text-left text-white hover:bg-white/10 flex items-center gap-2.5 cursor-pointer"
                >
                  <History className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Version History (Web Page)</span>
                </button>
                <button
                  onClick={() => {
                    onNavigate('settings', 'push', { tab: 'notebook', file: notebookId });
                    setIsToolsDropdownOpen(false);
                  }}
                  className="w-full px-2.5 py-1.5 rounded-lg text-left text-blue-300 hover:bg-blue-500/15 flex items-center gap-2.5 cursor-pointer"
                >
                  <Settings className="w-3.5 h-3.5 text-blue-400" />
                  <span>Notebook Settings (Web Page)</span>
                </button>
                <div className="h-px bg-white/10 my-1" />
                <button
                  onClick={() => {
                    setIsDmcaOpen(true);
                    setIsToolsDropdownOpen(false);
                  }}
                  className="w-full px-2.5 py-1.5 rounded-lg text-left text-rose-300 hover:bg-rose-500/15 flex items-center gap-2.5 cursor-pointer font-medium"
                >
                  <Copyright className="w-3.5 h-3.5 text-rose-400" />
                  <span>DMCA Copyright Notice</span>
                </button>
                <button
                  onClick={() => {
                    handleFormatAllCells();
                    setIsToolsDropdownOpen(false);
                  }}
                  className="w-full px-2.5 py-1.5 rounded-lg text-left text-amber-200 hover:bg-amber-500/15 flex items-center gap-2.5 cursor-pointer"
                >
                  <Wand2 className="w-3.5 h-3.5" />
                  <span>Format All (PEP 8)</span>
                </button>
              </div>
            )}
          </div>

          {/* File Menu Dropdown */}
          <div className="relative" data-dropdown-container>
            <button
              onClick={() => setIsFileDropdownOpen(!isFileDropdownOpen)}
              className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-white/80 hover:text-white text-xs font-medium flex items-center gap-1.5 cursor-pointer transition-all"
              title="File Operations & Export"
            >
              <FileText className="w-3.5 h-3.5 text-emerald-400" />
              <span className="hidden md:inline">File</span>
              <ChevronDown className="w-3 h-3 text-white/40" />
            </button>

            {isFileDropdownOpen && (
              <div className="absolute right-0 top-full mt-1.5 w-56 rounded-xl bg-[#091f14] border border-[#00e676]/30 shadow-2xl p-1 z-50 space-y-0.5 text-xs font-medium">
                <button
                  onClick={() => {
                    handleManualSave();
                    setIsFileDropdownOpen(false);
                  }}
                  className="w-full px-2.5 py-1.5 rounded-lg text-left bg-[#00e676]/15 text-[#00e676] font-bold flex items-center justify-between cursor-pointer hover:bg-[#00e676]/25"
                >
                  <span className="flex items-center gap-2">
                    <Save className="w-3.5 h-3.5" />
                    Save Notebook
                  </span>
                  <kbd className="text-[10px] font-mono text-emerald-400/70">Ctrl+S</kbd>
                </button>
                <button
                  onClick={() => {
                    handleNewNotebook();
                    setIsFileDropdownOpen(false);
                  }}
                  className="w-full px-2.5 py-1.5 rounded-lg text-left text-white hover:bg-white/10 flex items-center justify-between cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <FilePlus className="w-3.5 h-3.5 text-[#00e676]" />
                    New Notebook
                  </span>
                  <kbd className="text-[10px] font-mono text-white/40">Ctrl+Shift+N</kbd>
                </button>
                <button
                  onClick={() => {
                    onNavigate('files', 'morph');
                    setIsFileDropdownOpen(false);
                  }}
                  className="w-full px-2.5 py-1.5 rounded-lg text-left text-white hover:bg-white/10 flex items-center justify-between cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <FolderOpen className="w-3.5 h-3.5 text-emerald-400" />
                    Open /files Manager
                  </span>
                  <kbd className="text-[10px] font-mono text-white/40">Ctrl+Shift+F</kbd>
                </button>
                <button
                  onClick={() => {
                    setIsStorageModalOpen(true);
                    setIsFileDropdownOpen(false);
                  }}
                  className="w-full px-2.5 py-1.5 rounded-lg text-left text-white hover:bg-white/10 flex items-center gap-2 cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Saved Notebooks</span>
                </button>
                <div className="h-px bg-white/10 my-1" />
                <button
                  onClick={() => {
                    fileInputRef.current?.click();
                    setIsFileDropdownOpen(false);
                  }}
                  className="w-full px-2.5 py-1.5 rounded-lg text-left text-white hover:bg-white/10 flex items-center gap-2 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5 text-blue-400" />
                  <span>Import .ipynb File</span>
                </button>
                <button
                  onClick={handleExportIpynb}
                  className="w-full px-2.5 py-1.5 rounded-lg text-left text-white hover:bg-white/10 flex items-center justify-between cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Download className="w-3.5 h-3.5 text-emerald-400" />
                    Export (.ipynb)
                  </span>
                  <span className="text-[10px] font-mono text-emerald-400">Jupyter</span>
                </button>
                <button
                  onClick={handleExportPy}
                  className="w-full px-2.5 py-1.5 rounded-lg text-left text-white hover:bg-white/10 flex items-center justify-between cursor-pointer"
                >
                  <span>Export Python (.py)</span>
                  <span className="text-[10px] font-mono text-blue-400">Code</span>
                </button>
                <button
                  onClick={handleExportHtml}
                  className="w-full px-2.5 py-1.5 rounded-lg text-left text-white hover:bg-white/10 flex items-center justify-between cursor-pointer"
                >
                  <span>Export HTML (.html)</span>
                  <span className="text-[10px] font-mono text-amber-400">Doc</span>
                </button>
                <button
                  onClick={handleExportMarkdown}
                  className="w-full px-2.5 py-1.5 rounded-lg text-left text-white hover:bg-white/10 flex items-center justify-between cursor-pointer"
                >
                  <span>Export Markdown (.md)</span>
                  <span className="text-[10px] font-mono text-teal-400">Notes</span>
                </button>
                <div className="h-px bg-white/10 my-1" />
                <button
                  onClick={() => {
                    setIsShortcutsModalOpen(true);
                    setIsFileDropdownOpen(false);
                  }}
                  className="w-full px-2.5 py-1.5 rounded-lg text-left text-white/70 hover:text-white hover:bg-white/10 flex items-center gap-2 cursor-pointer"
                >
                  <Keyboard className="w-3.5 h-3.5 text-[#00e676]" />
                  <span>Shortcuts Guide</span>
                </button>
              </div>
            )}
          </div>

          {/* Dedicated Separate Settings Menu Button */}
          <button
            onClick={() => onNavigate('settings', 'push', { tab: 'notebook', file: notebookId })}
            className="px-2.5 py-1.5 rounded-lg bg-blue-500/15 hover:bg-blue-500/25 border border-blue-500/30 text-blue-300 hover:text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all shadow-[0_0_10px_rgba(59,130,246,0.15)]"
            title="Notebook 5.1 Preferences (Ctrl+,)"
          >
            <Settings className="w-3.5 h-3.5 text-blue-400" />
            <span className="hidden sm:inline">Settings</span>
          </button>

          {/* Zen Focus Mode Toggle */}
          <button
            onClick={() => {
              setIsZenMode(!isZenMode);
              showNotification(!isZenMode ? 'Zen Focus Mode active' : 'Standard View restored');
            }}
            className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
              isZenMode
                ? 'bg-[#00e676]/20 border-[#00e676] text-[#00e676]'
                : 'bg-white/5 border-white/10 text-white/70 hover:text-white'
            }`}
            title={isZenMode ? 'Exit Zen Focus Mode' : 'Enter Zen Focus Mode'}
          >
            {isZenMode ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>

          {/* Hidden Import File Input */}
          <input
            ref={fileInputRef}
            type="file"
            accept=".ipynb,.json"
            className="hidden"
            onChange={handleImportIpynb}
          />
        </div>
      </header>

      {/* MAIN NOTEBOOK CANVAS & SIDE DRAWER */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Cells Stream */}
        <main className="flex-1 overflow-y-auto p-3 sm:p-5 md:p-6 space-y-4 max-w-5xl mx-auto w-full pb-20 md:pb-6">
          <AnimatePresence mode="popLayout">
            {cells.map((cell, index) => (
              <NotebookCellCard
                key={cell.id}
                cell={cell}
                index={index}
                totalCells={cells.length}
                isActive={activeCellId === cell.id}
                isZenMode={isZenMode}
                notebookSettings={notebookSettings}
                activeInputPrompt={activeInputPrompt}
                inputInputValue={inputInputValue}
                setInputInputValue={setInputInputValue}
                onInputSubmit={handleInputSubmit}
                onSetActiveCellId={handleSetActiveCellId}
                onContentChange={handleCellContentChange}
                onRunCell={(id) => handleRunCell(id, false)}
                onRunCellAndAdvance={(id) => handleRunCell(id, true)}
                onRunCellAndInsertBelow={async (id) => {
                  await handleRunCell(id, false);
                  handleAddCell('code', id);
                }}
                onFormatCell={handleFormatCell}
                onToggleCollapseCode={handleToggleCollapseCode}
                onToggleCollapseOutput={handleToggleCollapseOutput}
                onMoveCell={handleMoveCell}
                onDuplicateCell={handleDuplicateCell}
                onDeleteCell={handleDeleteCell}
                onClearOutput={handleClearCellOutput}
                onOpenAiAssistant={handleOpenAiAssistant}
                onOpenPlotModal={handleOpenPlotModal}
                onContextMenu={(cellId, cellType, x, y) => {
                  setContextMenu({
                    x,
                    y,
                    cellId,
                    cellType,
                  });
                }}
              />
            ))}
          </AnimatePresence>

          {/* Bottom Add Buttons */}
          <div className="flex justify-center gap-3 py-6">
            <button
              onClick={() => handleAddCell('code')}
              className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs text-white font-semibold flex items-center gap-2 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4 text-[#00e676]" />
              <span>Add Code Cell</span>
            </button>
            <button
              onClick={() => handleAddCell('markdown')}
              className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs text-white font-semibold flex items-center gap-2 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4 text-blue-400" />
              <span>Add Markdown Cell</span>
            </button>
          </div>
        </main>

        {/* UNIFIED SIDE DRAWER (Variables & Snippets) */}
        {activeSidebarTab && (
          <>
            {/* Desktop Side Drawer */}
            <aside className="hidden md:flex w-80 border-l border-white/10 bg-[#081910] flex-col justify-between shrink-0 overflow-hidden z-20 shadow-2xl">
              {/* Sidebar Tab Header */}
              <div className="p-3 border-b border-white/10 bg-black/40 flex items-center justify-between">
                <div className="flex items-center gap-1 bg-black/50 p-0.5 rounded-lg border border-white/10">
                  <button
                    onClick={() => {
                      setActiveSidebarTab('variables');
                      refreshVariableInspector();
                    }}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                      activeSidebarTab === 'variables'
                        ? 'bg-[#00e676] text-black shadow'
                        : 'text-white/60 hover:text-white'
                    }`}
                  >
                    <Variable className="w-3 h-3" />
                    <span>Variables ({activeVariables.length})</span>
                  </button>
                  <button
                    onClick={() => setActiveSidebarTab('snippets')}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                      activeSidebarTab === 'snippets'
                        ? 'bg-[#00e676] text-black shadow'
                        : 'text-white/60 hover:text-white'
                    }`}
                  >
                    <CodeXml className="w-3 h-3" />
                    <span>Snippets</span>
                  </button>
                </div>

                <button
                  onClick={() => setActiveSidebarTab(null)}
                  className="p-1 rounded-lg text-white/40 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                  title="Close Side Panel"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Sidebar Body */}
              <div className="flex-1 overflow-y-auto p-3 space-y-3">
                {activeSidebarTab === 'variables' ? (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[11px] text-white/50 px-1">
                      <span>Global Memory State</span>
                      <button
                        onClick={refreshVariableInspector}
                        className="text-[#00e676] hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" /> Refresh
                      </button>
                    </div>

                    {activeVariables.length === 0 ? (
                      <div className="p-6 text-center text-xs text-white/40 bg-black/30 rounded-xl border border-white/5 space-y-1">
                        <Variable className="w-6 h-6 mx-auto text-white/20 mb-2" />
                        <p className="font-semibold text-white/60">No Active Variables</p>
                        <p className="text-[11px]">Run Python cells to inspect live globals.</p>
                      </div>
                    ) : (
                      activeVariables.map((v) => (
                        <div key={v.name} className="p-2.5 rounded-xl bg-black/40 border border-white/10 space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-mono font-bold text-[#00e676]">{v.name}</span>
                            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white/5 text-white/60">
                              {v.type}
                            </span>
                          </div>
                          <div className="text-[11px] font-mono text-white/70 truncate">{v.value}</div>
                        </div>
                      ))
                    )}
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-white/40 absolute left-2.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        placeholder="Search Python snippets..."
                        value={snippetSearch}
                        onChange={(e) => setSnippetSearch(e.target.value)}
                        className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-black/40 border border-white/10 text-xs text-white placeholder:text-white/30 focus:outline-none focus:border-[#00e676]"
                      />
                    </div>

                    <div className="space-y-2">
                      {CODE_SNIPPETS.filter(
                        (s) =>
                          !snippetSearch ||
                          s.title.toLowerCase().includes(snippetSearch.toLowerCase()) ||
                          s.category.toLowerCase().includes(snippetSearch.toLowerCase()) ||
                          s.code.toLowerCase().includes(snippetSearch.toLowerCase())
                      ).map((snippet) => (
                        <div
                          key={snippet.id}
                          className="p-2.5 rounded-xl bg-black/40 border border-white/10 hover:border-[#00e676]/40 transition-all space-y-1.5"
                        >
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-semibold text-white truncate">{snippet.title}</span>
                            <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-[#00e676]/10 text-[#00e676]">
                              {snippet.category}
                            </span>
                          </div>
                          <pre className="p-2 rounded bg-black/60 text-[10px] font-mono text-emerald-300/80 overflow-x-auto max-h-16">
                            {snippet.code}
                          </pre>
                          <button
                            onClick={() => handleInsertSnippet(snippet)}
                            className="w-full py-1 rounded bg-white/10 hover:bg-[#00e676] hover:text-black font-semibold text-[10px] text-white transition-all cursor-pointer flex items-center justify-center gap-1"
                          >
                            <Plus className="w-3 h-3" />
                            <span>Insert into Cell</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </aside>

            {/* Mobile Full Screen Menu Overlay */}
            <div
              id="notebook-mobile-fullscreen-menu"
              className="flex md:hidden fixed inset-0 z-50 bg-[#081910] flex-col w-full h-full overflow-hidden animate-in fade-in slide-in-from-bottom-2 duration-200"
            >
              {/* Header */}
              <div className="h-14 bg-black/60 border-b border-emerald-500/20 px-3.5 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-[#00e676]/20 text-[#00e676] border border-[#00e676]/30">
                    {activeSidebarTab === 'variables' ? <Variable className="w-4 h-4" /> : <CodeXml className="w-4 h-4" />}
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                      {activeSidebarTab === 'variables' ? 'Memory Variables' : 'Code Snippets'}
                    </h3>
                    <p className="text-[10px] text-white/50">
                      {activeSidebarTab === 'variables' ? `${activeVariables.length} active in memory` : 'Ready-to-use Python blocks'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setActiveSidebarTab(null)}
                    className="px-2.5 py-1.5 rounded-lg bg-[#00e676] text-black text-xs font-bold flex items-center gap-1.5 active:scale-95 transition-all cursor-pointer"
                  >
                    <Code2 className="w-3.5 h-3.5" />
                    <span>Back to Cells</span>
                  </button>
                  <button
                    onClick={() => setActiveSidebarTab(null)}
                    className="p-1.5 rounded-lg bg-white/10 text-white/70 hover:text-white cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Mobile Quick-switch tab strip */}
              <div className="h-10 bg-black/40 border-b border-white/10 px-3 flex items-center gap-2 shrink-0">
                <button
                  onClick={() => {
                    setActiveSidebarTab('variables');
                    refreshVariableInspector();
                  }}
                  className={`px-3 py-1 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                    activeSidebarTab === 'variables' ? 'bg-[#00e676] text-black shadow' : 'text-white/60 hover:text-white'
                  }`}
                >
                  <Variable className="w-3.5 h-3.5" />
                  <span>Variables ({activeVariables.length})</span>
                </button>
                <button
                  onClick={() => setActiveSidebarTab('snippets')}
                  className={`px-3 py-1 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                    activeSidebarTab === 'snippets' ? 'bg-[#00e676] text-black shadow' : 'text-white/60 hover:text-white'
                  }`}
                >
                  <CodeXml className="w-3.5 h-3.5" />
                  <span>Snippets</span>
                </button>
              </div>

              {/* Mobile Body */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {activeSidebarTab === 'variables' ? (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[11px] text-white/50 px-1">
                      <span>Global Memory State</span>
                      <button
                        onClick={refreshVariableInspector}
                        className="text-[#00e676] hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" /> Refresh
                      </button>
                    </div>

                    {activeVariables.length === 0 ? (
                      <div className="p-8 text-center text-xs text-white/40 bg-black/30 rounded-xl border border-white/5 space-y-2">
                        <Variable className="w-8 h-8 mx-auto text-white/20 mb-2" />
                        <p className="font-semibold text-white/60 text-sm">No Active Variables</p>
                        <p className="text-xs">Run Python cells in the notebook to inspect live globals and variables.</p>
                      </div>
                    ) : (
                      activeVariables.map((v) => (
                        <div key={v.name} className="p-3 rounded-xl bg-black/40 border border-white/10 space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-mono font-bold text-[#00e676] text-sm">{v.name}</span>
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/5 text-white/60">
                              {v.type}
                            </span>
                          </div>
                          <div className="text-xs font-mono text-white/80 break-all">{v.value}</div>
                        </div>
                      ))
                    )}
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="relative">
                      <Search className="w-4 h-4 text-white/40 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        placeholder="Search Python snippets..."
                        value={snippetSearch}
                        onChange={(e) => setSnippetSearch(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 rounded-xl bg-black/40 border border-white/10 text-xs text-white placeholder:text-white/30 focus:outline-none focus:border-[#00e676]"
                      />
                    </div>

                    <div className="space-y-2.5">
                      {CODE_SNIPPETS.filter(
                        (s) =>
                          !snippetSearch ||
                          s.title.toLowerCase().includes(snippetSearch.toLowerCase()) ||
                          s.category.toLowerCase().includes(snippetSearch.toLowerCase()) ||
                          s.code.toLowerCase().includes(snippetSearch.toLowerCase())
                      ).map((snippet) => (
                        <div
                          key={snippet.id}
                          className="p-3 rounded-xl bg-black/40 border border-white/10 hover:border-[#00e676]/40 transition-all space-y-2"
                        >
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-semibold text-white">{snippet.title}</span>
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#00e676]/10 text-[#00e676]">
                              {snippet.category}
                            </span>
                          </div>
                          <pre className="p-2.5 rounded bg-black/60 text-xs font-mono text-emerald-300/90 overflow-x-auto max-h-28">
                            {snippet.code}
                          </pre>
                          <button
                            onClick={() => {
                              handleInsertSnippet(snippet);
                              setActiveSidebarTab(null);
                            }}
                            className="w-full py-2 rounded-lg bg-[#00e676] text-black font-bold text-xs transition-all cursor-pointer flex items-center justify-center gap-1.5 active:scale-98 shadow-sm"
                          >
                            <Plus className="w-3.5 h-3.5 text-black" />
                            <span>Insert into Active Cell & Close</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>

      {/* Mobile Bottom Mini Icons Bar */}
      <nav
        id="notebook-mobile-bottom-bar"
        aria-label="Notebook Mobile Bar"
        className="flex md:hidden fixed bottom-0 left-0 right-0 h-14 bg-[#081910]/98 backdrop-blur-xl border-t border-emerald-500/20 items-center justify-around px-2 z-40 select-none shadow-[0_-4px_24px_rgba(0,0,0,0.6)]"
      >
        <button
          onClick={() => handleAddCell('code')}
          className="flex flex-col items-center justify-center py-1 px-2 rounded-xl text-emerald-400 hover:text-white transition-all cursor-pointer active:scale-95"
          title="Add Code Cell"
        >
          <Plus className="w-4 h-4 text-[#00e676]" />
          <span className="text-[9px] font-medium mt-0.5">+ Code</span>
        </button>

        <button
          onClick={() => handleAddCell('markdown')}
          className="flex flex-col items-center justify-center py-1 px-2 rounded-xl text-blue-400 hover:text-white transition-all cursor-pointer active:scale-95"
          title="Add Markdown Cell"
        >
          <FileText className="w-4 h-4 text-blue-400" />
          <span className="text-[9px] font-medium mt-0.5">+ Text</span>
        </button>

        <button
          onClick={handleRunAllCells}
          className="flex flex-col items-center justify-center py-1 px-2.5 rounded-xl bg-[#00e676] text-black font-bold shadow-[0_0_12px_rgba(0,230,118,0.4)] active:scale-95 transition-all cursor-pointer"
          title="Run All Cells"
        >
          <Play className="w-4 h-4 fill-black text-black" />
          <span className="text-[9px] font-bold mt-0.5 leading-none">Run All</span>
        </button>

        <button
          onClick={() => {
            if (activeSidebarTab === 'variables') {
              setActiveSidebarTab(null);
            } else {
              setActiveSidebarTab('variables');
              refreshVariableInspector();
            }
          }}
          className={`flex flex-col items-center justify-center py-1 px-2 rounded-xl transition-all cursor-pointer active:scale-95 ${
            activeSidebarTab === 'variables' ? 'text-[#00e676] bg-white/[0.08]' : 'text-zinc-400 hover:text-white'
          }`}
          title="Variables Inspector"
        >
          <Variable className="w-4 h-4" />
          <span className="text-[9px] font-medium mt-0.5">Variables</span>
        </button>

        <button
          onClick={() => {
            if (activeSidebarTab === 'snippets') {
              setActiveSidebarTab(null);
            } else {
              setActiveSidebarTab('snippets');
            }
          }}
          className={`flex flex-col items-center justify-center py-1 px-2 rounded-xl transition-all cursor-pointer active:scale-95 ${
            activeSidebarTab === 'snippets' ? 'text-[#00e676] bg-white/[0.08]' : 'text-zinc-400 hover:text-white'
          }`}
          title="Code Snippets"
        >
          <CodeXml className="w-4 h-4" />
          <span className="text-[9px] font-medium mt-0.5">Snippets</span>
        </button>

        <button
          onClick={() => onNavigate('ide', 'morph')}
          className="flex flex-col items-center justify-center py-1 px-2 rounded-xl text-zinc-400 hover:text-white transition-all cursor-pointer active:scale-95"
          title="Switch to Monaco IDE"
        >
          <Code2 className="w-4 h-4 text-sky-400" />
          <span className="text-[9px] font-medium mt-0.5">IDE</span>
        </button>
      </nav>

      {/* MINIMAL BOTTOM STATUS BAR (Desktop) */}
      <footer className="w-full h-6 border-t border-white/10 bg-[#06140d] px-3 hidden md:flex items-center justify-between text-[10px] font-mono text-white/50 z-20 shrink-0 select-none">
        <div className="flex items-center gap-3">
          <span>
            {cells.length} cells ({cells.filter((c) => c.type === 'code').length} code,{' '}
            {cells.filter((c) => c.type === 'markdown').length} text)
          </span>
          {activeCellId && (
            <span className="hidden sm:inline text-white/40">
              • Active: Cell {cells.findIndex((c) => c.id === activeCellId) + 1}
            </span>
          )}
        </div>
        <div className="hidden md:flex items-center gap-2 text-white/40">
          <span>Shift+↵ Run</span>
          <span>•</span>
          <span>Ctrl+S Save</span>
          <span>•</span>
          <span>Right-click Menu</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[#00e676]/80 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-[#00e676]" />
            Pyodide 3.11 WASM
          </span>
        </div>
      </footer>

      {/* RIGHT-CLICK CONTEXT MENU */}
      {contextMenu && (
        <NotebookContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          cellId={contextMenu.cellId}
          cellType={contextMenu.cellType}
          onClose={() => setContextMenu(null)}
          onRunCell={(id) => handleRunCell(id)}
          onRunAllCells={handleRunAllCells}
          onAddCellAbove={(id, type) => {
            const idx = cells.findIndex((c) => c.id === id);
            const newCell: NotebookCell = {
              id: `cell_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
              type,
              content: type === 'code' ? '# Enter python code\n' : '### Note\n',
            };
            const copy = [...cells];
            copy.splice(Math.max(0, idx), 0, newCell);
            setCells(copy);
            setActiveCellId(newCell.id);
          }}
          onAddCellBelow={(id, type) => handleAddCell(type, id)}
          onToggleCellType={handleToggleCellType}
          onDuplicateCell={handleDuplicateCell}
          onMoveCell={handleMoveCell}
          onClearCellOutput={handleClearCellOutput}
          onDeleteCell={handleDeleteCell}
          onFormatCell={handleFormatCell}
          onAiAssist={(id) => {
            const found = cells.find((c) => c.id === id);
            if (found) setAiAssistantCell(found);
          }}
          onClearAllOutputs={handleClearAllOutputs}
          onNewNotebook={handleNewNotebook}
          onSaveNotebook={() => {
            saveNotebookToDB(cells, notebookTitle);
            showNotification(`Saved "${notebookTitle}.ipynb" to Workspace!`);
          }}
          onOpenFiles={() => onNavigate('files', 'morph')}
          onOpenPackages={() => setIsPackageModalOpen(true)}
          onOpenVariables={() => {
            setActiveSidebarTab('variables');
            refreshVariableInspector();
          }}
          onOpenTemplates={() => setIsTemplatesModalOpen(true)}
          onOpenPresentation={() => setIsPresentationOpen(true)}
          onOpenDataProfiler={() => setIsDataProfilerOpen(true)}
          onOpenSnapshots={() => setIsSnapshotHistoryOpen(true)}
          onExportIpynb={handleExportIpynb}
        />
      )}

      {/* DECLUTTERED PIP PACKAGE MODAL */}
      <NotebookPipModal
        isOpen={isPackageModalOpen}
        onClose={() => setIsPackageModalOpen(false)}
        onInstall={handleInstallPackage}
        isInstalling={isInstallingPackage}
        logs={packageInstallLogs}
        onClearLogs={() => setPackageInstallLogs([])}
      />

      {/* STARTER TEMPLATES MODAL */}
      {isTemplatesModalOpen && (
        <div
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setIsTemplatesModalOpen(false)}
        >
          <div
            className="bg-[#091f14] border border-[#00e676]/30 rounded-2xl w-full max-w-2xl p-6 space-y-4 shadow-2xl max-h-[85vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <LayoutTemplate className="w-5 h-5 text-[#00e676]" />
                Notebook 5.1 Starter Templates
              </h3>
              <button onClick={() => setIsTemplatesModalOpen(false)} className="text-white/40 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 overflow-y-auto p-1 flex-1">
              {NOTEBOOK_TEMPLATES.map((tpl) => (
                <div
                  key={tpl.id}
                  onClick={() => handleLoadTemplate(tpl)}
                  className="p-4 rounded-xl bg-black/50 hover:bg-black/80 border border-white/10 hover:border-[#00e676]/50 transition-all cursor-pointer flex flex-col justify-between space-y-2 group"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <h4 className="text-xs font-bold text-white group-hover:text-[#00e676] transition-colors">
                        {tpl.title}
                      </h4>
                      <span className="text-[9px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-[#00e676]/20 text-[#00e676]">
                        {tpl.badge}
                      </span>
                    </div>
                    <p className="text-[11px] text-white/50 leading-relaxed">{tpl.description}</p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-white/5 text-[10px] text-emerald-400 font-medium">
                    <span>{tpl.cells.length} Pre-configured Cells</span>
                    <span className="group-hover:translate-x-1 transition-transform">Load Template →</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* STORAGE SAVED NOTEBOOKS MODAL */}
      {isStorageModalOpen && (
        <div
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setIsStorageModalOpen(false)}
        >
          <div
            className="bg-[#091f14] border border-[#00e676]/30 rounded-2xl w-full max-w-lg p-6 space-y-4 shadow-2xl max-h-[80vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <FolderOpen className="w-5 h-5 text-emerald-400" />
                IndexedDB Saved Notebooks
              </h3>
              <button onClick={() => setIsStorageModalOpen(false)} className="text-white/40 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 overflow-y-auto flex-1 p-1">
              {storedNotebooks.length === 0 ? (
                <div className="text-center py-8 text-white/40 text-xs">
                  No notebooks saved in IndexedDB storage yet.
                </div>
              ) : (
                storedNotebooks.map((nb) => (
                  <div
                    key={nb.id}
                    className={`p-3 rounded-xl border flex items-center justify-between gap-3 transition-all ${
                      nb.id === notebookId
                        ? 'bg-[#00e676]/15 border-[#00e676]/40 text-[#00e676]'
                        : 'bg-black/40 border-white/10 hover:border-white/20 text-white'
                    }`}
                  >
                    <div
                      onClick={() => {
                        setNotebookId(nb.id);
                        setNotebookTitle(nb.name.replace(/\.ipynb$/, ''));
                        setCells(nb.cells || DEFAULT_CELLS);
                        setIsStorageModalOpen(false);
                        showNotification(`Switched to: ${nb.name}`);
                      }}
                      className="flex items-center gap-2.5 min-w-0 cursor-pointer flex-1"
                    >
                      <BookOpen className="w-4 h-4 text-emerald-400 shrink-0" />
                      <div className="min-w-0">
                        <div className="font-semibold text-xs truncate">{nb.name}</div>
                        <div className="text-[10px] text-white/40 font-mono">
                          {(nb.cells || []).length} Cells • Updated {new Date(nb.updatedAt).toLocaleTimeString()}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={async (e) => {
                          e.stopPropagation();
                          if (window.confirm(`Delete notebook "${nb.name}"?`)) {
                            await dbDeleteNotebook(nb.id);
                            refreshStoredNotebooks();
                          }
                        }}
                        className="p-1 text-red-400 hover:text-red-300 rounded cursor-pointer"
                        title="Delete from storage"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="pt-2 border-t border-white/10 flex justify-end gap-2">
              <button
                onClick={() => {
                  handleNewNotebook();
                  setIsStorageModalOpen(false);
                }}
                className="px-3 py-1.5 rounded-lg bg-[#00e676] text-black font-bold text-xs flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                New Notebook
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SHORTCUTS MODAL */}
      {isShortcutsModalOpen && (
        <div
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setIsShortcutsModalOpen(false)}
        >
          <div
            className="bg-[#091f14] border border-[#00e676]/30 rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Keyboard className="w-5 h-5 text-[#00e676]" />
                Keyboard &amp; Mouse Shortcuts
              </h3>
              <button onClick={() => setIsShortcutsModalOpen(false)} className="text-white/40 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-y-3 text-xs">
              <span className="text-white/60">Right-Click Context Menu</span>
              <span className="text-right font-mono text-[#00e676]">Right Click anywhere</span>

              <span className="text-white/60">Open Universal Files</span>
              <span className="text-right font-mono text-[#00e676]">Ctrl + Shift + F</span>

              <span className="text-white/60">Save Notebook (.ipynb)</span>
              <span className="text-right font-mono text-[#00e676]">Ctrl + S</span>

              <span className="text-white/60">New Notebook</span>
              <span className="text-right font-mono text-[#00e676]">Ctrl + Shift + N</span>

              <span className="text-white/60">Run Active Cell</span>
              <span className="text-right font-mono text-[#00e676]">Shift + Enter</span>

              <span className="text-white/60">Run All Cells</span>
              <span className="text-right font-mono text-[#00e676]">Ctrl + Shift + Enter</span>

              <span className="text-white/60">Duplicate Cell</span>
              <span className="text-right font-mono text-[#00e676]">Ctrl + D</span>

              <span className="text-white/60">Show Shortcuts</span>
              <span className="text-right font-mono text-[#00e676]">Ctrl + Shift + /</span>
            </div>
          </div>
        </div>
      )}

      {/* PRESENTATION / SLIDE DECK MODAL */}
      <PresentationModal
        isOpen={isPresentationOpen}
        onClose={() => setIsPresentationOpen(false)}
        title={notebookTitle}
        cells={cells}
        onRunCell={async (cellId) => {
          await handleRunCell(cellId, false);
        }}
        isKernelBusy={isKernelBusy}
      />

      {/* AI ASSISTANT / COPILOT MODAL */}
      <AiAssistantModal
        isOpen={!!aiAssistantCell}
        onClose={() => setAiAssistantCell(null)}
        cell={aiAssistantCell}
        onApplyCode={(newCode) => {
          if (aiAssistantCell) {
            const cleaned = cleanCellCode(newCode);
            setCells((prev) =>
              prev.map((c) => (c.id === aiAssistantCell.id ? { ...c, content: cleaned } : c))
            );
            isDirtyRef.current = true;
            setSaveStatus('dirty');
            showNotification('Applied AI improvements to cell');
          }
        }}
      />

      {/* DATA PROFILER MODAL */}
      <DataProfilerModal
        isOpen={isDataProfilerOpen}
        onClose={() => setIsDataProfilerOpen(false)}
        initialData={
          cells.find((c) => c.output && (c.output.includes(',') || c.output.includes('{')) )?.output
        }
      />

      {/* SNAPSHOT HISTORY MODAL */}
      <SnapshotHistoryModal
        isOpen={isSnapshotHistoryOpen}
        onClose={() => setIsSnapshotHistoryOpen(false)}
        notebookId={notebookId}
        currentCells={cells}
        onRestoreSnapshot={(restoredCells) => {
          setCells(restoredCells);
          isDirtyRef.current = true;
          setSaveStatus('dirty');
          showNotification('Restored past notebook snapshot');
        }}
      />

      {/* DEDICATED NOTEBOOK 3.0 PREFERENCES & SETTINGS MODAL */}
      <NotebookSettingsModal
        isOpen={isNotebookSettingsOpen}
        onClose={() => setIsNotebookSettingsOpen(false)}
        settings={notebookSettings}
        onUpdateSettings={handleUpdateNotebookSettings}
      />

      {/* DMCA COPYRIGHT NOTICE MODAL */}
      <DmcaNoticeModal
        isOpen={isDmcaOpen}
        onClose={() => setIsDmcaOpen(false)}
      />
    </div>
  );
};
