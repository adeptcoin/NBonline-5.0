import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Folder,
  FolderPlus,
  FilePlus,
  FileCode,
  FileText,
  FileJson,
  Database,
  Search,
  Upload,
  Download,
  Trash2,
  Edit3,
  ExternalLink,
  BookOpen,
  Code2,
  ChevronRight,
  HardDrive,
  Grid,
  List,
  ArrowUpDown,
  RefreshCw,
  Eye,
  X,
  Save,
  Check,
  MoreVertical,
  FolderOpen,
  ArrowLeft,
  Boxes,
  Home,
  FileSpreadsheet,
  FileArchive,
  Copy,
  Terminal,
  Info,
} from 'lucide-react';
import CodeMirror from '@uiw/react-codemirror';
import { python } from '@codemirror/lang-python';
import { markdown } from '@codemirror/lang-markdown';
import { oneDark } from '@codemirror/theme-one-dark';
import { NavigationProps, FileItem, FolderItem } from '../types';
import {
  initIndexedDBWorkspace,
  dbSaveFile,
  dbDeleteFile,
  dbSaveFolder,
  dbDeleteFolder,
  dbGetAllNotebooks,
  dbSaveNotebook,
  dbDeleteNotebook,
  getStorageMetrics,
  dbExportWorkspaceJSON,
  dbGetLastOpenedFile,
  dbSaveLastOpenedFile,
} from '../lib/db';
import { cellsToIpynbJson, ipynbJsonToCells } from '../lib/ipynbConverter';
import JSZip from 'jszip';

interface UniversalItem {
  id: string;
  name: string;
  type: 'file' | 'folder' | 'notebook';
  folderId?: string;
  language?: string;
  content?: string;
  cells?: any[];
  sizeBytes?: number;
  updatedAt?: number;
  createdAt?: number;
}

export const FilesScreen: React.FC<NavigationProps> = ({ onNavigate, initialParams }) => {
  // State
  const [items, setItems] = useState<UniversalItem[]>([]);
  const [folders, setFolders] = useState<FolderItem[]>([]);
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState<'name' | 'date' | 'size' | 'type'>('date');
  const [sortAsc, setSortAsc] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [activeFilter, setActiveFilter] = useState<'all' | 'notebooks' | 'code' | 'data' | 'docs'>('all');
  const [isLoading, setIsLoading] = useState(true);
  const [storageInfo, setStorageInfo] = useState({ usedBytes: 0, quotaBytes: 1, percentage: 0 });

  // Dialogs & Modals
  const [isNewFileDialogOpen, setIsNewFileDialogOpen] = useState(false);
  const [isNewFolderDialogOpen, setIsNewFolderDialogOpen] = useState(false);
  const [isNewNotebookDialogOpen, setIsNewNotebookDialogOpen] = useState(false);
  const [newFileName, setNewFileName] = useState('');
  const [newFolderName, setNewFolderName] = useState('');
  const [newNotebookName, setNewNotebookName] = useState('');

  // Preview / Editor Modal
  const [previewItem, setPreviewItem] = useState<UniversalItem | null>(null);
  const [editContent, setEditContent] = useState('');
  const [isSavingEdit, setIsSavingEdit] = useState(false);
  const [saveSuccessNotice, setSaveSuccessNotice] = useState(false);

  // Rename & Move Modal
  const [renamingItem, setRenamingItem] = useState<UniversalItem | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [movingItem, setMovingItem] = useState<UniversalItem | null>(null);
  const [targetMoveFolderId, setTargetMoveFolderId] = useState<string>('root');

  // Drag & Drop
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load all items from IndexedDB across both 'notebooks' and 'files' stores
  const refreshStorage = async () => {
    setIsLoading(true);
    try {
      const workspace = await initIndexedDBWorkspace();
      const rawNotebooks = await dbGetAllNotebooks();

      setFolders(workspace.folders);

      const notebookMap = new Map<string, UniversalItem>();

      // 1. Process all notebooks from the dedicated 'notebooks' store/key
      rawNotebooks.forEach((nb) => {
        const cleanName = nb.name?.endsWith('.ipynb') ? nb.name : `${nb.name}.ipynb`;
        const ipynbJson = nb.cells ? cellsToIpynbJson(nb.cells, cleanName) : nb.content || '{}';
        notebookMap.set(nb.id, {
          id: nb.id,
          name: cleanName,
          type: 'notebook',
          folderId: nb.folderId,
          cells: nb.cells,
          language: 'python',
          content: ipynbJson,
          sizeBytes: new Blob([ipynbJson]).size,
          updatedAt: nb.updatedAt || Date.now(),
          createdAt: nb.createdAt || Date.now(),
        });
      });

      // 2. Process all files from the 'files' store/key
      const finalFileItems: UniversalItem[] = [];
      workspace.files.forEach((f) => {
        if (notebookMap.has(f.id)) {
          return; // Already included with full notebook schema
        }

        const isIpynb = f.name.endsWith('.ipynb');
        if (isIpynb) {
          const parsed = ipynbJsonToCells(f.content || '');
          finalFileItems.push({
            id: f.id,
            name: f.name,
            type: 'notebook',
            folderId: f.folderId,
            language: 'python',
            content: f.content,
            cells: parsed.cells,
            sizeBytes: new Blob([f.content || '']).size,
            updatedAt: f.updatedAt || Date.now(),
            createdAt: f.createdAt || Date.now(),
          });
        } else {
          finalFileItems.push({
            id: f.id,
            name: f.name,
            type: 'file',
            folderId: f.folderId,
            language: f.language,
            content: f.content,
            sizeBytes: new Blob([f.content || '']).size,
            updatedAt: f.updatedAt || Date.now(),
            createdAt: f.createdAt || Date.now(),
          });
        }
      });

      setItems([...Array.from(notebookMap.values()), ...finalFileItems]);

      const metrics = await getStorageMetrics();
      setStorageInfo(metrics);
    } catch (err) {
      console.error('Failed to load universal storage:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refreshStorage();
  }, []);

  // Format bytes
  const formatBytes = (bytes?: number) => {
    if (!bytes || bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  // Format timestamp
  const formatDate = (timestamp?: number) => {
    if (!timestamp) return 'Just now';
    return new Date(timestamp).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Get current folder chain / breadcrumbs
  const breadcrumbs = useMemo(() => {
    const crumbs: { id: string | null; name: string }[] = [{ id: null, name: 'Root Directory' }];
    if (!currentFolderId) return crumbs;

    let curr: FolderItem | undefined = folders.find((f) => f.id === currentFolderId);
    const chain: { id: string; name: string }[] = [];

    while (curr) {
      chain.unshift({ id: curr.id, name: curr.name });
      curr = curr.parentId ? folders.find((f) => f.id === curr?.parentId) : undefined;
    }

    return [...crumbs, ...chain];
  }, [currentFolderId, folders]);

  // Current folder's subfolders
  const currentSubfolders = useMemo(() => {
    return folders.filter((f) => (currentFolderId ? f.parentId === currentFolderId : !f.parentId));
  }, [folders, currentFolderId]);

  // Current folder's files and notebooks
  const filteredItems = useMemo(() => {
    let result = items.filter((item) => {
      // Folder filtering (if no search query)
      if (!searchQuery) {
        if (currentFolderId) {
          return item.folderId === currentFolderId;
        } else {
          return !item.folderId || item.folderId === 'root';
        }
      }
      return true;
    });

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter((i) => i.name.toLowerCase().includes(q) || (i.content && i.content.toLowerCase().includes(q)));
    }

    // Filter categories
    if (activeFilter === 'notebooks') {
      result = result.filter((i) => i.type === 'notebook' || i.name.endsWith('.ipynb'));
    } else if (activeFilter === 'code') {
      result = result.filter((i) => i.name.match(/\.(py|js|ts|html|css|sql|cpp|rust|go)$/i));
    } else if (activeFilter === 'data') {
      result = result.filter((i) => i.name.match(/\.(json|csv|tsv|xml|yaml|yml)$/i));
    } else if (activeFilter === 'docs') {
      result = result.filter((i) => i.name.match(/\.(md|txt|rtf|pdf|log)$/i));
    }

    // Sorting
    result.sort((a, b) => {
      let comparison = 0;
      if (sortBy === 'name') {
        comparison = a.name.localeCompare(b.name);
      } else if (sortBy === 'date') {
        comparison = (a.updatedAt || 0) - (b.updatedAt || 0);
      } else if (sortBy === 'size') {
        comparison = (a.sizeBytes || 0) - (b.sizeBytes || 0);
      } else if (sortBy === 'type') {
        const extA = a.name.split('.').pop() || '';
        const extB = b.name.split('.').pop() || '';
        comparison = extA.localeCompare(extB);
      }
      return sortAsc ? comparison : -comparison;
    });

    return result;
  }, [items, currentFolderId, searchQuery, activeFilter, sortBy, sortAsc]);

  // Icons mapper
  const getFileIcon = (item: UniversalItem) => {
    if (item.type === 'notebook' || item.name.endsWith('.ipynb')) {
      return <BookOpen className="w-5 h-5 text-[#00e676]" />;
    }
    const ext = item.name.split('.').pop()?.toLowerCase();
    switch (ext) {
      case 'py':
        return <FileCode className="w-5 h-5 text-[#adc6ff]" />;
      case 'js':
      case 'ts':
        return <FileCode className="w-5 h-5 text-amber-400" />;
      case 'json':
      case 'yaml':
      case 'yml':
        return <FileJson className="w-5 h-5 text-purple-400" />;
      case 'sql':
      case 'db':
        return <Database className="w-5 h-5 text-emerald-400" />;
      case 'md':
      case 'txt':
        return <FileText className="w-5 h-5 text-blue-300" />;
      case 'csv':
      case 'tsv':
        return <FileSpreadsheet className="w-5 h-5 text-teal-400" />;
      case 'zip':
      case 'tar':
      case 'gz':
        return <FileArchive className="w-5 h-5 text-orange-400" />;
      default:
        return <FileCode className="w-5 h-5 text-slate-400" />;
    }
  };

  // Actions: Create File
  const handleCreateFile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFileName.trim()) return;

    let filename = newFileName.trim();
    if (!filename.includes('.')) {
      filename += '.py';
    }

    const ext = filename.split('.').pop()?.toLowerCase() || 'py';
    let lang = 'python';
    if (ext === 'js' || ext === 'ts') lang = 'javascript';
    else if (ext === 'json') lang = 'json';
    else if (ext === 'md') lang = 'markdown';
    else if (ext === 'sql') lang = 'sql';
    else if (ext === 'html') lang = 'html';
    else if (ext === 'css') lang = 'css';

    const newFile: FileItem = {
      id: `file_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      name: filename,
      folderId: currentFolderId || undefined,
      language: lang as any,
      content: `# ${filename}\n# Created in NBonline Universal Directory\n\ndef main():\n    print("Hello from ${filename}!")\n\nif __name__ == "__main__":\n    main()\n`,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    await dbSaveFile(newFile);
    setNewFileName('');
    setIsNewFileDialogOpen(false);
    await refreshStorage();
  };

  // Actions: Create Folder
  const handleCreateFolder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFolderName.trim()) return;

    const newFolder: FolderItem = {
      id: `folder_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      name: newFolderName.trim(),
      parentId: currentFolderId || undefined,
      isOpen: true,
      createdAt: Date.now(),
    };

    await dbSaveFolder(newFolder);
    setNewFolderName('');
    setIsNewFolderDialogOpen(false);
    await refreshStorage();
  };

  // Actions: Create Notebook 3.0
  const handleCreateNotebook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNotebookName.trim()) return;

    let title = newNotebookName.trim();
    if (title.endsWith('.ipynb')) title = title.replace(/\.ipynb$/, '');

    const newNb = {
      id: `nb_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      name: `${title}.ipynb`,
      folderId: currentFolderId || 'root',
      cells: [
        {
          id: 'cell_md_1',
          type: 'markdown',
          content: `# ${title}\n*Welcome to NBonline Notebook 5.0*\n\nRun high-performance Python with Pyodide WebAssembly right in your browser.`,
        },
        {
          id: 'cell_code_1',
          type: 'code',
          content: `import sys\nprint(f"Python Kernel: {sys.version}")\n\n# Let's do some math\nx = [1, 2, 3, 4, 5]\ny = [i**2 for i in x]\nprint("Values:", list(zip(x, y)))`,
        },
      ],
      createdAt: Date.now(),
      updatedAt: Date.now(),
      metadata: { kernel: 'python3_wasm', language: 'python' },
    };

    await dbSaveNotebook(newNb);
    setNewNotebookName('');
    setIsNewNotebookDialogOpen(false);
    await refreshStorage();

    // Navigate to notebook with this new file
    onNavigate('notebook', 'push', { file: newNb.id });
  };

  // Actions: Delete Item
  const handleDeleteItem = async (item: UniversalItem) => {
    if (!window.confirm(`Are you sure you want to delete "${item.name}"?`)) return;

    if (item.type === 'notebook') {
      await dbDeleteNotebook(item.id);
    } else {
      await dbDeleteFile(item.id);
    }
    await refreshStorage();
  };

  // Actions: Delete Folder
  const handleDeleteFolder = async (folder: FolderItem) => {
    if (!window.confirm(`Delete folder "${folder.name}" and move files to root?`)) return;
    await dbDeleteFolder(folder.id);
    await refreshStorage();
  };

  // Actions: Rename
  const handleSaveRename = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!renamingItem || !renameValue.trim()) return;

    if (renamingItem.type === 'notebook') {
      let nbName = renameValue.trim();
      if (!nbName.endsWith('.ipynb')) nbName += '.ipynb';
      await dbSaveNotebook({
        id: renamingItem.id,
        name: nbName,
        folderId: renamingItem.folderId,
        cells: renamingItem.cells || [],
        updatedAt: Date.now(),
      });
    } else {
      await dbSaveFile({
        id: renamingItem.id,
        name: renameValue.trim(),
        folderId: renamingItem.folderId,
        language: renamingItem.language as any,
        content: renamingItem.content || '',
        updatedAt: Date.now(),
      });
    }

    setRenamingItem(null);
    await refreshStorage();
  };

  // Actions: Move
  const handleSaveMove = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!movingItem) return;

    const destFolderId = targetMoveFolderId === 'root' ? undefined : targetMoveFolderId;

    if (movingItem.type === 'notebook') {
      await dbSaveNotebook({
        id: movingItem.id,
        name: movingItem.name,
        folderId: destFolderId || 'root',
        cells: movingItem.cells || [],
        updatedAt: Date.now(),
      });
    } else {
      await dbSaveFile({
        id: movingItem.id,
        name: movingItem.name,
        folderId: destFolderId,
        language: movingItem.language as any,
        content: movingItem.content || '',
        updatedAt: Date.now(),
      });
    }

    setMovingItem(null);
    await refreshStorage();
  };

  // Actions: Quick Edit Save
  const handleSaveQuickEdit = async () => {
    if (!previewItem) return;
    setIsSavingEdit(true);

    if (previewItem.type === 'notebook') {
      try {
        const parsed = ipynbJsonToCells(editContent);
        await dbSaveNotebook({
          id: previewItem.id,
          name: previewItem.name.endsWith('.ipynb') ? previewItem.name : `${previewItem.name}.ipynb`,
          folderId: previewItem.folderId,
          cells: parsed.cells,
          updatedAt: Date.now(),
        });
      } catch (err) {
        alert('Invalid .ipynb JSON format for notebook');
        setIsSavingEdit(false);
        return;
      }
    } else {
      await dbSaveFile({
        id: previewItem.id,
        name: previewItem.name,
        folderId: previewItem.folderId,
        language: previewItem.language as any,
        content: editContent,
        updatedAt: Date.now(),
      });
    }

    setIsSavingEdit(false);
    setSaveSuccessNotice(true);
    setTimeout(() => setSaveSuccessNotice(false), 2000);
    await refreshStorage();
  };

  // Actions: Download Single File
  const handleDownloadFile = (item: UniversalItem) => {
    let blob: Blob;
    const filename = item.name.endsWith('.ipynb') || item.type !== 'notebook' ? item.name : `${item.name}.ipynb`;

    if (item.type === 'notebook' || item.name.endsWith('.ipynb')) {
      const jsonContent = item.cells ? cellsToIpynbJson(item.cells, item.name) : (item.content || '{}');
      blob = new Blob([jsonContent], { type: 'application/json' });
    } else {
      blob = new Blob([item.content || ''], { type: 'text/plain;charset=utf-8' });
    }

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Actions: Download ZIP of entire directory or selection
  const handleExportZip = async () => {
    const zip = new JSZip();
    const itemsToExport = selectedIds.size > 0 ? items.filter((i) => selectedIds.has(i.id)) : items;

    itemsToExport.forEach((item) => {
      if (item.type === 'notebook' || item.name.endsWith('.ipynb')) {
        const jsonContent = item.cells ? cellsToIpynbJson(item.cells, item.name) : (item.content || '{}');
        const fname = item.name.endsWith('.ipynb') ? item.name : `${item.name}.ipynb`;
        zip.file(fname, jsonContent);
      } else {
        zip.file(item.name, item.content || '');
      }
    });

    const content = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(content);
    const a = document.createElement('a');
    a.href = url;
    a.download = `NBonline_Workspace_${new Date().toISOString().slice(0, 10)}.zip`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Drag & Drop File Upload
  const handleFileUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const text = await file.text();

      if (file.name.endsWith('.ipynb')) {
        // Parse standard Jupyter notebook format
        try {
          const parsed = ipynbJsonToCells(text);
          await dbSaveNotebook({
            id: `nb_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
            name: file.name,
            folderId: currentFolderId || 'root',
            cells: parsed.cells,
            createdAt: Date.now(),
            updatedAt: Date.now(),
          });
        } catch (e) {
          console.error('Failed to parse uploaded ipynb:', e);
        }
      } else {
        const ext = file.name.split('.').pop()?.toLowerCase() || 'txt';
        let lang = 'python';
        if (ext === 'js' || ext === 'ts') lang = 'javascript';
        else if (ext === 'json') lang = 'json';
        else if (ext === 'md') lang = 'markdown';
        else if (ext === 'sql') lang = 'sql';
        else if (ext === 'html') lang = 'html';
        else if (ext === 'css') lang = 'css';

        await dbSaveFile({
          id: `file_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
          name: file.name,
          folderId: currentFolderId || undefined,
          language: lang as any,
          content: text,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        });
      }
    }

    await refreshStorage();
  };

  // Open Preview / Editor
  const handleOpenPreview = (item: UniversalItem) => {
    setPreviewItem(item);
    if (item.type === 'notebook') {
      const jsonContent = item.cells ? cellsToIpynbJson(item.cells, item.name) : item.content || '{}';
      setEditContent(jsonContent);
    } else {
      setEditContent(item.content || '');
    }
  };

  return (
    <div
      className="min-h-screen bg-[#06140d] text-[#ECFDF5] flex flex-col select-none"
      onDragOver={(e) => {
        e.preventDefault();
        setIsDraggingOver(true);
      }}
      onDragLeave={() => setIsDraggingOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDraggingOver(false);
        handleFileUpload(e.dataTransfer.files);
      }}
    >
      {/* Top Universal App Navigation Bar */}
      <header className="h-14 border-b border-[#00e676]/20 bg-[#0b1f15]/80 backdrop-blur-md px-4 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigate('landing', 'push_back')}
            className="p-1.5 rounded-lg text-emerald-300 hover:text-white hover:bg-emerald-500/15 transition-all cursor-pointer"
            title="Back to Home"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-[#00e676] to-[#00b0ff] p-0.5 shadow-[0_0_15px_rgba(0,230,118,0.3)]">
              <div className="w-full h-full bg-[#06140d] rounded-[6px] flex items-center justify-center">
                <HardDrive className="w-4 h-4 text-[#00e676]" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm tracking-wide text-white">NBonline Universal Directory</span>
                <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-[#00e676]/20 text-[#00e676] border border-[#00e676]/30">
                  IndexedDB 5.0
                </span>
              </div>
              <p className="text-[11px] text-emerald-300/60 hidden sm:block">
                Client-Side Persistent Workspace &amp; Asset Storage
              </p>
            </div>
          </div>
        </div>

        {/* Quick Launchers */}
        <div className="flex items-center gap-2">
          <button
            onClick={async () => {
              const fileId = await dbGetLastOpenedFile();
              onNavigate('notebook', 'morph', fileId ? { file: fileId } : undefined);
            }}
            className="px-3 py-1.5 rounded-lg bg-[#00e676]/15 hover:bg-[#00e676]/25 border border-[#00e676]/30 text-[#00e676] font-medium text-xs flex items-center gap-1.5 cursor-pointer transition-all shadow-[0_0_12px_rgba(0,230,118,0.15)]"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Notebook 5.0</span>
          </button>

          <button
            onClick={async () => {
              const fileId = await dbGetLastOpenedFile();
              onNavigate('ide', 'morph', fileId ? { file: fileId } : undefined);
            }}
            className="px-3 py-1.5 rounded-lg bg-[#adc6ff]/15 hover:bg-[#adc6ff]/25 border border-[#adc6ff]/30 text-[#adc6ff] font-medium text-xs flex items-center gap-1.5 cursor-pointer transition-all"
          >
            <Code2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Monaco IDE</span>
          </button>

          <button
            onClick={() => onNavigate('hub', 'morph')}
            className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-white/80 font-medium text-xs flex items-center gap-1.5 cursor-pointer transition-all"
          >
            <Boxes className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Version Hub</span>
          </button>
        </div>
      </header>

      {/* Main App Layout with Sidebar + Content */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        {/* Left Sidebar */}
        <aside className="w-full md:w-64 border-b md:border-b-0 md:border-r border-[#00e676]/15 bg-[#081910]/90 p-4 flex flex-col justify-between shrink-0 space-y-4">
          <div className="space-y-4">
            {/* Quick Actions */}
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setIsNewNotebookDialogOpen(true)}
                className="col-span-2 py-2 px-3 rounded-lg bg-[#00e676] hover:bg-[#00c853] text-[#06140d] font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-[0_0_15px_rgba(0,230,118,0.3)] cursor-pointer"
              >
                <BookOpen className="w-4 h-4 text-black" />
                <span>+ Notebook 5.0</span>
              </button>

              <button
                onClick={() => setIsNewFileDialogOpen(true)}
                className="py-1.5 px-2.5 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-xs text-white flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              >
                <FilePlus className="w-3.5 h-3.5 text-emerald-400" />
                <span>New File</span>
              </button>

              <button
                onClick={() => setIsNewFolderDialogOpen(true)}
                className="py-1.5 px-2.5 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-xs text-white flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              >
                <FolderPlus className="w-3.5 h-3.5 text-amber-400" />
                <span>New Folder</span>
              </button>
            </div>

            {/* Navigation Categories */}
            <div className="space-y-1">
              <div className="text-[11px] font-semibold tracking-wider uppercase text-emerald-400/60 px-2 mb-1">
                Library Filters
              </div>
              {[
                { id: 'all', label: 'All Files & Folders', icon: HardDrive, count: items.length },
                {
                  id: 'notebooks',
                  label: 'Notebooks 5.0 (.ipynb)',
                  icon: BookOpen,
                  count: items.filter((i) => i.type === 'notebook' || i.name.endsWith('.ipynb')).length,
                },
                {
                  id: 'code',
                  label: 'Scripts (.py, .js, .sql)',
                  icon: Code2,
                  count: items.filter((i) => i.name.match(/\.(py|js|ts|html|css|sql|cpp|rust|go)$/i)).length,
                },
                {
                  id: 'data',
                  label: 'Data (.json, .csv, .yaml)',
                  icon: FileSpreadsheet,
                  count: items.filter((i) => i.name.match(/\.(json|csv|tsv|xml|yaml|yml)$/i)).length,
                },
                {
                  id: 'docs',
                  label: 'Documents & Markdown',
                  icon: FileText,
                  count: items.filter((i) => i.name.match(/\.(md|txt|rtf|log)$/i)).length,
                },
              ].map((f) => (
                <button
                  key={f.id}
                  onClick={() => {
                    setActiveFilter(f.id as any);
                    setCurrentFolderId(null);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                    activeFilter === f.id && !currentFolderId
                      ? 'bg-[#00e676]/15 text-[#00e676] border border-[#00e676]/30'
                      : 'text-white/70 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <f.icon className="w-3.5 h-3.5" />
                    <span>{f.label}</span>
                  </div>
                  <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-black/40 text-emerald-300 font-mono">
                    {f.count}
                  </span>
                </button>
              ))}
            </div>

            {/* Folder Tree */}
            <div className="space-y-1 pt-2">
              <div className="text-[11px] font-semibold tracking-wider uppercase text-emerald-400/60 px-2 mb-1 flex items-center justify-between">
                <span>Folders</span>
                <span className="text-[10px] font-mono text-emerald-500">{folders.length}</span>
              </div>

              <button
                onClick={() => setCurrentFolderId(null)}
                className={`w-full flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                  currentFolderId === null
                    ? 'bg-white/10 text-white font-semibold'
                    : 'text-white/60 hover:bg-white/5 hover:text-white'
                }`}
              >
                <Home className="w-3.5 h-3.5 text-emerald-400" />
                <span>Root Workspace</span>
              </button>

              {folders.map((folder) => (
                <div key={folder.id} className="flex items-center justify-between group px-1">
                  <button
                    onClick={() => setCurrentFolderId(folder.id)}
                    className={`flex-1 flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs font-medium transition-all text-left cursor-pointer truncate ${
                      currentFolderId === folder.id
                        ? 'bg-[#00e676]/20 text-[#00e676] font-semibold'
                        : 'text-white/70 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <Folder className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span className="truncate">{folder.name}</span>
                  </button>
                  <button
                    onClick={() => handleDeleteFolder(folder)}
                    className="opacity-0 group-hover:opacity-100 p-1 text-red-400 hover:text-red-300 transition-opacity cursor-pointer"
                    title="Delete folder"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Storage Quota Card */}
          <div className="p-3 rounded-xl bg-black/40 border border-[#00e676]/20 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-emerald-300/80 font-medium">Local IndexedDB</span>
              <span className="font-mono text-[11px] text-[#00e676]">{formatBytes(storageInfo.usedBytes)}</span>
            </div>
            <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#00e676] to-[#00b0ff] rounded-full transition-all duration-500"
                style={{ width: `${Math.max(5, storageInfo.percentage)}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[10px] text-white/40">
              <span>Browser Sandbox Storage</span>
              <span>100% Offline</span>
            </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 flex flex-col bg-[#06140d]/60 overflow-y-auto">
          {/* Top Filter & Action Bar */}
          <div className="p-4 border-b border-[#00e676]/15 bg-[#091f14]/40 flex flex-wrap items-center justify-between gap-3 sticky top-0 z-20 backdrop-blur-md">
            {/* Breadcrumb Path */}
            <div className="flex items-center gap-1.5 text-xs text-white/60 overflow-x-auto py-1">
              {breadcrumbs.map((crumb, idx) => (
                <React.Fragment key={crumb.id || 'root'}>
                  {idx > 0 && <ChevronRight className="w-3.5 h-3.5 text-emerald-500 shrink-0" />}
                  <button
                    onClick={() => setCurrentFolderId(crumb.id)}
                    className={`hover:text-[#00e676] transition-colors cursor-pointer whitespace-nowrap ${
                      idx === breadcrumbs.length - 1 ? 'text-white font-semibold' : ''
                    }`}
                  >
                    {crumb.name}
                  </button>
                </React.Fragment>
              ))}
            </div>

            {/* Actions: Search, Upload, Export, View Mode */}
            <div className="flex items-center flex-wrap gap-2">
              {/* Search Bar */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
                <input
                  type="text"
                  placeholder="Search files &amp; code..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-8 pr-3 py-1.5 rounded-lg bg-black/40 border border-white/15 text-xs text-white placeholder:text-white/30 focus:outline-none focus:border-[#00e676] transition-all w-40 sm:w-56"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-white/40 hover:text-white"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>

              {/* Upload Button */}
              <input
                ref={fileInputRef}
                type="file"
                multiple
                className="hidden"
                onChange={(e) => handleFileUpload(e.target.files)}
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-xs text-white flex items-center gap-1.5 transition-all cursor-pointer"
                title="Upload files from desktop"
              >
                <Upload className="w-3.5 h-3.5 text-emerald-400" />
                <span className="hidden sm:inline">Upload</span>
              </button>

              {/* Export ZIP */}
              <button
                onClick={handleExportZip}
                className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-xs text-white flex items-center gap-1.5 transition-all cursor-pointer"
                title="Download workspace as ZIP"
              >
                <Download className="w-3.5 h-3.5 text-blue-400" />
                <span className="hidden sm:inline">Export ZIP</span>
              </button>

              {/* Barebones Terminal Shell */}
              <button
                onClick={() => onNavigate('terminal', 'morph')}
                className="px-2.5 py-1.5 rounded-lg bg-[#00ff66]/10 hover:bg-[#00ff66]/20 border border-[#00ff66]/40 text-xs text-[#00ff66] font-mono font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-[0_0_12px_rgba(0,255,102,0.15)]"
                title="Open Barebones Terminal Shell"
              >
                <Terminal className="w-3.5 h-3.5 text-[#00ff66]" />
                <span className="hidden sm:inline">Terminal Shell</span>
              </button>

              {/* Sort By Dropdown */}
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="bg-black/40 border border-white/15 text-xs text-white/80 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-[#00e676]"
              >
                <option value="date">Date Modified</option>
                <option value="name">Name</option>
                <option value="size">File Size</option>
                <option value="type">File Type</option>
              </select>

              {/* Sort Order Toggle */}
              <button
                onClick={() => setSortAsc(!sortAsc)}
                className="p-1.5 rounded-lg bg-black/40 border border-white/15 text-white/60 hover:text-white transition-all cursor-pointer"
                title={sortAsc ? 'Ascending' : 'Descending'}
              >
                <ArrowUpDown className="w-3.5 h-3.5" />
              </button>

              {/* View Toggle */}
              <div className="flex rounded-lg bg-black/40 border border-white/15 p-0.5">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-1 rounded cursor-pointer ${
                    viewMode === 'grid' ? 'bg-[#00e676]/20 text-[#00e676]' : 'text-white/40 hover:text-white'
                  }`}
                  title="Grid view"
                >
                  <Grid className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-1 rounded cursor-pointer ${
                    viewMode === 'list' ? 'bg-[#00e676]/20 text-[#00e676]' : 'text-white/40 hover:text-white'
                  }`}
                  title="List view"
                >
                  <List className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Refresh */}
              <button
                onClick={refreshStorage}
                className="p-1.5 rounded-lg bg-black/40 border border-white/15 text-white/60 hover:text-[#00e676] transition-all cursor-pointer"
                title="Refresh from IndexedDB"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Subfolders row (if any) */}
          {currentSubfolders.length > 0 && !searchQuery && (
            <div className="p-4 pb-0">
              <div className="text-[11px] font-semibold tracking-wider uppercase text-emerald-400/60 mb-2">
                Subfolders ({currentSubfolders.length})
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                {currentSubfolders.map((folder) => (
                  <div
                    key={folder.id}
                    onDoubleClick={() => setCurrentFolderId(folder.id)}
                    className="p-3 rounded-xl bg-black/30 hover:bg-[#00e676]/10 border border-white/10 hover:border-[#00e676]/40 transition-all cursor-pointer flex items-center justify-between group"
                  >
                    <div className="flex items-center gap-2.5 min-w-0" onClick={() => setCurrentFolderId(folder.id)}>
                      <Folder className="w-5 h-5 text-amber-400 shrink-0" />
                      <span className="text-xs font-semibold text-white truncate">{folder.name}</span>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteFolder(folder);
                      }}
                      className="opacity-0 group-hover:opacity-100 p-1 text-red-400 hover:text-red-300 transition-opacity"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* File Items Area */}
          <div className="p-4 flex-1">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center h-64 text-white/40 space-y-3">
                <RefreshCw className="w-8 h-8 animate-spin text-[#00e676]" />
                <span className="text-xs font-mono">Synchronizing IndexedDB Directory...</span>
              </div>
            ) : filteredItems.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-64 border-2 border-dashed border-white/10 rounded-2xl p-8 text-center space-y-4">
                <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center">
                  <FolderOpen className="w-6 h-6 text-[#00e676]/60" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-white">This directory is empty</h4>
                  <p className="text-xs text-white/40 mt-1 max-w-sm">
                    Drop files here to upload, or create a new Notebook 5.0 or Python file using the buttons above.
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setIsNewNotebookDialogOpen(true)}
                    className="px-3 py-1.5 rounded-lg bg-[#00e676] text-[#06140d] font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-[0_0_15px_rgba(0,230,118,0.2)]"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    New Notebook 5.0
                  </button>
                  <button
                    onClick={() => setIsNewFileDialogOpen(true)}
                    className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-white font-medium text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <FilePlus className="w-3.5 h-3.5" />
                    New File
                  </button>
                </div>
              </div>
            ) : viewMode === 'grid' ? (
              /* Grid View */
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5">
                {filteredItems.map((item) => (
                  <div
                    key={item.id}
                    className="group relative p-4 rounded-2xl bg-black/40 hover:bg-black/60 border border-white/10 hover:border-[#00e676]/40 transition-all duration-200 flex flex-col justify-between space-y-3"
                  >
                    {/* Top Row: Icon + Name + Badge */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="p-2 rounded-xl bg-white/5 border border-white/10 group-hover:border-[#00e676]/30 transition-all">
                          {getFileIcon(item)}
                        </div>
                        <div className="min-w-0">
                          <h4
                            onClick={() => {
                              if (item.type === 'notebook') {
                                onNavigate('notebook', 'push', { file: item.id });
                              } else {
                                handleOpenPreview(item);
                              }
                            }}
                            className="text-xs font-semibold text-white group-hover:text-[#00e676] transition-colors truncate cursor-pointer"
                            title={item.name}
                          >
                            {item.name}
                          </h4>
                          <span className="text-[10px] text-white/40 font-mono">
                            {formatBytes(item.sizeBytes)} • {formatDate(item.updatedAt)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Content Snippet / Metadata */}
                    <div
                      onClick={() => handleOpenPreview(item)}
                      className="p-2.5 rounded-xl bg-black/50 border border-white/5 text-[11px] font-mono text-white/50 h-16 overflow-hidden relative cursor-pointer group-hover:border-white/10"
                    >
                      {item.type === 'notebook' ? (
                        <span>Notebook 5.0 • {(item.cells || []).length} Cells (Pyodide WASM)</span>
                      ) : (
                        <span className="line-clamp-2">{item.content?.slice(0, 120) || '(Empty file)'}</span>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent pointer-events-none" />
                    </div>

                    {/* Action Bar */}
                    <div className="flex items-center justify-between pt-1 border-t border-white/5 text-xs">
                      <div className="flex items-center gap-1">
                        {item.type === 'notebook' ? (
                          <button
                            onClick={() => onNavigate('notebook', 'push', { file: item.id })}
                            className="px-2 py-1 rounded bg-[#00e676]/15 hover:bg-[#00e676]/30 text-[#00e676] font-semibold text-[11px] flex items-center gap-1 cursor-pointer transition-all"
                            title="Open in Notebook 5.0"
                          >
                            <BookOpen className="w-3 h-3" />
                            <span>Launch</span>
                          </button>
                        ) : (
                          <button
                            onClick={() => onNavigate('ide', 'push', { file: item.id })}
                            className="px-2 py-1 rounded bg-[#adc6ff]/15 hover:bg-[#adc6ff]/30 text-[#adc6ff] font-semibold text-[11px] flex items-center gap-1 cursor-pointer transition-all"
                            title="Open in Monaco IDE"
                          >
                            <Code2 className="w-3 h-3" />
                            <span>IDE</span>
                          </button>
                        )}

                        <button
                          onClick={() => handleOpenPreview(item)}
                          className="p-1 rounded text-white/60 hover:text-white hover:bg-white/10 transition-all cursor-pointer"
                          title="Quick View & Edit"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => {
                            setRenamingItem(item);
                            setRenameValue(item.name);
                          }}
                          className="p-1 rounded text-white/40 hover:text-amber-300 hover:bg-white/5 transition-all cursor-pointer"
                          title="Rename"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => {
                            setMovingItem(item);
                            setTargetMoveFolderId(item.folderId || 'root');
                          }}
                          className="p-1 rounded text-white/40 hover:text-blue-300 hover:bg-white/5 transition-all cursor-pointer"
                          title="Move to folder"
                        >
                          <FolderPlus className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => handleDownloadFile(item)}
                          className="p-1 rounded text-white/40 hover:text-emerald-300 hover:bg-white/5 transition-all cursor-pointer"
                          title="Download"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => handleDeleteItem(item)}
                          className="p-1 rounded text-white/40 hover:text-red-400 hover:bg-white/5 transition-all cursor-pointer"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              /* Detailed List View */
              <div className="rounded-2xl border border-white/10 bg-black/40 overflow-hidden">
                <table className="w-full text-left text-xs text-white/80">
                  <thead className="bg-[#0b1f15] border-b border-white/10 text-emerald-400/70 font-mono text-[11px] uppercase">
                    <tr>
                      <th className="py-3 px-4">Name</th>
                      <th className="py-3 px-4">Type</th>
                      <th className="py-3 px-4">Size</th>
                      <th className="py-3 px-4">Last Modified</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {filteredItems.map((item) => (
                      <tr key={item.id} className="hover:bg-white/5 transition-colors group">
                        <td className="py-3 px-4 flex items-center gap-2.5">
                          {getFileIcon(item)}
                          <span
                            onClick={() => {
                              if (item.type === 'notebook') {
                                onNavigate('notebook', 'push', { file: item.id });
                              } else {
                                handleOpenPreview(item);
                              }
                            }}
                            className="font-medium text-white group-hover:text-[#00e676] cursor-pointer"
                          >
                            {item.name}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-mono text-white/50 text-[11px] uppercase">
                          {item.type === 'notebook' ? 'Notebook 5.0' : item.name.split('.').pop() || 'file'}
                        </td>
                        <td className="py-3 px-4 font-mono text-white/50">{formatBytes(item.sizeBytes)}</td>
                        <td className="py-3 px-4 text-white/50">{formatDate(item.updatedAt)}</td>
                        <td className="py-3 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {item.type === 'notebook' ? (
                              <button
                                onClick={() => onNavigate('notebook', 'push', { file: item.id })}
                                className="px-2 py-1 rounded bg-[#00e676]/15 hover:bg-[#00e676]/30 text-[#00e676] font-semibold text-[11px] flex items-center gap-1 cursor-pointer"
                              >
                                <BookOpen className="w-3 h-3" />
                                <span>Open</span>
                              </button>
                            ) : (
                              <button
                                onClick={() => onNavigate('ide', 'push', { file: item.id })}
                                className="px-2 py-1 rounded bg-[#adc6ff]/15 hover:bg-[#adc6ff]/30 text-[#adc6ff] font-semibold text-[11px] flex items-center gap-1 cursor-pointer"
                              >
                                <Code2 className="w-3 h-3" />
                                <span>IDE</span>
                              </button>
                            )}

                            <button
                              onClick={() => handleOpenPreview(item)}
                              className="p-1 rounded text-white/40 hover:text-white"
                              title="Quick Edit"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>

                            <button
                              onClick={() => handleDownloadFile(item)}
                              className="p-1 rounded text-white/40 hover:text-emerald-300"
                              title="Download"
                            >
                              <Download className="w-3.5 h-3.5" />
                            </button>

                            <button
                              onClick={() => handleDeleteItem(item)}
                              className="p-1 rounded text-white/40 hover:text-red-400"
                              title="Delete"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Drag & Drop Visual Overlay */}
      {isDraggingOver && (
        <div className="fixed inset-0 bg-[#00e676]/20 backdrop-blur-sm z-50 border-4 border-dashed border-[#00e676] flex flex-col items-center justify-center pointer-events-none animate-pulse">
          <Upload className="w-16 h-16 text-[#00e676] mb-4" />
          <h2 className="text-xl font-bold text-white">Drop files to save into Universal IndexedDB</h2>
          <p className="text-xs text-emerald-200 mt-1">Supports .ipynb, .py, .js, .json, .sql, .md, .csv, and more</p>
        </div>
      )}

      {/* Quick Edit / CodeMirror Preview Modal */}
      {previewItem && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-[#091f14] border border-[#00e676]/30 rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-[0_0_50px_rgba(0,230,118,0.2)] overflow-hidden">
            {/* Modal Header */}
            <div className="p-4 border-b border-[#00e676]/20 flex items-center justify-between bg-[#06140d]">
              <div className="flex items-center gap-2.5">
                {getFileIcon(previewItem)}
                <div>
                  <h3 className="text-sm font-bold text-white">{previewItem.name}</h3>
                  <span className="text-[10px] text-emerald-400 font-mono">
                    {previewItem.type === 'notebook' ? 'Notebook JSON Schema' : previewItem.language || 'Code'} •{' '}
                    {formatBytes(new Blob([editContent]).size)}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {previewItem.type === 'notebook' && (
                  <button
                    onClick={() => {
                      onNavigate('notebook', 'push', { file: previewItem.id });
                      setPreviewItem(null);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#00e676] text-[#06140d] font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-[0_0_15px_rgba(0,230,118,0.3)]"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    Open in Notebook 5.0
                  </button>
                )}

                <button
                  onClick={handleSaveQuickEdit}
                  disabled={isSavingEdit}
                  className="px-3 py-1.5 rounded-lg bg-[#00e676]/20 hover:bg-[#00e676]/30 border border-[#00e676]/40 text-[#00e676] font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-all"
                >
                  {saveSuccessNotice ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Saved!</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-3.5 h-3.5" />
                      <span>Save Changes</span>
                    </>
                  )}
                </button>

                <button
                  onClick={() => setPreviewItem(null)}
                  className="p-1.5 rounded-lg text-white/50 hover:text-white hover:bg-white/10 transition-all cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* CodeMirror Editor Area */}
            <div className="flex-1 overflow-auto bg-[#06140d] p-1 font-mono text-xs">
              <CodeMirror
                value={editContent}
                height="500px"
                theme={oneDark}
                extensions={[
                  previewItem.name.endsWith('.md')
                    ? markdown()
                    : previewItem.name.endsWith('.py') || previewItem.type === 'notebook'
                    ? python()
                    : [],
                ]}
                onChange={(val) => setEditContent(val)}
                className="text-xs"
              />
            </div>

            {/* Modal Footer */}
            <div className="p-3 bg-[#06140d] border-t border-[#00e676]/15 flex items-center justify-between text-xs text-white/50 font-mono">
              <span>Lines: {editContent.split('\n').length}</span>
              <span>Saved locally in browser IndexedDB</span>
            </div>
          </div>
        </div>
      )}

      {/* New File Dialog */}
      {isNewFileDialogOpen && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateFile}
            className="bg-[#091f14] border border-[#00e676]/30 rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <FilePlus className="w-5 h-5 text-[#00e676]" />
                Create New File
              </h3>
              <button
                type="button"
                onClick={() => setIsNewFileDialogOpen(false)}
                className="text-white/40 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-emerald-300/80">File Name &amp; Extension</label>
              <input
                type="text"
                placeholder="e.g. analysis.py, dataset.json, notes.md"
                value={newFileName}
                onChange={(e) => setNewFileName(e.target.value)}
                autoFocus
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/15 text-white text-xs placeholder:text-white/30 focus:outline-none focus:border-[#00e676]"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsNewFileDialogOpen(false)}
                className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs text-white font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#00e676] hover:bg-[#00c853] text-black font-bold text-xs cursor-pointer shadow-[0_0_15px_rgba(0,230,118,0.3)]"
              >
                Create File
              </button>
            </div>
          </form>
        </div>
      )}

      {/* New Folder Dialog */}
      {isNewFolderDialogOpen && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateFolder}
            className="bg-[#091f14] border border-amber-500/30 rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <FolderPlus className="w-5 h-5 text-amber-400" />
                Create New Folder
              </h3>
              <button
                type="button"
                onClick={() => setIsNewFolderDialogOpen(false)}
                className="text-white/40 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-amber-300/80">Folder Name</label>
              <input
                type="text"
                placeholder="e.g. scripts, models, datasets"
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
                autoFocus
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/15 text-white text-xs placeholder:text-white/30 focus:outline-none focus:border-amber-400"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsNewFolderDialogOpen(false)}
                className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs text-white font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-bold text-xs cursor-pointer shadow-[0_0_15px_rgba(251,191,36,0.3)]"
              >
                Create Folder
              </button>
            </div>
          </form>
        </div>
      )}

      {/* New Notebook 5.0 Dialog */}
      {isNewNotebookDialogOpen && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateNotebook}
            className="bg-[#091f14] border border-[#00e676]/40 rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-[#00e676]" />
                Create Notebook 5.0
              </h3>
              <button
                type="button"
                onClick={() => setIsNewNotebookDialogOpen(false)}
                className="text-white/40 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-emerald-300/80">Notebook Name</label>
              <input
                type="text"
                placeholder="e.g. Data_Exploration_v3, Neural_Net_Demo"
                value={newNotebookName}
                onChange={(e) => setNewNotebookName(e.target.value)}
                autoFocus
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/15 text-white text-xs placeholder:text-white/30 focus:outline-none focus:border-[#00e676]"
              />
              <p className="text-[11px] text-emerald-400/60">
                Will be automatically initialized with Pyodide WebAssembly Python 3.11 Kernel.
              </p>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsNewNotebookDialogOpen(false)}
                className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs text-white font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#00e676] hover:bg-[#00c853] text-black font-bold text-xs cursor-pointer shadow-[0_0_15px_rgba(0,230,118,0.3)]"
              >
                Create &amp; Open
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Rename Dialog */}
      {renamingItem && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveRename}
            className="bg-[#091f14] border border-amber-500/30 rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl"
          >
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Edit3 className="w-5 h-5 text-amber-400" />
              Rename Item
            </h3>

            <div className="space-y-1.5">
              <input
                type="text"
                value={renameValue}
                onChange={(e) => setRenameValue(e.target.value)}
                autoFocus
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/15 text-white text-xs focus:outline-none focus:border-amber-400"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setRenamingItem(null)}
                className="px-4 py-2 rounded-xl bg-white/10 text-xs text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-amber-400 text-black font-bold text-xs"
              >
                Save Name
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Move Dialog */}
      {movingItem && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveMove}
            className="bg-[#091f14] border border-blue-500/30 rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl"
          >
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <FolderPlus className="w-5 h-5 text-blue-400" />
              Move "{movingItem.name}" to:
            </h3>

            <select
              value={targetMoveFolderId}
              onChange={(e) => setTargetMoveFolderId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/15 text-white text-xs focus:outline-none focus:border-blue-400"
            >
              <option value="root">Root Workspace (No folder)</option>
              {folders.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setMovingItem(null)}
                className="px-4 py-2 rounded-xl bg-white/10 text-xs text-white"
              >
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-blue-500 text-white font-bold text-xs">
                Move Item
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
