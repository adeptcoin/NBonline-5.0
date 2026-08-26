import React, { useState } from 'react';
import { X, CheckSquare, Search, FileText, ArrowRight } from 'lucide-react';
import { TodoItem } from '../lib/extensionFeatures';

interface TodoTreeModalProps {
  isOpen: boolean;
  onClose: () => void;
  todos: TodoItem[];
  onSelectTodo: (fileId: string, line: number) => void;
}

export const TodoTreeModal: React.FC<TodoTreeModalProps> = ({
  isOpen,
  onClose,
  todos,
  onSelectTodo,
}) => {
  const [filterTag, setFilterTag] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  if (!isOpen) return null;

  const tags = ['ALL', 'TODO', 'FIXME', 'BUG', 'NOTE', 'HACK', 'OPTIMIZE'];

  const filteredTodos = todos.filter((item) => {
    const matchesTag = filterTag === 'ALL' || item.tag === filterTag;
    const matchesSearch =
      item.text.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.fileName.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTag && matchesSearch;
  });

  const getTagColor = (tag: string) => {
    switch (tag) {
      case 'BUG':
      case 'FIXME':
        return 'bg-red-500/20 text-red-400 border-red-500/40';
      case 'HACK':
        return 'bg-amber-500/20 text-amber-400 border-amber-500/40';
      case 'NOTE':
        return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40';
      case 'OPTIMIZE':
        return 'bg-purple-500/20 text-purple-400 border-purple-500/40';
      default:
        return 'bg-blue-500/20 text-blue-400 border-blue-500/40';
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
      <div className="bg-[#1e1e1e] border border-[#3c3c3c] rounded-lg shadow-2xl w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 bg-[#252526] border-b border-[#2b2b2b]">
          <div className="flex items-center gap-2">
            <CheckSquare className="w-5 h-5 text-[#38bdf8]" />
            <span className="font-semibold text-white text-sm">Todo Tree & Task Inspector</span>
            <span className="px-2 py-0.5 rounded-full bg-[#181818] text-[#888888] text-xs font-mono border border-[#333333]">
              {todos.length} total
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded hover:bg-[#333333] text-[#858585] hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search & Tag filters */}
        <div className="p-3 bg-[#202020] border-b border-[#2b2b2b] space-y-2">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-2.5 top-2.5 text-[#858585]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter tasks by text or filename..."
              className="w-full pl-8 pr-3 py-1.5 bg-[#181818] border border-[#3c3c3c] rounded text-white text-xs placeholder-[#666666] focus:border-[#007acc] focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto text-xs pb-0.5 custom-scrollbar">
            {tags.map((t) => (
              <button
                key={t}
                onClick={() => setFilterTag(t)}
                className={`px-2.5 py-1 rounded text-[11px] font-medium cursor-pointer transition-colors ${
                  filterTag === t
                    ? 'bg-[#0e639c] text-white font-semibold'
                    : 'bg-[#2a2a2a] text-[#888888] hover:text-white border border-[#3a3a3a]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Tasks List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2 custom-scrollbar">
          {filteredTodos.length === 0 ? (
            <div className="text-center py-12 text-[#666666] text-xs space-y-1">
              <CheckSquare className="w-8 h-8 mx-auto text-[#444444] mb-2" />
              <p>No actionable tasks found matching filters.</p>
              <p className="text-[11px] text-[#555555]">Add # TODO: or // FIXME: in your code to populate this inspector.</p>
            </div>
          ) : (
            filteredTodos.map((item) => (
              <div
                key={item.id}
                onClick={() => {
                  onSelectTodo(item.fileId, item.line);
                  onClose();
                }}
                className="p-3 bg-[#252526] hover:bg-[#2c2d30] border border-[#2d2d2d] hover:border-[#007acc] rounded cursor-pointer transition-all flex items-start justify-between gap-3 group"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] font-bold border uppercase tracking-wider ${getTagColor(
                        item.tag
                      )}`}
                    >
                      {item.tag}
                    </span>
                    <span className="text-xs font-medium text-white truncate">{item.text}</span>
                  </div>

                  <div className="flex items-center gap-2 text-[11px] text-[#858585]">
                    <span className="flex items-center gap-1">
                      <FileText className="w-3 h-3 text-[#38bdf8]" />
                      <span className="text-[#a0a0a0] font-mono">{item.fileName}</span>
                    </span>
                    <span>•</span>
                    <span className="font-mono text-[#38bdf8]">Line {item.line}</span>
                  </div>
                </div>

                <div className="shrink-0 flex items-center text-[#666666] group-hover:text-[#38bdf8] transition-colors">
                  <span className="text-[10px] mr-1 hidden group-hover:inline">Jump</span>
                  <ArrowRight className="w-4 h-4" />
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-2 bg-[#252526] border-t border-[#2b2b2b] flex items-center justify-between text-xs text-[#858585]">
          <span>Tip: Click any task to instantly jump to its line in Monaco</span>
          <button
            onClick={onClose}
            className="px-3 py-1 bg-[#333333] hover:bg-[#444444] text-white rounded text-xs cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
