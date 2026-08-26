import React, { useState } from 'react';
import { Search, ChevronUp, Replace } from 'lucide-react';
import { FileItem } from '../types';

interface SearchPanelProps {
  files: FileItem[];
  onSelectFile: (fileId: string) => void;
  onReplaceInFiles: (updates: { id: string; content: string }[]) => void;
}

export const SearchPanel: React.FC<SearchPanelProps> = ({
  files,
  onSelectFile,
  onReplaceInFiles,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [replaceQuery, setReplaceQuery] = useState('');
  const [matchCase, setMatchCase] = useState(false);
  const [useRegex, setUseRegex] = useState(false);
  const [isReplaceOpen, setIsReplaceOpen] = useState(false);

  interface MatchResult {
    file: FileItem;
    lineNum: number;
    text: string;
  }

  const results: MatchResult[] = [];

  if (searchQuery.trim()) {
    try {
      const flags = matchCase ? 'g' : 'gi';
      const regex = useRegex
        ? new RegExp(searchQuery, flags)
        : new RegExp(searchQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), flags);

      files.forEach((file) => {
        const lines = file.content.split('\n');
        lines.forEach((line, idx) => {
          if (regex.test(line)) {
            results.push({
              file,
              lineNum: idx + 1,
              text: line.trim(),
            });
          }
        });
      });
    } catch {
      // Invalid regex, ignore gracefully
    }
  }

  const handleReplaceAll = () => {
    if (!searchQuery) return;
    const flags = matchCase ? 'g' : 'gi';
    const regex = useRegex
      ? new RegExp(searchQuery, flags)
      : new RegExp(searchQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), flags);

    const updates = files
      .filter((f) => regex.test(f.content))
      .map((f) => ({
        id: f.id,
        content: f.content.replace(regex, replaceQuery),
      }));

    if (updates.length > 0) {
      onReplaceInFiles(updates);
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-[#1e1e1e] text-[#cccccc] font-sans text-xs select-none overflow-hidden">
      {/* Header & Inputs */}
      <div className="p-3 bg-[#252526] border-b border-[#2b2b2b] space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 font-semibold text-white">
            <Search className="w-4 h-4 text-[#38bdf8]" />
            <span>Search & Replace</span>
          </div>
          <button
            onClick={() => setIsReplaceOpen(!isReplaceOpen)}
            className="text-[10px] text-[#858585] hover:text-white flex items-center gap-1 cursor-pointer"
          >
            {isReplaceOpen ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <Replace className="w-3.5 h-3.5" />
            )}
            {isReplaceOpen ? 'Hide Replace' : 'Replace'}
          </button>
        </div>

        {/* Search Input */}
        <div className="relative flex items-center">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search all files..."
            className="w-full pl-2.5 pr-16 py-1.5 bg-[#1e1e1e] border border-[#3c3c3c] focus:border-[#007acc] rounded text-white text-[11px] placeholder-[#666666] focus:outline-none"
          />
          <div className="absolute right-1.5 flex items-center gap-1">
            <button
              onClick={() => setMatchCase(!matchCase)}
              className={`px-1 py-0.5 rounded text-[9px] font-mono cursor-pointer border ${
                matchCase ? 'bg-[#007acc] text-white border-transparent' : 'text-[#888888] border-[#444444]'
              }`}
              title="Match Case (Aa)"
            >
              Aa
            </button>
            <button
              onClick={() => setUseRegex(!useRegex)}
              className={`px-1 py-0.5 rounded text-[9px] font-mono cursor-pointer border ${
                useRegex ? 'bg-[#007acc] text-white border-transparent' : 'text-[#888888] border-[#444444]'
              }`}
              title="Use Regular Expression (.*)"
            >
              .*
            </button>
          </div>
        </div>

        {/* Replace Input */}
        {isReplaceOpen && (
          <div className="flex items-center gap-1.5">
            <input
              type="text"
              value={replaceQuery}
              onChange={(e) => setReplaceQuery(e.target.value)}
              placeholder="Replace with..."
              className="flex-1 px-2.5 py-1 bg-[#1e1e1e] border border-[#3c3c3c] focus:border-[#007acc] rounded text-white text-[11px] placeholder-[#666666] focus:outline-none"
            />
            <button
              onClick={handleReplaceAll}
              disabled={!searchQuery || results.length === 0}
              className="px-2.5 py-1 bg-[#0e639c] hover:bg-[#1177bb] disabled:opacity-40 text-white rounded text-[10px] font-semibold cursor-pointer shadow-xs whitespace-nowrap"
            >
              Replace All
            </button>
          </div>
        )}
      </div>

      {/* Results List */}
      <div className="flex-1 overflow-y-auto p-2 space-y-2 custom-scrollbar">
        {searchQuery.trim() && (
          <div className="text-[10px] text-[#888888] px-1 font-mono">
            {results.length} result{results.length === 1 ? '' : 's'} across {new Set(results.map((r) => r.file.id)).size} files
          </div>
        )}

        {results.length === 0 && searchQuery.trim() ? (
          <div className="text-center py-8 text-[#666666] text-xs">
            No results found for "{searchQuery}"
          </div>
        ) : (
          results.map((res, idx) => (
            <div
              key={idx}
              onClick={() => onSelectFile(res.file.id)}
              className="p-2 bg-[#252526] hover:bg-[#2a2d2e] border border-[#2d2d2d] rounded cursor-pointer group transition-colors"
            >
              <div className="flex items-center justify-between text-[11px] font-mono">
                <span className="text-[#38bdf8] font-semibold">{res.file.name}</span>
                <span className="text-[#666666]">Line {res.lineNum}</span>
              </div>
              <div className="text-[#a0a0a0] font-mono text-[11px] truncate mt-1 group-hover:text-white">
                {res.text}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
