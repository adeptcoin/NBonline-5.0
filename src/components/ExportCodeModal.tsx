import React, { useState, useRef } from 'react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import {
  Download,
  FileImage,
  FileText,
  X,
  Copy,
  Check,
  Sparkles,
  Palette,
  Sliders,
  Type,
  Layout,
  CheckCircle2,
} from 'lucide-react';
import { SupportedLanguage } from '../types';

interface ExportCodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  code: string;
  fileName: string;
  language: SupportedLanguage;
}

type BackgroundTheme = 'carbon' | 'cyberpunk' | 'ocean' | 'emerald' | 'sunset' | 'dark' | 'light';

interface BackgroundOption {
  id: BackgroundTheme;
  name: string;
  class: string;
  textColor: string;
  cardBg: string;
  gradientStyle?: React.CSSProperties;
}

const BG_THEMES: BackgroundOption[] = [
  {
    id: 'carbon',
    name: 'Carbon Dark',
    class: 'bg-[#111827]',
    textColor: 'text-gray-100',
    cardBg: 'bg-[#1e1e1e] border-[#374151]',
    gradientStyle: { background: 'linear-gradient(135deg, #111827 0%, #0f172a 50%, #000000 100%)' },
  },
  {
    id: 'cyberpunk',
    name: 'Neon Cyberpunk',
    class: 'bg-[#240046]',
    textColor: 'text-purple-100',
    cardBg: 'bg-[#13072b] border-[#a855f7]',
    gradientStyle: { background: 'linear-gradient(135deg, #240046 0%, #3c096c 50%, #10002b 100%)' },
  },
  {
    id: 'ocean',
    name: 'Deep Ocean',
    class: 'bg-[#03045e]',
    textColor: 'text-cyan-100',
    cardBg: 'bg-[#051923] border-[#06b6d4]',
    gradientStyle: { background: 'linear-gradient(135deg, #03045e 0%, #0077b6 50%, #00b4d8 100%)' },
  },
  {
    id: 'emerald',
    name: 'Emerald Forest',
    class: 'bg-[#064e3b]',
    textColor: 'text-emerald-100',
    cardBg: 'bg-[#022c22] border-[#10b981]',
    gradientStyle: { background: 'linear-gradient(135deg, #064e3b 0%, #047857 50%, #065f46 100%)' },
  },
  {
    id: 'sunset',
    name: 'Sunset Flare',
    class: 'bg-[#7c2d12]',
    textColor: 'text-amber-100',
    cardBg: 'bg-[#1c0a00] border-[#f97316]',
    gradientStyle: { background: 'linear-gradient(135deg, #7c2d12 0%, #9a3412 50%, #431407 100%)' },
  },
  {
    id: 'dark',
    name: 'Minimal Dark',
    class: 'bg-[#121212]',
    textColor: 'text-gray-200',
    cardBg: 'bg-[#1e1e1e] border-[#333333]',
  },
  {
    id: 'light',
    name: 'Clean Light',
    class: 'bg-[#f3f4f6]',
    textColor: 'text-gray-900',
    cardBg: 'bg-white border-[#e5e7eb]',
  },
];

function oklchToRgbStr(oklchStr: string): string {
  return oklchStr.replace(/oklch\(\s*([\d.%]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.%]+))?\s*\)/gi, (_match, p1, p2, p3, p4) => {
    let l = parseFloat(p1);
    if (p1.endsWith('%')) l = l / 100;
    let c = parseFloat(p2);
    let h = parseFloat(p3);
    let a = p4 !== undefined ? parseFloat(p4) : 1;
    if (typeof p4 === 'string' && p4.endsWith('%')) a = a / 100;

    const hRad = (h * Math.PI) / 180;
    const aLab = c * Math.cos(hRad);
    const bLab = c * Math.sin(hRad);

    const l_ = l + 0.3963377774 * aLab + 0.2158037573 * bLab;
    const m_ = l - 0.1055613458 * aLab - 0.0638541728 * bLab;
    const s_ = l - 0.0894841775 * aLab - 1.291485548 * bLab;

    const l3 = l_ * l_ * l_;
    const m3 = m_ * m_ * m_;
    const s3 = s_ * s_ * s_;

    const rLin = +4.0767416621 * l3 - 3.3077115913 * m3 + 0.2309699292 * s3;
    const gLin = -1.2684380046 * l3 + 2.6097574011 * m3 - 0.3413193965 * s3;
    const bLin = -0.0041960863 * l3 - 0.7034186147 * m3 + 1.707614701 * s3;

    const gammaCorrect = (x: number) => {
      x = Math.max(0, Math.min(1, x));
      return x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(x, 1 / 2.4) - 0.055;
    };

    const r = Math.round(gammaCorrect(rLin) * 255);
    const g = Math.round(gammaCorrect(gLin) * 255);
    const b = Math.round(gammaCorrect(bLin) * 255);

    if (a < 1) {
      return `rgba(${r}, ${g}, ${b}, ${a})`;
    }
    return `rgb(${r}, ${g}, ${b})`;
  });
}

const sanitizeOklchInDoc = (clonedDoc: Document, clonedEl: HTMLElement) => {
  const styleNodes = clonedDoc.querySelectorAll('style');
  styleNodes.forEach((styleEl) => {
    if (styleEl.textContent && styleEl.textContent.includes('oklch')) {
      styleEl.textContent = oklchToRgbStr(styleEl.textContent);
    }
  });

  const elements = [clonedEl, ...Array.from(clonedEl.querySelectorAll('*'))];
  elements.forEach((node) => {
    if (!(node instanceof Element)) return;
    const htmlNode = node as HTMLElement;

    const rawStyle = htmlNode.getAttribute('style');
    if (rawStyle && rawStyle.includes('oklch')) {
      htmlNode.setAttribute('style', oklchToRgbStr(rawStyle));
    }

    try {
      const win = clonedDoc.defaultView || window;
      const comp = win.getComputedStyle(htmlNode);
      const props = [
        'color',
        'background-color',
        'border-color',
        'outline-color',
        'fill',
        'stroke',
        'box-shadow',
        'background-image',
      ];
      props.forEach((prop) => {
        const val = comp.getPropertyValue(prop);
        if (val && val.includes('oklch')) {
          htmlNode.style.setProperty(prop, oklchToRgbStr(val), 'important');
        }
      });
    } catch {
      // Ignore cross-origin style errors
    }
  });
};

export const ExportCodeModal: React.FC<ExportCodeModalProps> = ({
  isOpen,
  onClose,
  code,
  fileName,
  language,
}) => {
  const [selectedTheme, setSelectedTheme] = useState<BackgroundTheme>('carbon');
  const [showLineNumbers, setShowLineNumbers] = useState<boolean>(true);
  const [fontSize, setFontSize] = useState<number>(14);
  const [padding, setPadding] = useState<number>(32);
  const [watermark, setWatermark] = useState<string>('NBonline IDE');
  const [windowHeaderStyle, setWindowHeaderStyle] = useState<'mac' | 'simple' | 'none'>('mac');
  const [isExportingPng, setIsExportingPng] = useState<boolean>(false);
  const [isExportingPdf, setIsExportingPdf] = useState<boolean>(false);
  const [copiedSuccess, setCopiedSuccess] = useState<boolean>(false);

  const cardRef = useRef<HTMLDivElement>(null);

  if (!isOpen) return null;

  const currentTheme = BG_THEMES.find((t) => t.id === selectedTheme) || BG_THEMES[0];
  const codeLines = code.split('\n');

  // Robust single-pass token syntax highlighter to prevent HTML tag attribute nesting & random text artifact bugs
  const highlightLine = (rawLine: string, lang: SupportedLanguage) => {
    if (!rawLine) return '&nbsp;';
    const escaped = rawLine.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

    const commentStyle = 'color: #34d399; font-style: italic;';
    const keywordStyle = 'color: #c084fc; font-weight: 600;';
    const builtinStyle = 'color: #7dd3fc;';
    const stringStyle = 'color: #fcd34d;';
    const numberStyle = 'color: #fda4af;';

    if (lang === 'python') {
      const regex = /(#.*$)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|\b(def|class|import|from|return|if|elif|else|for|while|try|except|with|as|in|is|not|and|or|lambda|yield|raise|async|await)\b|\b(print|len|range|str|int|float|list|dict|set|tuple|type|open|super|sum|max|min)\b|\b(\d+)\b/g;
      return escaped.replace(regex, (match, comment, str, kw, builtin, num) => {
        if (comment) return `<span style="${commentStyle}">${comment}</span>`;
        if (str) return `<span style="${stringStyle}">${str}</span>`;
        if (kw) return `<span style="${keywordStyle}">${kw}</span>`;
        if (builtin) return `<span style="${builtinStyle}">${builtin}</span>`;
        if (num) return `<span style="${numberStyle}">${num}</span>`;
        return match;
      });
    } else if (lang === 'javascript' || lang === 'typescript') {
      const regex = /(\/\/.*$|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)|\b(const|let|var|function|return|if|else|for|while|import|export|from|default|class|extends|interface|type|async|await|try|catch|throw)\b|\b(console|log|window|document|Math|JSON|Object|Array|Promise|String|Number)\b|\b(\d+)\b/g;
      return escaped.replace(regex, (match, comment, str, kw, builtin, num) => {
        if (comment) return `<span style="${commentStyle}">${comment}</span>`;
        if (str) return `<span style="${stringStyle}">${str}</span>`;
        if (kw) return `<span style="${keywordStyle}">${kw}</span>`;
        if (builtin) return `<span style="${builtinStyle}">${builtin}</span>`;
        if (num) return `<span style="${numberStyle}">${num}</span>`;
        return match;
      });
    } else if (lang === 'html') {
      const regex = /(&lt;!--.*?--&gt;)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|(&lt;\/?[a-zA-Z0-9]+|&gt;|\/&gt;)|\b(class|id|style|src|href|type|rel|name)\b/g;
      return escaped.replace(regex, (match, comment, str, tag, attr) => {
        if (comment) return `<span style="${commentStyle}">${comment}</span>`;
        if (str) return `<span style="${stringStyle}">${str}</span>`;
        if (tag) return `<span style="color: #38bdf8; font-weight: 600;">${tag}</span>`;
        if (attr) return `<span style="color: #c084fc;">${attr}</span>`;
        return match;
      });
    } else if (lang === 'css') {
      const regex = /(\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|([.#]?[a-zA-Z0-9_-]+)(?=\s*\{)|([a-zA-Z-]+)(?=\s*:)|(#[a-fA-F0-9]{3,6}|\d+px|\d+rem|\d+%)/g;
      return escaped.replace(regex, (match, comment, str, selector, prop, val) => {
        if (comment) return `<span style="${commentStyle}">${comment}</span>`;
        if (str) return `<span style="${stringStyle}">${str}</span>`;
        if (selector) return `<span style="color: #c084fc; font-weight: 600;">${selector}</span>`;
        if (prop) return `<span style="color: #7dd3fc;">${prop}</span>`;
        if (val) return `<span style="${stringStyle}">${val}</span>`;
        return match;
      });
    } else if (lang === 'sql') {
      const regex = /(--.*$)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|\b(SELECT|FROM|WHERE|INSERT|INTO|UPDATE|DELETE|JOIN|LEFT|RIGHT|INNER|ON|GROUP|BY|ORDER|LIMIT|CREATE|TABLE|DROP|ALTER|AND|OR|NOT|NULL|PRIMARY|KEY)\b/gi;
      return escaped.replace(regex, (match, comment, str, kw) => {
        if (comment) return `<span style="${commentStyle}">${comment}</span>`;
        if (str) return `<span style="${stringStyle}">${str}</span>`;
        if (kw) return `<span style="${keywordStyle}">${kw}</span>`;
        return match;
      });
    }
    return escaped.replace(/("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')/g, `<span style="${stringStyle}">$1</span>`);
  };

  const generateCanvas = async (): Promise<HTMLCanvasElement | null> => {
    if (!cardRef.current) return null;
    return await html2canvas(cardRef.current, {
      scale: 3, // High DPI rendering
      useCORS: true,
      backgroundColor: null,
      logging: false,
      onclone: (clonedDoc, element) => {
        sanitizeOklchInDoc(clonedDoc, element as HTMLElement);
      },
    });
  };

  const handleExportPng = async () => {
    try {
      setIsExportingPng(true);
      const canvas = await generateCanvas();
      if (!canvas) return;
      const dataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      const cleanName = fileName.replace(/\.[^/.]+$/, '');
      link.download = `${cleanName}_code_snippet.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('PNG export error:', err);
    } finally {
      setIsExportingPng(false);
    }
  };

  const handleExportPdf = async () => {
    try {
      setIsExportingPdf(true);
      const canvas = await generateCanvas();
      if (!canvas) return;

      const imgData = canvas.toDataURL('image/png');
      const imgWidth = canvas.width;
      const imgHeight = canvas.height;

      // Determine PDF dimensions (A4 standard or dynamic)
      const orientation = imgWidth > imgHeight ? 'landscape' : 'portrait';
      const pdf = new jsPDF({
        orientation,
        unit: 'mm',
        format: 'a4',
      });

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();

      const margin = 10;
      const maxW = pageWidth - margin * 2;
      const maxH = pageHeight - margin * 2;

      let renderW = maxW;
      let renderH = (imgHeight * maxW) / imgWidth;

      if (renderH > maxH) {
        renderH = maxH;
        renderW = (imgWidth * maxH) / imgHeight;
      }

      const x = (pageWidth - renderW) / 2;
      const y = (pageHeight - renderH) / 2;

      pdf.addImage(imgData, 'PNG', x, y, renderW, renderH);
      const cleanName = fileName.replace(/\.[^/.]+$/, '');
      pdf.save(`${cleanName}_code_snippet.pdf`);
    } catch (err) {
      console.error('PDF export error:', err);
    } finally {
      setIsExportingPdf(false);
    }
  };

  const handleCopyImage = async () => {
    try {
      const canvas = await generateCanvas();
      if (!canvas) return;
      canvas.toBlob(async (blob) => {
        if (!blob) return;
        try {
          await navigator.clipboard.write([
            new ClipboardItem({ 'image/png': blob }),
          ]);
          setCopiedSuccess(true);
          setTimeout(() => setCopiedSuccess(false), 2000);
        } catch (clipErr) {
          console.error('Clipboard copy error:', clipErr);
        }
      });
    } catch (err) {
      console.error('Copy image error:', err);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-[#1e1e1e] border border-[#333333] rounded-xl max-w-5xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden text-gray-100">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#2b2b2b] bg-[#252526]">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-sky-500/10 text-sky-400 border border-sky-500/20">
              <FileImage className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                <span>Export Formatted Code Image & PDF</span>
                <span className="px-2 py-0.5 bg-sky-500/20 text-sky-300 text-[10px] rounded-full font-mono font-medium">
                  {language.toUpperCase()}
                </span>
              </h2>
              <p className="text-xs text-[#858585]">
                Generate ultra-high DPI snippet snapshots formatted for sharing & documentation
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-[#858585] hover:text-white rounded-lg hover:bg-[#333333] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Main Body */}
        <div className="flex-1 flex flex-col md:flex-row min-h-0 divide-y md:divide-y-0 md:divide-x divide-[#2b2b2b] overflow-hidden">
          {/* Left Controls Customizer Panel */}
          <div className="w-full md:w-80 p-5 space-y-5 bg-[#252526]/50 overflow-y-auto shrink-0 custom-scrollbar">
            {/* Background Style Theme selection */}
            <div>
              <label className="text-xs font-semibold text-gray-300 flex items-center gap-1.5 mb-2.5">
                <Palette className="w-3.5 h-3.5 text-sky-400" />
                <span>Background Theme</span>
              </label>
              <div className="grid grid-cols-2 gap-2">
                {BG_THEMES.map((theme) => (
                  <button
                    key={theme.id}
                    onClick={() => setSelectedTheme(theme.id)}
                    className={`p-2 rounded-lg border text-left text-xs transition-all flex items-center gap-2 cursor-pointer ${
                      selectedTheme === theme.id
                        ? 'border-sky-500 bg-sky-500/10 text-white font-medium shadow-xs'
                        : 'border-[#333333] hover:border-[#444444] text-gray-400 hover:text-white bg-[#1e1e1e]'
                    }`}
                  >
                    <div className={`w-3.5 h-3.5 rounded-full shrink-0 ${theme.class}`} />
                    <span className="truncate">{theme.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Window Header Style */}
            <div>
              <label className="text-xs font-semibold text-gray-300 flex items-center gap-1.5 mb-2.5">
                <Layout className="w-3.5 h-3.5 text-purple-400" />
                <span>Window Title Bar</span>
              </label>
              <div className="grid grid-cols-3 gap-1.5 bg-[#1e1e1e] p-1 rounded-lg border border-[#333333]">
                <button
                  onClick={() => setWindowHeaderStyle('mac')}
                  className={`py-1.5 text-xs rounded-md transition-colors cursor-pointer ${
                    windowHeaderStyle === 'mac'
                      ? 'bg-[#333333] text-white font-medium'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  macOS Dots
                </button>
                <button
                  onClick={() => setWindowHeaderStyle('simple')}
                  className={`py-1.5 text-xs rounded-md transition-colors cursor-pointer ${
                    windowHeaderStyle === 'simple'
                      ? 'bg-[#333333] text-white font-medium'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  Simple Tag
                </button>
                <button
                  onClick={() => setWindowHeaderStyle('none')}
                  className={`py-1.5 text-xs rounded-md transition-colors cursor-pointer ${
                    windowHeaderStyle === 'none'
                      ? 'bg-[#333333] text-white font-medium'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  None
                </button>
              </div>
            </div>

            {/* Toggles & Options */}
            <div className="space-y-3 pt-1">
              {/* Show Line Numbers */}
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-300 font-medium">Line Numbers</span>
                <button
                  onClick={() => setShowLineNumbers(!showLineNumbers)}
                  className={`w-10 h-5.5 rounded-full transition-colors relative cursor-pointer ${
                    showLineNumbers ? 'bg-sky-500' : 'bg-[#333333]'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 left-0.5 w-4.5 h-4.5 rounded-full bg-white transition-transform ${
                      showLineNumbers ? 'translate-x-[18px]' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Font Size Slider */}
              <div>
                <div className="flex items-center justify-between text-xs text-gray-300 mb-1">
                  <span className="flex items-center gap-1">
                    <Type className="w-3.5 h-3.5 text-amber-400" />
                    Font Size
                  </span>
                  <span className="font-mono text-sky-400 font-semibold">{fontSize}px</span>
                </div>
                <input
                  type="range"
                  min="11"
                  max="20"
                  value={fontSize}
                  onChange={(e) => setFontSize(Number(e.target.value))}
                  className="w-full accent-sky-500 bg-[#333333] rounded h-1.5 cursor-pointer"
                />
              </div>

              {/* Canvas Padding Slider */}
              <div>
                <div className="flex items-center justify-between text-xs text-gray-300 mb-1">
                  <span className="flex items-center gap-1">
                    <Sliders className="w-3.5 h-3.5 text-emerald-400" />
                    Padding
                  </span>
                  <span className="font-mono text-sky-400 font-semibold">{padding}px</span>
                </div>
                <input
                  type="range"
                  min="16"
                  max="64"
                  step="8"
                  value={padding}
                  onChange={(e) => setPadding(Number(e.target.value))}
                  className="w-full accent-sky-500 bg-[#333333] rounded h-1.5 cursor-pointer"
                />
              </div>

              {/* Watermark Label */}
              <div>
                <label className="text-xs text-gray-300 font-medium block mb-1">
                  Watermark / Subtitle
                </label>
                <input
                  type="text"
                  value={watermark}
                  onChange={(e) => setWatermark(e.target.value)}
                  placeholder="e.g. NBonline IDE or @yourhandle"
                  className="w-full bg-[#1e1e1e] border border-[#333333] rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-sky-500"
                />
              </div>
            </div>
          </div>

          {/* Right Live Visual Snapshot Preview Container */}
          <div className="flex-1 p-6 bg-[#181818] flex flex-col items-center justify-center overflow-auto custom-scrollbar min-h-[360px]">
            <div className="w-full max-w-2xl">
              {/* Snapshot Card Component to Capture */}
              <div
                ref={cardRef}
                className={`rounded-xl transition-all duration-300 shadow-2xl overflow-hidden ${currentTheme.class}`}
                style={{ padding: `${padding}px`, ...(currentTheme.gradientStyle || {}) }}
              >
                {/* Embedded Code Box Frame */}
                <div
                  className={`rounded-lg border shadow-xl overflow-hidden ${currentTheme.cardBg}`}
                >
                  {/* Window Title Bar */}
                  {windowHeaderStyle !== 'none' && (
                    <div className="px-4 py-2.5 border-b border-white/10 flex items-center justify-between bg-black/20 select-none">
                      {windowHeaderStyle === 'mac' ? (
                        <div className="flex items-center gap-1.5">
                          <span className="w-3 h-3 rounded-full bg-[#ff5f56] inline-block shadow-xs" />
                          <span className="w-3 h-3 rounded-full bg-[#ffbd2e] inline-block shadow-xs" />
                          <span className="w-3 h-3 rounded-full bg-[#27c93f] inline-block shadow-xs" />
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 text-[11px] font-mono text-gray-400 font-medium">
                          <Sparkles className="w-3 h-3 text-sky-400" />
                          <span>{language.toUpperCase()}</span>
                        </div>
                      )}

                      <span className="text-xs font-mono font-medium text-gray-300 opacity-90 truncate max-w-[200px]">
                        {fileName}
                      </span>

                      <div className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/10 text-gray-300 font-semibold">
                        {language}
                      </div>
                    </div>
                  )}

                  {/* Code Lines Body */}
                  <div
                    className="p-4 font-mono overflow-x-auto leading-relaxed text-left select-text"
                    style={{ fontSize: `${fontSize}px` }}
                  >
                    <table className="w-full border-collapse">
                      <tbody>
                        {codeLines.map((line, idx) => (
                          <tr key={idx} className="hover:bg-white/5 transition-colors">
                            {showLineNumbers && (
                              <td className="pr-4 text-right text-gray-500/70 select-none font-mono text-xs w-8 align-top pt-0.5">
                                {idx + 1}
                              </td>
                            )}
                            <td className="whitespace-pre font-mono align-top text-gray-200">
                              <span
                                dangerouslySetInnerHTML={{
                                  __html: highlightLine(line, language) || '&nbsp;',
                                }}
                              />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Watermark Footer */}
                  {watermark.trim() && (
                    <div className="px-4 py-1.5 border-t border-white/5 bg-black/30 flex items-center justify-between text-[10px] font-mono text-gray-400/80">
                      <span>{watermark}</span>
                      <span className="opacity-60">{codeLines.length} lines</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Bottom Actions Bar */}
        <div className="px-5 py-3.5 border-t border-[#2b2b2b] bg-[#252526] flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={handleCopyImage}
            className="px-3.5 py-2 rounded-lg bg-[#333333] hover:bg-[#444444] text-gray-200 hover:text-white font-medium text-xs flex items-center gap-2 cursor-pointer transition-colors shadow-xs"
          >
            {copiedSuccess ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span className="text-emerald-400">Copied to Clipboard!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 text-sky-400" />
                <span>Copy PNG to Clipboard</span>
              </>
            )}
          </button>

          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs font-medium text-gray-400 hover:text-white hover:bg-[#333333] transition-colors cursor-pointer"
            >
              Cancel
            </button>

            {/* Export PDF Button */}
            <button
              onClick={handleExportPdf}
              disabled={isExportingPdf}
              className="px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 active:scale-98 text-white font-medium text-xs flex items-center gap-2 cursor-pointer transition-all shadow-md disabled:opacity-50"
            >
              <FileText className="w-4 h-4" />
              <span>{isExportingPdf ? 'Generating PDF...' : 'Export as PDF'}</span>
            </button>

            {/* Export PNG Button */}
            <button
              onClick={handleExportPng}
              disabled={isExportingPng}
              className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 active:scale-98 text-white font-semibold text-xs flex items-center gap-2 cursor-pointer transition-all shadow-md disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              <span>{isExportingPng ? 'Rendering PNG...' : 'Export as PNG'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
