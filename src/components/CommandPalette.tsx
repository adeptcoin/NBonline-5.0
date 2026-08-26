import React, { useState, useEffect, useRef } from 'react';
import { Search } from 'lucide-react';
import { CommandPaletteAction, FileItem } from '../types';
import { DynamicIcon } from '../lib/icons';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  files?: FileItem[];
  onSelectFile?: (fileId: string) => void;
  actions: CommandPaletteAction[];
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  files = [],
  onSelectFile = (_fileId: string) => {},
  actions = [],
}) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  // Filter items
  const matchedFiles = (files || []).filter((f) =>
    f.name.toLowerCase().includes(query.toLowerCase())
  );

  const matchedActions = (actions || []).filter((a) => {
    const titleText = (a.label || a.title || '').toLowerCase();
    const catText = (a.category || '').toLowerCase();
    return titleText.includes(query.toLowerCase()) || catText.includes(query.toLowerCase());
  });

  const combinedList = [
    ...matchedFiles.map((f) => ({
      type: 'file' as const,
      id: f.id,
      label: f.name,
      sub: `File • ${f.language.toUpperCase()}`,
      icon: 'description',
      handler: () => {
        onSelectFile(f.id);
        onClose();
      },
    })),
    ...matchedActions.map((a) => {
      const displayLabel = a.label || a.title || 'Command';
      const execFunc = a.action || a.perform || (() => {});
      return {
        type: 'action' as const,
        id: a.id,
        label: displayLabel,
        sub: `${a.category} ${a.shortcut ? '• ' + a.shortcut : ''}`,
        icon: a.icon || 'terminal',
        handler: () => {
          execFunc();
          onClose();
        },
      };
    }),
  ];

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % (combinedList.length || 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + combinedList.length) % (combinedList.length || 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (combinedList[selectedIndex]) {
        combinedList[selectedIndex].handler();
      }
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-start justify-center pt-20 px-4 animate-fade-in"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl bg-[#131b2e] border border-[#adc6ff]/30 rounded-xl shadow-2xl overflow-hidden flex flex-col font-body-md"
      >
        {/* Search Input Bar */}
        <div className="p-3 border-b border-[#424754]/30 flex items-center gap-3 bg-[#0b1326]">
          <Search className="w-5 h-5 text-[#adc6ff] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Search files or type command... (e.g. main.py, theme, run, format)"
            className="w-full bg-transparent font-code-md text-code-md text-[#dae2fd] focus:outline-none placeholder-[#8c909f]"
          />
          <kbd className="hidden sm:inline-block px-2 py-0.5 bg-[#222a3d] text-[#c2c6d6] text-[10px] font-code-sm rounded border border-[#424754]/40">
            ESC
          </kbd>
        </div>

        {/* Results List */}
        <div className="max-h-80 overflow-y-auto p-2 divide-y divide-[#424754]/10 custom-scrollbar">
          {combinedList.length === 0 ? (
            <div className="p-6 text-center text-[#8c909f] font-code-sm">
              No files or commands matching "{query}"
            </div>
          ) : (
            combinedList.map((item, idx) => (
              <div
                key={item.type + '_' + item.id}
                onClick={item.handler}
                onMouseEnter={() => setSelectedIndex(idx)}
                className={`p-2.5 rounded-lg flex items-center justify-between cursor-pointer transition-colors ${
                  idx === selectedIndex
                    ? 'bg-[#adc6ff]/15 text-[#adc6ff] font-medium border border-[#adc6ff]/30'
                    : 'text-[#c2c6d6] hover:bg-[#1f293d]'
                }`}
              >
                <div className="flex items-center gap-3 truncate">
                  <div className="text-[#adc6ff] shrink-0">
                    <DynamicIcon name={item.icon} className="w-5 h-5" />
                  </div>
                  <span className="font-code-sm text-code-sm truncate">{item.label}</span>
                </div>
                <span className="font-code-sm text-[11px] text-[#8c909f] uppercase tracking-wider shrink-0">
                  {item.sub}
                </span>
              </div>
            ))
          )}
        </div>

        {/* Footer info */}
        <div className="p-2.5 bg-[#060e20] border-t border-[#424754]/30 flex items-center justify-between text-[11px] font-code-sm text-[#8c909f] px-4">
          <span>Use ↑ ↓ to navigate, Enter to select, Esc to close</span>
          <span className="text-[#4edea3]">NBonline v4 Command Palette</span>
        </div>
      </div>
    </div>
  );
};
