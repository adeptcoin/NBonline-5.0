import React, { useState, useMemo } from 'react';
import { X, Braces, Copy, Check, FilePlus } from 'lucide-react';
import { convertJsonToTypes } from '../lib/extensionFeatures';

interface JsonConverterModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialJson?: string;
  onInsertCode?: (code: string, language: string) => void;
}

export const JsonConverterModal: React.FC<JsonConverterModalProps> = ({
  isOpen,
  onClose,
  initialJson = '',
  onInsertCode,
}) => {
  const [jsonInput, setJsonInput] = useState(
    initialJson ||
      JSON.stringify(
        {
          id: 'user_101',
          name: 'Ada Lovelace',
          email: 'ada@computing.org',
          role: 'admin',
          active: true,
          profile: {
            bio: 'First computer programmer',
            skills: ['algorithms', 'math', 'engines'],
            reputation: 9800,
          },
          lastLogin: '2026-08-16T08:00:00Z',
        },
        null,
        2
      )
  );

  const [targetLang, setTargetLang] = useState<'typescript' | 'python_dataclass'>('typescript');
  const [rootName, setRootName] = useState('UserProfile');
  const [copied, setCopied] = useState(false);

  const conversion = useMemo(() => {
    return convertJsonToTypes(jsonInput, targetLang, rootName);
  }, [jsonInput, targetLang, rootName]);

  if (!isOpen) return null;

  const handleCopy = () => {
    if (conversion.result) {
      navigator.clipboard.writeText(conversion.result);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleInsert = () => {
    if (conversion.result && onInsertCode) {
      onInsertCode(conversion.result, targetLang === 'typescript' ? 'typescript' : 'python');
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
      <div className="bg-[#1e1e1e] border border-[#3c3c3c] rounded-lg shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 bg-[#252526] border-b border-[#2b2b2b]">
          <div className="flex items-center gap-2">
            <Braces className="w-5 h-5 text-[#38bdf8]" />
            <span className="font-semibold text-white text-sm">JSON to Type & Dataclass Converter</span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded hover:bg-[#333333] text-[#858585] hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Options Toolbar */}
        <div className="p-3 bg-[#202020] border-b border-[#2b2b2b] flex items-center justify-between flex-wrap gap-3 text-xs">
          <div className="flex items-center gap-3">
            <span className="text-[#858585]">Target Language:</span>
            <div className="flex items-center rounded bg-[#181818] p-0.5 border border-[#333333]">
              <button
                onClick={() => setTargetLang('typescript')}
                className={`px-3 py-1 rounded cursor-pointer transition-colors ${
                  targetLang === 'typescript'
                    ? 'bg-[#0e639c] text-white font-medium'
                    : 'text-[#858585] hover:text-white'
                }`}
              >
                TypeScript Interface
              </button>
              <button
                onClick={() => setTargetLang('python_dataclass')}
                className={`px-3 py-1 rounded cursor-pointer transition-colors ${
                  targetLang === 'python_dataclass'
                    ? 'bg-[#0e639c] text-white font-medium'
                    : 'text-[#858585] hover:text-white'
                }`}
              >
                Python @dataclass
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[#858585]">Root Model Name:</span>
            <input
              type="text"
              value={rootName}
              onChange={(e) => setRootName(e.target.value)}
              className="px-2.5 py-1 bg-[#181818] border border-[#3c3c3c] rounded text-white font-mono text-xs focus:border-[#007acc] focus:outline-none"
            />
          </div>
        </div>

        {/* Split Editor Panes */}
        <div className="flex-1 grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[#2b2b2b] overflow-hidden min-h-[350px]">
          {/* JSON Input Pane */}
          <div className="flex flex-col p-3 space-y-2 bg-[#181818]">
            <div className="flex items-center justify-between text-xs text-[#858585]">
              <span>JSON Input</span>
              <button
                onClick={() => {
                  try {
                    setJsonInput(JSON.stringify(JSON.parse(jsonInput), null, 2));
                  } catch {}
                }}
                className="text-[11px] text-[#38bdf8] hover:underline cursor-pointer"
              >
                Format JSON
              </button>
            </div>
            <textarea
              value={jsonInput}
              onChange={(e) => setJsonInput(e.target.value)}
              className="flex-1 w-full bg-[#141414] border border-[#2d2d2d] rounded p-2.5 text-white font-mono text-xs focus:border-[#007acc] focus:outline-none custom-scrollbar resize-none"
              placeholder="Paste raw JSON object here..."
            />
          </div>

          {/* Generated Code Output Pane */}
          <div className="flex flex-col p-3 space-y-2 bg-[#1b1b1b]">
            <div className="flex items-center justify-between text-xs text-[#858585]">
              <span>Generated {targetLang === 'typescript' ? 'TypeScript' : 'Python'} Code</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopy}
                  className="px-2 py-0.5 rounded bg-[#252526] hover:bg-[#333333] text-[#cccccc] hover:text-white text-[11px] flex items-center gap-1 cursor-pointer"
                >
                  {copied ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3" />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
                {onInsertCode && (
                  <button
                    onClick={handleInsert}
                    className="px-2.5 py-0.5 rounded bg-[#0e639c] hover:bg-[#1177bb] text-white text-[11px] font-medium flex items-center gap-1 cursor-pointer"
                  >
                    <FilePlus className="w-3 h-3" />
                    <span>Insert Code</span>
                  </button>
                )}
              </div>
            </div>

            {conversion.success ? (
              <pre className="flex-1 w-full bg-[#141414] border border-[#2d2d2d] rounded p-2.5 text-[#34d399] font-mono text-xs overflow-y-auto custom-scrollbar whitespace-pre-wrap select-text">
                {conversion.result}
              </pre>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center bg-[#141414] border border-red-900/40 rounded p-4 text-center text-red-400 text-xs">
                <p className="font-semibold mb-1">Invalid JSON Input</p>
                <p className="text-[11px] text-[#888888] font-mono">{conversion.error}</p>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-4 py-2.5 bg-[#252526] border-t border-[#2b2b2b] flex items-center justify-between text-xs text-[#858585]">
          <span>Converts nested objects, primitive types, optional fields, and arrays automatically</span>
          <button
            onClick={onClose}
            className="px-3 py-1 bg-[#333333] hover:bg-[#444444] text-white rounded cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
