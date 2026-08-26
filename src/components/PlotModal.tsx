import React, { useState } from 'react';
import { BarChart3, ZoomIn, ZoomOut, Download, X } from 'lucide-react';
import { PlotData } from '../types';

interface PlotModalProps {
  plot: PlotData | null;
  onClose: () => void;
}

export const PlotModal: React.FC<PlotModalProps> = ({ plot, onClose }) => {
  const [zoom, setZoom] = useState(1);

  if (!plot) return null;

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = plot.src;
    link.download = `matplotlib_plot_${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl bg-[#1e1e1e] border border-[#333333] rounded-xl shadow-2xl overflow-hidden flex flex-col font-sans"
      >
        {/* Modal Header */}
        <div className="px-4 py-3 bg-[#252526] border-b border-[#333333] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-[#007acc]" />
            <span className="text-[#cccccc] text-[13px] font-semibold">
              {plot.title || 'Matplotlib Interactive Plot Window'}
            </span>
            <span className="text-[11px] text-[#858585] bg-[#333333] px-2 py-0.5 rounded ml-2 font-mono">
              {plot.timestamp}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setZoom((z) => Math.min(z + 0.25, 2.5))}
              title="Zoom In"
              className="p-1.5 text-[#cccccc] hover:bg-[#333333] rounded transition-colors cursor-pointer"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              onClick={() => setZoom(1)}
              title="Reset Zoom"
              className="p-1.5 text-[#cccccc] hover:bg-[#333333] rounded transition-colors text-[11px] font-mono cursor-pointer"
            >
              {Math.round(zoom * 100)}%
            </button>
            <button
              onClick={() => setZoom((z) => Math.max(z - 0.25, 0.5))}
              title="Zoom Out"
              className="p-1.5 text-[#cccccc] hover:bg-[#333333] rounded transition-colors cursor-pointer"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <div className="w-[1px] h-4 bg-[#333333] mx-1" />
            <button
              onClick={handleDownload}
              className="px-3 py-1 bg-[#0e639c] hover:bg-[#1177bb] text-white text-[12px] font-medium rounded flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Save PNG
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-[#858585] hover:text-white hover:bg-[#333333] rounded transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Modal Image Display */}
        <div className="p-6 bg-[#1e1e1e] flex items-center justify-center min-h-[380px] max-h-[75vh] overflow-auto custom-scrollbar">
          <img
            src={plot.src}
            alt="Matplotlib Plot Render"
            style={{ transform: `scale(${zoom})`, transformOrigin: 'center' }}
            className="max-w-full rounded shadow-lg transition-transform duration-200"
          />
        </div>

        {/* Footer info */}
        <div className="px-4 py-2 bg-[#181818] border-t border-[#333333] flex items-center justify-between text-[11px] text-[#858585] font-mono">
          <span>Renderer: Matplotlib WASM Backend • PNG 150 DPI</span>
          <span>Click Save PNG or close to return to code</span>
        </div>
      </div>
    </div>
  );
};
