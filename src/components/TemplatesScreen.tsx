import React, { useState, useMemo } from 'react';
import {
  ArrowLeft,
  Search,
  BookOpen,
  Sparkles,
  Play,
  Layers,
  Code2,
  Cpu,
  BarChart3,
  Atom,
  TrendingUp,
  BrainCircuit,
  Boxes,
  Check,
  HardDrive,
} from 'lucide-react';
import { NavigationProps } from '../types';
import { NOTEBOOK_TEMPLATES, NotebookTemplate } from '../lib/notebookTemplates';
import { MarkdownRenderer } from './MarkdownRenderer';
import { dbSaveNotebook, dbGetLastOpenedFile } from '../lib/db';

export const TemplatesScreen: React.FC<NavigationProps> = ({ onNavigate, initialParams }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [previewTemplate, setPreviewTemplate] = useState<NotebookTemplate>(NOTEBOOK_TEMPLATES[0]);
  const [copiedNotification, setCopiedNotification] = useState<string | null>(null);

  const categories = ['All', 'Data Science', 'Machine Learning', 'Physics', 'Finance', 'Quantum', 'Graphics'];

  const filteredTemplates = useMemo(() => {
    return NOTEBOOK_TEMPLATES.filter((tpl) => {
      const matchCategory = selectedCategory === 'All' || tpl.category === selectedCategory;
      const matchQuery =
        !searchQuery.trim() ||
        tpl.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tpl.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tpl.badge.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCategory && matchQuery;
    });
  }, [selectedCategory, searchQuery]);

  const handleLaunchTemplate = async (template: NotebookTemplate) => {
    const newNbId = `nb_tpl_${Date.now()}`;
    const newNb = {
      id: newNbId,
      name: `${template.title.replace(/\s+/g, '_')}.ipynb`,
      folderId: 'root',
      cells: template.cells,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      metadata: {
        kernel: 'python3_wasm',
        language: 'python',
        description: template.description,
      },
    };

    await dbSaveNotebook(newNb);
    onNavigate('notebook', 'push', { file: newNbId, templateId: template.id });
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Physics':
        return <Atom className="w-4 h-4 text-emerald-400" />;
      case 'Machine Learning':
        return <BrainCircuit className="w-4 h-4 text-purple-400" />;
      case 'Data Science':
        return <BarChart3 className="w-4 h-4 text-blue-400" />;
      case 'Finance':
        return <TrendingUp className="w-4 h-4 text-amber-400" />;
      case 'Quantum':
        return <Sparkles className="w-4 h-4 text-cyan-400" />;
      default:
        return <Boxes className="w-4 h-4 text-emerald-400" />;
    }
  };

  return (
    <div className="min-h-screen bg-[#070d19] text-slate-100 flex flex-col select-none">
      {/* Top Header */}
      <header className="h-14 border-b border-slate-800 bg-[#09111c]/90 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <button
            onClick={async () => {
              const fileId = initialParams?.file || (await dbGetLastOpenedFile());
              onNavigate('notebook', 'push_back', fileId ? { file: fileId } : undefined);
            }}
            className="px-3 py-1.5 rounded-xl bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/30 text-blue-300 hover:text-white transition-all flex items-center gap-1.5 text-xs font-semibold cursor-pointer shadow-[0_0_10px_rgba(59,130,246,0.15)]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Notebook 3.0</span>
          </button>

          <div className="h-4 w-px bg-slate-800 hidden sm:block" />

          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-lg bg-blue-500/20 border border-blue-500/30 text-blue-400">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h1 className="text-sm font-bold text-white flex items-center gap-2">
                Starter Templates Gallery
                <span className="px-2 py-0.2 rounded-full text-[10px] font-semibold bg-emerald-500/20 text-[#00e676] border border-emerald-500/30">
                  Pyodide WASM
                </span>
              </h1>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onNavigate('files', 'morph')}
            className="px-3 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300 text-xs font-medium flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <HardDrive className="w-3.5 h-3.5 text-slate-400" />
            <span className="hidden sm:inline">Files Manager</span>
          </button>
        </div>
      </header>

      {/* Main Container */}
      <div className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 overflow-hidden">
        {/* Left Column: Template Cards & Filters */}
        <div className="lg:col-span-5 flex flex-col space-y-4">
          {/* Search Bar */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search templates, algorithms, physics..."
              className="w-full pl-9 pr-4 py-2 bg-[#09111c] border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500/60"
            />
          </div>

          {/* Categories */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 custom-scrollbar">
            {categories.map((cat) => {
              const isSelected = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-blue-500 text-white shadow-[0_0_12px_rgba(59,130,246,0.3)]'
                      : 'bg-[#09111c] text-slate-400 hover:text-white border border-slate-800'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Templates List */}
          <div className="flex-1 overflow-y-auto space-y-3 custom-scrollbar pr-1 max-h-[calc(100vh-210px)]">
            {filteredTemplates.length === 0 ? (
              <div className="p-8 rounded-2xl bg-[#09111c] border border-slate-800 text-center text-slate-500 text-xs">
                No starter templates matched "{searchQuery}".
              </div>
            ) : (
              filteredTemplates.map((tpl) => {
                const isSelected = previewTemplate.id === tpl.id;
                return (
                  <div
                    key={tpl.id}
                    onClick={() => setPreviewTemplate(tpl)}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer relative group flex flex-col justify-between space-y-2.5 ${
                      isSelected
                        ? 'bg-blue-950/30 border-blue-500/60 shadow-[0_0_15px_rgba(59,130,246,0.15)]'
                        : 'bg-[#09111c] border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <div className="p-1.5 rounded-lg bg-blue-500/10 border border-blue-500/20">
                          {getCategoryIcon(tpl.category)}
                        </div>
                        <div>
                          <h3 className="text-xs font-bold text-white group-hover:text-blue-300 transition-colors">
                            {tpl.title}
                          </h3>
                          <span className="text-[10px] text-slate-400">{tpl.category}</span>
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-blue-500/15 text-blue-300 border border-blue-500/30">
                        {tpl.badge}
                      </span>
                    </div>

                    <p className="text-[11px] text-slate-400 line-clamp-2">{tpl.description}</p>

                    <div className="flex items-center justify-between pt-1 border-t border-slate-800/80 text-[10.5px]">
                      <span className="text-slate-500 font-mono">{tpl.cells.length} Notebook Cells</span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleLaunchTemplate(tpl);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-blue-500 hover:bg-blue-600 text-white font-semibold flex items-center gap-1 cursor-pointer transition-colors shadow-sm"
                      >
                        <Play className="w-3 h-3 fill-current" />
                        <span>Open Template</span>
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Column: Template Detailed Preview */}
        <div className="lg:col-span-7 flex flex-col bg-[#09111c] border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
          {/* Preview Header */}
          <div className="px-6 py-4 border-b border-slate-800 bg-[#060c14] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-blue-500/20 border border-blue-500/30 text-blue-400">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-white flex items-center gap-2">
                  {previewTemplate.title}
                </h2>
                <p className="text-xs text-slate-400">{previewTemplate.description}</p>
              </div>
            </div>

            <button
              onClick={() => handleLaunchTemplate(previewTemplate)}
              className="px-4 py-2 rounded-xl bg-blue-500 hover:bg-blue-600 text-white font-bold text-xs flex items-center gap-2 transition-all shadow-[0_0_15px_rgba(59,130,246,0.3)] cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Open in Notebook 3.0</span>
            </button>
          </div>

          {/* Cells Preview */}
          <div className="flex-1 p-6 overflow-y-auto space-y-4 custom-scrollbar max-h-[calc(100vh-220px)] bg-[#070d16]">
            {previewTemplate.cells.map((cell, idx) => (
              <div
                key={cell.id}
                className="rounded-xl border border-slate-800/80 bg-[#09111c] overflow-hidden shadow-sm"
              >
                <div className="px-3.5 py-1.5 bg-[#0e1726] border-b border-slate-800/80 flex items-center justify-between text-[11px] font-mono text-slate-400">
                  <span className="text-blue-400 font-semibold">
                    [{idx + 1}] {cell.type === 'markdown' ? 'Markdown Cell' : 'Python 3.11 WASM'}
                  </span>
                  <span className="text-slate-500">{cell.type}</span>
                </div>

                {cell.type === 'markdown' ? (
                  <div className="p-4">
                    <MarkdownRenderer content={cell.content} />
                  </div>
                ) : (
                  <pre className="p-4 text-[12px] font-mono text-emerald-300/90 overflow-x-auto whitespace-pre-wrap leading-relaxed select-text bg-[#060c14]">
                    {cell.content}
                  </pre>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
