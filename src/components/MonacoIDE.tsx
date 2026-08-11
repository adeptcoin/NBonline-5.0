import React, { useState, useEffect, useRef } from 'react';
import Editor, { OnMount } from '@monaco-editor/react';
import { FileItem, NavigationProps, TerminalMessage, SupportedLanguage } from '../types';
import { INITIAL_FILES } from '../lib/defaultFiles';
import { runPythonCode, loadPyodideEngine, subscribePyodideStatus, PyodideStatus } from '../lib/pyodideRunner';
import { runJavaScriptCode } from '../lib/jsRunner';

export const MonacoIDE: React.FC<NavigationProps> = ({ onNavigate, activeFileId }) => {
  // File System State
  const [files, setFiles] = useState<FileItem[]>(() => {
    const saved = localStorage.getItem('nbonline_files');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return INITIAL_FILES;
      }
    }
    return INITIAL_FILES;
  });

  const [activeTabId, setActiveTabId] = useState<string>(activeFileId || 'main_py');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [activeBottomTab, setActiveBottomTab] = useState<'terminal' | 'preview' | 'packages'>('terminal');

  // Terminal & Execution State
  const [terminalLogs, setTerminalLogs] = useState<TerminalMessage[]>([
    {
      id: 'init_1',
      type: 'system',
      text: '⚡ NBonline v4 Cloud IDE Ready. Pyodide Python 3.11 WebAssembly Engine Standby.',
      timestamp: new Date().toLocaleTimeString(),
    },
    {
      id: 'init_2',
      type: 'system',
      text: '💡 Tip: Click "Run Code" or press Ctrl+Enter to execute. Python input() prompts in the Terminal Input Box below!',
      timestamp: new Date().toLocaleTimeString(),
    },
  ]);

  const [isRunning, setIsRunning] = useState(false);
  const [pyodideStatus, setPyodideStatus] = useState<PyodideStatus>('unloaded');
  const [terminalInputText, setTerminalInputText] = useState('');
  const [pendingInputRequest, setPendingInputRequest] = useState<{
    promptText: string;
    resolve: (val: string) => void;
  } | null>(null);

  // Editor Settings State
  const [editorTheme, setEditorTheme] = useState<'vs-dark' | 'light'>('vs-dark');
  const [fontSize, setFontSize] = useState(14);
  const [wordWrap, setWordWrap] = useState<'on' | 'off'>('on');
  const [newFileName, setNewFileName] = useState('');
  const [isAddingFile, setIsAddingFile] = useState(false);

  const activeFile = files.find((f) => f.id === activeTabId) || files[0];
  const terminalEndRef = useRef<HTMLDivElement>(null);
  const terminalInputRef = useRef<HTMLInputElement>(null);

  // Sync state to local storage
  useEffect(() => {
    localStorage.setItem('nbonline_files', JSON.stringify(files));
  }, [files]);

  // Subscribe to Pyodide status
  useEffect(() => {
    const unsubscribe = subscribePyodideStatus((status) => {
      setPyodideStatus(status);
    });
    return unsubscribe;
  }, []);

  // Auto-scroll terminal
  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [terminalLogs, pendingInputRequest]);

  // Focus terminal input when input is requested
  useEffect(() => {
    if (pendingInputRequest) {
      setActiveBottomTab('terminal');
      setTimeout(() => {
        terminalInputRef.current?.focus();
      }, 100);
    }
  }, [pendingInputRequest]);

  // Append message to terminal logs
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

  // Handle active file code edit
  const handleCodeChange = (value: string | undefined) => {
    if (value === undefined) return;
    setFiles((prev) =>
      prev.map((f) => (f.id === activeFile.id ? { ...f, content: value } : f))
    );
  };

  // Create new file
  const handleCreateFile = () => {
    if (!newFileName.trim()) return;
    let ext = newFileName.split('.').pop()?.toLowerCase() || '';
    let lang: SupportedLanguage = 'python';
    if (ext === 'js') lang = 'javascript';
    else if (ext === 'ts') lang = 'typescript';
    else if (ext === 'html') lang = 'html';
    else if (ext === 'css') lang = 'css';
    else if (ext === 'json') lang = 'json';
    else if (ext === 'md') lang = 'markdown';
    else if (ext === 'sql') lang = 'sql';
    else if (ext === 'cpp' || ext === 'c') lang = 'cpp';

    const newFileItem: FileItem = {
      id: 'file_' + Date.now(),
      name: newFileName.trim(),
      language: lang,
      content: `# ${newFileName}\n# Created in NBonline IDE\n\n`,
    };

    setFiles((prev) => [...prev, newFileItem]);
    setActiveTabId(newFileItem.id);
    setNewFileName('');
    setIsAddingFile(false);
    appendLog('system', `Created file: ${newFileItem.name}`);
  };

  // Delete file
  const handleDeleteFile = (id: string, name: string) => {
    if (files.length <= 1) {
      alert('Cannot delete the last remaining file.');
      return;
    }
    if (confirm(`Are you sure you want to delete ${name}?`)) {
      const updated = files.filter((f) => f.id !== id);
      setFiles(updated);
      if (activeTabId === id) {
        setActiveTabId(updated[0].id);
      }
      appendLog('system', `Deleted file: ${name}`);
    }
  };

  // Execute Code Logic
  const handleRunCode = async () => {
    if (isRunning) return;
    setIsRunning(true);
    setActiveBottomTab('terminal');
    appendLog('system', `\n--- Running ${activeFile.name} (${activeFile.language.toUpperCase()}) ---`);

    try {
      if (activeFile.language === 'python') {
        if (pyodideStatus !== 'ready') {
          appendLog('system', '⏳ Loading Pyodide WASM Engine (first run may take a few seconds)...');
          await loadPyodideEngine();
        }

        await runPythonCode({
          code: activeFile.content,
          onStdout: (text) => appendLog('stdout', text),
          onStderr: (text) => appendLog('stderr', text),
          onRequestInput: (promptText) => {
            return new Promise<string>((resolve) => {
              setPendingInputRequest({ promptText, resolve });
            });
          },
        });

        appendLog('success', '✔ Execution finished successfully.');
      } else if (
        activeFile.language === 'javascript' ||
        activeFile.language === 'typescript'
      ) {
        await runJavaScriptCode({
          code: activeFile.content,
          onStdout: (text) => appendLog('stdout', text),
          onStderr: (text) => appendLog('stderr', text),
        });
        appendLog('success', '✔ Execution finished.');
      } else if (activeFile.language === 'html' || activeFile.language === 'css') {
        setActiveBottomTab('preview');
        appendLog('system', 'ℹ Rerendered HTML/CSS live preview panel.');
      } else if (activeFile.language === 'json') {
        try {
          JSON.parse(activeFile.content);
          appendLog('success', '✔ Valid JSON syntax.');
        } catch (e: any) {
          appendLog('stderr', `JSON Syntax Error: ${e.message}`);
        }
      } else {
        appendLog('stdout', `[Output for ${activeFile.name}]\n` + activeFile.content);
        appendLog('success', '✔ Displayed file contents.');
      }
    } catch (err: any) {
      appendLog('error', `Execution Exception: ${err.message || String(err)}`);
    } finally {
      setIsRunning(false);
      setPendingInputRequest(null);
    }
  };

  // Submit Terminal Input / Stdin response
  const handleTerminalInputSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = terminalInputText;
    setTerminalInputText('');

    if (pendingInputRequest) {
      // Resolve Python input() call
      appendLog('input-response', `> ${text}`);
      const resolver = pendingInputRequest.resolve;
      setPendingInputRequest(null);
      resolver(text);
      return;
    }

    // CLI Command mode inside terminal input box
    if (!text.trim()) return;
    appendLog('input-response', `$ ${text}`);
    const cmd = text.trim().toLowerCase();

    if (cmd === 'clear' || cmd === 'cls') {
      setTerminalLogs([]);
    } else if (cmd === 'run') {
      handleRunCode();
    } else if (cmd === 'ls' || cmd === 'files') {
      appendLog('stdout', 'Workspace Files:\n' + files.map((f) => `- ${f.name} (${f.language})`).join('\n'));
    } else if (cmd.startsWith('pip install ')) {
      const pkg = cmd.replace('pip install ', '').trim();
      appendLog('system', `Attempting Pyodide package load for '${pkg}'...`);
      loadPyodideEngine()
        .then((pyodide) => {
          return pyodide.loadPackage(pkg);
        })
        .then(() => {
          appendLog('success', `Successfully installed package '${pkg}' into WebAssembly runtime.`);
        })
        .catch((err) => {
          appendLog('stderr', `Failed to install '${pkg}': ${err.message}`);
        });
    } else if (cmd === 'help') {
      appendLog(
        'system',
        `Available Commands:\n- run : Run active file\n- clear : Clear terminal logs\n- ls : List workspace files\n- pip install <package> : Load Pyodide package (e.g. numpy, pandas, matplotlib)\n- help : Show this help menu`
      );
    } else {
      appendLog('stderr', `Command not recognized: '${text}'. Type 'help' for available CLI commands.`);
    }
  };

  // Keyboard shortcut Ctrl+Enter or Cmd+Enter to Run Code
  const handleEditorMount: OnMount = (editor, monaco) => {
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
      handleRunCode();
    });
  };

  // Combine HTML / CSS for Web Preview iframe
  const getPreviewHtml = () => {
    const htmlFile = files.find((f) => f.language === 'html')?.content || activeFile.content;
    const cssFile = files.find((f) => f.language === 'css')?.content || '';
    const jsFile = files.find((f) => f.language === 'javascript')?.content || '';

    return `
<!DOCTYPE html>
<html>
<head>
  <style>${cssFile}</style>
</head>
<body>
  ${htmlFile}
  <script>${jsFile}</script>
</body>
</html>
    `;
  };

  return (
    <div className="h-screen w-full flex flex-col bg-[#0b1326] text-[#dae2fd] overflow-hidden select-none font-body-md">
      {/* Top IDE Navigation Header */}
      <header className="h-14 bg-[#060e20] border-b border-[#424754]/30 flex items-center justify-between px-4 shrink-0 z-30">
        {/* Left Brand & Sidebar Toggle */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigate('landing', 'push_back')}
            className="flex items-center gap-2 hover:opacity-80 transition-opacity text-[#adc6ff] font-bold text-headline-sm"
          >
            <span className="material-symbols-outlined text-[22px]">code</span>
            NBonline
          </button>
          <span className="text-[#424754]">/</span>
          <span className="text-body-sm font-code-sm text-[#c2c6d6] bg-[#131b2e] px-2 py-0.5 rounded border border-[#424754]/20">
            {activeFile.name}
          </span>
        </div>

        {/* Center Run & Primary Controls */}
        <div className="flex items-center gap-3">
          <button
            onClick={handleRunCode}
            disabled={isRunning}
            className={`flex items-center gap-2 px-5 py-2 rounded-lg font-bold text-body-md shadow-md transition-all cursor-pointer ${
              isRunning
                ? 'bg-[#222a3d] text-[#8c909f] cursor-not-allowed'
                : 'bg-[#4edea3] text-[#003824] hover:bg-[#00a572] hover:text-white shadow-[0_0_12px_rgba(78,222,163,0.3)]'
            }`}
            title="Run Code (Ctrl+Enter)"
          >
            <span className="material-symbols-outlined text-[18px]">
              {isRunning ? 'sync' : 'play_arrow'}
            </span>
            {isRunning ? 'Running...' : 'Run Code'}
          </button>

          {/* Pyodide Engine Indicator */}
          <div
            className={`hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full border text-label-caps font-code-sm ${
              pyodideStatus === 'ready'
                ? 'border-[#4edea3]/40 bg-[#4edea3]/10 text-[#4edea3]'
                : pyodideStatus === 'loading'
                ? 'border-[#adc6ff]/40 bg-[#adc6ff]/10 text-[#adc6ff] animate-pulse'
                : 'border-[#424754]/40 bg-[#131b2e] text-[#c2c6d6]'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-current"></span>
            {pyodideStatus === 'ready'
              ? 'Pyodide 3.11 Ready'
              : pyodideStatus === 'loading'
              ? 'Loading WASM...'
              : 'Pyodide Standby'}
          </div>
        </div>

        {/* Right Actions & Options */}
        <div className="flex items-center gap-2">
          {/* Toggle Sidebar */}
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className={`p-2 rounded hover:bg-[#2d3449] text-[#c2c6d6] transition-colors cursor-pointer ${
              isSidebarOpen ? 'bg-[#1e2738] text-[#adc6ff]' : ''
            }`}
            title="Toggle File Explorer"
          >
            <span className="material-symbols-outlined text-[20px]">side_navigation</span>
          </button>

          {/* Settings shortcut */}
          <button
            onClick={() => onNavigate('settings', 'push')}
            className="p-2 rounded hover:bg-[#2d3449] text-[#c2c6d6] transition-colors cursor-pointer"
            title="IDE Settings"
          >
            <span className="material-symbols-outlined text-[20px]">settings</span>
          </button>

          {/* Theme Toggle */}
          <button
            onClick={() => setEditorTheme(editorTheme === 'vs-dark' ? 'light' : 'vs-dark')}
            className="p-2 rounded hover:bg-[#2d3449] text-[#c2c6d6] transition-colors cursor-pointer"
            title="Toggle Editor Theme"
          >
            <span className="material-symbols-outlined text-[20px]">
              {editorTheme === 'vs-dark' ? 'dark_mode' : 'light_mode'}
            </span>
          </button>
        </div>
      </header>

      {/* Main Workspace Body */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* File Explorer Sidebar */}
        {isSidebarOpen && (
          <aside className="w-64 bg-[#0b1326] border-r border-[#424754]/30 flex flex-col shrink-0">
            {/* Sidebar Header */}
            <div className="p-3 border-b border-[#424754]/20 flex items-center justify-between bg-[#060e20]">
              <span className="font-label-caps text-[#c2c6d6] tracking-wider uppercase">
                EXPLORER
              </span>
              <button
                onClick={() => setIsAddingFile(true)}
                className="p-1 rounded hover:bg-[#2d3449] text-[#adc6ff] transition-colors cursor-pointer"
                title="Create New File"
              >
                <span className="material-symbols-outlined text-[18px]">add</span>
              </button>
            </div>

            {/* Add New File Input */}
            {isAddingFile && (
              <div className="p-2 border-b border-[#424754]/20 bg-[#131b2e] flex items-center gap-1">
                <input
                  type="text"
                  placeholder="filename.py, .js, .html..."
                  value={newFileName}
                  onChange={(e) => setNewFileName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleCreateFile();
                    if (e.key === 'Escape') setIsAddingFile(false);
                  }}
                  autoFocus
                  className="w-full bg-[#0b1326] border border-[#424754]/40 rounded px-2 py-1 text-code-sm font-code-sm text-[#dae2fd] focus:outline-none focus:border-[#adc6ff]"
                />
                <button
                  onClick={handleCreateFile}
                  className="p-1 text-[#4edea3] hover:opacity-80"
                >
                  <span className="material-symbols-outlined text-[18px]">check</span>
                </button>
              </div>
            )}

            {/* File Items List */}
            <div className="flex-1 overflow-y-auto p-2 space-y-1 font-code-sm text-[#c2c6d6]">
              {files.map((file) => (
                <div
                  key={file.id}
                  onClick={() => setActiveTabId(file.id)}
                  className={`flex items-center justify-between p-2 rounded cursor-pointer group transition-colors ${
                    activeTabId === file.id
                      ? 'bg-[#171f33] text-[#adc6ff] font-medium border border-[#adc6ff]/30'
                      : 'hover:bg-[#131b2e] text-[#c2c6d6]'
                  }`}
                >
                  <div className="flex items-center gap-2 truncate">
                    <span
                      className={`material-symbols-outlined text-[16px] ${
                        file.language === 'python'
                          ? 'text-[#4edea3]'
                          : file.language === 'javascript' || file.language === 'typescript'
                          ? 'text-[#adc6ff]'
                          : file.language === 'html'
                          ? 'text-[#ffb4ab]'
                          : 'text-[#d0bcff]'
                      }`}
                    >
                      {file.language === 'python'
                        ? 'terminal'
                        : file.language === 'html'
                        ? 'html'
                        : file.language === 'json'
                        ? 'data_object'
                        : 'description'}
                    </span>
                    <span className="truncate">{file.name}</span>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteFile(file.id, file.name);
                    }}
                    className="opacity-0 group-hover:opacity-100 hover:text-[#ffb4ab] transition-opacity p-0.5"
                    title="Delete File"
                  >
                    <span className="material-symbols-outlined text-[14px]">close</span>
                  </button>
                </div>
              ))}
            </div>

            {/* Quick Template Switcher Footer */}
            <div className="p-3 border-t border-[#424754]/20 bg-[#060e20]">
              <span className="font-label-caps text-[#8c909f] block mb-2 uppercase">
                QUICK FEATURES
              </span>
              <div className="space-y-1 text-body-sm font-code-sm">
                <div
                  onClick={() => {
                    const sample = files.find((f) => f.id === 'main_py') || files[0];
                    setActiveTabId(sample.id);
                  }}
                  className="text-[#c2c6d6] hover:text-[#adc6ff] cursor-pointer flex items-center gap-2"
                >
                  <span className="material-symbols-outlined text-[14px]">play_circle</span>
                  Python + input()
                </div>
                <div
                  onClick={() => {
                    const sample = files.find((f) => f.id === 'index_html') || files[0];
                    setActiveTabId(sample.id);
                    setActiveBottomTab('preview');
                  }}
                  className="text-[#c2c6d6] hover:text-[#adc6ff] cursor-pointer flex items-center gap-2"
                >
                  <span className="material-symbols-outlined text-[14px]">preview</span>
                  HTML Web Preview
                </div>
              </div>
            </div>
          </aside>
        )}

        {/* Center & Bottom Panel Container */}
        <div className="flex-1 flex flex-col min-w-0 bg-[#0b1326]">
          {/* Open Tabs Header */}
          <div className="h-10 bg-[#060e20] border-b border-[#424754]/30 flex items-center overflow-x-auto no-scrollbar shrink-0">
            {files.map((file) => (
              <div
                key={file.id}
                onClick={() => setActiveTabId(file.id)}
                className={`h-full px-4 border-r border-[#424754]/20 font-code-sm text-code-sm flex items-center gap-2 shrink-0 cursor-pointer transition-colors ${
                  activeTabId === file.id
                    ? 'bg-[#0b1326] text-[#adc6ff] border-t-2 border-t-[#adc6ff] font-medium'
                    : 'text-[#c2c6d6] hover:bg-[#131b2e]'
                }`}
              >
                <span>{file.name}</span>
                <span
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteFile(file.id, file.name);
                  }}
                  className="material-symbols-outlined text-[14px] hover:text-[#ffb4ab]"
                >
                  close
                </span>
              </div>
            ))}
          </div>

          {/* Upper Monaco Code Editor Pane */}
          <div className="flex-1 relative bg-[#0b1326] overflow-hidden">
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
                  : 'python'
              }
              value={activeFile.content}
              onChange={handleCodeChange}
              onMount={handleEditorMount}
              theme={editorTheme}
              options={{
                fontSize: fontSize,
                wordWrap: wordWrap,
                minimap: { enabled: false },
                smoothScrolling: true,
                cursorBlinking: 'smooth',
                automaticLayout: true,
                padding: { top: 12 },
                fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
                lineNumbers: 'on',
                scrollBeyondLastLine: false,
              }}
            />
          </div>

          {/* Lower Bottom Panel (Terminal, Web Preview, Packages) */}
          <div className="h-64 border-t border-[#424754]/30 bg-[#060e20] flex flex-col shrink-0">
            {/* Bottom Tabs Control Bar */}
            <div className="h-9 bg-[#131b2e] border-b border-[#424754]/20 flex items-center justify-between px-4">
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setActiveBottomTab('terminal')}
                  className={`px-3 py-1 text-code-sm font-code-sm rounded flex items-center gap-1.5 transition-colors cursor-pointer ${
                    activeBottomTab === 'terminal'
                      ? 'bg-[#222a3d] text-[#adc6ff] font-bold'
                      : 'text-[#c2c6d6] hover:text-[#dae2fd]'
                  }`}
                >
                  <span className="material-symbols-outlined text-[16px]">terminal</span>
                  Terminal &amp; Stdout
                  {pendingInputRequest && (
                    <span className="w-2 h-2 rounded-full bg-[#ffb4ab] animate-ping" />
                  )}
                </button>

                <button
                  onClick={() => setActiveBottomTab('preview')}
                  className={`px-3 py-1 text-code-sm font-code-sm rounded flex items-center gap-1.5 transition-colors cursor-pointer ${
                    activeBottomTab === 'preview'
                      ? 'bg-[#222a3d] text-[#adc6ff] font-bold'
                      : 'text-[#c2c6d6] hover:text-[#dae2fd]'
                  }`}
                >
                  <span className="material-symbols-outlined text-[16px]">preview</span>
                  Web Preview
                </button>

                <button
                  onClick={() => setActiveBottomTab('packages')}
                  className={`px-3 py-1 text-code-sm font-code-sm rounded flex items-center gap-1.5 transition-colors cursor-pointer ${
                    activeBottomTab === 'packages'
                      ? 'bg-[#222a3d] text-[#adc6ff] font-bold'
                      : 'text-[#c2c6d6] hover:text-[#dae2fd]'
                  }`}
                >
                  <span className="material-symbols-outlined text-[16px]">package_2</span>
                  WASM Packages
                </button>
              </div>

              {/* Clear Log Button */}
              {activeBottomTab === 'terminal' && (
                <button
                  onClick={() => setTerminalLogs([])}
                  className="text-body-sm text-[#8c909f] hover:text-[#ffb4ab] flex items-center gap-1 cursor-pointer"
                  title="Clear Terminal Output"
                >
                  <span className="material-symbols-outlined text-[16px]">delete_sweep</span>
                  Clear
                </button>
              )}
            </div>

            {/* Bottom Tab Content Area */}
            <div className="flex-1 flex flex-col overflow-hidden relative bg-[#0b1326]">
              {/* TAB 1: TERMINAL & INTERACTIVE STDIN INPUT */}
              {activeBottomTab === 'terminal' && (
                <div className="flex-1 flex flex-col overflow-hidden">
                  {/* Logs Viewport */}
                  <div className="flex-1 overflow-y-auto p-4 font-code-sm text-code-sm space-y-1.5 custom-scrollbar">
                    {terminalLogs.map((log) => (
                      <div
                        key={log.id}
                        className={`flex items-start gap-2 whitespace-pre-wrap leading-relaxed ${
                          log.type === 'stderr' || log.type === 'error'
                            ? 'text-[#ffb4ab]'
                            : log.type === 'stdout'
                            ? 'text-[#dae2fd]'
                            : log.type === 'success'
                            ? 'text-[#4edea3]'
                            : log.type === 'input-response'
                            ? 'text-[#adc6ff] font-bold'
                            : 'text-[#c2c6d6]/80 italic'
                        }`}
                      >
                        <span className="text-[#424754] shrink-0 text-[10px] select-none">
                          [{log.timestamp}]
                        </span>
                        <span>{log.text}</span>
                      </div>
                    ))}

                    {/* Active Input Prompt Notification Banner */}
                    {pendingInputRequest && (
                      <div className="p-2 bg-[#ffb4ab]/10 border border-[#ffb4ab]/30 rounded text-[#ffb4ab] flex items-center justify-between my-2 animate-pulse">
                        <div className="flex items-center gap-2">
                          <span className="material-symbols-outlined text-[18px]">prompt_suggestion</span>
                          <span>
                            Python script is waiting for user input:{' '}
                            <strong className="underline">{pendingInputRequest.promptText || 'input()'}</strong>
                          </span>
                        </div>
                        <span className="font-label-caps text-[10px] uppercase tracking-wider bg-[#ffb4ab]/20 px-2 py-0.5 rounded">
                          Type response in box below
                        </span>
                      </div>
                    )}

                    <div ref={terminalEndRef} />
                  </div>

                  {/* Terminal Interactive Input Box Sidebar Footer */}
                  <form
                    onSubmit={handleTerminalInputSubmit}
                    className="p-2 border-t border-[#424754]/30 bg-[#060e20] flex items-center gap-2"
                  >
                    <span className="font-code-sm text-[#4edea3] font-bold flex items-center gap-1 pl-2 shrink-0">
                      <span className="material-symbols-outlined text-[16px]">chevron_right</span>
                      {pendingInputRequest ? 'python_input >' : 'stdin >'}
                    </span>
                    <input
                      ref={terminalInputRef}
                      type="text"
                      value={terminalInputText}
                      onChange={(e) => setTerminalInputText(e.target.value)}
                      placeholder={
                        pendingInputRequest
                          ? `Script prompt: "${pendingInputRequest.promptText || 'input()'}" - type value & press Enter`
                          : 'Type CLI command or input (e.g. run, help, clear, pip install numpy)...'
                      }
                      className="flex-1 bg-[#131b2e] border border-[#424754]/40 rounded px-3 py-1.5 font-code-sm text-code-sm text-[#dae2fd] focus:outline-none focus:border-[#adc6ff] focus:ring-1 focus:ring-[#adc6ff]"
                    />
                    <button
                      type="submit"
                      className="bg-[#adc6ff] text-[#002e6a] px-4 py-1.5 rounded font-bold font-code-sm hover:bg-[#4d8eff] transition-colors cursor-pointer shrink-0"
                    >
                      {pendingInputRequest ? 'Send Input' : 'Execute'}
                    </button>
                  </form>
                </div>
              )}

              {/* TAB 2: WEB PREVIEW */}
              {activeBottomTab === 'preview' && (
                <div className="flex-1 bg-white relative">
                  <iframe
                    title="NBonline Web Preview"
                    srcDoc={getPreviewHtml()}
                    className="w-full h-full border-none"
                    sandbox="allow-scripts"
                  />
                </div>
              )}

              {/* TAB 3: WASM PACKAGES */}
              {activeBottomTab === 'packages' && (
                <div className="flex-1 p-4 font-body-sm overflow-y-auto space-y-4">
                  <div className="flex items-center justify-between border-b border-[#424754]/20 pb-3">
                    <div>
                      <h4 className="font-headline-sm text-[#dae2fd]">Pyodide WebAssembly Engine</h4>
                      <p className="text-[#c2c6d6]">
                        Status: <strong className="text-[#4edea3]">{pyodideStatus.toUpperCase()}</strong>
                      </p>
                    </div>
                    <button
                      onClick={() => loadPyodideEngine()}
                      className="bg-[#171f33] border border-[#424754]/40 text-[#adc6ff] px-3 py-1.5 rounded font-code-sm hover:bg-[#222a3d] cursor-pointer"
                    >
                      Preload Engine
                    </button>
                  </div>

                  <div>
                    <h5 className="font-label-caps text-[#adc6ff] uppercase mb-2">Available Package Libraries</h5>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                      {['numpy', 'pandas', 'matplotlib', 'scipy', 'sympy', 'micropython', 'requests'].map((pkg) => (
                        <div
                          key={pkg}
                          className="p-2 bg-[#131b2e] border border-[#424754]/20 rounded flex items-center justify-between"
                        >
                          <span className="font-code-sm text-[#dae2fd]">{pkg}</span>
                          <button
                            onClick={() => {
                              setActiveBottomTab('terminal');
                              setTerminalInputText(`pip install ${pkg}`);
                            }}
                            className="text-[#4edea3] hover:underline font-code-sm cursor-pointer"
                          >
                            Install
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
