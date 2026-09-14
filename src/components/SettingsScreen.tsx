import React, { useState, useEffect } from 'react';
import {
  Terminal,
  Check,
  Code2,
  X,
  RotateCcw,
  ChevronDown,
  Copy,
  Cpu,
  ArrowLeft,
  BookOpen,
  Sliders,
  Type,
  Eye,
  Hash,
  Sparkles,
  Trash2,
  ShieldCheck,
} from 'lucide-react';
import { NavigationProps, IDESettings } from '../types';
import { dbLoadSettings, dbSaveSettings, DEFAULT_SETTINGS, dbGetLastOpenedFile } from '../lib/db';
import {
  NotebookCustomSettings,
  DEFAULT_NOTEBOOK_SETTINGS,
} from './NotebookSettingsModal';
import { MarkdownRenderer } from './MarkdownRenderer';
import {
  getAiModelConsent,
  setAiModelConsent,
  deleteAllCachedModelWeights,
  AiConsentStatus,
} from '../lib/aiModelConsent';

export const SettingsScreen: React.FC<NavigationProps> = ({ onNavigate, initialParams }) => {
  const [activeTab, setActiveTab] = useState<'notebook' | 'editor' | 'terminal' | 'system'>(
    (initialParams?.tab as any) || 'notebook'
  );
  const [settings, setSettings] = useState<IDESettings>(DEFAULT_SETTINGS);
  const [notebookSettings, setNotebookSettings] = useState<NotebookCustomSettings>(() => {
    try {
      const saved = localStorage.getItem('nbonline_notebook_settings_v3');
      if (saved) return { ...DEFAULT_NOTEBOOK_SETTINGS, ...JSON.parse(saved) };
    } catch (e) {
      console.error(e);
    }
    return DEFAULT_NOTEBOOK_SETTINGS;
  });
  const [saveStatus, setSaveStatus] = useState(false);
  const [aiConsentStatus, setAiConsentStatus] = useState<AiConsentStatus>('pending');
  const [purgeNotice, setPurgeNotice] = useState<string | null>(null);

  useEffect(() => {
    setAiConsentStatus(getAiModelConsent());
    dbLoadSettings().then((s) => {
      setSettings(s);
    });
  }, []);

  const handleToggleConsent = async (grant: boolean) => {
    const status = grant ? 'granted' : 'declined';
    await setAiModelConsent(status);
    setAiConsentStatus(status);
    setSaveStatus(true);
    setTimeout(() => setSaveStatus(false), 2000);
  };

  const handlePurgeWeights = async () => {
    const res = await deleteAllCachedModelWeights();
    setPurgeNotice(res.message);
    setAiConsentStatus('declined');
    setTimeout(() => setPurgeNotice(null), 4000);
  };

  const handleSettingChange = <K extends keyof IDESettings>(key: K, value: IDESettings[K]) => {
    const updated = { ...settings, [key]: value };
    setSettings(updated);
    dbSaveSettings(updated);
    setSaveStatus(true);
    setTimeout(() => setSaveStatus(false), 2000);
  };

  const handleNotebookSettingChange = <K extends keyof NotebookCustomSettings>(
    key: K,
    value: NotebookCustomSettings[K]
  ) => {
    const updated = { ...notebookSettings, [key]: value };
    setNotebookSettings(updated);
    try {
      localStorage.setItem('nbonline_notebook_settings_v3', JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
    setSaveStatus(true);
    setTimeout(() => setSaveStatus(false), 2000);
  };

  const handleResetDefaults = () => {
    if (confirm('Reset all settings to defaults?')) {
      setSettings(DEFAULT_SETTINGS);
      dbSaveSettings(DEFAULT_SETTINGS);
      setNotebookSettings(DEFAULT_NOTEBOOK_SETTINGS);
      localStorage.setItem('nbonline_notebook_settings_v3', JSON.stringify(DEFAULT_NOTEBOOK_SETTINGS));
      setSaveStatus(true);
      setTimeout(() => setSaveStatus(false), 2000);
    }
  };

  const H1_COLOR_OPTIONS: { name: string; value: NotebookCustomSettings['h1Color']; preview: string }[] = [
    { name: 'Sky Blue (Default)', value: 'sky', preview: 'bg-sky-400' },
    { name: 'Royal Blue', value: 'blue', preview: 'bg-blue-400' },
    { name: 'Emerald Green', value: 'emerald', preview: 'bg-emerald-400' },
    { name: 'Cyan Neon', value: 'cyan', preview: 'bg-cyan-400' },
    { name: 'Amber Gold', value: 'amber', preview: 'bg-amber-400' },
    { name: 'Violet Purple', value: 'purple', preview: 'bg-purple-400' },
  ];

  return (
    <div className="bg-[#070d19] text-slate-100 min-h-screen w-full flex flex-col antialiased select-none">
      {/* Top Header */}
      <header className="h-14 w-full bg-[#09111c]/90 border-b border-slate-800 backdrop-blur-md flex items-center justify-between px-4 sm:px-6 shrink-0 sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <button
            onClick={async () => {
              const fileId = initialParams?.file || (await dbGetLastOpenedFile());
              onNavigate('notebook', 'push_back', fileId ? { file: fileId } : undefined);
            }}
            className="px-3 py-1.5 rounded-xl bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/30 text-blue-300 hover:text-white transition-all flex items-center gap-1.5 text-xs font-semibold cursor-pointer shadow-[0_0_10px_rgba(59,130,246,0.15)]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Notebook 3.0</span>
          </button>

          <div className="h-4 w-px bg-slate-800 hidden sm:block" />

          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-blue-400" />
            <h1 className="text-sm font-bold text-white">NBonline Preferences &amp; Settings</h1>
          </div>

          {saveStatus && (
            <span className="text-[11px] text-emerald-300 bg-emerald-500/15 px-2.5 py-0.5 rounded-full border border-emerald-500/30 flex items-center gap-1">
              <Check className="w-3 h-3 text-emerald-400" />
              Saved
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onNavigate('faq', 'morph')}
            className="px-3 py-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-[#00e676] font-medium text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Cpu className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">FAQ &amp; AI Bot</span>
          </button>

          <button
            onClick={() => onNavigate('ide', 'morph')}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Code2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Monaco IDE</span>
          </button>

          <button
            onClick={() => onNavigate('landing', 'push_back')}
            className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-400 hover:text-white transition-colors cursor-pointer"
            title="Close Settings"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 flex overflow-hidden">
        {/* Sidebar Navigation */}
        <aside className="w-64 bg-[#09111c] border-r border-slate-800 flex flex-col pt-6 shrink-0 z-10 justify-between">
          <div className="space-y-4">
            <div className="px-5 pb-2">
              <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Configuration Categories
              </h2>
            </div>
            <nav className="px-3 space-y-1.5">
              <button
                onClick={() => setActiveTab('notebook')}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left transition-all cursor-pointer text-xs font-semibold ${
                  activeTab === 'notebook'
                    ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30 shadow-[0_0_12px_rgba(59,130,246,0.15)]'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                <BookOpen className="w-4 h-4 text-blue-400" />
                <span>Notebook 3.0 Settings</span>
              </button>

              <button
                onClick={() => setActiveTab('editor')}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left transition-all cursor-pointer text-xs font-semibold ${
                  activeTab === 'editor'
                    ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30 shadow-[0_0_12px_rgba(59,130,246,0.15)]'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                <Code2 className="w-4 h-4 text-emerald-400" />
                <span>Monaco IDE Editor</span>
              </button>

              <button
                onClick={() => setActiveTab('terminal')}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left transition-all cursor-pointer text-xs font-semibold ${
                  activeTab === 'terminal'
                    ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30 shadow-[0_0_12px_rgba(59,130,246,0.15)]'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                <Terminal className="w-4 h-4 text-amber-400" />
                <span>Terminal &amp; Auto-Minimize</span>
              </button>

              <button
                onClick={() => setActiveTab('system')}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left transition-all cursor-pointer text-xs font-semibold ${
                  activeTab === 'system'
                    ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30 shadow-[0_0_12px_rgba(59,130,246,0.15)]'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                <Cpu className="w-4 h-4 text-purple-400" />
                <span>WASM &amp; Storage</span>
              </button>
            </nav>
          </div>

          <div className="p-4 border-t border-slate-800">
            <button
              onClick={handleResetDefaults}
              className="w-full bg-slate-800/80 hover:bg-red-500/20 hover:text-red-300 text-slate-400 text-xs py-2 px-3 rounded-xl border border-slate-700/60 transition-colors cursor-pointer flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Defaults</span>
            </button>
          </div>
        </aside>

        {/* Settings Content Area */}
        <section className="flex-1 overflow-y-auto custom-scrollbar bg-[#070d19] p-6 sm:p-10">
          <div className="max-w-4xl mx-auto space-y-8">
            {/* Notebook 3.0 Tab */}
            {activeTab === 'notebook' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-lg font-bold text-white flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-blue-400" />
                    Notebook 3.0 Customizer
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">
                    Customize CodeMirror editor font scale, output sizes, Markdown base typography, and primary heading color themes.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Font Scale Sliders */}
                  <div className="p-5 rounded-2xl bg-[#09111c] border border-slate-800 space-y-4 shadow-sm">
                    <h3 className="text-xs font-bold text-blue-300 uppercase tracking-wider flex items-center gap-1.5">
                      <Type className="w-3.5 h-3.5" />
                      <span>Typography &amp; Font Sizes</span>
                    </h3>

                    {/* Editor Font Size */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-300 font-medium">Code Editor Font Size</span>
                        <span className="text-blue-400 font-mono font-bold">
                          {notebookSettings.editorFontSize}px
                        </span>
                      </div>
                      <input
                        type="range"
                        min="10"
                        max="24"
                        value={notebookSettings.editorFontSize}
                        onChange={(e) =>
                          handleNotebookSettingChange('editorFontSize', Number(e.target.value))
                        }
                        className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                      />
                    </div>

                    {/* Output Font Size */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-300 font-medium">Cell Output Font Size</span>
                        <span className="text-blue-400 font-mono font-bold">
                          {notebookSettings.outputFontSize}px
                        </span>
                      </div>
                      <input
                        type="range"
                        min="10"
                        max="22"
                        value={notebookSettings.outputFontSize}
                        onChange={(e) =>
                          handleNotebookSettingChange('outputFontSize', Number(e.target.value))
                        }
                        className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                      />
                    </div>

                    {/* Markdown Base Font Size */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-300 font-medium">Rendered Markdown Base Size</span>
                        <span className="text-blue-400 font-mono font-bold">
                          {notebookSettings.markdownFontSize}px
                        </span>
                      </div>
                      <input
                        type="range"
                        min="12"
                        max="24"
                        value={notebookSettings.markdownFontSize}
                        onChange={(e) =>
                          handleNotebookSettingChange('markdownFontSize', Number(e.target.value))
                        }
                        className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                      />
                    </div>
                  </div>

                  {/* Primary Heading Color Theme */}
                  <div className="p-5 rounded-2xl bg-[#09111c] border border-slate-800 space-y-4 shadow-sm">
                    <h3 className="text-xs font-bold text-blue-300 uppercase tracking-wider flex items-center gap-1.5">
                      <Hash className="w-3.5 h-3.5" />
                      <span>Level-1 Heading (#) Accent Color</span>
                    </h3>

                    <p className="text-[11px] text-slate-400">
                      Select the highlight tone for all level 1 Markdown titles and headers across your notebook.
                    </p>

                    <div className="grid grid-cols-2 gap-2">
                      {H1_COLOR_OPTIONS.map((opt) => {
                        const isSelected = notebookSettings.h1Color === opt.value;
                        return (
                          <button
                            key={opt.value}
                            onClick={() => handleNotebookSettingChange('h1Color', opt.value)}
                            className={`p-2 rounded-xl border flex items-center gap-2 text-xs transition-all cursor-pointer ${
                              isSelected
                                ? 'bg-blue-500/20 border-blue-500 text-white shadow-sm'
                                : 'bg-[#060c14] border-slate-800 text-slate-400 hover:text-white'
                            }`}
                          >
                            <span className={`w-3.5 h-3.5 rounded-full ${opt.preview} shrink-0`} />
                            <span className="truncate">{opt.name.split(' ')[0]}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Editor Behavior & Switches */}
                <div className="p-5 rounded-2xl bg-[#09111c] border border-slate-800 space-y-4 shadow-sm">
                  <h3 className="text-xs font-bold text-blue-300 uppercase tracking-wider">
                    Editor Behavior &amp; Automation
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-800">
                    <div className="space-y-3">
                      {/* Line Numbers */}
                      <label className="flex items-center justify-between cursor-pointer">
                        <div>
                          <span className="text-xs font-bold text-white">Line Numbers in Code Cells</span>
                          <p className="text-[11px] text-slate-400">Display gutter numbers in CodeMirror</p>
                        </div>
                        <input
                          type="checkbox"
                          checked={notebookSettings.lineNumbers}
                          onChange={(e) =>
                            handleNotebookSettingChange('lineNumbers', e.target.checked)
                          }
                          className="w-4 h-4 rounded accent-blue-500 cursor-pointer"
                        />
                      </label>

                      {/* Word Wrap */}
                      <label className="flex items-center justify-between cursor-pointer">
                        <div>
                          <span className="text-xs font-bold text-white">Soft Word Wrapping</span>
                          <p className="text-[11px] text-slate-400">Wrap long lines to prevent horizontal scrolling</p>
                        </div>
                        <input
                          type="checkbox"
                          checked={notebookSettings.wordWrap}
                          onChange={(e) => handleNotebookSettingChange('wordWrap', e.target.checked)}
                          className="w-4 h-4 rounded accent-blue-500 cursor-pointer"
                        />
                      </label>
                    </div>

                    <div className="space-y-3 sm:pl-4">
                      {/* Auto Bracket */}
                      <label className="flex items-center justify-between cursor-pointer">
                        <div>
                          <span className="text-xs font-bold text-white">Auto-Close Brackets</span>
                          <p className="text-[11px] text-slate-400">Auto match (), [], {}, and quotation marks</p>
                        </div>
                        <input
                          type="checkbox"
                          checked={notebookSettings.autoCloseBrackets}
                          onChange={(e) =>
                            handleNotebookSettingChange('autoCloseBrackets', e.target.checked)
                          }
                          className="w-4 h-4 rounded accent-blue-500 cursor-pointer"
                        />
                      </label>

                      {/* Execution Badges */}
                      <label className="flex items-center justify-between cursor-pointer">
                        <div>
                          <span className="text-xs font-bold text-white">Cell Execution Timer</span>
                          <p className="text-[11px] text-slate-400">Show exact milliseconds elapsed</p>
                        </div>
                        <input
                          type="checkbox"
                          checked={notebookSettings.showCellExecTime}
                          onChange={(e) =>
                            handleNotebookSettingChange('showCellExecTime', e.target.checked)
                          }
                          className="w-4 h-4 rounded accent-blue-500 cursor-pointer"
                        />
                      </label>
                    </div>
                  </div>
                </div>

                {/* Live Preview */}
                <div className="p-5 rounded-2xl bg-[#09111c] border border-slate-800 space-y-3 shadow-sm">
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                    Live Typography Preview
                  </h3>
                  <div className="p-4 rounded-xl bg-[#060c14] border border-slate-800/80">
                    <MarkdownRenderer
                      content={`# Sample Notebook 3.0 Title\nThis is a live preview of rendered Markdown at **${notebookSettings.markdownFontSize}px** with custom heading color.`}
                      baseFontSize={notebookSettings.markdownFontSize}
                      h1Color={notebookSettings.h1Color}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Monaco Editor Tab */}
            {activeTab === 'editor' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-lg font-bold text-white flex items-center gap-2">
                    <Code2 className="w-5 h-5 text-emerald-400" />
                    Monaco IDE Workspace Settings
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">
                    Configure Monaco Editor appearance, themes, font sizes, and indentation rules.
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-[#09111c] border border-slate-800 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h4 className="text-xs font-bold text-white">Monaco Theme</h4>
                      <p className="text-[11px] text-slate-400">Color palette for code syntax</p>
                    </div>
                    <select
                      value={settings.theme}
                      onChange={(e) => handleSettingChange('theme', e.target.value as any)}
                      className="bg-[#060c14] border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500"
                    >
                      <option value="vs-dark">VS Dark</option>
                      <option value="one-dark">One Dark Pro</option>
                      <option value="dracula">Dracula</option>
                      <option value="github-dark">GitHub Dark</option>
                      <option value="monokai">Monokai</option>
                    </select>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h4 className="text-xs font-bold text-white">Monaco Font Size</h4>
                      <p className="text-[11px] text-slate-400">Adjust code text scale</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <input
                        type="range"
                        min="11"
                        max="26"
                        value={settings.fontSize}
                        onChange={(e) => handleSettingChange('fontSize', Number(e.target.value))}
                        className="w-36 h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                      />
                      <span className="text-xs font-mono font-bold text-blue-400 w-8 text-right">
                        {settings.fontSize}px
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Terminal Tab */}
            {activeTab === 'terminal' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-lg font-bold text-white flex items-center gap-2">
                    <Terminal className="w-5 h-5 text-amber-400" />
                    Terminal &amp; Auto-Minimize
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">
                    Manage execution countdown timer and interactive console behaviors.
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-[#09111c] border border-slate-800 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h4 className="text-xs font-bold text-white">Auto-Minimize Delay</h4>
                      <p className="text-[11px] text-slate-400">Seconds before auto-collapsing terminal</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <input
                        type="range"
                        min="1"
                        max="15"
                        value={settings.autoMinimizeDelay ?? 5}
                        onChange={(e) =>
                          handleSettingChange('autoMinimizeDelay', Number(e.target.value))
                        }
                        className="w-36 h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                      />
                      <span className="text-xs font-mono font-bold text-blue-400 w-12 text-right">
                        {settings.autoMinimizeDelay ?? 5} sec
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* System Tab */}
            {activeTab === 'system' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-lg font-bold text-white flex items-center gap-2">
                    <Cpu className="w-5 h-5 text-purple-400" />
                    WebAssembly Kernel &amp; Storage Status
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">
                    System health, WASM linear memory heap, and client-side database.
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-[#09111c] border border-slate-800 space-y-3">
                  <div className="flex justify-between items-center border-b border-slate-800/80 pb-3">
                    <div>
                      <h4 className="text-xs font-bold text-white">Pyodide WASM Runtime</h4>
                      <p className="text-[11px] text-slate-400">Python 3.11 engine in browser</p>
                    </div>
                    <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/30">
                      1024 MB Heap Allocated
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <div>
                      <h4 className="text-xs font-bold text-white">IndexedDB Universal Storage</h4>
                      <p className="text-[11px] text-slate-400">Persistent local workspace</p>
                    </div>
                    <span className="text-xs font-mono text-blue-400 bg-blue-500/10 px-2.5 py-1 rounded-lg border border-blue-500/30">
                      Active (Read/Write)
                    </span>
                  </div>
                </div>

                {/* AI Model Preload Consent & Offline Cache Storage */}
                <div className="p-5 rounded-2xl bg-[#09111c] border border-slate-800 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <ShieldCheck className="w-5 h-5 text-indigo-400" />
                      <div>
                        <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                          In-Browser AI Model Preload Consent &amp; Local Caches
                        </h3>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          Control whether heavy local AI weights (Transformers.js &amp; WebGPU WebLLM) are preloaded or cached in browser storage.
                        </p>
                      </div>
                    </div>

                    <span
                      className={`text-xs font-bold px-2.5 py-1 rounded-full uppercase border ${
                        aiConsentStatus === 'granted'
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                          : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                      }`}
                    >
                      {aiConsentStatus === 'granted' ? 'Consent Granted' : 'Consent Declined / Revoked'}
                    </span>
                  </div>

                  <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleToggleConsent(true)}
                        className={`px-3.5 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer ${
                          aiConsentStatus === 'granted'
                            ? 'bg-emerald-500 text-black shadow-[0_0_15px_rgba(16,185,129,0.3)]'
                            : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                        }`}
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Grant Consent &amp; Enable Preload</span>
                      </button>

                      <button
                        onClick={() => handleToggleConsent(false)}
                        className={`px-3.5 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer ${
                          aiConsentStatus === 'declined'
                            ? 'bg-rose-500 text-white shadow-[0_0_15px_rgba(244,63,94,0.3)]'
                            : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                        }`}
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Revoke Consent</span>
                      </button>
                    </div>

                    <button
                      onClick={handlePurgeWeights}
                      className="px-3 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer"
                      title="Permanently remove all cached ONNX and WebGPU model weights from CacheStorage and IndexedDB"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-rose-400" />
                      <span>Delete All Cached Model Weights</span>
                    </button>
                  </div>

                  {purgeNotice && (
                    <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 rounded-xl text-xs font-mono">
                      {purgeNotice}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
};
