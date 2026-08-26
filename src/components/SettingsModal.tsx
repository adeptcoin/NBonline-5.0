/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import { Settings, X, Database } from 'lucide-react';
import { IDESettings } from '../types';
import { THEME_OPTIONS } from '../lib/editorThemes';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: IDESettings;
  onUpdateSettings: (newSettings: IDESettings) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
}) => {
  if (!isOpen) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl bg-[#131b2e] border border-[#424754]/40 rounded-2xl shadow-2xl overflow-hidden flex flex-col text-[#dae2fd]"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#424754]/30 flex items-center justify-between bg-[#0b1326]">
          <div className="flex items-center gap-2.5">
            <Settings className="w-5 h-5 text-[#adc6ff]" />
            <h2 className="font-headline-sm text-headline-sm text-[#dae2fd]">IDE Preferences</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-[#222a3d] text-[#c2c6d6] hover:text-[#dae2fd] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <div className="p-6 overflow-y-auto max-h-[75vh] space-y-6 custom-scrollbar font-body-md">
          {/* Theme Selection */}
          <div>
            <label className="block text-body-sm text-[#c2c6d6] font-medium mb-3">
              Monaco Editor Theme
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {THEME_OPTIONS.map((t) => (
                <button
                  key={t.id}
                  onClick={() => onUpdateSettings({ ...settings, theme: t.id })}
                  className={`p-3 rounded-xl border text-left flex flex-col justify-between transition-all cursor-pointer ${
                    settings.theme === t.id
                      ? 'border-[#adc6ff] bg-[#adc6ff]/15 shadow-[0_0_12px_rgba(173,198,255,0.2)]'
                      : 'border-[#424754]/30 bg-[#171f33] hover:border-[#adc6ff]/40'
                  }`}
                >
                  <div
                    className="w-full h-4 rounded mb-2 border border-white/10"
                    style={{ backgroundColor: t.bg }}
                  ></div>
                  <span className="font-code-sm text-[12px] text-[#dae2fd] truncate">{t.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-[#424754]/20 pt-4">
            {/* Font Size */}
            <div>
              <label className="block text-body-sm text-[#c2c6d6] font-medium mb-1.5">
                Font Size ({settings.fontSize}px)
              </label>
              <input
                type="range"
                min="10"
                max="24"
                value={settings.fontSize}
                onChange={(e) => onUpdateSettings({ ...settings, fontSize: Number(e.target.value) })}
                className="w-full accent-[#adc6ff] cursor-pointer"
              />
            </div>

            {/* Tab Size */}
            <div>
              <label className="block text-body-sm text-[#c2c6d6] font-medium mb-1.5">
                Tab Indentation
              </label>
              <select
                value={settings.tabSize}
                onChange={(e) => onUpdateSettings({ ...settings, tabSize: Number(e.target.value) })}
                className="w-full px-3 py-2 bg-[#171f33] border border-[#424754]/30 rounded-lg text-body-sm text-[#dae2fd] focus:outline-none focus:border-[#adc6ff]"
              >
                <option value={2}>2 Spaces</option>
                <option value={4}>4 Spaces</option>
                <option value={8}>8 Spaces</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-[#424754]/20 pt-4">
            {/* Line Numbers */}
            <div>
              <label className="block text-body-sm text-[#c2c6d6] font-medium mb-1.5">
                Line Numbers Mode
              </label>
              <select
                value={settings.lineNumbers}
                onChange={(e) =>
                  onUpdateSettings({ ...settings, lineNumbers: e.target.value as any })
                }
                className="w-full px-3 py-2 bg-[#171f33] border border-[#424754]/30 rounded-lg text-body-sm text-[#dae2fd] focus:outline-none focus:border-[#adc6ff]"
              >
                <option value="on">On</option>
                <option value="off">Off</option>
                <option value="relative">Relative</option>
              </select>
            </div>

            {/* Word Wrap */}
            <div>
              <label className="block text-body-sm text-[#c2c6d6] font-medium mb-1.5">
                Word Wrapping
              </label>
              <select
                value={settings.wordWrap}
                onChange={(e) =>
                  onUpdateSettings({ ...settings, wordWrap: e.target.value as any })
                }
                className="w-full px-3 py-2 bg-[#171f33] border border-[#424754]/30 rounded-lg text-body-sm text-[#dae2fd] focus:outline-none focus:border-[#adc6ff]"
              >
                <option value="on">On</option>
                <option value="off">Off</option>
              </select>
            </div>
          </div>

          {/* Toggles */}
          <div className="border-t border-[#424754]/20 pt-4 space-y-3">
            <label className="flex items-center justify-between p-3 bg-[#171f33] rounded-xl border border-[#424754]/20 cursor-pointer">
              <span className="text-body-sm text-[#dae2fd]">Enable Editor Minimap</span>
              <input
                type="checkbox"
                checked={settings.minimap}
                onChange={(e) => onUpdateSettings({ ...settings, minimap: e.target.checked })}
                className="w-4 h-4 accent-[#adc6ff]"
              />
            </label>

            <label className="flex items-center justify-between p-3 bg-[#171f33] rounded-xl border border-[#424754]/20 cursor-pointer">
              <span className="text-body-sm text-[#dae2fd]">Auto Save to IndexedDB</span>
              <input
                type="checkbox"
                checked={settings.autoSave}
                onChange={(e) => onUpdateSettings({ ...settings, autoSave: e.target.checked })}
                className="w-4 h-4 accent-[#adc6ff]"
              />
            </label>
          </div>

          {/* Storage Info */}
          <div className="p-4 bg-[#0b1326] border border-[#424754]/30 rounded-xl flex items-center justify-between">
            <div className="flex items-center gap-2 text-body-sm text-[#c2c6d6]">
              <Database className="w-4 h-4 text-[#4edea3]" />
              <span>Storage Engine: <strong>IndexedDB (NBonlineDB)</strong></span>
            </div>
            <span className="text-[11px] font-code-sm text-[#4edea3] bg-[#4edea3]/10 px-2.5 py-1 rounded-full">
              Connected
            </span>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-[#0b1326] border-t border-[#424754]/30 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-[#adc6ff] text-[#0b1326] font-medium hover:bg-[#97b8ff] transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
