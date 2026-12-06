import React, { useState, useRef } from 'react';
import html2canvas from 'html2canvas-pro';
import { jsPDF } from 'jspdf';
import JSZip from 'jszip';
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
  Archive,
  Layers,
  Image as ImageIcon,
} from 'lucide-react';
import { SupportedLanguage } from '../types';
import { ZipProgressModal, ZipStage } from './ZipProgressModal';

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

function parseVal(valStr: string, isPercentageScale = 1): number {
  if (!valStr) return 0;
  let v = parseFloat(valStr);
  if (isNaN(v)) return 0;
  if (valStr.endsWith('%')) {
    v = (v / 100) * isPercentageScale;
  }
  return v;
}

function oklabToRgbStr(inputStr: string): string {
  return inputStr.replace(
    /oklab\(\s*([-\d.%]+)\s+([-\d.%]+)\s+([-\d.%]+)(?:\s*\/\s*([-\d.%]+))?\s*\)/gi,
    (_match, p1, p2, p3, p4) => {
      const l = parseVal(p1, 1);
      const a = parseVal(p2, 0.4);
      const b = parseVal(p3, 0.4);
      const alpha = p4 !== undefined ? parseVal(p4, 1) : 1;

      const l_ = l + 0.3963377774 * a + 0.2158037573 * b;
      const m_ = l - 0.1055613458 * a - 0.0638541728 * b;
      const s_ = l - 0.0894841775 * a - 1.291485548 * b;

      const l3 = l_ * l_ * l_;
      const m3 = m_ * m_ * m_;
      const s3 = s_ * s_ * s_;

      const rLin = +4.0767416621 * l3 - 3.3077115913 * m3 + 0.2309699292 * s3;
      const gLin = -1.2684380046 * l3 + 2.6097574011 * m3 - 0.3413193965 * s3;
      const bLin = -0.0041960863 * l3 - 0.7034186147 * m3 + 1.707614701 * s3;

      const gamma = (x: number) => {
        x = Math.max(0, Math.min(1, x));
        return x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(x, 1 / 2.4) - 0.055;
      };

      const r = Math.round(gamma(rLin) * 255);
      const g = Math.round(gamma(gLin) * 255);
      const bComp = Math.round(gamma(bLin) * 255);

      if (alpha < 1) {
        return `rgba(${r}, ${g}, ${bComp}, ${Number(alpha.toFixed(3))})`;
      }
      return `rgb(${r}, ${g}, ${bComp})`;
    }
  );
}

function oklchToRgbStr(inputStr: string): string {
  return inputStr.replace(
    /oklch\(\s*([-\d.%]+)\s+([-\d.%]+)\s+([-\d.%]+)(?:\s*\/\s*([-\d.%]+))?\s*\)/gi,
    (_match, p1, p2, p3, p4) => {
      const l = parseVal(p1, 1);
      const c = parseVal(p2, 0.4);
      let h = parseFloat(p3) || 0;
      if (p3 && p3.endsWith('deg')) h = parseFloat(p3);
      if (p3 && p3.endsWith('rad')) h = (parseFloat(p3) * 180) / Math.PI;
      const alpha = p4 !== undefined ? parseVal(p4, 1) : 1;

      const hRad = (h * Math.PI) / 180;
      const a = c * Math.cos(hRad);
      const b = c * Math.sin(hRad);

      const l_ = l + 0.3963377774 * a + 0.2158037573 * b;
      const m_ = l - 0.1055613458 * a - 0.0638541728 * b;
      const s_ = l - 0.0894841775 * a - 1.291485548 * b;

      const l3 = l_ * l_ * l_;
      const m3 = m_ * m_ * m_;
      const s3 = s_ * s_ * s_;

      const rLin = +4.0767416621 * l3 - 3.3077115913 * m3 + 0.2309699292 * s3;
      const gLin = -1.2684380046 * l3 + 2.6097574011 * m3 - 0.3413193965 * s3;
      const bLin = -0.0041960863 * l3 - 0.7034186147 * m3 + 1.707614701 * s3;

      const gamma = (x: number) => {
        x = Math.max(0, Math.min(1, x));
        return x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(x, 1 / 2.4) - 0.055;
      };

      const r = Math.round(gamma(rLin) * 255);
      const g = Math.round(gamma(gLin) * 255);
      const bComp = Math.round(gamma(bLin) * 255);

      if (alpha < 1) {
        return `rgba(${r}, ${g}, ${bComp}, ${Number(alpha.toFixed(3))})`;
      }
      return `rgb(${r}, ${g}, ${bComp})`;
    }
  );
}

function colorSrgbToRgbStr(inputStr: string): string {
  return inputStr.replace(
    /color\(\s*(?:srgb|display-p3)\s+([-\d.%]+)\s+([-\d.%]+)\s+([-\d.%]+)(?:\s*\/\s*([-\d.%]+))?\s*\)/gi,
    (_match, p1, p2, p3, p4) => {
      const r = Math.round(parseVal(p1, 1) * 255);
      const g = Math.round(parseVal(p2, 1) * 255);
      const b = Math.round(parseVal(p3, 1) * 255);
      const alpha = p4 !== undefined ? parseVal(p4, 1) : 1;
      if (alpha < 1) {
        return `rgba(${r}, ${g}, ${b}, ${Number(alpha.toFixed(3))})`;
      }
      return `rgb(${r}, ${g}, ${b})`;
    }
  );
}

function sanitizeAllUnsupportedColors(input: string): string {
  if (!input) return input;
  let res = input;
  if (res.includes('oklch')) {
    res = oklchToRgbStr(res);
  }
  if (res.includes('oklab')) {
    res = oklabToRgbStr(res);
  }
  if (res.includes('color(')) {
    res = colorSrgbToRgbStr(res);
  }
  return res;
}

const sanitizeOklchInDoc = (clonedDoc: Document, clonedEl: HTMLElement) => {
  const styleNodes = clonedDoc.querySelectorAll('style');
  styleNodes.forEach((styleEl) => {
    if (styleEl.textContent && (styleEl.textContent.includes('oklch') || styleEl.textContent.includes('oklab') || styleEl.textContent.includes('color('))) {
      styleEl.textContent = sanitizeAllUnsupportedColors(styleEl.textContent);
    }
  });

  const elements = [clonedEl, ...Array.from(clonedEl.querySelectorAll('*'))];
  elements.forEach((node) => {
    if (!(node instanceof Element)) return;
    const htmlNode = node as HTMLElement;

    const rawStyle = htmlNode.getAttribute('style');
    if (rawStyle && (rawStyle.includes('oklch') || rawStyle.includes('oklab') || rawStyle.includes('color('))) {
      htmlNode.setAttribute('style', sanitizeAllUnsupportedColors(rawStyle));
    }

    try {
      const win = clonedDoc.defaultView || window;
      const comp = win.getComputedStyle(htmlNode);
      const props = [
        'color',
        'background-color',
        'border-color',
        'border-top-color',
        'border-right-color',
        'border-bottom-color',
        'border-left-color',
        'outline-color',
        'fill',
        'stroke',
        'box-shadow',
        'background-image',
      ];
      props.forEach((prop) => {
        const val = comp.getPropertyValue(prop);
        if (val && (val.includes('oklch') || val.includes('oklab') || val.includes('color('))) {
          htmlNode.style.setProperty(prop, sanitizeAllUnsupportedColors(val), 'important');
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
  const [isExportingPngZip, setIsExportingPngZip] = useState<boolean>(false);
  const [isExportingSinglePng, setIsExportingSinglePng] = useState<boolean>(false);
  const [isExportingPdf, setIsExportingPdf] = useState<boolean>(false);
  const [copiedSuccess, setCopiedSuccess] = useState<boolean>(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const [zipProgress, setZipProgress] = useState<{
    isOpen: boolean;
    title: string;
    stage: ZipStage;
    percent: number;
    currentFile?: string;
    totalFiles?: number;
    processedFiles?: number;
    downloadFileName?: string;
    errorMessage?: string | null;
  }>({
    isOpen: false,
    title: 'Exporting Formatted PNGs (.zip)',
    stage: 'preparing',
    percent: 0,
  });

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

  // Calculates optimal rendering scale (default 3x) to keep output razor-sharp without exceeding browser canvas limits on huge files
  const getOptimalScale = (): number => {
    if (!cardRef.current) return 3;
    const height = cardRef.current.offsetHeight || 800;
    if (height * 3 > 16000) {
      return Math.max(1.5, Math.floor((15000 / height) * 10) / 10);
    }
    return 3;
  };

  // High DPI canvas generation
  const generateCanvas = async (): Promise<HTMLCanvasElement | null> => {
    if (!cardRef.current) return null;
    const scale = getOptimalScale();
    return await html2canvas(cardRef.current, {
      scale, // Razor-sharp 3x high-DPI
      useCORS: true,
      backgroundColor: null,
      logging: false,
      onclone: (clonedDoc, element) => {
        sanitizeOklchInDoc(clonedDoc, element as HTMLElement);
      },
    });
  };

  // Intelligently splits the rendered canvas across pages snapping cleanly between code lines
  const splitCanvasIntoPages = (
    canvas: HTMLCanvasElement,
    cardElement: HTMLElement | null,
    scale: number,
    pageMaxHeightPx: number
  ): HTMLCanvasElement[] => {
    if (canvas.height <= pageMaxHeightPx * 1.05) {
      return [canvas];
    }

    const rowBreakPoints: number[] = [];
    if (cardElement) {
      const cardRect = cardElement.getBoundingClientRect();
      const rows = Array.from(cardElement.querySelectorAll('tr'));
      rows.forEach((row) => {
        const rect = row.getBoundingClientRect();
        const bottomRel = (rect.bottom - cardRect.top) * scale;
        rowBreakPoints.push(bottomRel);
      });
    }

    const slices: HTMLCanvasElement[] = [];
    let currentY = 0;

    while (currentY < canvas.height) {
      const remainingH = canvas.height - currentY;
      if (remainingH <= pageMaxHeightPx * 1.08) {
        const sliceCanvas = document.createElement('canvas');
        sliceCanvas.width = canvas.width;
        sliceCanvas.height = remainingH;
        const ctx = sliceCanvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(
            canvas,
            0, currentY, canvas.width, remainingH,
            0, 0, canvas.width, remainingH
          );
          slices.push(sliceCanvas);
        }
        break;
      }

      const targetY = currentY + pageMaxHeightPx;
      let bestCutY = targetY;

      // Look for the last row that finishes before or at targetY
      for (let i = rowBreakPoints.length - 1; i >= 0; i--) {
        const rowBottom = rowBreakPoints[i];
        if (rowBottom <= targetY && rowBottom > currentY + pageMaxHeightPx * 0.4) {
          bestCutY = rowBottom;
          break;
        }
      }

      const sliceH = Math.min(Math.round(bestCutY - currentY), remainingH);
      if (sliceH <= 10) break;

      const sliceCanvas = document.createElement('canvas');
      sliceCanvas.width = canvas.width;
      sliceCanvas.height = sliceH;
      const ctx = sliceCanvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(
          canvas,
          0, currentY, canvas.width, sliceH,
          0, 0, canvas.width, sliceH
        );
        slices.push(sliceCanvas);
      }
      currentY += sliceH;
    }

    return slices.length > 0 ? slices : [canvas];
  };

  const handleExportPdf = async () => {
    try {
      setIsExportingPdf(true);
      setExportError(null);
      const canvas = await generateCanvas();
      if (!canvas) return;

      const cleanName = fileName.replace(/\.[^/.]+$/, '');
      const scale = getOptimalScale();

      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 12;
      const maxW = pageWidth - margin * 2;
      const maxH = pageHeight - margin * 2 - 8; // Leave room for page numbering

      // Calculate canvas pixels that fit comfortably on one A4 page without shrinking width
      const scaleRatio = maxW / canvas.width;
      const pageMaxHeightPx = maxH / scaleRatio;

      const slices = splitCanvasIntoPages(canvas, cardRef.current, scale, pageMaxHeightPx);
      const totalPages = slices.length;

      slices.forEach((slice, idx) => {
        if (idx > 0) {
          pdf.addPage();
        }

        const sliceRenderH = slice.height * scaleRatio;
        const imgData = slice.toDataURL('image/png');
        pdf.addImage(imgData, 'PNG', margin, margin, maxW, sliceRenderH);

        if (totalPages > 1) {
          pdf.setFontSize(8);
          pdf.setTextColor(140, 140, 140);
          pdf.text(
            `${fileName}  •  Page ${idx + 1} of ${totalPages}`,
            pageWidth / 2,
            pageHeight - 5,
            { align: 'center' }
          );
        }
      });

      pdf.save(`${cleanName}_code.pdf`);
    } catch (err: any) {
      console.error('PDF export error:', err);
      setExportError(err?.message || 'Failed to export PDF document');
    } finally {
      setIsExportingPdf(false);
    }
  };

  const handleExportPngZip = async () => {
    const cleanName = fileName.replace(/\.[^/.]+$/, '');
    const downloadFileName = `${cleanName}_pngs.zip`;

    try {
      setIsExportingPngZip(true);
      setExportError(null);
      setZipProgress({
        isOpen: true,
        title: 'Exporting High-Res PNGs (.zip)',
        stage: 'preparing',
        percent: 10,
        currentFile: 'Capturing 3x retina canvas...',
        downloadFileName,
        errorMessage: null,
      });

      const canvas = await generateCanvas();
      if (!canvas) {
        setZipProgress((prev) => ({ ...prev, isOpen: false }));
        return;
      }

      setZipProgress((prev) => ({
        ...prev,
        percent: 30,
        currentFile: 'Partitioning code across pages...',
      }));

      const scale = getOptimalScale();
      const zip = new JSZip();

      // Standard page aspect ratio (A4 height/width ~ 1.414)
      const pageMaxHeightPx = canvas.width * 1.414;
      const slices = splitCanvasIntoPages(canvas, cardRef.current, scale, pageMaxHeightPx);
      const totalFiles = slices.length > 1 ? slices.length + 2 : 2;

      setZipProgress((prev) => ({
        ...prev,
        percent: 40,
        totalFiles,
        processedFiles: 0,
        currentFile: 'Encoding PNG slices...',
      }));

      const getBlob = (c: HTMLCanvasElement): Promise<Blob> => {
        return new Promise((resolve, reject) => {
          c.toBlob((blob) => {
            if (blob) resolve(blob);
            else reject(new Error('Failed to create PNG blob'));
          }, 'image/png');
        });
      };

      if (slices.length > 1) {
        for (let i = 0; i < slices.length; i++) {
          const sliceName = `${cleanName}_page_${i + 1}.png`;
          setZipProgress((prev) => ({
            ...prev,
            percent: Math.round(40 + (i / slices.length) * 15),
            currentFile: sliceName,
            processedFiles: i + 1,
          }));
          const blob = await getBlob(slices[i]);
          zip.file(sliceName, blob);
        }
        const fullBlob = await getBlob(canvas);
        zip.file(`${cleanName}_full_continuous.png`, fullBlob);
      } else {
        const fullBlob = await getBlob(canvas);
        zip.file(`${cleanName}_highres.png`, fullBlob);
      }

      zip.file(
        'info.txt',
        `NBonline IDE Code Export\nFile: ${fileName}\nLanguage: ${language}\nTotal Lines: ${codeLines.length}\nPages: ${slices.length}\nRender Scale: ${scale}x\nExport Date: ${new Date().toLocaleString()}\n`
      );

      setZipProgress((prev) => ({
        ...prev,
        stage: 'compressing',
        percent: 58,
        currentFile: 'Starting DEFLATE compression...',
      }));

      const zipBlob = await zip.generateAsync(
        {
          type: 'blob',
          compression: 'DEFLATE',
          compressionOptions: { level: 6 },
        },
        (metadata) => {
          setZipProgress((prev) => ({
            ...prev,
            stage: 'compressing',
            percent: Math.min(99, Math.round(58 + (metadata.percent * 0.4))),
            currentFile: metadata.currentFile || 'Compressing PNG images...',
          }));
        }
      );

      setZipProgress((prev) => ({
        ...prev,
        stage: 'ready',
        percent: 100,
        currentFile: 'Archive ready for download',
      }));

      const url = URL.createObjectURL(zipBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = downloadFileName;
      link.click();
      URL.revokeObjectURL(url);
    } catch (err: any) {
      console.error('PNG ZIP export error:', err);
      const msg = err?.message || 'Failed to export PNG ZIP archive';
      setExportError(msg);
      setZipProgress((prev) => ({
        ...prev,
        stage: 'error',
        errorMessage: msg,
      }));
    } finally {
      setIsExportingPngZip(false);
    }
  };

  const handleExportSinglePng = async () => {
    try {
      setIsExportingSinglePng(true);
      setExportError(null);
      const canvas = await generateCanvas();
      if (!canvas) return;
      const dataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      const cleanName = fileName.replace(/\.[^/.]+$/, '');
      link.download = `${cleanName}_full_highres.png`;
      link.href = dataUrl;
      link.click();
    } catch (err: any) {
      console.error('PNG export error:', err);
      setExportError(err?.message || 'Failed to export PNG image');
    } finally {
      setIsExportingSinglePng(false);
    }
  };

  const handleCopyImage = async () => {
    try {
      setExportError(null);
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
        } catch (clipErr: any) {
          console.error('Clipboard copy error:', clipErr);
          setExportError('Clipboard write permission denied or unsupported in this browser context');
        }
      });
    } catch (err: any) {
      console.error('Copy image error:', err);
      setExportError(err?.message || 'Failed to copy image to clipboard');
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
              <h2 className="text-sm font-semibold text-white flex items-center gap-2 flex-wrap">
                <span>Export Formatted Code Image & PDF</span>
                <span className="px-2 py-0.5 bg-sky-500/20 text-sky-300 text-[10px] rounded-full font-mono font-medium">
                  {language.toUpperCase()}
                </span>
                <span className="px-2 py-0.5 bg-white/10 text-gray-300 text-[10px] rounded-full font-mono">
                  {codeLines.length} lines • ~{Math.max(1, Math.ceil(codeLines.length / 38))} {Math.ceil(codeLines.length / 38) === 1 ? 'page' : 'pages'}
                </span>
              </h2>
              <p className="text-xs text-[#858585]">
                Ultra-crisp 3x render scale. Multi-page PDF spans across pages; PNGs zipped with individual pages + continuous snapshot.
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

        {exportError && (
          <div className="px-5 py-2.5 bg-rose-500/15 border-b border-rose-500/30 text-rose-300 text-xs flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="font-semibold">Notice:</span>
              <span>{exportError}</span>
            </div>
            <button
              onClick={() => setExportError(null)}
              className="text-rose-400 hover:text-white text-xs cursor-pointer ml-4 font-medium"
            >
              Dismiss
            </button>
          </div>
        )}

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
            <div className="w-full max-w-3xl">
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
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyImage}
              className="px-3 py-2 rounded-lg bg-[#333333] hover:bg-[#444444] text-gray-200 hover:text-white font-medium text-xs flex items-center gap-1.5 cursor-pointer transition-colors shadow-xs"
              title="Copy snapshot directly to clipboard"
            >
              {copiedSuccess ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span className="text-emerald-400">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-sky-400" />
                  <span>Copy PNG</span>
                </>
              )}
            </button>

            <button
              onClick={handleExportSinglePng}
              disabled={isExportingSinglePng}
              className="px-3 py-2 rounded-lg bg-[#333333] hover:bg-[#444444] text-gray-300 hover:text-white font-medium text-xs flex items-center gap-1.5 cursor-pointer transition-colors shadow-xs disabled:opacity-50"
              title="Download single uncut high-resolution PNG"
            >
              <ImageIcon className="w-3.5 h-3.5 text-emerald-400" />
              <span>{isExportingSinglePng ? 'Saving...' : 'Single PNG'}</span>
            </button>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={onClose}
              className="px-3.5 py-2 rounded-lg text-xs font-medium text-gray-400 hover:text-white hover:bg-[#333333] transition-colors cursor-pointer"
            >
              Cancel
            </button>

            {/* Export PDF Button - Multi-page spanning */}
            <button
              onClick={handleExportPdf}
              disabled={isExportingPdf}
              className="px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 active:scale-98 text-white font-medium text-xs flex items-center gap-2 cursor-pointer transition-all shadow-md disabled:opacity-50"
              title="Export formatted code as a multi-page PDF document"
            >
              <FileText className="w-4 h-4" />
              <span>
                {isExportingPdf
                  ? 'Generating PDF...'
                  : `Export as PDF ${codeLines.length > 38 ? '(Multi-page)' : ''}`}
              </span>
            </button>

            {/* Export PNGs Button - High-res + Zipped */}
            <button
              onClick={handleExportPngZip}
              disabled={isExportingPngZip}
              className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 active:scale-98 text-white font-semibold text-xs flex items-center gap-2 cursor-pointer transition-all shadow-md disabled:opacity-50"
              title="Export high-resolution PNG pages compressed into a .zip archive"
            >
              <Archive className="w-4 h-4" />
              <span>
                {isExportingPngZip ? 'Compressing ZIP...' : 'Export PNGs (.zip)'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Visual ZIP Compression Progress Indicator Modal */}
      <ZipProgressModal
        isOpen={zipProgress.isOpen}
        title={zipProgress.title}
        stage={zipProgress.stage}
        percent={zipProgress.percent}
        currentFile={zipProgress.currentFile}
        totalFiles={zipProgress.totalFiles}
        processedFiles={zipProgress.processedFiles}
        downloadFileName={zipProgress.downloadFileName}
        errorMessage={zipProgress.errorMessage}
        onClose={() => setZipProgress((prev) => ({ ...prev, isOpen: false }))}
      />
    </div>
  );
};
