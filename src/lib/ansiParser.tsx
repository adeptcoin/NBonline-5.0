import React from 'react';

/**
 * ANSI Color Palette & Parser for terminal and Python colored text output.
 * Supports:
 * - 16 standard ANSI colors (foreground & background)
 * - 256-color palette (38;5;n & 48;5;n)
 * - 24-bit TrueColor RGB (38;2;r;g;b & 48;2;r;g;b)
 * - Styles: Bold, Dim, Italic, Underline, Invert/Reverse, Strikethrough
 * - Seamless clean stripping of ANSI codes
 * - React component <AnsiRenderer /> & pure HTML generator ansiToHtml()
 */

// 16 Standard & Bright Colors
const ANSI_FG_COLORS: Record<number, string> = {
  30: '#475569', // Black / Dark Slate
  31: '#f87171', // Red
  32: '#4ade80', // Green
  33: '#facc15', // Yellow
  34: '#60a5fa', // Blue
  35: '#e879f9', // Magenta
  36: '#38bdf8', // Cyan
  37: '#e2e8f0', // White
  90: '#94a3b8', // Bright Black (Gray)
  91: '#ef4444', // Bright Red
  92: '#22c55e', // Bright Green
  93: '#eab308', // Bright Yellow
  94: '#3b82f6', // Bright Blue
  95: '#d946ef', // Bright Magenta
  96: '#06b6d4', // Bright Cyan
  97: '#ffffff', // Bright White
};

const ANSI_BG_COLORS: Record<number, string> = {
  40: '#0f172a', // Black
  41: '#7f1d1d', // Red
  42: '#14532d', // Green
  43: '#713f12', // Yellow
  44: '#1e3a8a', // Blue
  45: '#701a75', // Magenta
  46: '#164e63', // Cyan
  47: '#94a3b8', // White
  100: '#334155', // Bright Black
  101: '#991b1b', // Bright Red
  102: '#166534', // Bright Green
  103: '#854d0e', // Bright Yellow
  104: '#1e40af', // Bright Blue
  105: '#86198f', // Bright Magenta
  106: '#155e75', // Bright Cyan
  107: '#e2e8f0', // Bright White
};

/** Convert 256-color palette index to CSS rgb/hex */
export function get256Color(n: number): string {
  if (n < 0 || n > 255) return '#ffffff';
  if (n in ANSI_FG_COLORS) return ANSI_FG_COLORS[n];
  if (n < 8) return ANSI_FG_COLORS[30 + n] || '#cccccc';
  if (n < 16) return ANSI_FG_COLORS[90 + (n - 8)] || '#ffffff';
  if (n >= 16 && n <= 231) {
    const idx = n - 16;
    const rIdx = Math.floor(idx / 36);
    const gIdx = Math.floor((idx % 36) / 6);
    const bIdx = idx % 6;
    const steps = [0, 95, 135, 175, 215, 255];
    return `rgb(${steps[rIdx]}, ${steps[gIdx]}, ${steps[bIdx]})`;
  }
  // Grayscale ramp 232-255
  const gray = 8 + (n - 232) * 10;
  return `rgb(${gray}, ${gray}, ${gray})`;
}

export interface AnsiSpan {
  text: string;
  style: React.CSSProperties;
}

interface ParserState {
  fg?: string;
  bg?: string;
  bold: boolean;
  dim: boolean;
  italic: boolean;
  underline: boolean;
  strikethrough: boolean;
  invert: boolean;
}

function createDefaultState(): ParserState {
  return {
    fg: undefined,
    bg: undefined,
    bold: false,
    dim: false,
    italic: false,
    underline: false,
    strikethrough: false,
    invert: false,
  };
}

function stateToStyle(state: ParserState, defaultColor?: string): React.CSSProperties {
  const style: React.CSSProperties = {};

  let effectiveFg = state.fg || defaultColor;
  let effectiveBg = state.bg;

  if (state.invert) {
    const temp = effectiveFg;
    effectiveFg = effectiveBg || '#000000';
    effectiveBg = temp || '#ffffff';
  }

  if (effectiveFg) style.color = effectiveFg;
  if (effectiveBg) {
    style.backgroundColor = effectiveBg;
    style.padding = '0 2px';
    style.borderRadius = '2px';
  }

  if (state.bold) style.fontWeight = 'bold';
  if (state.dim) style.opacity = 0.65;
  if (state.italic) style.fontStyle = 'italic';

  const textDecorations: string[] = [];
  if (state.underline) textDecorations.push('underline');
  if (state.strikethrough) textDecorations.push('line-through');
  if (textDecorations.length > 0) {
    style.textDecoration = textDecorations.join(' ');
  }

  return style;
}

/**
 * Strips all ANSI escape codes from a string
 */
export function stripAnsi(str: string): string {
  if (!str) return '';
  return str
    .replace(/\x1b\[[0-9;]*[a-zA-Z]/g, '')
    .replace(/\u001b\[[0-9;]*[a-zA-Z]/g, '')
    .replace(/\r(?!\n)/g, '');
}

/**
 * Checks if a string contains any ANSI escape codes
 */
export function hasAnsiCodes(str: string): boolean {
  if (!str) return false;
  return /\x1b\[|\u001b\[/.test(str);
}

/**
 * Parses an ANSI formatted string into an array of styled spans
 */
export function parseAnsiToSpans(input: string, defaultColor?: string): AnsiSpan[] {
  if (!input) return [];

  // Remove non-SGR cursor control sequences like clear-line (\x1b[K)
  const cleaned = input.replace(/\x1b\[[0-9;]*[A-LN-Z]/g, '');

  const regex = /(?:\x1b|\u001b)\[([0-9;]*)m/g;
  const spans: AnsiSpan[] = [];
  const state: ParserState = createDefaultState();

  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(cleaned)) !== null) {
    const textBefore = cleaned.substring(lastIndex, match.index);
    if (textBefore.length > 0) {
      spans.push({
        text: textBefore,
        style: stateToStyle(state, defaultColor),
      });
    }

    const rawCodes = match[1] ? match[1].split(';').map((s) => parseInt(s, 10) || 0) : [0];
    let i = 0;
    while (i < rawCodes.length) {
      const code = rawCodes[i];

      if (code === 0) {
        Object.assign(state, createDefaultState());
      } else if (code === 1) {
        state.bold = true;
      } else if (code === 2) {
        state.dim = true;
      } else if (code === 3) {
        state.italic = true;
      } else if (code === 4) {
        state.underline = true;
      } else if (code === 7) {
        state.invert = true;
      } else if (code === 9) {
        state.strikethrough = true;
      } else if (code === 21 || code === 22) {
        state.bold = false;
        state.dim = false;
      } else if (code === 23) {
        state.italic = false;
      } else if (code === 24) {
        state.underline = false;
      } else if (code === 27) {
        state.invert = false;
      } else if (code === 29) {
        state.strikethrough = false;
      } else if (code in ANSI_FG_COLORS) {
        state.fg = ANSI_FG_COLORS[code];
      } else if (code === 39) {
        state.fg = undefined;
      } else if (code in ANSI_BG_COLORS) {
        state.bg = ANSI_BG_COLORS[code];
      } else if (code === 49) {
        state.bg = undefined;
      } else if (code === 38) {
        // Extended foreground (256 or TrueColor)
        const sub = rawCodes[i + 1];
        if (sub === 5 && i + 2 < rawCodes.length) {
          state.fg = get256Color(rawCodes[i + 2]);
          i += 2;
        } else if (sub === 2 && i + 4 < rawCodes.length) {
          state.fg = `rgb(${rawCodes[i + 2]}, ${rawCodes[i + 3]}, ${rawCodes[i + 4]})`;
          i += 4;
        }
      } else if (code === 48) {
        // Extended background (256 or TrueColor)
        const sub = rawCodes[i + 1];
        if (sub === 5 && i + 2 < rawCodes.length) {
          state.bg = get256Color(rawCodes[i + 2]);
          i += 2;
        } else if (sub === 2 && i + 4 < rawCodes.length) {
          state.bg = `rgb(${rawCodes[i + 2]}, ${rawCodes[i + 3]}, ${rawCodes[i + 4]})`;
          i += 4;
        }
      }
      i++;
    }

    lastIndex = regex.lastIndex;
  }

  const trailing = cleaned.substring(lastIndex);
  if (trailing.length > 0) {
    spans.push({
      text: trailing,
      style: stateToStyle(state, defaultColor),
    });
  }

  return spans;
}

/**
 * Escapes HTML entities
 */
function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/**
 * Converts ANSI string to safe HTML string with inline CSS
 */
export function ansiToHtml(input: string, defaultColor?: string): string {
  const spans = parseAnsiToSpans(input, defaultColor);
  return spans
    .map((span) => {
      const styles: string[] = [];
      if (span.style.color) styles.push(`color:${span.style.color}`);
      if (span.style.backgroundColor) styles.push(`background-color:${span.style.backgroundColor}`);
      if (span.style.fontWeight) styles.push(`font-weight:${span.style.fontWeight}`);
      if (span.style.fontStyle) styles.push(`font-style:${span.style.fontStyle}`);
      if (span.style.textDecoration) styles.push(`text-decoration:${span.style.textDecoration}`);
      if (span.style.opacity) styles.push(`opacity:${span.style.opacity}`);

      const styleAttr = styles.length > 0 ? ` style="${styles.join(';')}"` : '';
      return `<span${styleAttr}>${escapeHtml(span.text)}</span>`;
    })
    .join('');
}

interface AnsiRendererProps {
  text: string;
  defaultColor?: string;
  className?: string;
}

/**
 * High-performance React component to render text with ANSI color codes.
 * If no ANSI codes are detected, it renders directly for maximum efficiency.
 */
export const AnsiRenderer: React.FC<AnsiRendererProps> = React.memo(({ text, defaultColor, className }) => {
  if (!text) return null;

  if (!hasAnsiCodes(text)) {
    return <span className={className}>{text}</span>;
  }

  const spans = parseAnsiToSpans(text, defaultColor);

  return (
    <span className={className}>
      {spans.map((span, idx) => (
        <span key={idx} style={span.style}>
          {span.text}
        </span>
      ))}
    </span>
  );
});
