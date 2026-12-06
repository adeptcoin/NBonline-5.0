import React from 'react';
import { motion } from 'motion/react';
import { Settings, X, Type, Hash, Palette, Sparkles, Check, Monitor, Clock, FileCode, RotateCcw } from 'lucide-react';
import { MarkdownRenderer } from './MarkdownRenderer';

export interface NotebookCustomSettings {
  editorFontSize: number;
  outputFontSize: number;
  markdownFontSize: number;
  h1Color: 'blue' | 'sky' | 'cyan' | 'emerald' | 'purple' | 'amber';
  lineNumbers: boolean;
  wordWrap: boolean;
  tabSize: number;
  autoSaveInterval: number; // in seconds, 0 = off
  autoCloseBrackets: boolean;
  showCellExecTime: boolean;
  enableAiAssistant: boolean;
}

export const DEFAULT_NOTEBOOK_SETTINGS: NotebookCustomSettings = {
  editorFontSize: 13,
  outputFontSize: 12,
  markdownFontSize: 14,
  h1Color: 'blue',
  lineNumbers: true,
  wordWrap: true,
  tabSize: 4,
  autoSaveInterval: 30,
  autoCloseBrackets: true,
  showCellExecTime: true,
  enableAiAssistant: true,
};

interface NotebookSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: NotebookCustomSettings;
  onUpdateSettings: (newSettings: NotebookCustomSettings) => void;
}

export const NotebookSettingsModal: React.FC<NotebookSettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
}) => {
  if (!isOpen) return null;

  const h1ColorOptions: { id: NotebookCustomSettings['h1Color']; label: string; bg: string; text: string }[] = [
    { id: 'blue', label: 'Sapphire Blue', bg: 'bg-blue-500', text: 'text-blue-400' },
    { id: 'sky', label: 'Sky Blue', bg: 'bg-sky-400', text: 'text-sky-400' },
    { id: 'cyan', label: 'Electric Cyan', bg: 'bg-cyan-400', text: 'text-cyan-300' },
    { id: 'emerald', label: 'Neon Emerald', bg: 'bg-emerald-400', text: 'text-[#00e676]' },
    { id: 'purple', label: 'Royal Purple', bg: 'bg-purple-500', text: 'text-purple-400' },
    { id: 'amber', label: 'Warm Amber', bg: 'bg-amber-500', text: 'text-amber-400' },
  ];

  const handleResetDefaults = () => {
    onUpdateSettings(DEFAULT_NOTEBOOK_SETTINGS);
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 bg-black/75 backdrop-blur-md z-50 flex items-center justify-center p-4"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.15 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl bg-[#09111c] border border-blue-900/40 rounded-2xl shadow-2xl overflow-hidden flex flex-col text-slate-100 max-h-[90vh]"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-[#060c14]">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-blue-500/15 border border-blue-500/30 text-blue-400">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                Notebook 5.1 Preferences
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-500/20 text-blue-300 border border-blue-500/30">
                  Customizable
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Configure CodeMirror font sizes, Markdown typography, and output settings.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-6 overflow-y-auto space-y-6 custom-scrollbar text-xs">
          {/* AI Copilot & Assistant Preferences */}
          <div className="space-y-3 border-t border-slate-800/80 pt-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-purple-300">
              <Sparkles className="w-4 h-4 text-purple-400" />
              <span>AI Copilot & Assistant Integration</span>
            </div>
            <label className="flex items-center justify-between p-3.5 bg-[#0d1624] rounded-xl border border-purple-900/40 hover:border-purple-500/50 cursor-pointer transition-all">
              <div className="space-y-0.5">
                <div className="text-purple-200 font-semibold text-[11.5px] flex items-center gap-2">
                  Enable AI Assistant & Copilot
                  <span className={`px-2 py-0.5 rounded-full text-[9.5px] font-mono ${settings.enableAiAssistant ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30' : 'bg-slate-800 text-slate-400'}`}>
                    {settings.enableAiAssistant ? 'Active' : 'Disabled'}
                  </span>
                </div>
                <div className="text-slate-400 text-[10.5px]">
                  Show AI actions, code explanation, debugging, and chat assistant buttons in cell menus & toolbar.
                </div>
              </div>
              <input
                type="checkbox"
                checked={settings.enableAiAssistant}
                onChange={(e) => onUpdateSettings({ ...settings, enableAiAssistant: e.target.checked })}
                className="w-5 h-5 accent-purple-500 cursor-pointer"
              />
            </label>
          </div>

          {/* Typography & Font Sizes Section */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-semibold text-blue-300">
                <Type className="w-4 h-4 text-blue-400" />
                <span>Typography & Font Sizes</span>
              </div>
              <button
                onClick={handleResetDefaults}
                className="text-[11px] text-slate-400 hover:text-blue-300 flex items-center gap-1 cursor-pointer transition-colors"
                title="Reset all settings to default"
              >
                <RotateCcw className="w-3 h-3" />
                Reset Defaults
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* CodeMirror Editor Font Size */}
              <div className="p-3.5 rounded-xl bg-[#0d1624] border border-slate-800 space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-[11px] font-medium text-slate-300">Code Editor Font</label>
                  <span className="font-mono text-blue-400 font-bold px-1.5 py-0.5 bg-blue-950 rounded text-[11px]">
                    {settings.editorFontSize}px
                  </span>
                </div>
                <input
                  type="range"
                  min="11"
                  max="18"
                  step="1"
                  value={settings.editorFontSize}
                  onChange={(e) =>
                    onUpdateSettings({ ...settings, editorFontSize: Number(e.target.value) })
                  }
                  className="w-full accent-blue-500 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                  <span>11px</span>
                  <span>14px</span>
                  <span>18px</span>
                </div>
              </div>

              {/* Output Font Size */}
              <div className="p-3.5 rounded-xl bg-[#0d1624] border border-slate-800 space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-[11px] font-medium text-slate-300">Output Log Font</label>
                  <span className="font-mono text-emerald-400 font-bold px-1.5 py-0.5 bg-emerald-950 rounded text-[11px]">
                    {settings.outputFontSize}px
                  </span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="16"
                  step="1"
                  value={settings.outputFontSize}
                  onChange={(e) =>
                    onUpdateSettings({ ...settings, outputFontSize: Number(e.target.value) })
                  }
                  className="w-full accent-[#00e676] cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                  <span>10px</span>
                  <span>12px</span>
                  <span>16px</span>
                </div>
              </div>

              {/* Markdown Base Font Size */}
              <div className="p-3.5 rounded-xl bg-[#0d1624] border border-slate-800 space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-[11px] font-medium text-slate-300">Markdown Base</label>
                  <span className="font-mono text-sky-400 font-bold px-1.5 py-0.5 bg-sky-950 rounded text-[11px]">
                    {settings.markdownFontSize}px
                  </span>
                </div>
                <input
                  type="range"
                  min="12"
                  max="18"
                  step="1"
                  value={settings.markdownFontSize}
                  onChange={(e) =>
                    onUpdateSettings({ ...settings, markdownFontSize: Number(e.target.value) })
                  }
                  className="w-full accent-sky-400 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                  <span>12px</span>
                  <span>14px</span>
                  <span>18px</span>
                </div>
              </div>
            </div>
          </div>

          {/* Heading 1 Accent Color */}
          <div className="space-y-3 border-t border-slate-800/80 pt-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-blue-300">
              <Hash className="w-4 h-4 text-blue-400" />
              <span>Markdown Heading (# H1) Color Theme</span>
            </div>
            <p className="text-[11px] text-slate-400">
              Selecting a heading style customizes all level-1 headings with instant blue accents and matching borders.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {h1ColorOptions.map((opt) => {
                const isSelected = settings.h1Color === opt.id;
                return (
                  <button
                    key={opt.id}
                    onClick={() => onUpdateSettings({ ...settings, h1Color: opt.id })}
                    className={`p-2.5 rounded-xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                      isSelected
                        ? 'border-blue-400 bg-blue-500/15 shadow-[0_0_12px_rgba(59,130,246,0.25)]'
                        : 'border-slate-800 bg-[#0d1624] hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <div className={`w-3.5 h-3.5 rounded-full ${opt.bg}`} />
                      <span className={`text-[11.5px] font-medium ${opt.text}`}>{opt.label}</span>
                    </div>
                    {isSelected && <Check className="w-3.5 h-3.5 text-blue-400" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* CodeMirror Behavior & Toggles */}
          <div className="space-y-3 border-t border-slate-800/80 pt-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-blue-300">
              <FileCode className="w-4 h-4 text-blue-400" />
              <span>Editor Behavior & Formatting</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <label className="flex items-center justify-between p-3 bg-[#0d1624] rounded-xl border border-slate-800 cursor-pointer hover:border-slate-700 transition-colors">
                <div>
                  <div className="text-slate-200 font-medium text-[11.5px]">Line Numbers</div>
                  <div className="text-slate-500 text-[10.5px]">Show gutter line numbers in Code cells</div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.lineNumbers}
                  onChange={(e) => onUpdateSettings({ ...settings, lineNumbers: e.target.checked })}
                  className="w-4 h-4 accent-blue-500 cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between p-3 bg-[#0d1624] rounded-xl border border-slate-800 cursor-pointer hover:border-slate-700 transition-colors">
                <div>
                  <div className="text-slate-200 font-medium text-[11.5px]">Word Wrapping</div>
                  <div className="text-slate-500 text-[10.5px]">Wrap long lines inside cells</div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.wordWrap}
                  onChange={(e) => onUpdateSettings({ ...settings, wordWrap: e.target.checked })}
                  className="w-4 h-4 accent-blue-500 cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between p-3 bg-[#0d1624] rounded-xl border border-slate-800 cursor-pointer hover:border-slate-700 transition-colors">
                <div>
                  <div className="text-slate-200 font-medium text-[11.5px]">Auto Close Brackets</div>
                  <div className="text-slate-500 text-[10.5px]">Automatically insert pairs for (), [], {}</div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.autoCloseBrackets}
                  onChange={(e) =>
                    onUpdateSettings({ ...settings, autoCloseBrackets: e.target.checked })
                  }
                  className="w-4 h-4 accent-blue-500 cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between p-3 bg-[#0d1624] rounded-xl border border-slate-800 cursor-pointer hover:border-slate-700 transition-colors">
                <div>
                  <div className="text-slate-200 font-medium text-[11.5px]">Execution Time Badge</div>
                  <div className="text-slate-500 text-[10.5px]">Display runtime duration on cells</div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.showCellExecTime}
                  onChange={(e) =>
                    onUpdateSettings({ ...settings, showCellExecTime: e.target.checked })
                  }
                  className="w-4 h-4 accent-blue-500 cursor-pointer"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              {/* Tab Size */}
              <div className="p-3 bg-[#0d1624] rounded-xl border border-slate-800 flex items-center justify-between">
                <div>
                  <div className="text-slate-200 font-medium text-[11.5px]">Tab Indentation</div>
                  <div className="text-slate-500 text-[10.5px]">Spaces per Tab keypress</div>
                </div>
                <select
                  value={settings.tabSize}
                  onChange={(e) =>
                    onUpdateSettings({ ...settings, tabSize: Number(e.target.value) })
                  }
                  className="px-2.5 py-1 bg-[#162338] border border-slate-700 rounded-lg text-slate-200 focus:outline-none focus:border-blue-400 font-mono text-[11px]"
                >
                  <option value={2}>2 Spaces</option>
                  <option value={4}>4 Spaces</option>
                </select>
              </div>

              {/* Auto Save Interval */}
              <div className="p-3 bg-[#0d1624] rounded-xl border border-slate-800 flex items-center justify-between">
                <div>
                  <div className="text-slate-200 font-medium text-[11.5px]">Auto-Save Interval</div>
                  <div className="text-slate-500 text-[10.5px]">Sync to IndexedDB storage</div>
                </div>
                <select
                  value={settings.autoSaveInterval}
                  onChange={(e) =>
                    onUpdateSettings({ ...settings, autoSaveInterval: Number(e.target.value) })
                  }
                  className="px-2.5 py-1 bg-[#162338] border border-slate-700 rounded-lg text-slate-200 focus:outline-none focus:border-blue-400 font-mono text-[11px]"
                >
                  <option value={15}>Every 15s</option>
                  <option value={30}>Every 30s</option>
                  <option value={60}>Every 60s</option>
                  <option value={0}>Manual Only</option>
                </select>
              </div>
            </div>
          </div>

          {/* Live Preview Card */}
          <div className="border-t border-slate-800/80 pt-4 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-300">
              <Sparkles className="w-3.5 h-3.5 text-blue-400" />
              <span>Live Formatting Preview</span>
            </div>
            <div className="p-4 rounded-xl bg-[#060c14] border border-slate-800 space-y-3">
              <MarkdownRenderer
                baseFontSize={settings.markdownFontSize}
                h1Color={settings.h1Color}
                content={`# Level 1 Heading (Blue Accent)
## Level 2 Sub-heading
Here is sample markdown text with **bold terms**, \`inline_code()\`, and bullet items:
- Item A with active formatting
- Item B with typography styling`}
              />
              <div className="border-t border-slate-800/80 pt-3">
                <div
                  className="p-2.5 rounded-lg bg-[#0d1624] border border-slate-800 font-mono text-emerald-300 select-text"
                  style={{ fontSize: `${settings.outputFontSize}px` }}
                >
                  Output Preview: [1] Python 3.11 WASM execution finished in 24ms.
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-[#060c14] border-t border-slate-800 flex items-center justify-between">
          <span className="text-[11px] text-slate-400">Settings automatically saved to browser storage</span>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-blue-500 hover:bg-blue-600 text-white font-semibold text-xs transition-colors cursor-pointer shadow-lg shadow-blue-500/20"
          >
            Done
          </button>
        </div>
      </motion.div>
    </div>
  );
};
