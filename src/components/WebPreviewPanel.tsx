import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  RotateCw,
  Globe,
  FileCode,
  ExternalLink,
  Monitor,
  Tablet,
  Smartphone,
  ChevronLeft,
  ChevronRight,
  Terminal,
  AlertCircle,
  AlertTriangle,
  Info,
  Check,
  Plus,
  Lock,
  X,
  Trash2,
  Copy,
  Eye,
  Sparkles,
} from 'lucide-react';
import { FileItem } from '../types';
import { AnsiRenderer } from '../lib/ansiParser';
import {
  getWorkspaceHtmlFiles,
  buildPreviewHtml,
  findMatchingWorkspaceFile,
  getStarterHtmlContent,
} from '../lib/htmlPreviewBundler';

export interface WebPreviewPanelProps {
  files: FileItem[];
  activeFile?: FileItem;
  initialHtmlFileId?: string;
  onSelectEditorFile?: (fileId: string) => void;
  onCreateFile?: (name: string, content: string, language: string) => void;
}

interface ConsoleLogEntry {
  id: string;
  type: 'log' | 'warn' | 'error' | 'info';
  text: string;
  timestamp: string;
}

export const WebPreviewPanel: React.FC<WebPreviewPanelProps> = ({
  files,
  activeFile,
  initialHtmlFileId,
  onSelectEditorFile,
  onCreateFile,
}) => {
  // All HTML files in the workspace
  const htmlFiles = useMemo(() => getWorkspaceHtmlFiles(files), [files]);

  // Selected HTML file ID for preview
  const [selectedFileId, setSelectedFileId] = useState<string>(() => {
    if (initialHtmlFileId && htmlFiles.some((f) => f.id === initialHtmlFileId)) {
      return initialHtmlFileId;
    }
    if (activeFile && (activeFile.language === 'html' || activeFile.name.toLowerCase().endsWith('.html'))) {
      return activeFile.id;
    }
    const indexFile = htmlFiles.find((f) => f.name.toLowerCase() === 'index.html');
    if (indexFile) return indexFile.id;
    return htmlFiles[0]?.id || '';
  });

  // History for back/forward navigation within the preview
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);

  // Sync with active editor tab
  const [syncWithEditor, setSyncWithEditor] = useState<boolean>(true);

  // Reload & Refresh state
  const [refreshKey, setRefreshKey] = useState<number>(0);
  const [isReloading, setIsReloading] = useState<boolean>(false);
  const [reloadedToast, setReloadedToast] = useState<boolean>(false);

  // Device simulation
  const [device, setDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');

  // Console drawer state
  const [isConsoleOpen, setIsConsoleOpen] = useState<boolean>(false);
  const [consoleLogs, setConsoleLogs] = useState<ConsoleLogEntry[]>([]);
  const [consoleFilter, setConsoleFilter] = useState<'all' | 'error' | 'warn' | 'log'>('all');

  // New HTML modal
  const [isNewHtmlModalOpen, setIsNewHtmlModalOpen] = useState<boolean>(false);
  const [newHtmlName, setNewHtmlName] = useState<string>('about.html');
  const [copiedUrl, setCopiedUrl] = useState<boolean>(false);

  const iframeRef = useRef<HTMLIFrameElement>(null);

  // Ensure selectedFileId is valid; if current file was deleted or none selected, pick a default
  useEffect(() => {
    if (htmlFiles.length === 0) {
      if (selectedFileId !== '') setSelectedFileId('');
      return;
    }
    const exists = htmlFiles.some((f) => f.id === selectedFileId);
    if (!exists) {
      const indexFile = htmlFiles.find((f) => f.name.toLowerCase() === 'index.html');
      const fallbackId = indexFile ? indexFile.id : htmlFiles[0].id;
      setSelectedFileId(fallbackId);
      setHistory([fallbackId]);
      setHistoryIndex(0);
    }
  }, [htmlFiles, selectedFileId]);

  // Handle activeFile sync if enabled
  useEffect(() => {
    if (syncWithEditor && activeFile) {
      const isHtml = activeFile.language === 'html' || activeFile.name.toLowerCase().endsWith('.html');
      if (isHtml && activeFile.id !== selectedFileId) {
        setSelectedFileId(activeFile.id);
        setHistory((prev) => {
          const next = [...prev.slice(0, historyIndex + 1), activeFile.id];
          setHistoryIndex(next.length - 1);
          return next;
        });
      }
    }
  }, [activeFile, syncWithEditor]);

  // Initial history seeding
  useEffect(() => {
    if (selectedFileId && history.length === 0) {
      setHistory([selectedFileId]);
      setHistoryIndex(0);
    }
  }, [selectedFileId]);

  // Listen for navigation messages from the iframe (<a href="about.html"> clicked)
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (!event.data || typeof event.data !== 'object') return;

      if (event.data.type === 'NB_HTML_PREVIEW_NAVIGATE') {
        const href = event.data.href;
        if (!href) return;

        const matched = findMatchingWorkspaceFile(href, files);
        if (matched && (matched.language === 'html' || matched.name.toLowerCase().endsWith('.html'))) {
          setSelectedFileId(matched.id);
          setHistory((prev) => {
            const next = [...prev.slice(0, historyIndex + 1), matched.id];
            setHistoryIndex(next.length - 1);
            return next;
          });
        } else {
          // If no matching HTML file found in workspace, log an error to console
          setConsoleLogs((prev) => [
            ...prev,
            {
              id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
              type: 'error',
              text: `Cannot navigate to "${href}": file not found in workspace. Make sure the file exists in the file tree.`,
              timestamp: new Date().toLocaleTimeString(),
            },
          ]);
        }
      } else if (event.data.type === 'NB_HTML_PREVIEW_CONSOLE') {
        setConsoleLogs((prev) => [
          ...prev.slice(-199),
          {
            id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
            type: event.data.logType || 'log',
            text: event.data.message || '',
            timestamp: new Date().toLocaleTimeString(),
          },
        ]);
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [files, historyIndex]);

  // Current target HTML file object
  const currentTargetFile = useMemo(() => {
    return files.find((f) => f.id === selectedFileId);
  }, [files, selectedFileId]);

  // Build bundled HTML without cross-page pollution
  const bundledHtml = useMemo(() => {
    if (!currentTargetFile) return '';
    return buildPreviewHtml(currentTargetFile, files, {
      enableNavigationInterceptor: true,
      enableConsoleInterceptor: true,
      activeHtmlFileId: currentTargetFile.id,
    });
  }, [currentTargetFile, files, refreshKey]);

  // Reload handler
  const handleReload = () => {
    setIsReloading(true);
    setReloadedToast(true);
    setRefreshKey((prev) => prev + 1);
    setConsoleLogs([]);
    setTimeout(() => setIsReloading(false), 500);
    setTimeout(() => setReloadedToast(false), 2000);
  };

  // Switch HTML file from dropdown
  const handleSelectHtmlFile = (fileId: string) => {
    setSelectedFileId(fileId);
    setHistory((prev) => {
      const next = [...prev.slice(0, historyIndex + 1), fileId];
      setHistoryIndex(next.length - 1);
      return next;
    });
  };

  // History back / forward
  const handleHistoryBack = () => {
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1;
      setHistoryIndex(newIndex);
      setSelectedFileId(history[newIndex]);
    }
  };

  const handleHistoryForward = () => {
    if (historyIndex < history.length - 1) {
      const newIndex = historyIndex + 1;
      setHistoryIndex(newIndex);
      setSelectedFileId(history[newIndex]);
    }
  };

  // Open in new tab via Blob URL
  const handleOpenInNewTab = () => {
    if (!bundledHtml) return;
    try {
      const blob = new Blob([bundledHtml], { type: 'text/html;charset=utf-8' });
      const blobUrl = URL.createObjectURL(blob);
      window.open(blobUrl, '_blank');
      setTimeout(() => URL.revokeObjectURL(blobUrl), 60000);
    } catch {
      // Fallback
      const win = window.open('', '_blank');
      if (win) {
        win.document.write(bundledHtml);
        win.document.close();
      }
    }
  };

  // Create new HTML file helper
  const handleCreateNewHtmlSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHtmlName.trim()) return;
    let finalName = newHtmlName.trim();
    if (!finalName.toLowerCase().endsWith('.html') && !finalName.toLowerCase().endsWith('.htm')) {
      finalName = `${finalName}.html`;
    }

    if (onCreateFile) {
      const starterContent = getStarterHtmlContent(finalName);
      onCreateFile(finalName, starterContent, 'html');
      setIsNewHtmlModalOpen(false);
      setNewHtmlName('');
    }
  };

  // Filtered console logs
  const filteredConsoleLogs = useMemo(() => {
    if (consoleFilter === 'all') return consoleLogs;
    return consoleLogs.filter((l) => l.type === consoleFilter);
  }, [consoleLogs, consoleFilter]);

  const errorCount = consoleLogs.filter((l) => l.type === 'error').length;
  const warnCount = consoleLogs.filter((l) => l.type === 'warn').length;

  return (
    <div className="flex-1 flex flex-col h-full bg-[#141414] overflow-hidden text-gray-200 select-none">
      {/* Top Preview Control Bar */}
      <div className="h-10 bg-[#1e1e1e] border-b border-[#2b2b2b] px-3 flex items-center justify-between gap-2 shrink-0">
        {/* Left: Navigation, Dropdown Selector, Reload */}
        <div className="flex items-center gap-1.5 min-w-0">
          {/* Back & Forward History */}
          <div className="flex items-center gap-0.5 mr-1">
            <button
              onClick={handleHistoryBack}
              disabled={historyIndex <= 0}
              className="p-1 rounded text-gray-400 hover:text-white hover:bg-[#2e2e2e] disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-gray-400 cursor-pointer transition-colors"
              title="Back"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handleHistoryForward}
              disabled={historyIndex >= history.length - 1}
              className="p-1 rounded text-gray-400 hover:text-white hover:bg-[#2e2e2e] disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-gray-400 cursor-pointer transition-colors"
              title="Forward"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Reload Preview Button */}
          <button
            onClick={handleReload}
            className={`px-2 py-1 rounded bg-[#2a2a2a] hover:bg-[#383838] border border-[#3a3a3a] text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer shadow-xs ${
              isReloading ? 'text-amber-400 border-amber-500/40 bg-amber-500/10' : 'text-gray-200'
            }`}
            title="Reload Preview (Re-render iframe & reset state)"
          >
            <RotateCw className={`w-3.5 h-3.5 ${isReloading ? 'animate-spin text-amber-400' : 'text-amber-400'}`} />
            <span className="hidden sm:inline">Reload</span>
          </button>

          {reloadedToast && (
            <span className="text-emerald-400 font-mono text-[10px] flex items-center gap-1 animate-pulse ml-1">
              <Check className="w-3 h-3" />
              Reloaded!
            </span>
          )}

          {/* Divider */}
          <div className="h-4 w-px bg-[#333333] mx-1" />

          {/* HTML File Selector Dropdown */}
          {htmlFiles.length > 0 ? (
            <div className="flex items-center gap-1.5">
              <div className="relative flex items-center">
                <FileCode className="w-3.5 h-3.5 text-amber-400 absolute left-2 pointer-events-none" />
                <select
                  value={selectedFileId}
                  onChange={(e) => handleSelectHtmlFile(e.target.value)}
                  className="bg-[#262626] text-white text-xs font-mono pl-7 pr-7 py-1 rounded-md border border-[#3a3a3a] hover:border-amber-500/50 focus:border-amber-400 focus:outline-none cursor-pointer appearance-none shadow-xs"
                  title="Choose which HTML file to preview"
                >
                  {htmlFiles.map((file) => (
                    <option key={file.id} value={file.id}>
                      {file.name} {activeFile?.id === file.id ? '(Active Tab)' : ''}
                    </option>
                  ))}
                </select>
                <span className="absolute right-2 text-gray-400 pointer-events-none text-[9px]">▼</span>
              </div>

              {/* Total count badge */}
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-gray-400 hidden md:inline">
                {htmlFiles.length} {htmlFiles.length === 1 ? 'HTML file' : 'HTML files'}
              </span>
            </div>
          ) : (
            <span className="text-xs text-rose-400 flex items-center gap-1 font-medium">
              <AlertCircle className="w-3.5 h-3.5" />
              No HTML files found
            </span>
          )}

          {/* Sync With Editor Toggle */}
          <button
            onClick={() => setSyncWithEditor(!syncWithEditor)}
            className={`p-1 rounded text-xs flex items-center gap-1 transition-colors cursor-pointer ml-1 ${
              syncWithEditor
                ? 'text-sky-400 bg-sky-500/15 border border-sky-500/30'
                : 'text-gray-400 hover:text-white hover:bg-[#2e2e2e]'
            }`}
            title={
              syncWithEditor
                ? 'Sync Active Tab ON: Preview automatically follows the HTML file open in your editor'
                : 'Sync Active Tab OFF: Preview stays locked to the chosen HTML file'
            }
          >
            <Eye className="w-3.5 h-3.5" />
            <span className="text-[10px] hidden lg:inline font-mono">Sync Tab</span>
          </button>
        </div>

        {/* Center: Simulated Address Bar */}
        <div className="hidden xl:flex items-center gap-2 max-w-sm w-full mx-2 px-2.5 py-0.5 bg-[#171717] rounded-full border border-[#2e2e2e] text-[11px] font-mono text-gray-400">
          <Lock className="w-3 h-3 text-emerald-400 shrink-0" />
          <span className="truncate flex-1 text-gray-300">
            http://localhost:3000/{currentTargetFile?.name || 'preview.html'}
          </span>
          <button
            onClick={() => {
              navigator.clipboard.writeText(`http://localhost:3000/${currentTargetFile?.name || 'index.html'}`);
              setCopiedUrl(true);
              setTimeout(() => setCopiedUrl(false), 1500);
            }}
            className="text-gray-500 hover:text-white transition-colors"
            title="Copy local simulation URL"
          >
            {copiedUrl ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
          </button>
        </div>

        {/* Right: Viewport Toggles, Console, Popout, New HTML */}
        <div className="flex items-center gap-1">
          {/* Viewport switcher */}
          <div className="flex items-center bg-[#252526] rounded-md border border-[#333333] p-0.5 mr-1">
            <button
              onClick={() => setDevice('desktop')}
              className={`p-1 rounded transition-colors cursor-pointer ${
                device === 'desktop' ? 'bg-[#37373d] text-white shadow-xs' : 'text-gray-400 hover:text-white'
              }`}
              title="Desktop View (100% responsive width)"
            >
              <Monitor className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setDevice('tablet')}
              className={`p-1 rounded transition-colors cursor-pointer ${
                device === 'tablet' ? 'bg-[#37373d] text-white shadow-xs' : 'text-gray-400 hover:text-white'
              }`}
              title="Tablet View (768px width)"
            >
              <Tablet className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setDevice('mobile')}
              className={`p-1 rounded transition-colors cursor-pointer ${
                device === 'mobile' ? 'bg-[#37373d] text-white shadow-xs' : 'text-gray-400 hover:text-white'
              }`}
              title="Mobile View (375px width)"
            >
              <Smartphone className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Console Drawer Toggle */}
          <button
            onClick={() => setIsConsoleOpen(!isConsoleOpen)}
            className={`px-2 py-1 rounded text-xs font-mono flex items-center gap-1.5 transition-colors cursor-pointer ${
              isConsoleOpen
                ? 'bg-[#0e639c] text-white font-semibold'
                : errorCount > 0
                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40 hover:bg-rose-500/30'
                : 'bg-[#2a2a2a] text-gray-300 hover:bg-[#333333] hover:text-white'
            }`}
            title="Toggle Web Console & Diagnostics"
          >
            <Terminal className="w-3.5 h-3.5" />
            <span className="text-[11px] hidden sm:inline">Console</span>
            {errorCount > 0 && (
              <span className="w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center">
                {errorCount}
              </span>
            )}
          </button>

          {/* Open in New Tab Button */}
          <button
            onClick={handleOpenInNewTab}
            disabled={!currentTargetFile}
            className="p-1.5 rounded text-gray-400 hover:text-white hover:bg-[#2e2e2e] disabled:opacity-30 disabled:hover:bg-transparent cursor-pointer transition-colors"
            title="Open preview in new browser tab"
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </button>

          {/* Quick Create HTML File */}
          {onCreateFile && (
            <button
              onClick={() => setIsNewHtmlModalOpen(true)}
              className="p-1.5 rounded text-emerald-400 hover:text-white hover:bg-emerald-500/20 cursor-pointer transition-colors"
              title="Create new HTML file"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Main Preview Frame Container */}
      <div className="flex-1 flex flex-col min-h-0 bg-[#0c0c0c] relative overflow-hidden">
        {currentTargetFile ? (
          <div className="flex-1 w-full h-full flex items-center justify-center overflow-auto p-0 sm:p-2 bg-[#080808]">
            <div
              className={`h-full transition-all duration-300 flex flex-col ${
                device === 'mobile'
                  ? 'w-[375px] max-h-[720px] rounded-2xl border-2 border-[#333333] shadow-[0_0_40px_rgba(0,0,0,0.8)] overflow-hidden bg-white'
                  : device === 'tablet'
                  ? 'w-[768px] max-h-[900px] rounded-xl border border-[#333333] shadow-[0_0_40px_rgba(0,0,0,0.8)] overflow-hidden bg-white'
                  : 'w-full rounded-none border-none bg-white'
              }`}
            >
              {/* Simulated mobile/tablet top speaker bar */}
              {(device === 'mobile' || device === 'tablet') && (
                <div className="h-4 bg-[#1f1f1f] flex items-center justify-center shrink-0 select-none">
                  <div className="w-12 h-1 bg-[#3a3a3a] rounded-full" />
                </div>
              )}

              <iframe
                ref={iframeRef}
                key={`iframe-${currentTargetFile.id}-${refreshKey}`}
                title={`Preview of ${currentTargetFile.name}`}
                srcDoc={bundledHtml}
                className="w-full flex-1 bg-white border-none"
                sandbox="allow-scripts allow-modals allow-forms allow-same-origin allow-popups"
              />
            </div>
          </div>
        ) : (
          /* Empty State: No HTML Files Found */
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/25 flex items-center justify-center text-amber-400 shadow-xl">
              <Globe className="w-8 h-8 animate-pulse" />
            </div>
            <div className="max-w-md space-y-1.5">
              <h3 className="text-base font-bold text-white">No HTML File Selected for Preview</h3>
              <p className="text-xs text-gray-400 leading-relaxed">
                NBonline 5.1 provides an isolated in-browser HTML/CSS/JavaScript live runtime. Create or select an HTML file to preview web apps instantly with multi-page navigation.
              </p>
            </div>
            {onCreateFile && (
              <button
                onClick={() => {
                  const content = getStarterHtmlContent('index.html');
                  onCreateFile('index.html', content, 'html');
                }}
                className="px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-bold text-xs rounded-xl flex items-center gap-2 cursor-pointer shadow-lg shadow-amber-500/20 transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>+ Create index.html Starter Template</span>
              </button>
            )}
          </div>
        )}

        {/* Collapsible In-Preview Console Drawer */}
        {isConsoleOpen && (
          <div className="h-48 border-t border-[#2d2d2d] bg-[#181818] flex flex-col shrink-0 font-mono text-xs">
            {/* Console Toolbar */}
            <div className="h-7 px-3 bg-[#202020] border-b border-[#2d2d2d] flex items-center justify-between text-[11px]">
              <div className="flex items-center gap-2">
                <span className="text-gray-300 font-semibold flex items-center gap-1.5">
                  <Terminal className="w-3.5 h-3.5 text-sky-400" />
                  <span>Preview Console</span>
                </span>
                <div className="flex items-center gap-1 pl-2">
                  <button
                    onClick={() => setConsoleFilter('all')}
                    className={`px-1.5 py-0.5 rounded text-[10px] ${
                      consoleFilter === 'all' ? 'bg-[#333333] text-white' : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    All ({consoleLogs.length})
                  </button>
                  <button
                    onClick={() => setConsoleFilter('error')}
                    className={`px-1.5 py-0.5 rounded text-[10px] flex items-center gap-1 ${
                      consoleFilter === 'error' ? 'bg-rose-500/30 text-rose-300' : 'text-rose-400/80 hover:text-rose-300'
                    }`}
                  >
                    Errors ({errorCount})
                  </button>
                  <button
                    onClick={() => setConsoleFilter('warn')}
                    className={`px-1.5 py-0.5 rounded text-[10px] flex items-center gap-1 ${
                      consoleFilter === 'warn' ? 'bg-amber-500/30 text-amber-300' : 'text-amber-400/80 hover:text-amber-300'
                    }`}
                  >
                    Warnings ({warnCount})
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setConsoleLogs([])}
                  className="p-1 rounded text-gray-400 hover:text-white hover:bg-[#333333]"
                  title="Clear Console"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
                <button
                  onClick={() => setIsConsoleOpen(false)}
                  className="p-1 rounded text-gray-400 hover:text-white hover:bg-[#333333]"
                  title="Close Console"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            </div>

            {/* Console Log Items */}
            <div className="flex-1 overflow-y-auto p-2 space-y-1 custom-scrollbar">
              {filteredConsoleLogs.length === 0 ? (
                <div className="text-gray-500 text-[11px] p-2 italic">
                  No console messages captured yet. Use console.log() in your scripts to view diagnostics here.
                </div>
              ) : (
                filteredConsoleLogs.map((log) => (
                  <div
                    key={log.id}
                    className={`px-2 py-1 rounded text-[11px] flex items-start gap-2 ${
                      log.type === 'error'
                        ? 'bg-rose-950/40 text-rose-300 border-l-2 border-rose-500'
                        : log.type === 'warn'
                        ? 'bg-amber-950/40 text-amber-300 border-l-2 border-amber-500'
                        : 'text-gray-300 hover:bg-white/5'
                    }`}
                  >
                    <span className="text-gray-500 text-[10px] shrink-0 pt-0.5 select-none">{log.timestamp}</span>
                    <div className="shrink-0 pt-0.5">
                      {log.type === 'error' ? (
                        <AlertCircle className="w-3 h-3 text-rose-400" />
                      ) : log.type === 'warn' ? (
                        <AlertTriangle className="w-3 h-3 text-amber-400" />
                      ) : (
                        <Info className="w-3 h-3 text-sky-400" />
                      )}
                    </div>
                    <span className="flex-1 whitespace-pre-wrap break-all leading-relaxed">
                      <AnsiRenderer text={log.text} />
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {/* Quick Create New HTML File Modal */}
      {isNewHtmlModalOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateNewHtmlSubmit}
            className="bg-[#1e1e1e] border border-[#383838] rounded-2xl w-full max-w-sm p-5 space-y-4 shadow-2xl text-gray-200"
          >
            <div className="flex items-center justify-between border-b border-[#2d2d2d] pb-3">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-amber-500/20 text-amber-400 border border-amber-500/30">
                  <FileCode className="w-4 h-4" />
                </div>
                <h4 className="text-sm font-bold text-white">Create New HTML Page</h4>
              </div>
              <button
                type="button"
                onClick={() => setIsNewHtmlModalOpen(false)}
                className="text-gray-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs text-gray-400 font-medium">Page Filename</label>
              <input
                type="text"
                value={newHtmlName}
                onChange={(e) => setNewHtmlName(e.target.value)}
                placeholder="e.g. about.html, dashboard.html, contact.html"
                className="w-full bg-[#121212] border border-[#383838] rounded-lg px-3 py-2 text-xs font-mono text-white focus:border-amber-400 focus:outline-none"
                autoFocus
              />
              <p className="text-[11px] text-gray-500">
                Will be populated with a modern responsive HTML5 boilerplate linked to the NBonline preview runtime.
              </p>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#2d2d2d]">
              <button
                type="button"
                onClick={() => setIsNewHtmlModalOpen(false)}
                className="px-3 py-1.5 rounded-lg bg-[#2a2a2a] hover:bg-[#333333] text-gray-300 text-xs font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-black text-xs font-bold flex items-center gap-1.5 shadow-md shadow-amber-500/20"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Create Page</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
