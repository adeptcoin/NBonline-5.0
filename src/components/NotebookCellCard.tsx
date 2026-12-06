import React, { useMemo } from 'react';
import CodeMirror, { Extension } from '@uiw/react-codemirror';
import { oneDark } from '@codemirror/theme-one-dark';
import { python } from '@codemirror/lang-python';
import { markdown } from '@codemirror/lang-markdown';
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { tags } from '@lezer/highlight';
import { EditorView, keymap } from '@codemirror/view';
import { Prec } from '@codemirror/state';
import { motion } from 'motion/react';
import {
  Play,
  Trash2,
  ChevronUp,
  ChevronDown,
  Copy,
  Sparkles,
  Wand2,
  Eye,
  EyeOff,
  HelpCircle,
  CornerDownLeft,
  Cpu,
  Hash,
  Clock,
  GripVertical,
  Code,
  FileText,
  Maximize2,
} from 'lucide-react';
import { NotebookCell } from '../types';
import { NotebookCustomSettings } from './NotebookSettingsModal';
import { MarkdownRenderer } from './MarkdownRenderer';
import { AnsiRenderer } from '../lib/ansiParser';

// CodeMirror syntax highlight extension for Markdown headings (# Heading in Blue)
const markdownHighlightStyle = HighlightStyle.define([
  { tag: tags.heading1, color: '#60a5fa', fontWeight: 'bold', fontSize: '1.25em' },
  { tag: tags.heading2, color: '#93c5fd', fontWeight: 'bold', fontSize: '1.15em' },
  { tag: tags.heading3, color: '#bfdbfe', fontWeight: 'bold' },
]);

export interface ActiveInputPromptState {
  cellId: string;
  promptText: string;
  resolve: (val: string) => void;
}

interface NotebookCellCardProps {
  cell: NotebookCell;
  index: number;
  totalCells: number;
  isActive: boolean;
  isZenMode?: boolean;
  notebookSettings: NotebookCustomSettings;
  activeInputPrompt: ActiveInputPromptState | null;
  inputInputValue: string;
  setInputInputValue: (val: string) => void;
  onInputSubmit: () => void;
  onSetActiveCellId: (id: string | null) => void;
  onContentChange: (id: string, newContent: string) => void;
  onRunCell: (id: string) => void;
  onRunCellAndAdvance?: (id: string) => void;
  onRunCellAndInsertBelow?: (id: string) => void;
  onFormatCell: (id: string) => void;
  onToggleCollapseCode: (id: string) => void;
  onToggleCollapseOutput: (id: string) => void;
  onMoveCell: (id: string, direction: 'up' | 'down') => void;
  onDuplicateCell: (id: string) => void;
  onDeleteCell: (id: string) => void;
  onClearOutput: (id: string) => void;
  onOpenAiAssistant: (cell: NotebookCell) => void;
  onOpenPlotModal: (url: string) => void;
  onContextMenu?: (cellId: string, cellType: 'code' | 'markdown', x: number, y: number) => void;
}

export const NotebookCellCard: React.FC<NotebookCellCardProps> = React.memo(
  ({
    cell,
    index,
    totalCells,
    isActive,
    notebookSettings,
    activeInputPrompt,
    inputInputValue,
    setInputInputValue,
    onInputSubmit,
    onSetActiveCellId,
    onContentChange,
    onRunCell,
    onRunCellAndAdvance,
    onRunCellAndInsertBelow,
    onFormatCell,
    onToggleCollapseCode,
    onToggleCollapseOutput,
    onMoveCell,
    onDuplicateCell,
    onDeleteCell,
    onClearOutput,
    onOpenAiAssistant,
    onOpenPlotModal,
  }) => {
    // Memoize CodeMirror extensions to prevent re-creating objects on every keypress
    const cmExtensions = useMemo<Extension[]>(() => {
      const ext: Extension[] = [
        EditorView.theme({
          '&': {
            fontSize: `${notebookSettings.editorFontSize}px`,
          },
          '.cm-content': {
            fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
          },
          '.cm-gutters': {
            fontSize: `${Math.max(10, notebookSettings.editorFontSize - 1)}px`,
            backgroundColor: '#070f1a',
            borderColor: '#1e293b',
          },
          '.cm-line': {
            padding: '0 4px',
            lineHeight: '1.6',
          },
        }),
      ];

      if (cell.type === 'code') {
        ext.push(python());
      } else {
        ext.push(markdown());
        ext.push(syntaxHighlighting(markdownHighlightStyle));
      }

      if (notebookSettings.wordWrap) {
        ext.push(EditorView.lineWrapping);
      }

      ext.push(
        Prec.highest(
          EditorView.domEventHandlers({
            keydown(event) {
              // Shift + Enter -> Run cell and advance
              if (event.key === 'Enter' && event.shiftKey && !event.ctrlKey && !event.metaKey && !event.altKey) {
                event.preventDefault();
                event.stopPropagation();
                if (onRunCellAndAdvance) {
                  onRunCellAndAdvance(cell.id);
                } else {
                  onRunCell(cell.id);
                }
                return true;
              }
              // Ctrl + Shift + Enter / Cmd + Shift + Enter -> Run cell and insert below
              if (event.key === 'Enter' && event.shiftKey && (event.ctrlKey || event.metaKey)) {
                event.preventDefault();
                event.stopPropagation();
                if (onRunCellAndInsertBelow) {
                  onRunCellAndInsertBelow(cell.id);
                } else {
                  onRunCell(cell.id);
                }
                return true;
              }
              // Ctrl + Enter / Cmd + Enter -> Run cell in place
              if (event.key === 'Enter' && (event.ctrlKey || event.metaKey) && !event.shiftKey) {
                event.preventDefault();
                event.stopPropagation();
                onRunCell(cell.id);
                return true;
              }
              // Alt + Enter -> Run cell and insert below
              if (event.key === 'Enter' && event.altKey) {
                event.preventDefault();
                event.stopPropagation();
                if (onRunCellAndInsertBelow) {
                  onRunCellAndInsertBelow(cell.id);
                } else {
                  onRunCell(cell.id);
                }
                return true;
              }
              return false;
            },
          })
        )
      );

      ext.push(
        Prec.highest(
          keymap.of([
            {
              key: 'Shift-Enter',
              run: () => {
                if (onRunCellAndAdvance) {
                  onRunCellAndAdvance(cell.id);
                } else {
                  onRunCell(cell.id);
                }
                return true;
              },
            },
            {
              key: 'Ctrl-Shift-Enter',
              run: () => {
                if (onRunCellAndInsertBelow) {
                  onRunCellAndInsertBelow(cell.id);
                } else {
                  onRunCell(cell.id);
                }
                return true;
              },
            },
            {
              key: 'Mod-Shift-Enter',
              run: () => {
                if (onRunCellAndInsertBelow) {
                  onRunCellAndInsertBelow(cell.id);
                } else {
                  onRunCell(cell.id);
                }
                return true;
              },
            },
            {
              key: 'Alt-Shift-Enter',
              run: () => {
                if (onRunCellAndInsertBelow) {
                  onRunCellAndInsertBelow(cell.id);
                } else {
                  onRunCell(cell.id);
                }
                return true;
              },
            },
            {
              key: 'Ctrl-Enter',
              run: () => {
                onRunCell(cell.id);
                return true;
              },
            },
            {
              key: 'Mod-Enter',
              run: () => {
                onRunCell(cell.id);
                return true;
              },
            },
            {
              key: 'Alt-Enter',
              run: () => {
                if (onRunCellAndInsertBelow) {
                  onRunCellAndInsertBelow(cell.id);
                } else {
                  onRunCell(cell.id);
                }
                return true;
              },
            },
          ])
        )
      );

      return ext;
    }, [cell.id, cell.type, notebookSettings.editorFontSize, notebookSettings.wordWrap, onRunCell, onRunCellAndAdvance, onRunCellAndInsertBelow]);

    // Memoize basic setup config
    const cmBasicSetup = useMemo(() => {
      return {
        lineNumbers: cell.type === 'code' ? notebookSettings.lineNumbers : false,
        foldGutter: true,
        autocompletion: true,
        closeBrackets: notebookSettings.autoCloseBrackets,
        bracketMatching: notebookSettings.autoCloseBrackets,
        tabSize: notebookSettings.tabSize,
      };
    }, [
      cell.type,
      notebookSettings.lineNumbers,
      notebookSettings.autoCloseBrackets,
      notebookSettings.tabSize,
    ]);

    const isInputActiveForThisCell =
      activeInputPrompt !== null && activeInputPrompt.cellId === cell.id;

    return (
      <motion.div
        layout="position"
        initial={{ opacity: 0, y: 8, scale: 0.995 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.15 } }}
        transition={{ type: 'spring', stiffness: 450, damping: 35 }}
        onClick={() => onSetActiveCellId(cell.id)}
        className={`group relative rounded-2xl border transition-all duration-200 overflow-hidden ${
          isActive
            ? 'bg-[#091522] border-[#00e676]/60 shadow-[0_0_20px_rgba(0,230,118,0.12)] ring-1 ring-[#00e676]/40'
            : 'bg-[#070e17]/90 border-slate-800/80 hover:border-slate-700/80 hover:shadow-lg'
        }`}
      >
        {/* Active Focus Bar */}
        {isActive && (
          <motion.div
            layoutId="active-cell-indicator"
            className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-[#00e676] via-[#00e5ff] to-[#00e676] shadow-[0_0_8px_#00e676]"
          />
        )}

        {/* Header Bar */}
        <div className="px-3 py-2 bg-[#09111c]/90 border-b border-white/5 flex items-center justify-between text-xs select-none">
          <div className="flex items-center gap-2">
            <span className="text-white/30 cursor-grab hover:text-white/60 transition-colors">
              <GripVertical className="w-3.5 h-3.5" />
            </span>
            <span className="font-mono text-[11px] text-emerald-400 font-semibold bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-500/30">
              [{cell.executionCount !== undefined ? cell.executionCount : index + 1}]
            </span>
            <span className="text-[11px] font-mono text-slate-400 flex items-center gap-1 font-medium">
              {cell.type === 'code' ? (
                <>
                  <Code className="w-3 h-3 text-[#00e676]" />
                  <span className="text-slate-200">Python 3.11</span>
                </>
              ) : (
                <>
                  <FileText className="w-3 h-3 text-blue-400" />
                  <span className="text-blue-300">Markdown</span>
                </>
              )}
            </span>
          </div>

          <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onOpenAiAssistant(cell);
              }}
              className="px-2 py-0.5 rounded bg-purple-900/30 border border-purple-500/30 text-purple-300 hover:bg-purple-900/50 hover:text-white font-medium text-[10.5px] flex items-center gap-1 cursor-pointer transition-colors"
              title="AI Assistant (Explain/Fix)"
            >
              <Sparkles className="w-3 h-3 text-purple-400 animate-pulse" />
              <span>AI</span>
            </button>

            {cell.type === 'code' && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onFormatCell(cell.id);
                }}
                className="p-1 rounded text-white/40 hover:text-amber-300 cursor-pointer transition-colors"
                title="Format Code (PEP 8)"
              >
                <Wand2 className="w-3.5 h-3.5" />
              </button>
            )}

            {cell.type === 'code' && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onRunCell(cell.id);
                }}
                disabled={cell.isRunning}
                className="px-2.5 py-1 rounded bg-[#00e676]/20 hover:bg-[#00e676]/40 text-[#00e676] font-semibold text-[10.5px] flex items-center gap-1 cursor-pointer transition-all border border-[#00e676]/30 shadow-sm active:scale-95"
              >
                <Play className="w-2.5 h-2.5 fill-current" />
                <span>Run</span>
              </button>
            )}

            <button
              onClick={(e) => {
                e.stopPropagation();
                onToggleCollapseCode(cell.id);
              }}
              className="p-1 rounded text-white/40 hover:text-white cursor-pointer transition-colors"
              title={cell.isCollapsed ? 'Unfold Code' : 'Fold Code'}
            >
              {cell.isCollapsed ? (
                <Eye className="w-3.5 h-3.5 text-amber-400" />
              ) : (
                <EyeOff className="w-3.5 h-3.5" />
              )}
            </button>

            <button
              onClick={(e) => {
                e.stopPropagation();
                onMoveCell(cell.id, 'up');
              }}
              disabled={index === 0}
              className="p-1 rounded text-white/40 hover:text-white disabled:opacity-20 cursor-pointer transition-colors"
              title="Move Up"
            >
              <ChevronUp className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={(e) => {
                e.stopPropagation();
                onMoveCell(cell.id, 'down');
              }}
              disabled={index === totalCells - 1}
              className="p-1 rounded text-white/40 hover:text-white disabled:opacity-20 cursor-pointer transition-colors"
              title="Move Down"
            >
              <ChevronDown className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={(e) => {
                e.stopPropagation();
                onDuplicateCell(cell.id);
              }}
              className="p-1 rounded text-white/40 hover:text-white cursor-pointer transition-colors"
              title="Duplicate Cell (Ctrl+D)"
            >
              <Copy className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={(e) => {
                e.stopPropagation();
                onDeleteCell(cell.id);
              }}
              className="p-1 rounded text-white/40 hover:text-red-400 cursor-pointer transition-colors"
              title="Delete Cell"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Editor Box */}
        {!cell.isCollapsed && (
          <div className="p-1 font-mono">
            {cell.type === 'markdown' && !isActive ? (
              <div
                onDoubleClick={() => onSetActiveCellId(cell.id)}
                className="p-4 rounded-xl bg-[#09111c]/60 border border-slate-800/60 hover:border-blue-500/40 transition-all cursor-text group"
              >
                <MarkdownRenderer
                  content={cell.content}
                  baseFontSize={notebookSettings.markdownFontSize}
                  h1Color={notebookSettings.h1Color}
                />
                <div className="mt-2 text-[10.5px] text-slate-500 italic opacity-0 group-hover:opacity-100 transition-opacity select-none flex items-center gap-1">
                  <span>Double-click to edit Markdown</span>
                </div>
              </div>
            ) : (
              <div className="rounded-xl overflow-hidden border border-slate-800/80 bg-[#0c1420]">
                {cell.type === 'markdown' && (
                  <div className="px-3 py-1.5 bg-blue-950/40 border-b border-slate-800/80 flex items-center justify-between text-[11px] text-blue-300">
                    <span className="flex items-center gap-1.5">
                      <Hash className="w-3.5 h-3.5 text-blue-400" />
                      <span className="font-semibold">Markdown Editor</span>
                      <span className="text-slate-400 text-[10.5px] hidden sm:inline">
                        (# for Blue H1, ## for H2)
                      </span>
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onSetActiveCellId(null);
                      }}
                      className="text-blue-300 hover:text-white px-2 py-0.5 rounded bg-blue-500/20 hover:bg-blue-500/30 text-[10.5px] font-medium cursor-pointer transition-colors border border-blue-500/30"
                    >
                      Render Preview
                    </button>
                  </div>
                )}
                <CodeMirror
                  value={cell.content}
                  theme={oneDark}
                  extensions={cmExtensions}
                  basicSetup={cmBasicSetup}
                  onChange={(value) => onContentChange(cell.id, value)}
                  className="cm-custom-editor"
                />
              </div>
            )}
          </div>
        )}

        {/* Output Area */}
        {cell.type === 'code' &&
          (cell.output !== undefined || cell.plotUrl || cell.isRunning || isInputActiveForThisCell) && (
            <div className="p-4 pt-2 border-t border-white/5 bg-black/50 space-y-2">
              <div className="flex items-center justify-between text-[11px] font-mono text-white/40">
                <div className="flex items-center gap-2">
                  <span>Out [{cell.executionCount || ' '}]:</span>
                  {notebookSettings.showCellExecTime && cell.executionTimeMs !== undefined && (
                    <span className="text-[10px] text-emerald-400 font-mono">
                      ({cell.executionTimeMs}ms)
                    </span>
                  )}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleCollapseOutput(cell.id);
                    }}
                    className="text-[10px] text-white/40 hover:text-white flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    {cell.isOutputCollapsed ? '(Output folded - click to expand)' : '(Fold output)'}
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  {isInputActiveForThisCell ? (
                    <span className="text-[#00e676] flex items-center gap-1 animate-pulse font-medium">
                      <HelpCircle className="w-3.5 h-3.5 text-[#00e676]" />
                      Awaiting input...
                    </span>
                  ) : cell.isRunning ? (
                    <span className="text-amber-400 flex items-center gap-1 animate-pulse">
                      <Cpu className="w-3 h-3 animate-spin" />
                      Calculating...
                    </span>
                  ) : null}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onClearOutput(cell.id);
                    }}
                    className="text-[10px] text-white/30 hover:text-red-400 cursor-pointer transition-colors"
                    title="Clear Output"
                  >
                    Clear
                  </button>
                </div>
              </div>

              {!cell.isOutputCollapsed && (
                <>
                  {cell.output && (
                    <div
                      style={{ fontSize: `${notebookSettings.outputFontSize}px` }}
                      className={`rounded-xl p-3 font-mono overflow-x-auto whitespace-pre-wrap transition-all ${
                        cell.outputType === 'error'
                          ? 'bg-red-950/50 border border-red-500/30 text-red-300'
                          : 'bg-black/60 border border-white/10 text-emerald-300'
                      }`}
                    >
                      <AnsiRenderer
                        text={cell.output}
                        defaultColor={cell.outputType === 'error' ? '#fca5a5' : '#6ee7b7'}
                      />
                    </div>
                  )}

                  {/* Interactive Inline Question & Answer Prompt Box */}
                  {isInputActiveForThisCell && activeInputPrompt && (
                    <motion.div
                      initial={{ opacity: 0, y: 6, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                      className="mt-2.5 p-3.5 rounded-xl bg-[#091524] border-2 border-[#00e676]/60 shadow-[0_0_24px_rgba(0,230,118,0.22)] space-y-2.5"
                    >
                      <div className="flex items-center justify-between text-xs font-mono font-medium text-emerald-300">
                        <span className="flex items-center gap-2">
                          <HelpCircle className="w-4 h-4 text-[#00e676] animate-pulse" />
                          <span className="font-semibold text-white">
                            {activeInputPrompt.promptText}
                          </span>
                        </span>
                        <span className="text-[10px] text-emerald-400/90 bg-emerald-950/70 px-2 py-0.5 rounded border border-emerald-500/30 font-sans">
                          Interactive Cell Input
                        </span>
                      </div>

                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          onInputSubmit();
                        }}
                        className="flex items-center gap-2"
                      >
                        <input
                          type="text"
                          autoFocus
                          value={inputInputValue}
                          onChange={(e) => setInputInputValue(e.target.value)}
                          placeholder="Type your answer here and press Enter..."
                          className="flex-1 px-3.5 py-2 rounded-lg bg-[#040a12] border border-emerald-500/40 text-emerald-200 placeholder-slate-500 text-xs font-mono focus:outline-none focus:border-[#00e676] focus:ring-1 focus:ring-[#00e676] transition-all shadow-inner"
                        />
                        <button
                          type="submit"
                          className="px-4 py-2 rounded-lg bg-[#00e676] hover:bg-[#00c853] text-slate-950 font-semibold text-xs flex items-center gap-1.5 cursor-pointer transition-all shadow-[0_0_14px_rgba(0,230,118,0.35)] active:scale-95 shrink-0"
                        >
                          <span>Submit</span>
                          <CornerDownLeft className="w-3.5 h-3.5" />
                        </button>
                      </form>
                    </motion.div>
                  )}

                  {cell.plotUrl && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="rounded-xl overflow-hidden border border-white/15 bg-black/60 p-2 flex flex-col items-center"
                    >
                      <img
                        src={cell.plotUrl}
                        alt="Matplotlib Chart Output"
                        className="max-h-96 object-contain rounded cursor-pointer hover:opacity-95 transition-opacity"
                        onClick={() => onOpenPlotModal(cell.plotUrl!)}
                      />
                      <button
                        onClick={() => onOpenPlotModal(cell.plotUrl!)}
                        className="mt-2 text-[11px] text-emerald-400 hover:text-emerald-300 flex items-center gap-1 font-mono cursor-pointer"
                      >
                        <Maximize2 className="w-3 h-3" />
                        <span>View Enlarged Plot</span>
                      </button>
                    </motion.div>
                  )}
                </>
              )}
            </div>
          )}
      </motion.div>
    );
  }
);
