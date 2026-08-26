import React, { useState, useEffect } from 'react';
import { FileEdit, BookOpen, PlusCircle } from 'lucide-react';

interface ScratchpadPanelProps {
  onInsertSnippetToEditor?: (snippetText: string) => void;
}

export const ScratchpadPanel: React.FC<ScratchpadPanelProps> = ({ onInsertSnippetToEditor }) => {
  const [scratchText, setScratchText] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('nbonline_scratchpad_v4') || '# Developer Scratchpad & Quick Notes\n- Task 1: Test Tkinter canvas shapes\n- Task 2: Query SQLite database\n- Task 3: Check responsive split editor\n';
    }
    return '';
  });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('nbonline_scratchpad_v4', scratchText);
    }
  }, [scratchText]);

  const snippets = [
    {
      title: 'Tkinter GUI Window Template',
      lang: 'Python',
      code: `import tkinter as tk\n\nroot = tk.Tk("My Awesome App")\ntk.Label(root, text="Welcome to Python Tkinter!").pack()\nentry = tk.Entry(root)\nentry.pack()\n\ndef on_click():\n    print(f"User entered: {entry.get()}")\n\ntk.Button(root, text="Click Me", command=on_click).pack()\nroot.mainloop()\n`,
    },
    {
      title: 'Tkinter Canvas Drawing',
      lang: 'Python',
      code: `import tkinter as tk\n\nroot = tk.Tk("Canvas Drawing")\ncv = tk.Canvas(root, width=320, height=240, bg="#1e293b")\ncv.pack()\n\ncv.create_rectangle(20, 20, 140, 100, fill="#38bdf8", outline="#0284c7", width=2)\ncv.create_oval(160, 20, 280, 100, fill="#4edea3", outline="#10b981", width=2)\ncv.create_line(20, 140, 300, 140, fill="#f87171", width=3)\ncv.create_text(160, 180, text="Hello WASM Canvas!", fill="#ffffff")\n\nroot.mainloop()\n`,
    },
    {
      title: 'Matplotlib 3D Wave Plot',
      lang: 'Python',
      code: `import matplotlib.pyplot as plt\nimport numpy as np\n\nx = np.linspace(0, 10, 100)\ny = np.sin(x) * np.exp(-0.1 * x)\n\nplt.figure(figsize=(8, 4.5))\nplt.plot(x, y, color="#007acc", linewidth=2.5, label="Damped Wave")\nplt.title("Damped Sine Oscillation")\nplt.xlabel("Time (s)")\nplt.ylabel("Amplitude")\nplt.grid(True, linestyle="--", alpha=0.5)\nplt.legend()\nplt.show()\n`,
    },
    {
      title: 'SQLite Table Query',
      lang: 'SQL',
      code: `SELECT u.name, p.title, p.language, p.stars\nFROM users u\nJOIN projects p ON u.id = p.user_id\nWHERE p.stars > 500\nORDER BY p.stars DESC;\n`,
    },
  ];

  return (
    <div className="flex-1 flex flex-col h-full bg-[#1e1e1e] text-[#cccccc] font-sans text-xs select-none overflow-hidden">
      {/* Header */}
      <div className="p-3 bg-[#252526] border-b border-[#2b2b2b] flex items-center justify-between">
        <div className="flex items-center gap-1.5 font-semibold text-white">
          <FileEdit className="w-4 h-4 text-[#34d399]" />
          <span>Scratchpad & Snippets</span>
        </div>
        <span className="text-[10px] text-[#858585] font-mono">Auto-saved</span>
      </div>

      {/* Scratchpad Textarea */}
      <div className="p-3 bg-[#181818] border-b border-[#2b2b2b]">
        <label className="text-[10px] uppercase font-bold text-[#888888] block mb-1">Persistent Scratchpad</label>
        <textarea
          rows={6}
          value={scratchText}
          onChange={(e) => setScratchText(e.target.value)}
          placeholder="Jot down temporary notes, test code, or drafting thoughts..."
          className="w-full p-2 bg-[#1e1e1e] border border-[#3c3c3c] focus:border-[#007acc] rounded text-white text-[11px] font-mono focus:outline-none resize-none custom-scrollbar"
        />
      </div>

      {/* Snippet Template Library */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2 custom-scrollbar">
        <div className="font-semibold text-white text-[11px] flex items-center gap-1">
          <BookOpen className="w-3.5 h-3.5 text-[#38bdf8]" />
          Code Template Library
        </div>

        {snippets.map((snip, idx) => (
          <div key={idx} className="p-2.5 bg-[#252526] hover:bg-[#2a2d2e] border border-[#2d2d2d] rounded space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-medium text-white text-[11px]">{snip.title}</span>
              <span className="text-[9px] px-1.5 py-0.2 bg-[#0284c7]/20 text-[#38bdf8] rounded font-mono">
                {snip.lang}
              </span>
            </div>
            <pre className="p-2 bg-[#181818] rounded text-[10px] font-mono text-[#a0a0a0] overflow-x-auto custom-scrollbar max-h-20">
              {snip.code}
            </pre>
            {onInsertSnippetToEditor && (
              <button
                onClick={() => onInsertSnippetToEditor(snip.code)}
                className="w-full py-1 bg-[#0e639c] hover:bg-[#1177bb] text-white rounded text-[10px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                <PlusCircle className="w-3 h-3" />
                Insert into Editor
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
