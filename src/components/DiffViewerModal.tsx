import React from 'react';
import { DiffEditor } from '@monaco-editor/react';
import { GitCompare, X } from 'lucide-react';
import { FileItem } from '../types';

interface DiffViewerModalProps {
  file: FileItem | null;
  isOpen: boolean;
  onClose: () => void;
}

export const DiffViewerModal: React.FC<DiffViewerModalProps> = ({ file, isOpen, onClose }) => {
  if (!isOpen || !file) return null;

  // Generate simulated previous commit baseline for diffing
  const originalContent = file.content
    .split('\n')
    .filter((_, idx) => idx % 4 !== 0)
    .join('\n');

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 bg-black/70 backdrop-blur-xs z-50 flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-5xl h-[80vh] bg-[#1e1e1e] border border-[#333333] rounded-xl shadow-2xl overflow-hidden flex flex-col font-sans"
      >
        {/* Header */}
        <div className="bg-[#252526] border-b border-[#333333] px-4 py-2.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <GitCompare className="w-4 h-4 text-[#38bdf8]" />
            <span className="font-semibold text-white text-xs font-mono">
              Diff Inspector: {file.name} (HEAD vs Working Tree)
            </span>
          </div>

          <button
            onClick={onClose}
            className="p-1 text-[#858585] hover:text-white rounded hover:bg-[#333333] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Diff Editor */}
        <div className="flex-1 relative">
          <DiffEditor
            height="100%"
            language={file.language}
            original={originalContent}
            modified={file.content}
            theme="vs-dark"
            options={{
              readOnly: true,
              renderSideBySide: true,
              minimap: { enabled: false },
              fontSize: 12,
              fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
            }}
          />
        </div>

        {/* Footer */}
        <div className="bg-[#252526] border-t border-[#333333] px-4 py-1.5 flex items-center justify-between text-[11px] font-mono text-[#858585]">
          <span>Left: HEAD (Previous Commit)</span>
          <span>Right: Working Tree (Modified)</span>
        </div>
      </div>
    </div>
  );
};
