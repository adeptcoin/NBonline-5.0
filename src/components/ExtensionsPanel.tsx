import React, { useState } from 'react';
import {
  Blocks,
  Search,
  Download,
  Star,
  Settings2,
  Play,
  CheckCircle2,
  ExternalLink,
  ChevronRight,
  ChevronDown,
  Sparkles,
} from 'lucide-react';
import { ExtensionItem } from '../types';
import { DynamicIcon } from '../lib/icons';

interface ExtensionsPanelProps {
  extensions: ExtensionItem[];
  onToggleExtension: (extId: string) => void;
  onInstallExtension: (extId: string) => void;
  onLaunchExtensionAction?: (extId: string) => void;
}

export const ExtensionsPanel: React.FC<ExtensionsPanelProps> = ({
  extensions,
  onToggleExtension,
  onInstallExtension,
  onLaunchExtensionAction,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [expandedExtId, setExpandedExtId] = useState<string | null>(null);

  const categories = [
    'All',
    'Installed',
    'Formatters',
    'Linters',
    'Tools',
    'Productivity',
    'Themes',
    'Keymaps',
    'Languages',
  ];

  const filteredExtensions = extensions.filter((ext) => {
    const matchesSearch =
      ext.displayName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ext.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ext.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));

    if (selectedCategory === 'All') return matchesSearch;
    if (selectedCategory === 'Installed') return matchesSearch && ext.isInstalled && ext.isEnabled;
    return matchesSearch && ext.category === selectedCategory;
  });

  const getExtensionActionLabel = (extId: string) => {
    switch (extId) {
      case 'ext_python_black':
      case 'ext_prettier':
        return 'Format Current File';
      case 'ext_todo_highlight':
        return 'Scan & View Tasks';
      case 'ext_regex_tester':
        return 'Launch Regex Tester';
      case 'ext_json_converter':
        return 'Convert JSON / Types';
      case 'ext_color_preview':
        return 'Open Color Picker';
      case 'ext_sql_studio':
        return 'Open SQL Workbench';
      case 'ext_leetcode_runner':
        return 'Open Coding Challenges';
      case 'ext_gitlens':
        return 'Open Git Inspector';
      case 'ext_markdown_aio':
        return 'Toggle Markdown View';
      case 'ext_live_server':
        return 'Launch HTML Sandbox';
      case 'ext_python_docstring':
        return 'Generate Docstring';
      case 'ext_dracula_theme':
      case 'ext_one_dark_theme':
      case 'ext_cyberpunk_theme':
      case 'ext_monokai_theme':
        return 'Apply Theme';
      case 'ext_vim_mode':
        return 'Toggle Vim Mode';
      case 'ext_mechanical_keyboard':
        return 'Test Switch Audio';
      default:
        return 'Execute Action';
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-[#1e1e1e] text-[#cccccc] font-sans text-xs select-none overflow-hidden">
      {/* Header & Search */}
      <div className="p-3 bg-[#252526] border-b border-[#2b2b2b] space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 font-semibold text-white">
            <Blocks className="w-4 h-4 text-[#38bdf8]" />
            <span>Extensions Marketplace</span>
          </div>
          <span className="text-[10px] text-[#34d399] font-mono font-semibold bg-[#181818] px-2 py-0.5 rounded border border-[#333333]">
            {extensions.filter((e) => e.isInstalled && e.isEnabled).length} / {extensions.length} Active
          </span>
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-2 top-2.5 text-[#858585]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search all 20+ extensions..."
            className="w-full pl-7 pr-2.5 py-1.5 bg-[#1e1e1e] border border-[#3c3c3c] focus:border-[#007acc] rounded text-white text-[11px] placeholder-[#666666] focus:outline-none"
          />
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1 overflow-x-auto pb-0.5 custom-scrollbar text-[10px]">
          {categories.map((cat) => {
            const count =
              cat === 'All'
                ? extensions.length
                : cat === 'Installed'
                ? extensions.filter((e) => e.isInstalled && e.isEnabled).length
                : extensions.filter((e) => e.category === cat).length;

            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-2 py-0.5 rounded whitespace-nowrap cursor-pointer transition-colors flex items-center gap-1 ${
                  selectedCategory === cat
                    ? 'bg-[#0e639c] text-white font-medium'
                    : 'bg-[#1e1e1e] text-[#858585] hover:text-white border border-[#333333]'
                }`}
              >
                <span>{cat}</span>
                <span className="text-[9px] opacity-70">({count})</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Extensions List */}
      <div className="flex-1 overflow-y-auto p-2 space-y-2 custom-scrollbar">
        {filteredExtensions.length === 0 ? (
          <div className="text-center py-8 text-[#666666] text-xs space-y-1">
            <Blocks className="w-8 h-8 mx-auto text-[#444444] mb-2" />
            <div>No extensions found matching "{searchQuery}"</div>
          </div>
        ) : (
          filteredExtensions.map((ext) => {
            const isExpanded = expandedExtId === ext.id;

            return (
              <div
                key={ext.id}
                className={`p-2.5 bg-[#252526] hover:bg-[#2a2d2e] border rounded-md transition-all flex flex-col gap-2 group ${
                  ext.isEnabled && ext.isInstalled
                    ? 'border-[#2d2d2d] hover:border-[#38bdf8]/50'
                    : 'border-[#2d2d2d] opacity-75'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div
                    onClick={() => setExpandedExtId(isExpanded ? null : ext.id)}
                    className="flex items-start gap-2 min-w-0 cursor-pointer flex-1"
                  >
                    <div className="w-8 h-8 rounded bg-[#1e1e1e] border border-[#333333] flex items-center justify-center shrink-0 text-[#38bdf8]">
                      <DynamicIcon name={ext.icon} className="w-4 h-4 text-[#38bdf8]" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-semibold text-white text-[12px] flex items-center gap-1.5 truncate">
                        <span className="truncate">{ext.displayName}</span>
                        {isExpanded ? (
                          <ChevronDown className="w-3 h-3 text-[#858585] shrink-0" />
                        ) : (
                          <ChevronRight className="w-3 h-3 text-[#858585] shrink-0" />
                        )}
                      </div>
                      <div className="text-[10px] text-[#858585] flex items-center gap-2">
                        <span>{ext.author}</span>
                        <span>•</span>
                        <span className="text-[#34d399] font-mono">v{ext.version}</span>
                      </div>
                    </div>
                  </div>

                  {/* Action controls */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    {ext.isInstalled ? (
                      <button
                        onClick={() => onToggleExtension(ext.id)}
                        className={`px-2 py-0.5 rounded text-[10px] font-semibold cursor-pointer border transition-colors ${
                          ext.isEnabled
                            ? 'bg-[#10b981]/20 text-[#34d399] border-[#10b981]/40 hover:bg-[#10b981]/30'
                            : 'bg-[#374151] text-[#9ca3af] border-[#4b5563] hover:text-white'
                        }`}
                      >
                        {ext.isEnabled ? 'Enabled' : 'Disabled'}
                      </button>
                    ) : (
                      <button
                        onClick={() => onInstallExtension(ext.id)}
                        className="px-2.5 py-0.5 bg-[#0e639c] hover:bg-[#1177bb] text-white rounded text-[10px] font-semibold cursor-pointer shadow-xs"
                      >
                        Install
                      </button>
                    )}
                  </div>
                </div>

                {/* Description */}
                <p
                  onClick={() => setExpandedExtId(isExpanded ? null : ext.id)}
                  className="text-[#a0a0a0] text-[11px] leading-snug line-clamp-2 cursor-pointer"
                >
                  {ext.description}
                </p>

                {/* Quick Launch Button if enabled */}
                {ext.isInstalled && ext.isEnabled && onLaunchExtensionAction && (
                  <div className="flex items-center gap-2 pt-0.5">
                    <button
                      onClick={() => onLaunchExtensionAction(ext.id)}
                      className="px-2.5 py-1 bg-[#181818] hover:bg-[#0e639c] text-[#38bdf8] hover:text-white border border-[#38bdf8]/30 hover:border-transparent rounded text-[11px] font-medium flex items-center gap-1.5 cursor-pointer transition-colors shadow-xs"
                    >
                      <Play className="w-3 h-3 fill-current" />
                      <span>{getExtensionActionLabel(ext.id)}</span>
                    </button>
                  </div>
                )}

                {/* Expanded Details Drawer */}
                {isExpanded && (
                  <div className="p-2.5 bg-[#1a1a1a] rounded border border-[#333333] space-y-2 mt-1 animate-in fade-in duration-100">
                    <div className="text-[11px] text-[#cccccc] space-y-1">
                      <div className="font-semibold text-white flex items-center gap-1">
                        <Sparkles className="w-3 h-3 text-[#38bdf8]" />
                        <span>Extension Details</span>
                      </div>
                      <div className="text-[10px] text-[#888888]">
                        Full integration with Monaco Editor, WebAssembly engines, and local persistence.
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1">
                      {ext.tags.map((t) => (
                        <span
                          key={t}
                          className="px-1.5 py-0.2 bg-[#252526] text-[#93c5fd] text-[9px] rounded border border-[#383838]"
                        >
                          #{t}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Stats & Category Footer */}
                <div className="flex items-center justify-between text-[10px] text-[#777777] pt-1 border-t border-[#333333]/40">
                  <div className="flex items-center gap-2">
                    <span className="flex items-center gap-1">
                      <Download className="w-3 h-3 text-[#38bdf8]" />
                      {ext.downloads}
                    </span>
                    <span className="flex items-center gap-1 text-[#fbbf24]">
                      <Star className="w-3 h-3 fill-[#fbbf24]" />
                      {ext.rating}
                    </span>
                  </div>
                  <span className="px-1.5 py-0.2 bg-[#1e1e1e] text-[#888888] rounded border border-[#333333]">
                    {ext.category}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
