import React, { useState, useMemo } from 'react';
import { X, Binary, Play, Copy, Check, Sparkles } from 'lucide-react';
import { executeRegexTest } from '../lib/extensionFeatures';

interface RegexTesterModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialPattern?: string;
}

const REGEX_PRESETS = [
  { name: 'Email Address', pattern: '^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$', flags: 'gm', sample: 'user@example.com\ninvalid.email\nadmin@sub.domain.org' },
  { name: 'URL / Web Address', pattern: 'https?:\\/\\/(?:www\\.)?[-a-zA-Z0-9@:%._\\+~#=]{1,256}\\.[a-zA-Z0-9()]{1,6}\\b(?:[-a-zA-Z0-9()@:%_\\+.~#?&\\/=]*)', flags: 'gi', sample: 'Visit https://github.com or http://localhost:3000/api for details.' },
  { name: 'IPv4 Address', pattern: '\\b(?:\\d{1,3}\\.){3}\\d{1,3}\\b', flags: 'g', sample: 'Server IP: 192.168.1.1, Gateway: 10.0.0.254, Invalid: 999.999.1' },
  { name: 'Hex Color Codes', pattern: '#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})\\b', flags: 'gi', sample: 'Colors: #ffffff, #007acc, #f00, #gg1234' },
  { name: 'Date (YYYY-MM-DD)', pattern: '\\b(\\d{4})-(0[1-9]|1[0-2])-(0[1-9]|[12]\\d|3[01])\\b', flags: 'g', sample: 'Release date: 2026-08-16, previous: 2025-12-31' },
  { name: 'Python Identifier', pattern: '^[a-zA-Z_][a-zA-Z0-9_]*$', flags: 'gm', sample: 'valid_name\n_privateVar\n2invalid\nClass123' },
];

export const RegexTesterModal: React.FC<RegexTesterModalProps> = ({
  isOpen,
  onClose,
  initialPattern = '',
}) => {
  const [pattern, setPattern] = useState(initialPattern || '\\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Z|a-z]{2,}\\b');
  const [flags, setFlags] = useState({
    g: true,
    i: true,
    m: true,
    s: false,
    u: false,
  });
  const [testString, setTestString] = useState(
    'Contact support at help@nbonline.dev or admin@example.com for inquiries.\nInvalid email: user@domain'
  );
  const [replacement, setReplacement] = useState('[$&]');
  const [copied, setCopied] = useState(false);

  const flagString = useMemo(() => {
    return Object.entries(flags)
      .filter(([, active]) => active)
      .map(([k]) => k)
      .join('');
  }, [flags]);

  const testResult = useMemo(() => {
    return executeRegexTest(pattern, flagString, testString, replacement);
  }, [pattern, flagString, testString, replacement]);

  if (!isOpen) return null;

  const toggleFlag = (flag: keyof typeof flags) => {
    setFlags((prev) => ({ ...prev, [flag]: !prev[flag] }));
  };

  const handleCopyPattern = () => {
    navigator.clipboard.writeText(`/${pattern}/${flagString}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
      <div className="bg-[#1e1e1e] border border-[#3c3c3c] rounded-lg shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 bg-[#252526] border-b border-[#2b2b2b]">
          <div className="flex items-center gap-2">
            <Binary className="w-5 h-5 text-[#38bdf8]" />
            <span className="font-semibold text-white text-sm">Regex Previewer & Interactive Evaluator</span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded hover:bg-[#333333] text-[#858585] hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
          {/* Preset Chips */}
          <div className="space-y-1.5">
            <div className="text-[11px] font-semibold text-[#858585] uppercase tracking-wider flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-[#38bdf8]" />
              <span>Common Presets</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {REGEX_PRESETS.map((p) => (
                <button
                  key={p.name}
                  onClick={() => {
                    setPattern(p.pattern);
                    setTestString(p.sample);
                  }}
                  className="px-2.5 py-1 bg-[#252526] hover:bg-[#2e3135] text-[#cccccc] hover:text-white rounded border border-[#383838] text-xs cursor-pointer transition-colors"
                >
                  {p.name}
                </button>
              ))}
            </div>
          </div>

          {/* Regular Expression Input */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label className="font-semibold text-white">Regular Expression Pattern</label>
              <div className="flex items-center gap-2">
                <span className="text-[#858585] text-[11px]">Flags:</span>
                {(['g', 'i', 'm', 's', 'u'] as (keyof typeof flags)[]).map((f) => (
                  <button
                    key={f}
                    onClick={() => toggleFlag(f)}
                    className={`px-1.5 py-0.5 rounded font-mono text-xs cursor-pointer transition-colors ${
                      flags[f]
                        ? 'bg-[#0e639c] text-white font-bold'
                        : 'bg-[#2a2a2a] text-[#777777] hover:text-white'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center bg-[#181818] border border-[#3c3c3c] rounded px-3 py-2 font-mono text-xs text-white">
              <span className="text-[#858585] mr-1 select-none">/</span>
              <input
                type="text"
                value={pattern}
                onChange={(e) => setPattern(e.target.value)}
                placeholder="Enter regex pattern (e.g. \b[A-Z0-9]+\b)"
                className="flex-1 bg-transparent border-none outline-none text-[#38bdf8] font-mono text-xs"
              />
              <span className="text-[#858585] ml-1 select-none">/{flagString}</span>
              <button
                onClick={handleCopyPattern}
                className="ml-3 px-2 py-0.5 rounded bg-[#252526] hover:bg-[#333333] text-[#a0a0a0] hover:text-white text-[11px] flex items-center gap-1 cursor-pointer"
                title="Copy RegExp literal"
              >
                {copied ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            {!testResult.isValid && (
              <div className="text-red-400 text-xs font-mono bg-red-950/40 p-2 rounded border border-red-800/50">
                ⚠️ Syntax Error: {testResult.error}
              </div>
            )}
          </div>

          {/* Test String */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label className="font-semibold text-white">Test String</label>
              <span className="text-xs text-[#38bdf8] font-mono">
                {testResult.matchCount} {testResult.matchCount === 1 ? 'match' : 'matches'} found
              </span>
            </div>
            <textarea
              value={testString}
              onChange={(e) => setTestString(e.target.value)}
              rows={4}
              placeholder="Paste your test text here..."
              className="w-full p-2.5 bg-[#181818] border border-[#3c3c3c] rounded text-white text-xs font-mono focus:border-[#007acc] focus:outline-none custom-scrollbar"
            />
          </div>

          {/* Replacement Tester */}
          <div className="space-y-1.5">
            <label className="font-semibold text-white text-xs">Substitution / Replacement</label>
            <input
              type="text"
              value={replacement}
              onChange={(e) => setReplacement(e.target.value)}
              placeholder="Replacement pattern (e.g. [$1], $&, redacted)"
              className="w-full px-3 py-1.5 bg-[#181818] border border-[#3c3c3c] rounded text-white text-xs font-mono focus:border-[#007acc] focus:outline-none"
            />
            {testResult.replacedText !== undefined && (
              <div className="p-2 bg-[#181818] rounded border border-[#2d2d2d] text-xs font-mono text-[#34d399] whitespace-pre-wrap max-h-24 overflow-y-auto custom-scrollbar">
                {testResult.replacedText}
              </div>
            )}
          </div>

          {/* Match Details */}
          <div className="space-y-1.5">
            <label className="font-semibold text-white text-xs">Matches & Capture Groups</label>
            <div className="bg-[#181818] border border-[#2d2d2d] rounded max-h-40 overflow-y-auto custom-scrollbar text-xs font-mono p-2 space-y-1.5">
              {testResult.matches.length === 0 ? (
                <div className="text-[#666666] py-2 text-center">No matches for current pattern.</div>
              ) : (
                testResult.matches.map((m, idx) => (
                  <div key={idx} className="p-1.5 bg-[#252526] rounded border border-[#333333] flex items-start gap-3">
                    <span className="text-[#38bdf8] font-bold shrink-0">#{idx + 1}</span>
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="text-white">
                        <span className="text-[#888888]">Full Match:</span>{' '}
                        <span className="bg-[#0e639c]/40 text-[#93c5fd] px-1 rounded font-bold">
                          {m.match}
                        </span>{' '}
                        <span className="text-[#666666] text-[10px]">(Index: {m.index})</span>
                      </div>
                      {m.groups.length > 0 && (
                        <div className="text-[#a0a0a0] text-[11px]">
                          Groups:{' '}
                          {m.groups.map((g, gi) => (
                            <span key={gi} className="mr-2 text-[#fbbf24]">
                              ${gi + 1}: "{g}"
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-4 py-2.5 bg-[#252526] border-t border-[#2b2b2b] flex items-center justify-between text-xs">
          <span className="text-[#858585]">Javascript RegExp compliant engine</span>
          <button
            onClick={onClose}
            className="px-3 py-1 bg-[#333333] hover:bg-[#444444] text-white rounded cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
