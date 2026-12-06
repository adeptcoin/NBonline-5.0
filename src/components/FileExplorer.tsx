/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useRef } from 'react';
import {
  FilePlus,
  FolderPlus,
  Upload,
  Download,
  Search,
  ChevronDown,
  ChevronRight,
  FolderOpen,
  Folder,
  Edit3,
  Trash2,
  Copy,
  ExternalLink,
  FileCode,
  HardDrive,
  BookOpen,
  Terminal,
} from 'lucide-react';
import { FileItem, FolderItem, SupportedLanguage } from '../types';
import { FileTypeIcon } from '../lib/icons';

interface FileExplorerProps {
  files: FileItem[];
  folders: FolderItem[];
  activeFileId: string;
  onSelectFile: (fileId: string) => void;
  onCreateFile: (name: string, folderId?: string, language?: SupportedLanguage) => void;
  onCreateFolder: (name: string, parentId?: string) => void;
  onRenameFile: (fileId: string, newName: string) => void;
  onRenameFolder: (folderId: string, newName: string) => void;
  onDeleteFile: (fileId: string) => void;
  onDeleteFolder: (folderId: string) => void;
  onDuplicateFile: (fileId: string) => void;
  onUploadFiles: (uploadedFiles: { name: string; content: string }[]) => void;
  onExportWorkspace: () => void;
  onImportWorkspace: (jsonData: string) => void;
  onOpenFilesManager?: () => void;
  onOpenNotebook?: () => void;
  onOpenTerminal?: () => void;
}

export const FileExplorer: React.FC<FileExplorerProps> = ({
  files,
  folders,
  activeFileId,
  onSelectFile,
  onCreateFile,
  onCreateFolder,
  onRenameFile,
  onRenameFolder,
  onDeleteFile,
  onDeleteFolder,
  onDuplicateFile,
  onUploadFiles,
  onExportWorkspace,
  onImportWorkspace,
  onOpenFilesManager,
  onOpenNotebook,
  onOpenTerminal,
}) => {
  const [openFolders, setOpenFolders] = useState<Record<string, boolean>>({
    folder_src: true,
    folder_data: true,
    folder_docs: true,
  });

  // Creation State
  const [isCreatingFileIn, setIsCreatingFileIn] = useState<string | 'root' | null>(null);
  const [isCreatingFolderIn, setIsCreatingFolderIn] = useState<string | 'root' | null>(null);
  const [newItemName, setNewItemName] = useState('');

  // Renaming State
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renamingName, setRenamingName] = useState('');

  // Context Menu State
  const [contextMenu, setContextMenu] = useState<{
    x: number;
    y: number;
    type: 'file' | 'folder' | 'root';
    targetId?: string;
  } | null>(null);

  // Search filter
  const [filterQuery, setFilterQuery] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const workspaceInputRef = useRef<HTMLInputElement>(null);

  const toggleFolder = (folderId: string) => {
    setOpenFolders((prev) => ({ ...prev, [folderId]: !prev[folderId] }));
  };

  const getLanguageFromFilename = (filename: string): SupportedLanguage => {
    const ext = filename.split('.').pop()?.toLowerCase();
    switch (ext) {
      case 'py':
        return 'python';
      case 'js':
        return 'javascript';
      case 'ts':
        return 'typescript';
      case 'html':
      case 'htm':
        return 'html';
      case 'css':
        return 'css';
      case 'json':
        return 'json';
      case 'md':
      case 'markdown':
        return 'markdown';
      case 'sql':
        return 'sql';
      case 'cpp':
      case 'c':
        return 'cpp';
      case 'rs':
        return 'rust';
      default:
        return 'python';
    }
  };

  // Submit file creation
  const handleCommitFile = () => {
    if (newItemName.trim()) {
      const folderId = isCreatingFileIn === 'root' ? undefined : isCreatingFileIn || undefined;
      const lang = getLanguageFromFilename(newItemName.trim());
      onCreateFile(newItemName.trim(), folderId, lang);
    }
    setIsCreatingFileIn(null);
    setNewItemName('');
  };

  // Submit folder creation
  const handleCommitFolder = () => {
    if (newItemName.trim()) {
      const parentId = isCreatingFolderIn === 'root' ? undefined : isCreatingFolderIn || undefined;
      onCreateFolder(newItemName.trim(), parentId);
    }
    setIsCreatingFolderIn(null);
    setNewItemName('');
  };

  // Submit renaming
  const handleCommitRename = (type: 'file' | 'folder', id: string) => {
    if (renamingName.trim()) {
      if (type === 'file') {
        onRenameFile(id, renamingName.trim());
      } else {
        onRenameFolder(id, renamingName.trim());
      }
    }
    setRenamingId(null);
    setRenamingName('');
  };

  // Handle local file upload
  const handleFileUploadChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const filesList = e.target.files;
    if (!filesList || filesList.length === 0) return;

    const loadedFiles: { name: string; content: string }[] = [];
    let count = 0;

    Array.from(filesList).forEach((file: File) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const content = (event.target?.result as string) || '';
        loadedFiles.push({ name: file.name, content });
        count++;
        if (count === filesList.length) {
          onUploadFiles(loadedFiles);
        }
      };
      reader.readAsText(file);
    });

    // Reset input
    e.target.value = '';
  };

  // Handle workspace JSON import
  const handleWorkspaceImportChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = (event.target?.result as string) || '';
      onImportWorkspace(content);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // Download individual file
  const handleDownloadFile = (file: FileItem) => {
    const blob = new Blob([file.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = file.name;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Handle context menu
  const handleContextMenu = (
    e: React.MouseEvent,
    type: 'file' | 'folder' | 'root',
    targetId?: string
  ) => {
    e.preventDefault();
    e.stopPropagation();
    setContextMenu({
      x: Math.min(e.clientX, window.innerWidth - 180),
      y: Math.min(e.clientY, window.innerHeight - 200),
      type,
      targetId,
    });
  };

  // Close context menu on click elsewhere
  React.useEffect(() => {
    const closeMenu = () => setContextMenu(null);
    window.addEventListener('click', closeMenu);
    return () => window.removeEventListener('click', closeMenu);
  }, []);

  // Filtered files for search
  const filteredFiles = filterQuery.trim()
    ? files.filter((f) => f.name.toLowerCase().includes(filterQuery.toLowerCase()))
    : null;

  // Root files (files not in any folder)
  const rootFiles = files.filter((f) => !f.folderId);

  return (
    <div
      className="flex-1 flex flex-col h-full bg-[#181818] select-none text-[#cccccc] text-[13px] relative"
      onContextMenu={(e) => handleContextMenu(e, 'root')}
    >
      {/* Hidden file inputs */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileUploadChange}
        multiple
        className="hidden"
      />
      <input
        type="file"
        ref={workspaceInputRef}
        onChange={handleWorkspaceImportChange}
        accept=".json"
        className="hidden"
      />

      {/* Explorer Top Action Bar */}
      <div className="px-3 py-2 border-b border-[#2b2b2b] bg-[#1e1e1e] flex items-center justify-between shrink-0">
        <span className="font-semibold text-[11px] uppercase tracking-wider text-[#999999]">
          Workspace Explorer
        </span>
        <div className="flex items-center gap-0.5">
          {/* New File */}
          <button
            onClick={() => {
              setIsCreatingFileIn('root');
              setIsCreatingFolderIn(null);
              setNewItemName('');
            }}
            className="p-1 rounded hover:bg-[#333333] hover:text-white transition-colors cursor-pointer"
            title="New File in Root"
          >
            <FilePlus className="w-4 h-4" />
          </button>
          {/* New Folder */}
          <button
            onClick={() => {
              setIsCreatingFolderIn('root');
              setIsCreatingFileIn(null);
              setNewItemName('');
            }}
            className="p-1 rounded hover:bg-[#333333] hover:text-white transition-colors cursor-pointer"
            title="New Folder"
          >
            <FolderPlus className="w-4 h-4" />
          </button>
          {/* Upload */}
          <button
            onClick={() => fileInputRef.current?.click()}
            className="p-1 rounded hover:bg-[#333333] hover:text-white transition-colors cursor-pointer"
            title="Upload Files"
          >
            <Upload className="w-4 h-4" />
          </button>
          {/* Export JSON */}
          <button
            onClick={onExportWorkspace}
            className="p-1 rounded hover:bg-[#333333] hover:text-white transition-colors cursor-pointer"
            title="Export Workspace JSON"
          >
            <Download className="w-4 h-4" />
          </button>
          {onOpenFilesManager && (
            <button
              onClick={onOpenFilesManager}
              className="p-1 rounded hover:bg-[#00e676]/20 text-[#00e676] transition-colors cursor-pointer"
              title="Open Universal Files Manager (/files)"
            >
              <HardDrive className="w-4 h-4" />
            </button>
          )}
          {onOpenNotebook && (
            <button
              onClick={onOpenNotebook}
              className="p-1 rounded hover:bg-[#00e676]/20 text-emerald-400 transition-colors cursor-pointer"
              title="Open Notebook 5.1 (/notebook)"
            >
              <BookOpen className="w-4 h-4" />
            </button>
          )}
          {onOpenTerminal && (
            <button
              onClick={onOpenTerminal}
              className="p-1 rounded hover:bg-[#00ff66]/20 text-[#00ff66] transition-colors cursor-pointer"
              title="Open Barebones Terminal Shell (/terminal)"
            >
              <Terminal className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Quick Search / Filter Bar */}
      <div className="px-2 py-1.5 border-b border-[#2b2b2b] bg-[#1a1a1a]">
        <div className="flex items-center bg-[#252526] border border-[#333333] rounded px-2 py-0.5 focus-within:border-[#007acc]">
          <Search className="w-3.5 h-3.5 text-[#777777] mr-1.5 shrink-0" />
          <input
            type="text"
            placeholder="Filter files..."
            value={filterQuery}
            onChange={(e) => setFilterQuery(e.target.value)}
            className="bg-transparent text-[11px] text-[#cccccc] placeholder-[#666666] focus:outline-none w-full"
          />
          {filterQuery && (
            <button
              onClick={() => setFilterQuery('')}
              className="text-[#888888] hover:text-white text-[12px] ml-1"
            >
              ×
            </button>
          )}
        </div>
      </div>

      {/* File Tree View */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-1.5 space-y-0.5">
        {/* Search Results Mode */}
        {filteredFiles !== null ? (
          <div className="space-y-0.5">
            <div className="px-2 py-1 text-[11px] text-[#888888] uppercase">
              Search Results ({filteredFiles.length})
            </div>
            {filteredFiles.length === 0 ? (
              <div className="px-3 py-4 text-center text-[#666666] text-[12px]">
                No matching files found
              </div>
            ) : (
              filteredFiles.map((file) => (
                <div
                  key={file.id}
                  onClick={() => onSelectFile(file.id)}
                  onContextMenu={(e) => handleContextMenu(e, 'file', file.id)}
                  className={`flex items-center justify-between px-2 py-1.5 rounded cursor-pointer transition-colors group ${
                    activeFileId === file.id
                      ? 'bg-[#094771] text-white font-medium'
                      : 'hover:bg-[#2a2d2e] text-[#cccccc]'
                  }`}
                >
                  <div className="flex items-center gap-2 truncate">
                    <FileTypeIcon language={file.language || getLanguageFromFilename(file.name)} className="w-4 h-4 shrink-0" />
                    <span className="truncate">{file.name}</span>
                  </div>
                  <span className="text-[10px] text-[#777777] font-mono">
                    {file.folderId ? folders.find((f) => f.id === file.folderId)?.name : 'root'}
                  </span>
                </div>
              ))
            )}
          </div>
        ) : (
          <>
            {/* Folder Structure */}
            {folders.map((folder) => {
              const isOpen = openFolders[folder.id] ?? true;
              const folderFiles = files.filter((f) => f.folderId === folder.id);
              const isRenamingThis = renamingId === folder.id;
              const isAddingFileHere = isCreatingFileIn === folder.id;
              const isAddingFolderHere = isCreatingFolderIn === folder.id;

              return (
                <div key={folder.id} className="space-y-0.5">
                  {/* Folder Header Row */}
                  <div
                    onClick={() => toggleFolder(folder.id)}
                    onContextMenu={(e) => handleContextMenu(e, 'folder', folder.id)}
                    className="flex items-center justify-between px-2 py-1 rounded hover:bg-[#2a2d2e] cursor-pointer group text-[#cccccc] hover:text-white transition-colors"
                  >
                    <div className="flex items-center gap-1.5 truncate flex-1">
                      {isOpen ? (
                        <ChevronDown className="w-3.5 h-3.5 text-[#888888] shrink-0" />
                      ) : (
                        <ChevronRight className="w-3.5 h-3.5 text-[#888888] shrink-0" />
                      )}
                      {isOpen ? (
                        <FolderOpen className="w-4 h-4 text-[#dcb67a] shrink-0" />
                      ) : (
                        <Folder className="w-4 h-4 text-[#dcb67a] shrink-0" />
                      )}
                      {isRenamingThis ? (
                        <input
                          type="text"
                          value={renamingName}
                          onChange={(e) => setRenamingName(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleCommitRename('folder', folder.id);
                            if (e.key === 'Escape') setRenamingId(null);
                          }}
                          onBlur={() => handleCommitRename('folder', folder.id)}
                          autoFocus
                          onClick={(e) => e.stopPropagation()}
                          className="bg-[#3c3c3c] border border-[#007acc] rounded px-1.5 py-0.2 text-[12px] text-white focus:outline-none w-full"
                        />
                      ) : (
                        <span className="font-medium truncate text-[12.5px]">{folder.name}</span>
                      )}
                    </div>

                    {/* Quick folder action buttons */}
                    <div className="hidden group-hover:flex items-center gap-1 opacity-80">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setIsCreatingFileIn(folder.id);
                          setIsCreatingFolderIn(null);
                          setOpenFolders((p) => ({ ...p, [folder.id]: true }));
                          setNewItemName('');
                        }}
                        className="p-0.5 rounded hover:bg-[#444444] text-[#cccccc] hover:text-white"
                        title="New File in this Folder"
                      >
                        <FilePlus className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setRenamingId(folder.id);
                          setRenamingName(folder.name);
                        }}
                        className="p-0.5 rounded hover:bg-[#444444] text-[#cccccc] hover:text-white"
                        title="Rename Folder"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (confirm(`Delete folder '${folder.name}' and all its contents?`)) {
                            onDeleteFolder(folder.id);
                          }
                        }}
                        className="p-0.5 rounded hover:bg-[#444444] text-[#ff8888] hover:text-red-400"
                        title="Delete Folder"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Folder Contents */}
                  {isOpen && (
                    <div className="pl-4 space-y-0.5 border-l border-[#2b2b2b] ml-3 my-0.5">
                      {/* Inline New File Inside Folder */}
                      {isAddingFileHere && (
                        <div className="flex items-center gap-1 px-2 py-1 bg-[#252526] rounded border border-[#007acc]">
                          <FileCode className="w-3.5 h-3.5 text-[#4edea3] shrink-0" />
                          <input
                            type="text"
                            placeholder="file_name.py"
                            value={newItemName}
                            onChange={(e) => setNewItemName(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handleCommitFile();
                              if (e.key === 'Escape') setIsCreatingFileIn(null);
                            }}
                            onBlur={handleCommitFile}
                            autoFocus
                            className="bg-transparent text-[12px] text-white focus:outline-none w-full font-mono"
                          />
                        </div>
                      )}

                      {/* Inline New Subfolder */}
                      {isAddingFolderHere && (
                        <div className="flex items-center gap-1 px-2 py-1 bg-[#252526] rounded border border-[#007acc]">
                          <FolderPlus className="w-3.5 h-3.5 text-[#dcb67a] shrink-0" />
                          <input
                            type="text"
                            placeholder="folder_name"
                            value={newItemName}
                            onChange={(e) => setNewItemName(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handleCommitFolder();
                              if (e.key === 'Escape') setIsCreatingFolderIn(null);
                            }}
                            onBlur={handleCommitFolder}
                            autoFocus
                            className="bg-transparent text-[12px] text-white focus:outline-none w-full"
                          />
                        </div>
                      )}

                      {/* Files in this folder */}
                      {folderFiles.length === 0 && !isAddingFileHere ? (
                        <div className="px-2 py-1 text-[11px] text-[#666666] italic">
                          (Empty folder)
                        </div>
                      ) : (
                        folderFiles.map((file) => {
                          const isRenamingFile = renamingId === file.id;
                          return (
                            <div
                              key={file.id}
                              onClick={() => onSelectFile(file.id)}
                              onContextMenu={(e) => handleContextMenu(e, 'file', file.id)}
                              className={`flex items-center justify-between px-2 py-1 rounded cursor-pointer transition-colors group ${
                                activeFileId === file.id
                                  ? 'bg-[#094771] text-white font-medium shadow-sm'
                                  : 'hover:bg-[#2a2d2e] text-[#cccccc]'
                              }`}
                            >
                              <div className="flex items-center gap-1.5 truncate flex-1">
                                <FileTypeIcon language={file.language || getLanguageFromFilename(file.name)} className="w-3.5 h-3.5 shrink-0" />
                                {isRenamingFile ? (
                                  <input
                                    type="text"
                                    value={renamingName}
                                    onChange={(e) => setRenamingName(e.target.value)}
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter') handleCommitRename('file', file.id);
                                      if (e.key === 'Escape') setRenamingId(null);
                                    }}
                                    onBlur={() => handleCommitRename('file', file.id)}
                                    autoFocus
                                    onClick={(e) => e.stopPropagation()}
                                    className="bg-[#3c3c3c] border border-[#007acc] rounded px-1 py-0.2 text-[12px] text-white focus:outline-none w-full font-mono"
                                  />
                                ) : (
                                  <span className="truncate text-[12px]">{file.name}</span>
                                )}
                              </div>

                              {/* Action buttons on hover */}
                              <div className="hidden group-hover:flex items-center gap-1 opacity-80">
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDownloadFile(file);
                                  }}
                                  className="p-0.5 rounded hover:bg-[#444444] text-[#cccccc] hover:text-white"
                                  title="Download File"
                                >
                                  <Download className="w-3 h-3" />
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onDuplicateFile(file.id);
                                  }}
                                  className="p-0.5 rounded hover:bg-[#444444] text-[#cccccc] hover:text-white"
                                  title="Duplicate File"
                                >
                                  <Copy className="w-3 h-3" />
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setRenamingId(file.id);
                                    setRenamingName(file.name);
                                  }}
                                  className="p-0.5 rounded hover:bg-[#444444] text-[#cccccc] hover:text-white"
                                  title="Rename File"
                                >
                                  <Edit3 className="w-3 h-3" />
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    if (confirm(`Delete file '${file.name}'?`)) {
                                      onDeleteFile(file.id);
                                    }
                                  }}
                                  className="p-0.5 rounded hover:bg-[#444444] text-[#ff8888] hover:text-red-400"
                                  title="Delete File"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  )}
                </div>
              );
            })}

            {/* Root Files & Root New File Inline Input */}
            {isCreatingFileIn === 'root' && (
              <div className="flex items-center gap-1 px-2 py-1 bg-[#252526] rounded border border-[#007acc] my-1">
                <FileCode className="w-3.5 h-3.5 text-[#4edea3] shrink-0" />
                <input
                  type="text"
                  placeholder="new_file.py"
                  value={newItemName}
                  onChange={(e) => setNewItemName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleCommitFile();
                    if (e.key === 'Escape') setIsCreatingFileIn(null);
                  }}
                  onBlur={handleCommitFile}
                  autoFocus
                  className="bg-transparent text-[12px] text-white focus:outline-none w-full font-mono"
                />
              </div>
            )}

            {isCreatingFolderIn === 'root' && (
              <div className="flex items-center gap-1 px-2 py-1 bg-[#252526] rounded border border-[#007acc] my-1">
                <FolderPlus className="w-3.5 h-3.5 text-[#dcb67a] shrink-0" />
                <input
                  type="text"
                  placeholder="new_folder"
                  value={newItemName}
                  onChange={(e) => setNewItemName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleCommitFolder();
                    if (e.key === 'Escape') setIsCreatingFolderIn(null);
                  }}
                  onBlur={handleCommitFolder}
                  autoFocus
                  className="bg-transparent text-[12px] text-white focus:outline-none w-full"
                />
              </div>
            )}

            {/* Render Root Files */}
            {rootFiles.map((file) => {
              const isRenamingFile = renamingId === file.id;
              return (
                <div
                  key={file.id}
                  onClick={() => onSelectFile(file.id)}
                  onContextMenu={(e) => handleContextMenu(e, 'file', file.id)}
                  className={`flex items-center justify-between px-2 py-1 rounded cursor-pointer transition-colors group ${
                    activeFileId === file.id
                      ? 'bg-[#094771] text-white font-medium'
                      : 'hover:bg-[#2a2d2e] text-[#cccccc]'
                  }`}
                >
                  <div className="flex items-center gap-1.5 truncate flex-1">
                    <FileTypeIcon language={file.language || getLanguageFromFilename(file.name)} className="w-3.5 h-3.5 shrink-0" />
                    {isRenamingFile ? (
                      <input
                        type="text"
                        value={renamingName}
                        onChange={(e) => setRenamingName(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleCommitRename('file', file.id);
                          if (e.key === 'Escape') setRenamingId(null);
                        }}
                        onBlur={() => handleCommitRename('file', file.id)}
                        autoFocus
                        onClick={(e) => e.stopPropagation()}
                        className="bg-[#3c3c3c] border border-[#007acc] rounded px-1 py-0.2 text-[12px] text-white focus:outline-none w-full font-mono"
                      />
                    ) : (
                      <span className="truncate text-[12px]">{file.name}</span>
                    )}
                  </div>

                  {/* Hover Actions */}
                  <div className="hidden group-hover:flex items-center gap-1 opacity-80">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDownloadFile(file);
                      }}
                      className="p-0.5 rounded hover:bg-[#444444] text-[#cccccc] hover:text-white"
                      title="Download File"
                    >
                      <Download className="w-3 h-3" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDuplicateFile(file.id);
                      }}
                      className="p-0.5 rounded hover:bg-[#444444] text-[#cccccc] hover:text-white"
                      title="Duplicate File"
                    >
                      <Copy className="w-3 h-3" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setRenamingId(file.id);
                        setRenamingName(file.name);
                      }}
                      className="p-0.5 rounded hover:bg-[#444444] text-[#cccccc] hover:text-white"
                      title="Rename File"
                    >
                      <Edit3 className="w-3 h-3" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (confirm(`Delete file '${file.name}'?`)) {
                          onDeleteFile(file.id);
                        }
                      }}
                      className="p-0.5 rounded hover:bg-[#444444] text-[#ff8888] hover:text-red-400"
                      title="Delete File"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              );
            })}
          </>
        )}
      </div>

      {/* Footer Info / Stats */}
      <div className="px-3 py-1.5 border-t border-[#2b2b2b] bg-[#141414] text-[11px] text-[#777777] flex items-center justify-between shrink-0">
        <span>{files.length} files • {folders.length} folders</span>
        <button
          onClick={() => workspaceInputRef.current?.click()}
          className="text-[#007acc] hover:underline cursor-pointer flex items-center gap-1"
          title="Import JSON Backup"
        >
          <FolderOpen className="w-3.5 h-3.5" />
          Import
        </button>
      </div>

      {/* Right-Click Context Menu Floating Popup */}
      {contextMenu && (
        <div
          style={{ top: `${contextMenu.y}px`, left: `${contextMenu.x}px` }}
          className="fixed z-50 bg-[#252526] border border-[#454545] rounded-md shadow-2xl py-1 min-w-[170px] text-[12px] text-[#cccccc] animate-fade-in"
          onClick={(e) => e.stopPropagation()}
        >
          {contextMenu.type === 'file' && contextMenu.targetId && (
            <>
              {(() => {
                const targetFile = files.find((f) => f.id === contextMenu.targetId);
                return (
                  <>
                    <button
                      onClick={() => {
                        onSelectFile(contextMenu.targetId!);
                        setContextMenu(null);
                      }}
                      className="w-full px-3 py-1.5 hover:bg-[#094771] hover:text-white flex items-center gap-2 text-left"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      Open in Editor
                    </button>
                    <button
                      onClick={() => {
                        if (targetFile) handleDownloadFile(targetFile);
                        setContextMenu(null);
                      }}
                      className="w-full px-3 py-1.5 hover:bg-[#094771] hover:text-white flex items-center gap-2 text-left"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Download File
                    </button>
                    <button
                      onClick={() => {
                        onDuplicateFile(contextMenu.targetId!);
                        setContextMenu(null);
                      }}
                      className="w-full px-3 py-1.5 hover:bg-[#094771] hover:text-white flex items-center gap-2 text-left"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      Duplicate
                    </button>
                    <button
                      onClick={() => {
                        if (targetFile) {
                          setRenamingId(targetFile.id);
                          setRenamingName(targetFile.name);
                        }
                        setContextMenu(null);
                      }}
                      className="w-full px-3 py-1.5 hover:bg-[#094771] hover:text-white flex items-center gap-2 text-left"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      Rename
                    </button>
                    <div className="my-1 border-t border-[#3c3c3c]"></div>
                    <button
                      onClick={() => {
                        if (targetFile && confirm(`Delete file '${targetFile.name}'?`)) {
                          onDeleteFile(targetFile.id);
                        }
                        setContextMenu(null);
                      }}
                      className="w-full px-3 py-1.5 hover:bg-[#a1260d] text-[#ff8888] hover:text-white flex items-center gap-2 text-left"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete File
                    </button>
                  </>
                );
              })()}
            </>
          )}

          {contextMenu.type === 'folder' && contextMenu.targetId && (
            <>
              {(() => {
                const targetFolder = folders.find((f) => f.id === contextMenu.targetId);
                return (
                  <>
                    <button
                      onClick={() => {
                        setIsCreatingFileIn(contextMenu.targetId!);
                        setOpenFolders((p) => ({ ...p, [contextMenu.targetId!]: true }));
                        setContextMenu(null);
                      }}
                      className="w-full px-3 py-1.5 hover:bg-[#094771] hover:text-white flex items-center gap-2 text-left"
                    >
                      <FilePlus className="w-3.5 h-3.5" />
                      New File Here
                    </button>
                    <button
                      onClick={() => {
                        if (targetFolder) {
                          setRenamingId(targetFolder.id);
                          setRenamingName(targetFolder.name);
                        }
                        setContextMenu(null);
                      }}
                      className="w-full px-3 py-1.5 hover:bg-[#094771] hover:text-white flex items-center gap-2 text-left"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      Rename Folder
                    </button>
                    <div className="my-1 border-t border-[#3c3c3c]"></div>
                    <button
                      onClick={() => {
                        if (targetFolder && confirm(`Delete folder '${targetFolder.name}' and all contents?`)) {
                          onDeleteFolder(targetFolder.id);
                        }
                        setContextMenu(null);
                      }}
                      className="w-full px-3 py-1.5 hover:bg-[#a1260d] text-[#ff8888] hover:text-white flex items-center gap-2 text-left"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete Folder
                    </button>
                  </>
                );
              })()}
            </>
          )}

          {contextMenu.type === 'root' && (
            <>
              <button
                onClick={() => {
                  setIsCreatingFileIn('root');
                  setContextMenu(null);
                }}
                className="w-full px-3 py-1.5 hover:bg-[#094771] hover:text-white flex items-center gap-2 text-left"
              >
                <FilePlus className="w-3.5 h-3.5" />
                New File
              </button>
              <button
                onClick={() => {
                  setIsCreatingFolderIn('root');
                  setContextMenu(null);
                }}
                className="w-full px-3 py-1.5 hover:bg-[#094771] hover:text-white flex items-center gap-2 text-left"
              >
                <FolderPlus className="w-3.5 h-3.5" />
                New Folder
              </button>
              <div className="my-1 border-t border-[#3c3c3c]"></div>
              <button
                onClick={() => {
                  fileInputRef.current?.click();
                  setContextMenu(null);
                }}
                className="w-full px-3 py-1.5 hover:bg-[#094771] hover:text-white flex items-center gap-2 text-left"
              >
                <Upload className="w-3.5 h-3.5" />
                Upload Files
              </button>
              <button
                onClick={() => {
                  onExportWorkspace();
                  setContextMenu(null);
                }}
                className="w-full px-3 py-1.5 hover:bg-[#094771] hover:text-white flex items-center gap-2 text-left"
              >
                <Download className="w-3.5 h-3.5" />
                Export Workspace
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
};
