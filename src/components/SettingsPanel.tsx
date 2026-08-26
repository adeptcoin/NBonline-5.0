import React, { useState } from 'react';
import {
  Settings,
  Maximize2,
  Minimize2,
  Code2,
  Palette,
  Keyboard,
  Terminal,
  Volume2,
  Save,
  Scale,
  CheckCircle2,
  Archive,
} from 'lucide-react';
import { IDESettings, EditorTheme } from '../types';

interface SettingsPanelProps {
  settings: IDESettings;
  onUpdateSettings: (newSettings: Partial<IDESettings>) => void;
  onOpenLegal: (tab?: 'terms' | 'privacy' | 'dmca' | 'license') => void;
  onResetWorkspace?: () => void;
  onExportAllZip?: () => void;
  isExpanded?: boolean;
  onToggleExpand?: () => void;
}

export const SettingsPanel: React.FC<SettingsPanelProps> = ({
  settings,
  onUpdateSettings,
  onOpenLegal,
  onResetWorkspace,
  onExportAllZip,
  isExpanded = false,
  onToggleExpand,
}) => {
  const [activeCategory, setActiveCategory] = useState<'editor' | 'appearance' | 'keybindings' | 'terminal' | 'audio' | 'workspace' | 'legal'>('editor');

  const themes: { id: EditorTheme; label: string; previewColor: string }[] = [
    { id: 'vs-dark', label: 'VS Dark (Default)', previewColor: '#1e1e1e' },
    { id: 'dracula', label: 'Dracula Pro', previewColor: '#282a36' },
    { id: 'one-dark', label: 'One Dark Pro', previewColor: '#282c34' },
    { id: 'github-dark', label: 'GitHub Dark', previewColor: '#0d1117' },
    { id: 'monokai', label: 'Monokai Pro', previewColor: '#272822' },
    { id: 'cyberpunk', label: 'Cyberpunk Neon', previewColor: '#050510' },
    { id: 'solarized-dark', label: 'Solarized Dark', previewColor: '#002b36' },
    { id: 'light', label: 'VS Light', previewColor: '#fffffe' },
  ];

  return (
    <div className="flex-1 flex flex-col h-full bg-[#1e1e1e] text-[#cccccc] font-sans text-xs select-none overflow-hidden">
      {/* Header */}
      <div className="p-3 bg-[#252526] border-b border-[#2b2b2b] flex items-center justify-between">
        <div className="flex items-center gap-2 font-semibold text-white">
          <Settings className="w-4 h-4 text-[#38bdf8]" />
          <span>Preferences & Settings</span>
        </div>

        {onToggleExpand && (
          <button
            onClick={onToggleExpand}
            className="p-1 text-[#858585] hover:text-white rounded hover:bg-[#333333] transition-colors"
            title={isExpanded ? 'Collapse to Sidebar' : 'Expand Settings View'}
          >
            {isExpanded ? (
              <Minimize2 className="w-4 h-4" />
            ) : (
              <Maximize2 className="w-4 h-4" />
            )}
          </button>
        )}
      </div>

      {/* Category Pills */}
      <div className="flex items-center gap-1 p-2 bg-[#252526] border-b border-[#2b2b2b] overflow-x-auto custom-scrollbar text-[11px]">
        {[
          { id: 'editor', label: 'Editor', icon: Code2 },
          { id: 'appearance', label: 'Theme', icon: Palette },
          { id: 'keybindings', label: 'Vim / Keys', icon: Keyboard },
          { id: 'terminal', label: 'Terminal', icon: Terminal },
          { id: 'audio', label: 'Audio Synthesizer', icon: Volume2 },
          { id: 'workspace', label: 'Data', icon: Save },
          { id: 'legal', label: 'Legal & DMCA', icon: Scale },
        ].map((cat) => {
          const IconComp = cat.icon;
          return (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id as any)}
              className={`px-2.5 py-1 rounded flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${
                activeCategory === cat.id
                  ? 'bg-[#0e639c] text-white font-medium shadow-xs'
                  : 'text-[#858585] hover:text-white hover:bg-[#333333]'
              }`}
            >
              <IconComp className="w-3.5 h-3.5" />
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Settings Form Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
        {/* 1. Editor Settings */}
        {activeCategory === 'editor' && (
          <div className="space-y-4">
            <div className="space-y-1">
              <label className="text-white font-medium block">Font Family</label>
              <select
                value={settings.fontFamily}
                onChange={(e) => onUpdateSettings({ fontFamily: e.target.value })}
                className="w-full p-2 bg-[#252526] border border-[#3c3c3c] text-white rounded focus:outline-none focus:border-[#007acc] font-mono text-[11px]"
              >
                <option value="'Fira Code', monospace">Fira Code (Ligatures)</option>
                <option value="'JetBrains Mono', monospace">JetBrains Mono</option>
                <option value="'Cascadia Code', monospace">Cascadia Code</option>
                <option value="'Menlo', 'Monaco', monospace">Menlo / Monaco</option>
                <option value="'SF Mono', monospace">SF Mono</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-white font-medium block">Font Size ({settings.fontSize}px)</label>
                <input
                  type="range"
                  min={11}
                  max={24}
                  value={settings.fontSize}
                  onChange={(e) => onUpdateSettings({ fontSize: parseInt(e.target.value, 10) })}
                  className="w-full accent-[#007acc]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-white font-medium block">Tab Size ({settings.tabSize} spaces)</label>
                <select
                  value={settings.tabSize}
                  onChange={(e) => onUpdateSettings({ tabSize: parseInt(e.target.value, 10) })}
                  className="w-full p-1.5 bg-[#252526] border border-[#3c3c3c] text-white rounded focus:outline-none"
                >
                  <option value={2}>2 spaces</option>
                  <option value={4}>4 spaces (Python PEP8)</option>
                  <option value={8}>8 spaces</option>
                </select>
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-[#2b2b2b]">
              <label className="flex items-center justify-between cursor-pointer p-2 bg-[#252526] rounded border border-[#333333]">
                <div>
                  <div className="text-white font-medium">Minimap</div>
                  <div className="text-[#888888] text-[10px]">Show code overview scrollbar on right</div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.minimap}
                  onChange={(e) => onUpdateSettings({ minimap: e.target.checked })}
                  className="w-4 h-4 rounded text-[#007acc] accent-[#007acc]"
                />
              </label>

              <label className="flex items-center justify-between cursor-pointer p-2 bg-[#252526] rounded border border-[#333333]">
                <div>
                  <div className="text-white font-medium">Word Wrap</div>
                  <div className="text-[#888888] text-[10px]">Wrap long lines automatically</div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.wordWrap === 'on'}
                  onChange={(e) => onUpdateSettings({ wordWrap: e.target.checked ? 'on' : 'off' })}
                  className="w-4 h-4 rounded text-[#007acc] accent-[#007acc]"
                />
              </label>

              <label className="flex items-center justify-between cursor-pointer p-2 bg-[#252526] rounded border border-[#333333]">
                <div>
                  <div className="text-white font-medium">Format On Save</div>
                  <div className="text-[#888888] text-[10px]">Run Black / Prettier on file save</div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.formatOnSave}
                  onChange={(e) => onUpdateSettings({ formatOnSave: e.target.checked })}
                  className="w-4 h-4 rounded text-[#007acc] accent-[#007acc]"
                />
              </label>
            </div>
          </div>
        )}

        {/* 2. Theme Settings */}
        {activeCategory === 'appearance' && (
          <div className="space-y-3">
            <label className="text-white font-medium block">Select Editor Theme</label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {themes.map((t) => (
                <div
                  key={t.id}
                  onClick={() => onUpdateSettings({ theme: t.id })}
                  className={`p-2.5 rounded-md border flex items-center justify-between cursor-pointer transition-all ${
                    settings.theme === t.id
                      ? 'border-[#38bdf8] bg-[#0284c7]/15 text-white'
                      : 'border-[#333333] bg-[#252526] text-[#aaaaaa] hover:border-[#555555]'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="w-4 h-4 rounded border border-white/20 shadow-xs"
                      style={{ backgroundColor: t.previewColor }}
                    />
                    <span className="font-medium text-[11px]">{t.label}</span>
                  </div>
                  {settings.theme === t.id && (
                    <CheckCircle2 className="w-4 h-4 text-[#38bdf8]" />
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 3. Keybindings & Vim */}
        {activeCategory === 'keybindings' && (
          <div className="space-y-3">
            <label className="flex items-center justify-between cursor-pointer p-3 bg-[#252526] rounded border border-[#333333]">
              <div>
                <div className="text-white font-medium flex items-center gap-1.5">
                  <Keyboard className="w-4 h-4 text-[#38bdf8]" />
                  Vim Modal Keybindings
                </div>
                <div className="text-[#888888] text-[10px]">Enable classic Vim normal/insert/visual modes</div>
              </div>
              <input
                type="checkbox"
                checked={settings.vimMode ?? false}
                onChange={(e) => onUpdateSettings({ vimMode: e.target.checked })}
                className="w-4 h-4 rounded text-[#007acc] accent-[#007acc]"
              />
            </label>

            <div className="bg-[#252526] p-3 rounded border border-[#333333] space-y-2">
              <div className="font-semibold text-white text-[11px]">Default IDE Shortcuts</div>
              <div className="grid grid-cols-2 gap-1.5 font-mono text-[10px] text-[#999999]">
                <div>Run Active File:</div>
                <div className="text-white text-right font-bold">F5 / Ctrl+Enter</div>
                <div>Command Palette:</div>
                <div className="text-white text-right font-bold">Ctrl+Shift+P / F1</div>
                <div>Quick Open File:</div>
                <div className="text-white text-right font-bold">Ctrl+P</div>
                <div>Toggle Terminal:</div>
                <div className="text-white text-right font-bold">Ctrl+`</div>
                <div>Save File:</div>
                <div className="text-white text-right font-bold">Ctrl+S</div>
              </div>
            </div>
          </div>
        )}

        {/* 4. Terminal Settings */}
        {activeCategory === 'terminal' && (
          <div className="space-y-3">
            <label className="flex items-center justify-between cursor-pointer p-3 bg-[#252526] rounded border border-[#333333]">
              <div>
                <div className="text-white font-medium">Auto-Copy Output</div>
                <div className="text-[#888888] text-[10px]">Copy terminal output to clipboard upon execution finish</div>
              </div>
              <input
                type="checkbox"
                checked={settings.autoCopyOutput ?? true}
                onChange={(e) => onUpdateSettings({ autoCopyOutput: e.target.checked })}
                className="w-4 h-4 rounded text-[#007acc] accent-[#007acc]"
              />
            </label>

            <label className="flex items-center justify-between cursor-pointer p-3 bg-[#252526] rounded border border-[#333333]">
              <div>
                <div className="text-white font-medium">Auto-Minimize Terminal on Run</div>
                <div className="text-[#888888] text-[10px]">Auto-minimize panel after delay unless pinned</div>
              </div>
              <input
                type="checkbox"
                checked={settings.autoMinimizeTerminal ?? false}
                onChange={(e) => onUpdateSettings({ autoMinimizeTerminal: e.target.checked })}
                className="w-4 h-4 rounded text-[#007acc] accent-[#007acc]"
              />
            </label>
          </div>
        )}

        {/* 5. Mechanical Audio Synth */}
        {activeCategory === 'audio' && (
          <div className="space-y-3">
            <label className="flex items-center justify-between cursor-pointer p-3 bg-[#252526] rounded border border-[#333333]">
              <div>
                <div className="text-white font-medium flex items-center gap-1.5">
                  <Volume2 className="w-4 h-4 text-[#34d399]" />
                  Mechanical Keystroke Audio
                </div>
                <div className="text-[#888888] text-[10px]">Synthesizes clicky mechanical switch sounds on typing</div>
              </div>
              <input
                type="checkbox"
                checked={settings.soundEffects ?? false}
                onChange={(e) => onUpdateSettings({ soundEffects: e.target.checked })}
                className="w-4 h-4 rounded text-[#007acc] accent-[#007acc]"
              />
            </label>

            {settings.soundEffects && (
              <div className="space-y-1.5 p-3 bg-[#252526] rounded border border-[#333333]">
                <label className="text-white font-medium block text-[11px]">Switch Profile</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'cherry-blue', label: 'Cherry MX Blue', desc: 'Clicky' },
                    { id: 'cherry-brown', label: 'Cherry MX Brown', desc: 'Tactile' },
                    { id: 'cherry-red', label: 'Cherry MX Red', desc: 'Linear' },
                  ].map((sw) => (
                    <button
                      key={sw.id}
                      onClick={() => onUpdateSettings({ soundType: sw.id as any })}
                      className={`p-2 rounded border text-center transition-colors ${
                        settings.soundType === sw.id
                          ? 'border-[#38bdf8] bg-[#0284c7]/20 text-white font-bold'
                          : 'border-[#333333] bg-[#1e1e1e] text-[#888888] hover:text-white'
                      }`}
                    >
                      <div className="text-[11px]">{sw.label}</div>
                      <div className="text-[9px] text-[#666666]">{sw.desc}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* 6. Data & Workspace */}
        {activeCategory === 'workspace' && (
          <div className="space-y-3">
            <div className="bg-[#252526] p-3 rounded border border-[#333333] space-y-2">
              <div className="font-semibold text-white">Export & Backup Workspace</div>
              <p className="text-[#888888] text-[11px]">
                Download all files and folders as a structured ZIP archive or backup JSON.
              </p>
              {onExportAllZip && (
                <button
                  onClick={onExportAllZip}
                  className="w-full py-1.5 bg-[#0e639c] hover:bg-[#1177bb] text-white rounded font-medium flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <Archive className="w-4 h-4" />
                  Download Full Workspace (.ZIP)
                </button>
              )}
            </div>

            {onResetWorkspace && (
              <div className="bg-[#450a0a]/30 p-3 rounded border border-[#ef4444]/40 space-y-2">
                <div className="font-semibold text-[#f87171]">Reset Workspace</div>
                <p className="text-[#fca5a5] text-[10px]">
                  Restores default files (main.py, gui_app.py, plot_app.py, utils.py).
                </p>
                <button
                  onClick={onResetWorkspace}
                  className="px-3 py-1 bg-[#dc2626] hover:bg-[#b91c1c] text-white rounded font-semibold text-[11px] cursor-pointer"
                >
                  Reset All Files to Factory Defaults
                </button>
              </div>
            )}
          </div>
        )}

        {/* 7. Legal, DMCA & Compliance */}
        {activeCategory === 'legal' && (
          <div className="space-y-2.5">
            <div className="bg-[#252526] p-3 rounded border border-[#333333] space-y-2">
              <div className="font-semibold text-white flex items-center gap-1.5">
                <Scale className="w-4 h-4 text-[#38bdf8]" />
                Legal, DMCA & Privacy Policies
              </div>
              <p className="text-[#888888] text-[11px] leading-relaxed">
                Review statutory DMCA copyright takedown policies under 17 U.S.C. § 512, client-side WASM Terms of Service, and Proprietary licensing.
              </p>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  onClick={() => onOpenLegal('terms')}
                  className="p-2 bg-[#1e1e1e] hover:bg-[#2e2e2e] border border-[#333333] text-white rounded text-left"
                >
                  <div className="font-bold text-[11px]">Terms of Service</div>
                  <div className="text-[9px] text-[#777777]">Client-side WASM use</div>
                </button>
                <button
                  onClick={() => onOpenLegal('privacy')}
                  className="p-2 bg-[#1e1e1e] hover:bg-[#2e2e2e] border border-[#333333] text-white rounded text-left"
                >
                  <div className="font-bold text-[11px]">Privacy Policy</div>
                  <div className="text-[9px] text-[#777777]">Zero code logging</div>
                </button>
                <button
                  onClick={() => onOpenLegal('dmca')}
                  className="p-2 bg-[#1e1e1e] hover:bg-[#2e2e2e] border border-[#333333] text-white rounded text-left"
                >
                  <div className="font-bold text-[11px]">DMCA Notice</div>
                  <div className="text-[9px] text-[#777777]">17 U.S.C. § 512</div>
                </button>
                <button
                  onClick={() => onOpenLegal('license')}
                  className="p-2 bg-[#1e1e1e] hover:bg-[#2e2e2e] border border-[#333333] text-white rounded text-left"
                >
                  <div className="font-bold text-[11px]">Proprietary License</div>
                  <div className="text-[9px] text-[#777777]">Closed Source license</div>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
