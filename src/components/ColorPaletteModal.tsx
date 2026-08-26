import React, { useState } from 'react';
import { X, Palette, Copy, Check, Plus, Trash2 } from 'lucide-react';

interface ColorPaletteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onInsertColor?: (colorCode: string) => void;
}

const DEFAULT_PALETTES = [
  {
    name: 'Modern Tailwind Neutral',
    colors: ['#0f172a', '#1e293b', '#334155', '#475569', '#64748b', '#94a3b8', '#cbd5e1', '#f8fafc'],
  },
  {
    name: 'Cyberpunk Neon',
    colors: ['#0d0e15', '#ff0055', '#00f0ff', '#ffe600', '#ff00ea', '#7000ff', '#00ff66', '#ffffff'],
  },
  {
    name: 'Dracula Pro Palette',
    colors: ['#282a36', '#44475a', '#f8f8f2', '#6272a4', '#8be9fd', '#50fa7b', '#ffb86c', '#ff79c6', '#bd93f9'],
  },
  {
    name: 'Material Theme Accents',
    colors: ['#f43f5e', '#ec4899', '#d946ef', '#a855f7', '#6366f1', '#3b82f6', '#06b6d4', '#10b981', '#f59e0b'],
  },
];

export const ColorPaletteModal: React.FC<ColorPaletteModalProps> = ({
  isOpen,
  onClose,
  onInsertColor,
}) => {
  const [activeColor, setActiveColor] = useState('#38bdf8');
  const [customColors, setCustomColors] = useState<string[]>(['#38bdf8', '#818cf8', '#c084fc', '#f472b6']);
  const [copied, setCopied] = useState<string | null>(null);

  if (!isOpen) return null;

  const hexToRgb = (hex: string) => {
    let c = hex.substring(1);
    if (c.length === 3) c = c.split('').map((x) => x + x).join('');
    const num = parseInt(c, 16);
    return {
      r: (num >> 16) & 255,
      g: (num >> 8) & 255,
      b: num & 255,
    };
  };

  const rgb = hexToRgb(activeColor.startsWith('#') ? activeColor : '#38bdf8');
  const rgbString = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
  const rgbaString = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.85)`;

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(text);
    setTimeout(() => setCopied(null), 1800);
  };

  const handleAddColor = () => {
    if (!customColors.includes(activeColor)) {
      setCustomColors([...customColors, activeColor]);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
      <div className="bg-[#1e1e1e] border border-[#3c3c3c] rounded-lg shadow-2xl w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 bg-[#252526] border-b border-[#2b2b2b]">
          <div className="flex items-center gap-2">
            <Palette className="w-5 h-5 text-[#38bdf8]" />
            <span className="font-semibold text-white text-sm">CSS Color Picker & Palette Generator</span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded hover:bg-[#333333] text-[#858585] hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
          {/* Active Picker Display */}
          <div className="p-4 bg-[#252526] border border-[#333333] rounded-lg flex flex-col sm:flex-row items-center gap-4">
            <div
              className="w-24 h-24 rounded-lg shadow-inner border border-white/20 shrink-0 transition-colors"
              style={{ backgroundColor: activeColor }}
            />
            <div className="flex-1 w-full space-y-2 text-xs">
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={activeColor.startsWith('#') ? activeColor : '#38bdf8'}
                  onChange={(e) => setActiveColor(e.target.value)}
                  className="w-8 h-8 rounded border-none cursor-pointer bg-transparent"
                />
                <input
                  type="text"
                  value={activeColor}
                  onChange={(e) => setActiveColor(e.target.value)}
                  className="px-3 py-1.5 bg-[#181818] border border-[#3c3c3c] rounded text-white font-mono text-xs focus:border-[#007acc] focus:outline-none"
                />
                <button
                  onClick={handleAddColor}
                  className="px-2.5 py-1.5 bg-[#0e639c] hover:bg-[#1177bb] text-white rounded flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Save</span>
                </button>
              </div>

              {/* Format conversions */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 font-mono text-[11px]">
                <div
                  onClick={() => handleCopy(activeColor)}
                  className="p-1.5 bg-[#181818] hover:bg-[#202020] border border-[#2d2d2d] rounded flex items-center justify-between cursor-pointer group"
                >
                  <span className="text-white">{activeColor}</span>
                  {copied === activeColor ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3 text-[#666666] group-hover:text-white" />}
                </div>
                <div
                  onClick={() => handleCopy(rgbString)}
                  className="p-1.5 bg-[#181818] hover:bg-[#202020] border border-[#2d2d2d] rounded flex items-center justify-between cursor-pointer group"
                >
                  <span className="text-white truncate">{rgbString}</span>
                  {copied === rgbString ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3 text-[#666666] group-hover:text-white" />}
                </div>
                <div
                  onClick={() => handleCopy(rgbaString)}
                  className="p-1.5 bg-[#181818] hover:bg-[#202020] border border-[#2d2d2d] rounded flex items-center justify-between cursor-pointer group"
                >
                  <span className="text-white truncate">{rgbaString}</span>
                  {copied === rgbaString ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3 text-[#666666] group-hover:text-white" />}
                </div>
              </div>
            </div>
          </div>

          {/* Preset Palettes */}
          <div className="space-y-3">
            <span className="text-xs font-semibold text-white">Curated Themes & Palettes</span>
            {DEFAULT_PALETTES.map((pal) => (
              <div key={pal.name} className="p-2.5 bg-[#252526] rounded border border-[#2d2d2d] space-y-1.5">
                <div className="text-[11px] text-[#888888] font-medium">{pal.name}</div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {pal.colors.map((c) => (
                    <button
                      key={c}
                      onClick={() => setActiveColor(c)}
                      className="w-7 h-7 rounded border border-black/30 hover:scale-110 transition-transform cursor-pointer shadow-xs"
                      style={{ backgroundColor: c }}
                      title={c}
                    />
                  ))}
                </div>
              </div>
            ))}

            {/* Custom Saved Swatches */}
            {customColors.length > 0 && (
              <div className="p-2.5 bg-[#252526] rounded border border-[#2d2d2d] space-y-1.5">
                <div className="flex items-center justify-between text-[11px] text-[#888888]">
                  <span>Your Saved Palette</span>
                  <button
                    onClick={() => setCustomColors([])}
                    className="text-[#ef4444] hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Clear</span>
                  </button>
                </div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {customColors.map((c, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveColor(c)}
                      className="w-7 h-7 rounded border border-black/30 hover:scale-110 transition-transform cursor-pointer shadow-xs"
                      style={{ backgroundColor: c }}
                      title={c}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-4 py-2.5 bg-[#252526] border-t border-[#2b2b2b] flex items-center justify-between text-xs">
          <span className="text-[#858585]">Click any swatch to inspect or copy formatted color code</span>
          <div className="flex items-center gap-2">
            {onInsertColor && (
              <button
                onClick={() => {
                  onInsertColor(activeColor);
                  onClose();
                }}
                className="px-3 py-1 bg-[#0e639c] hover:bg-[#1177bb] text-white rounded cursor-pointer font-medium"
              >
                Insert Color into Code
              </button>
            )}
            <button
              onClick={onClose}
              className="px-3 py-1 bg-[#333333] hover:bg-[#444444] text-white rounded cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
