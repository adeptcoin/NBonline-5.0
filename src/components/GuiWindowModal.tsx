/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useEffect, useRef } from 'react';
import { AppWindow, Maximize2, Minimize2, X, AlertCircle, AlertTriangle, Info, Layers } from 'lucide-react';
import { GuiWindow, GuiElement } from '../types';

interface GuiWindowModalProps {
  guiWindow: GuiWindow | null;
  onClose: () => void;
}

export const GuiWindowModal: React.FC<GuiWindowModalProps> = ({ guiWindow, onClose }) => {
  const [isMaximized, setIsMaximized] = useState(false);
  const [position, setPosition] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const isDraggingRef = useRef(false);
  const dragStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const [localValues, setLocalValues] = useState<Record<string, any>>({});

  useEffect(() => {
    if (guiWindow) {
      const initial: Record<string, any> = {};
      guiWindow.elements.forEach((el) => {
        if (el.value !== undefined) {
          initial[el.id] = el.value;
          (window as any)['__nbonline_el_val_' + el.id] = el.value;
        }
        if (el.checked !== undefined) {
          initial[el.id + '_checked'] = el.checked;
        }
        if (el.selectedIdx !== undefined) {
          initial[el.id + '_idx'] = el.selectedIdx;
        }
      });
      setLocalValues((prev) => ({ ...prev, ...initial }));
    }
  }, [guiWindow]);

  if (!guiWindow || !guiWindow.isOpen) return null;

  const handleButtonClick = (cmdId?: string) => {
    if (cmdId && (window as any)[cmdId]) {
      try {
        (window as any)[cmdId]();
      } catch (err) {
        console.error('Error invoking Tkinter Python callback:', err);
      }
    }
  };

  const handleInputChange = (elId: string, val: string) => {
    setLocalValues((prev) => ({ ...prev, [elId]: val }));
    (window as any)['__nbonline_el_val_' + elId] = val;
  };

  const handleCheckChange = (el: GuiElement, checked: boolean) => {
    setLocalValues((prev) => ({ ...prev, [el.id + '_checked']: checked }));
    (window as any)['__nbonline_el_val_' + el.id] = checked;
    if (el.cmdId && (window as any)[el.cmdId]) {
      try {
        (window as any)[el.cmdId]();
      } catch (err) {
        console.error('Error executing checkbutton command:', err);
      }
    }
  };

  const handleRadioChange = (el: GuiElement) => {
    setLocalValues((prev) => ({ ...prev, [el.id + '_checked']: true }));
    (window as any)['__nbonline_el_val_' + el.id] = el.value;
    if (el.cmdId && (window as any)[el.cmdId]) {
      try {
        (window as any)[el.cmdId]();
      } catch (err) {
        console.error('Error executing radiobutton command:', err);
      }
    }
  };

  const handleScaleChange = (el: GuiElement, val: number) => {
    setLocalValues((prev) => ({ ...prev, [el.id]: val }));
    (window as any)['__nbonline_el_val_' + el.id] = val;
    if (el.cmdId && (window as any)[el.cmdId]) {
      try {
        (window as any)[el.cmdId](val);
      } catch (err) {
        console.error('Error executing scale command:', err);
      }
    }
  };

  const handleListboxSelect = (el: GuiElement, idx: number) => {
    setLocalValues((prev) => ({ ...prev, [el.id + '_idx']: idx }));
    (window as any)['__nbonline_el_val_' + el.id] = idx;
  };

  const handleHeaderMouseDown = (e: React.MouseEvent) => {
    if (isMaximized) return;
    isDraggingRef.current = true;
    dragStartRef.current = {
      x: e.clientX - position.x,
      y: e.clientY - position.y,
    };

    const handleMouseMove = (moveEvt: MouseEvent) => {
      if (!isDraggingRef.current) return;
      setPosition({
        x: moveEvt.clientX - dragStartRef.current.x,
        y: moveEvt.clientY - dragStartRef.current.y,
      });
    };

    const handleMouseUp = () => {
      isDraggingRef.current = false;
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  };

  const width = guiWindow.geometry?.width || 480;
  const height = guiWindow.geometry?.height || 360;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          transform: isMaximized ? 'none' : `translate(${position.x}px, ${position.y}px)`,
          width: isMaximized ? '96vw' : `${width}px`,
          height: isMaximized ? '92vh' : 'auto',
          minWidth: '340px',
          minHeight: '220px',
          maxHeight: '85vh',
        }}
        className="bg-[#2b2d30] text-[#dfe1e5] border border-[#43454a] rounded-lg shadow-2xl overflow-hidden flex flex-col font-sans transition-all duration-150 select-none"
      >
        {/* Title Bar with OS controls */}
        <div
          onMouseDown={handleHeaderMouseDown}
          className="px-3 py-2 bg-[#1e1f22] border-b border-[#393b40] flex items-center justify-between cursor-move select-none"
        >
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-[#f87171] inline-block cursor-pointer hover:opacity-80" onClick={onClose} />
            <span
              className="w-3 h-3 rounded-full bg-[#fbbf24] inline-block cursor-pointer hover:opacity-80"
              onClick={() => setPosition({ x: 0, y: 0 })}
            />
            <span
              className="w-3 h-3 rounded-full bg-[#4ade80] inline-block cursor-pointer hover:opacity-80"
              onClick={() => setIsMaximized(!isMaximized)}
            />
            <span className="text-[#cccccc] text-[12px] font-semibold ml-2 font-mono flex items-center gap-1.5">
              <AppWindow className="w-4 h-4 text-[#38bdf8]" />
              {guiWindow.title || 'Python Tkinter GUI'}
            </span>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() => setIsMaximized(!isMaximized)}
              className="p-1 text-[#8c909f] hover:text-white rounded hover:bg-[#35373c] transition-colors cursor-pointer"
              title={isMaximized ? 'Restore' : 'Maximize'}
            >
              {isMaximized ? (
                <Minimize2 className="w-3.5 h-3.5" />
              ) : (
                <Maximize2 className="w-3.5 h-3.5" />
              )}
            </button>
            <button
              onClick={onClose}
              className="p-1 text-[#8c909f] hover:text-[#f87171] rounded hover:bg-[#35373c] transition-colors cursor-pointer"
              title="Close GUI"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Dialog / MessageBox Overlay if active */}
        {guiWindow.dialog && guiWindow.dialog.isOpen && (
          <div className="p-3 bg-[#1e293b] border-b border-[#334155] flex items-center justify-between text-[12px]">
            <div className="flex items-center gap-2">
              {guiWindow.dialog.type === 'error' ? (
                <AlertCircle className="w-5 h-5 text-[#f87171]" />
              ) : guiWindow.dialog.type === 'warning' ? (
                <AlertTriangle className="w-5 h-5 text-[#fbbf24]" />
              ) : (
                <Info className="w-5 h-5 text-[#38bdf8]" />
              )}
              <div>
                <div className="font-bold text-white">{guiWindow.dialog.title}</div>
                <div className="text-[#94a3b8]">{guiWindow.dialog.message}</div>
              </div>
            </div>
            <button
              onClick={() => {
                if (guiWindow.dialog) guiWindow.dialog.isOpen = false;
                onClose();
              }}
              className="px-3 py-1 bg-[#0284c7] hover:bg-[#0369a1] text-white text-[11px] font-bold rounded cursor-pointer"
            >
              OK
            </button>
          </div>
        )}

        {/* Main GUI Body Container */}
        <div className="p-4 flex-1 overflow-y-auto bg-[#1e1f22] text-[#dfe1e5] space-y-3 custom-scrollbar">
          {guiWindow.elements.length === 0 ? (
            <div className="text-center py-8 text-[#6c707e] text-xs">
              <Layers className="w-8 h-8 mb-2 mx-auto text-[#4e515d]" />
              Empty GUI window created by <code className="text-[#38bdf8]">root = tk.Tk()</code>.<br />
              Add widgets using <code className="text-[#4edea3]">tk.Label(root, ...)</code>, <code className="text-[#4edea3]">tk.Button(...)</code>, or <code className="text-[#4edea3]">tk.Canvas(...)</code>!
            </div>
          ) : (
            guiWindow.elements.map((el) => {
              const customStyle: React.CSSProperties = {};
              if (el.bg) customStyle.backgroundColor = el.bg;
              if (el.fg) customStyle.color = el.fg;
              if (el.font) customStyle.font = el.font;

              if (el.type === 'label' || el.type === 'message') {
                return (
                  <div
                    key={el.id}
                    style={customStyle}
                    className="text-[13px] text-[#e2e8f0] leading-snug py-0.5"
                  >
                    {el.text}
                  </div>
                );
              }

              if (el.type === 'button') {
                return (
                  <button
                    key={el.id}
                    onClick={() => handleButtonClick(el.cmdId)}
                    style={customStyle}
                    className="px-3 py-1.5 bg-[#35373c] hover:bg-[#43454a] active:bg-[#2b2d30] text-white text-[12px] font-medium border border-[#4e515d] rounded shadow-xs cursor-pointer transition-colors"
                  >
                    {el.text || 'Button'}
                  </button>
                );
              }

              if (el.type === 'entry') {
                return (
                  <input
                    key={el.id}
                    type="text"
                    value={localValues[el.id] ?? el.value ?? ''}
                    onChange={(e) => handleInputChange(el.id, e.target.value)}
                    style={customStyle}
                    placeholder="Enter text..."
                    className="w-full px-2.5 py-1.5 bg-[#141517] border border-[#4e515d] focus:border-[#38bdf8] rounded text-[12px] text-white focus:outline-none transition-colors"
                  />
                );
              }

              if (el.type === 'text') {
                return (
                  <textarea
                    key={el.id}
                    value={localValues[el.id] ?? el.value ?? ''}
                    onChange={(e) => handleInputChange(el.id, e.target.value)}
                    rows={4}
                    style={customStyle}
                    placeholder="Enter multi-line text..."
                    className="w-full p-2 bg-[#141517] border border-[#4e515d] focus:border-[#38bdf8] rounded text-[12px] text-white font-mono focus:outline-none custom-scrollbar"
                  />
                );
              }

              if (el.type === 'checkbox') {
                const isChecked = localValues[el.id + '_checked'] ?? el.checked ?? false;
                return (
                  <label key={el.id} className="flex items-center gap-2 cursor-pointer text-[12px] text-[#e2e8f0]">
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={(e) => handleCheckChange(el, e.target.checked)}
                      className="w-4 h-4 rounded border-[#4e515d] text-[#0284c7] focus:ring-0 cursor-pointer"
                    />
                    <span>{el.text}</span>
                  </label>
                );
              }

              if (el.type === 'radio') {
                const isChecked = localValues[el.id + '_checked'] ?? el.checked ?? false;
                return (
                  <label key={el.id} className="flex items-center gap-2 cursor-pointer text-[12px] text-[#e2e8f0]">
                    <input
                      type="radio"
                      checked={isChecked}
                      onChange={() => handleRadioChange(el)}
                      className="w-4 h-4 text-[#0284c7] border-[#4e515d] focus:ring-0 cursor-pointer"
                    />
                    <span>{el.text}</span>
                  </label>
                );
              }

              if (el.type === 'scale') {
                const min = el.from ?? 0;
                const max = el.to ?? 100;
                const currVal = localValues[el.id] ?? el.value ?? min;
                return (
                  <div key={el.id} className="space-y-1">
                    <div className="flex justify-between text-[11px] text-[#94a3b8]">
                      <span>{el.text || 'Slider'}</span>
                      <span className="font-mono text-[#38bdf8]">{currVal}</span>
                    </div>
                    <input
                      type="range"
                      min={min}
                      max={max}
                      value={currVal}
                      onChange={(e) => handleScaleChange(el, parseFloat(e.target.value))}
                      className="w-full accent-[#0284c7] cursor-pointer"
                    />
                  </div>
                );
              }

              if (el.type === 'listbox') {
                const items = el.options || [];
                const selIdx = localValues[el.id + '_idx'] ?? el.selectedIdx ?? 0;
                return (
                  <div key={el.id} className="border border-[#4e515d] rounded bg-[#141517] p-1 max-h-32 overflow-y-auto custom-scrollbar">
                    {items.map((item, idx) => (
                      <div
                        key={idx}
                        onClick={() => handleListboxSelect(el, idx)}
                        className={`px-2 py-1 text-[12px] rounded cursor-pointer transition-colors ${
                          selIdx === idx ? 'bg-[#0284c7] text-white font-medium' : 'text-[#cbd5e1] hover:bg-[#2b2d30]'
                        }`}
                      >
                        {item}
                      </div>
                    ))}
                  </div>
                );
              }

              if (el.type === 'canvas') {
                const cvWidth = el.width || 300;
                const cvHeight = el.height || 200;
                const items = el.canvasItems || [];
                return (
                  <div
                    key={el.id}
                    className="border border-[#4e515d] rounded overflow-hidden relative shadow-inner my-1"
                    style={{ width: `${cvWidth}px`, height: `${cvHeight}px`, backgroundColor: el.bg || '#ffffff' }}
                  >
                    <svg width={cvWidth} height={cvHeight} className="absolute inset-0 w-full h-full">
                      {items.map((item) => {
                        if (item.type === 'line' && item.coords.length >= 4) {
                          return (
                            <line
                              key={item.id}
                              x1={item.coords[0]}
                              y1={item.coords[1]}
                              x2={item.coords[2]}
                              y2={item.coords[3]}
                              stroke={item.fill || '#000000'}
                              strokeWidth={item.width || 1}
                            />
                          );
                        }
                        if (item.type === 'rectangle' && item.coords.length >= 4) {
                          const x = Math.min(item.coords[0], item.coords[2]);
                          const y = Math.min(item.coords[1], item.coords[3]);
                          const w = Math.abs(item.coords[2] - item.coords[0]);
                          const h = Math.abs(item.coords[3] - item.coords[1]);
                          return (
                            <rect
                              key={item.id}
                              x={x}
                              y={y}
                              width={w}
                              height={h}
                              fill={item.fill || 'transparent'}
                              stroke={item.outline || '#000000'}
                              strokeWidth={item.width || 1}
                            />
                          );
                        }
                        if (item.type === 'oval' && item.coords.length >= 4) {
                          const cx = (item.coords[0] + item.coords[2]) / 2;
                          const cy = (item.coords[1] + item.coords[3]) / 2;
                          const rx = Math.abs(item.coords[2] - item.coords[0]) / 2;
                          const ry = Math.abs(item.coords[3] - item.coords[1]) / 2;
                          return (
                            <ellipse
                              key={item.id}
                              cx={cx}
                              cy={cy}
                              rx={rx}
                              ry={ry}
                              fill={item.fill || 'transparent'}
                              stroke={item.outline || '#000000'}
                              strokeWidth={item.width || 1}
                            />
                          );
                        }
                        if (item.type === 'text' && item.coords.length >= 2) {
                          return (
                            <text
                              key={item.id}
                              x={item.coords[0]}
                              y={item.coords[1]}
                              fill={item.fill || '#000000'}
                              fontSize="12"
                              fontFamily="sans-serif"
                            >
                              {item.text}
                            </text>
                          );
                        }
                        return null;
                      })}
                    </svg>
                  </div>
                );
              }

              if (el.type === 'spinbox') {
                const val = localValues[el.id] ?? el.from ?? 0;
                return (
                  <div key={el.id} className="flex items-center gap-2">
                    <input
                      type="number"
                      min={el.from}
                      max={el.to}
                      value={val}
                      onChange={(e) => handleInputChange(el.id, e.target.value)}
                      className="w-24 px-2 py-1 bg-[#141517] border border-[#4e515d] rounded text-white text-[12px]"
                    />
                  </div>
                );
              }

              return (
                <div key={el.id} className="text-xs text-[#94a3b8] py-0.5">
                  {el.text || `[Tkinter Widget: ${el.type}]`}
                </div>
              );
            })
          )}
        </div>

        {/* Window Footer / Status */}
        <div className="px-3 py-1.5 bg-[#1e1f22] border-t border-[#393b40] text-[11px] text-[#8c909f] flex items-center justify-between font-mono">
          <span className="flex items-center gap-1 text-[#38bdf8]">
            <span className="w-2 h-2 rounded-full bg-[#38bdf8] animate-pulse" />
            Tkinter WASM Bridge Active
          </span>
          <span>{guiWindow.elements.length} Widgets Rendered</span>
        </div>
      </div>
    </div>
  );
};
