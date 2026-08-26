/* eslint-disable @typescript-eslint/no-explicit-any */
import { ExtensionItem, FileItem } from '../types';

export interface TodoItem {
  id: string;
  fileId: string;
  fileName: string;
  line: number;
  col: number;
  tag: 'TODO' | 'FIXME' | 'BUG' | 'NOTE' | 'HACK' | 'OPTIMIZE' | 'REVIEW';
  text: string;
  raw: string;
}

export interface CodeMetrics {
  totalLines: number;
  codeLines: number;
  commentLines: number;
  blankLines: number;
  wordCount: number;
  charCount: number;
  readingTimeSec: number;
  complexityScore: number;
  complexityLabel: 'Simple' | 'Moderate' | 'Complex';
}

export interface RegexMatchGroup {
  index: number;
  match: string;
  groups: string[];
  namedGroups: Record<string, string>;
  start: number;
  end: number;
}

export interface RegexTestResult {
  isValid: boolean;
  error?: string;
  matches: RegexMatchGroup[];
  matchCount: number;
  replacedText?: string;
}

export interface ColorToken {
  value: string;
  index: number;
  line: number;
}

/**
 * Check if a specific extension is both installed and enabled
 */
export function isExtensionActive(extensions: ExtensionItem[], extId: string): boolean {
  const ext = extensions.find((e) => e.id === extId);
  return !!(ext && ext.isInstalled && ext.isEnabled);
}

/**
 * Format Python Code using PEP 8 rules (Python Black simulation)
 */
export function formatPythonCode(code: string): string {
  if (!code.trim()) return code;

  const lines = code.split('\n');
  const formattedLines: string[] = [];
  let prevBlank = false;

  for (let i = 0; i < lines.length; i++) {
    let line = lines[i];

    // Strip trailing whitespaces
    line = line.replace(/\s+$/, '');

    // Skip consecutive multiple blank lines (PEP 8 specifies max 2 at top level, 1 inside classes)
    if (line.trim() === '') {
      if (!prevBlank) {
        formattedLines.push('');
        prevBlank = true;
      }
      continue;
    }
    prevBlank = false;

    // Detect indentation
    const indentMatch = line.match(/^(\s*)/);
    const indent = indentMatch ? indentMatch[1] : '';
    let content = line.slice(indent.length);

    // If it's a comment, keep standard space after #
    if (content.startsWith('#')) {
      if (!content.startsWith('# ') && !content.startsWith('#!')) {
        content = '# ' + content.slice(1);
      }
      formattedLines.push(indent + content);
      continue;
    }

    // Space operators outside strings
    // Format = , ==, !=, <=, >=, +, -, *, /, %, +=, -=, *=, /=
    if (!content.includes('"""') && !content.includes("'''")) {
      // Normalize comma spacing: a,b -> a, b
      content = content.replace(/,([^\s)\]}])/g, ', $1');
      // Normalize colon spacing in dicts / type hints (but not :: or slices)
      content = content.replace(/([a-zA-Z0-9_])\s*:\s*([a-zA-Z0-9_'"[])/g, '$1: $2');
      // Normalize simple assignments a=1 -> a = 1 (avoiding keyword args in calls if possible)
      if (!content.includes('(') || content.startsWith('def ') || content.startsWith('class ')) {
        content = content.replace(/([a-zA-Z0-9_])\s*([=+\-*/%]=|[=+\-*/%])\s*([a-zA-Z0-9_'"])/g, '$1 $2 $3');
      }
    }

    formattedLines.push(indent + content);
  }

  // Ensure single trailing newline
  let result = formattedLines.join('\n');
  if (!result.endsWith('\n')) {
    result += '\n';
  }
  return result;
}

/**
 * Format JS/TS/JSON/HTML/CSS/Markdown (Prettier simulation)
 */
export function formatGenericCode(code: string, language: string, tabSize: number = 2): string {
  if (!code.trim()) return code;

  // JSON formatting
  if (language === 'json') {
    try {
      const parsed = JSON.parse(code);
      return JSON.stringify(parsed, null, tabSize) + '\n';
    } catch {
      return code;
    }
  }

  const lines = code.split('\n');
  const formattedLines: string[] = [];
  let currentIndentLevel = 0;
  const indentStr = ' '.repeat(tabSize);

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i].trim();

    if (rawLine === '') {
      formattedLines.push('');
      continue;
    }

    // Reduce indent for closing braces / tags
    if (
      rawLine.startsWith('}') ||
      rawLine.startsWith(']') ||
      rawLine.startsWith(');') ||
      rawLine.startsWith('</') ||
      rawLine.startsWith('?>')
    ) {
      currentIndentLevel = Math.max(0, currentIndentLevel - 1);
    }

    let lineContent = rawLine;

    // Normalize comma spacing
    lineContent = lineContent.replace(/,([^\s)\]}])/g, ', $1');

    // Add current indent
    formattedLines.push(indentStr.repeat(currentIndentLevel) + lineContent);

    // Increase indent for opening braces / tags
    const openBraces = (rawLine.match(/[{[(]/g) || []).length;
    const closeBraces = (rawLine.match(/[}\])]/g) || []).length;
    const netChange = openBraces - closeBraces;

    if (netChange > 0) {
      currentIndentLevel += netChange;
    } else if (
      (language === 'html' || language === 'typescript' || language === 'javascript') &&
      rawLine.match(/<[a-zA-Z0-9]+[^>]*[^/]>/) &&
      !rawLine.match(/<\/[a-zA-Z0-9]+>/) &&
      !rawLine.endsWith('/>')
    ) {
      currentIndentLevel++;
    }
  }

  let result = formattedLines.join('\n');
  if (!result.endsWith('\n')) result += '\n';
  return result;
}

/**
 * Master Code Formatter utilizing enabled extension plugins
 */
export function formatCodeWithExtensions(
  code: string,
  language: string,
  extensions: ExtensionItem[],
  tabSize: number = 4
): { formatted: string; changed: boolean; formatterName: string } {
  const isBlackActive = isExtensionActive(extensions, 'ext_python_black');
  const isPrettierActive = isExtensionActive(extensions, 'ext_prettier');

  if (language === 'python') {
    if (!isBlackActive) {
      return { formatted: code, changed: false, formatterName: 'None (Python Black extension disabled)' };
    }
    const formatted = formatPythonCode(code);
    return { formatted, changed: formatted !== code, formatterName: 'Python Black Formatter v24.3.0' };
  }

  if (['javascript', 'typescript', 'json', 'html', 'css', 'markdown', 'yaml'].includes(language)) {
    if (!isPrettierActive) {
      return { formatted: code, changed: false, formatterName: 'None (Prettier extension disabled)' };
    }
    const formatted = formatGenericCode(code, language, tabSize <= 2 ? 2 : tabSize);
    return { formatted, changed: formatted !== code, formatterName: 'Prettier Code Formatter v3.2.5' };
  }

  return { formatted: code, changed: false, formatterName: 'Default Formatter' };
}

/**
 * Todo Tree scanner for TODO, FIXME, BUG, NOTE, HACK, OPTIMIZE
 */
export function extractTodoItems(files: FileItem[]): TodoItem[] {
  const todos: TodoItem[] = [];
  const regex = /\b(TODO|FIXME|BUG|NOTE|HACK|OPTIMIZE|REVIEW)(?::|\s)\s*(.+)$/i;

  files.forEach((file) => {
    const lines = (file.content || '').split('\n');
    lines.forEach((line, idx) => {
      const match = line.match(regex);
      if (match) {
        const tagUpper = match[1].toUpperCase() as TodoItem['tag'];
        todos.push({
          id: `${file.id}_line_${idx + 1}`,
          fileId: file.id,
          fileName: file.name,
          line: idx + 1,
          col: match.index || 0,
          tag: tagUpper,
          text: match[2].trim(),
          raw: line.trim(),
        });
      }
    });
  });

  return todos;
}

/**
 * Real-time Code Metrics and Complexity analysis
 */
export function calculateCodeMetrics(code: string, language: string): CodeMetrics {
  const lines = code.split('\n');
  const totalLines = lines.length;
  let blankLines = 0;
  let commentLines = 0;
  let codeLines = 0;
  let complexityScore = 1;

  const commentPrefix = language === 'python' || language === 'bash' || language === 'yaml' ? '#' : '//';

  lines.forEach((l) => {
    const trimmed = l.trim();
    if (!trimmed) {
      blankLines++;
    } else if (trimmed.startsWith(commentPrefix) || trimmed.startsWith('/*') || trimmed.startsWith('*')) {
      commentLines++;
    } else {
      codeLines++;

      // Cyclomatic complexity heuristics (branching points)
      if (/\b(if|elif|else if|while|for|switch|case|catch|except|&&|\|\||and|or)\b/.test(trimmed)) {
        complexityScore++;
      }
    }
  });

  const wordCount = code.trim() ? code.trim().split(/\s+/).length : 0;
  const charCount = code.length;
  const readingTimeSec = Math.ceil(wordCount / 3.5); // ~200 wpm

  let complexityLabel: 'Simple' | 'Moderate' | 'Complex' = 'Simple';
  if (complexityScore > 15) complexityLabel = 'Complex';
  else if (complexityScore > 6) complexityLabel = 'Moderate';

  return {
    totalLines,
    codeLines,
    commentLines,
    blankLines,
    wordCount,
    charCount,
    readingTimeSec,
    complexityScore,
    complexityLabel,
  };
}

/**
 * Generate Python Docstrings with Google / PEP 257 format
 */
export function generatePythonDocstring(functionDefLine: string): string {
  const trimmed = functionDefLine.trim();
  const match = trimmed.match(/def\s+([a-zA-Z0-9_]+)\s*\((.*?)\)(?:\s*->\s*([a-zA-Z0-9_[\]., ]+))?:/);

  if (!match) {
    return `    """\n    Summary of function.\n\n    Args:\n        param1: Description.\n\n    Returns:\n        Description of return value.\n    """`;
  }

  const [, funcName, paramsRaw, returnType] = match;
  const params = paramsRaw
    .split(',')
    .map((p) => p.trim())
    .filter((p) => p && p !== 'self' && p !== 'cls');

  const argsSection =
    params.length > 0
      ? `\n    Args:\n` +
        params
          .map((param) => {
            const [name, type] = param.split(':').map((s) => s.trim());
            return `        ${name}${type ? ` (${type})` : ''}: Description for ${name}.`;
          })
          .join('\n')
      : '';

  const returnsSection = returnType
    ? `\n    Returns:\n        ${returnType}: Result description.`
    : `\n    Returns:\n        Result description.`;

  return `    """${funcName.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}.\n${argsSection}${returnsSection}\n    """`;
}

/**
 * Convert JSON to TypeScript interfaces or Python @dataclass models
 */
export function convertJsonToTypes(
  jsonString: string,
  targetLang: 'typescript' | 'python_dataclass' | 'go_struct' | 'rust_struct',
  rootName: string = 'RootModel'
): { success: boolean; result: string; error?: string } {
  try {
    const data = JSON.parse(jsonString);

    if (targetLang === 'typescript') {
      const interfaces: string[] = [];

      function parseTsObject(obj: any, name: string): string {
        if (typeof obj !== 'object' || obj === null) return 'any';
        if (Array.isArray(obj)) {
          if (obj.length === 0) return 'any[]';
          const elemType = typeof obj[0] === 'object' && obj[0] !== null ? `${name}Item` : typeof obj[0];
          if (typeof obj[0] === 'object' && obj[0] !== null) {
            parseTsObject(obj[0], `${name}Item`);
          }
          return `${elemType}[]`;
        }

        const lines: string[] = [];
        for (const [key, val] of Object.entries(obj)) {
          let typeStr = 'any';
          if (typeof val === 'string') typeStr = 'string';
          else if (typeof val === 'number') typeStr = 'number';
          else if (typeof val === 'boolean') typeStr = 'boolean';
          else if (val === null) typeStr = 'null | any';
          else if (Array.isArray(val)) {
            const childName = `${name}_${key.replace(/[^a-zA-Z0-9_]/g, '')}`;
            typeStr = parseTsObject(val, childName);
          } else if (typeof val === 'object') {
            const childName = `${name}_${key.replace(/[^a-zA-Z0-9_]/g, '')}`;
            parseTsObject(val, childName);
            typeStr = childName;
          }
          lines.push(`  ${key}: ${typeStr};`);
        }

        const res = `export interface ${name} {\n${lines.join('\n')}\n}`;
        interfaces.push(res);
        return name;
      }

      parseTsObject(data, rootName);
      return { success: true, result: interfaces.reverse().join('\n\n') };
    }

    if (targetLang === 'python_dataclass') {
      const classes: string[] = [];

      function parsePyObject(obj: any, name: string): string {
        if (typeof obj !== 'object' || obj === null) return 'Any';
        if (Array.isArray(obj)) {
          if (obj.length === 0) return 'List[Any]';
          const elemType = typeof obj[0] === 'object' && obj[0] !== null ? `${name}Item` : 'str';
          if (typeof obj[0] === 'object' && obj[0] !== null) {
            parsePyObject(obj[0], `${name}Item`);
          }
          return `List[${elemType}]`;
        }

        const lines: string[] = [];
        for (const [key, val] of Object.entries(obj)) {
          let typeStr = 'Any';
          if (typeof val === 'string') typeStr = 'str';
          else if (typeof val === 'number') typeStr = Number.isInteger(val) ? 'int' : 'float';
          else if (typeof val === 'boolean') typeStr = 'bool';
          else if (val === null) typeStr = 'Optional[Any] = None';
          else if (Array.isArray(val)) {
            const childName = `${name}_${key}`;
            typeStr = parsePyObject(val, childName);
          } else if (typeof val === 'object') {
            const childName = `${name}_${key}`;
            parsePyObject(val, childName);
            typeStr = childName;
          }
          lines.push(`    ${key}: ${typeStr}`);
        }

        const res = `@dataclass\nclass ${name}:\n${lines.join('\n') || '    pass'}`;
        classes.push(res);
        return name;
      }

      parsePyObject(data, rootName);
      const imports = `from dataclasses import dataclass\nfrom typing import List, Optional, Any, Dict\n\n`;
      return { success: true, result: imports + classes.reverse().join('\n\n') };
    }

    return { success: true, result: JSON.stringify(data, null, 2) };
  } catch (err: any) {
    return { success: false, result: '', error: err.message || 'Invalid JSON input' };
  }
}

/**
 * Execute interactive Regex Evaluator
 */
export function executeRegexTest(
  pattern: string,
  flags: string,
  testString: string,
  replacement?: string
): RegexTestResult {
  if (!pattern) {
    return { isValid: true, matches: [], matchCount: 0, replacedText: testString };
  }

  try {
    const reg = new RegExp(pattern, flags);
    const matches: RegexMatchGroup[] = [];

    if (flags.includes('g')) {
      let match: RegExpExecArray | null;
      let iterations = 0;
      while ((match = reg.exec(testString)) !== null && iterations < 1000) {
        iterations++;
        matches.push({
          index: match.index,
          match: match[0],
          groups: match.slice(1),
          namedGroups: match.groups || {},
          start: match.index,
          end: match.index + match[0].length,
        });
        if (match.index === reg.lastIndex) reg.lastIndex++;
      }
    } else {
      const match = reg.exec(testString);
      if (match) {
        matches.push({
          index: match.index,
          match: match[0],
          groups: match.slice(1),
          namedGroups: match.groups || {},
          start: match.index,
          end: match.index + match[0].length,
        });
      }
    }

    let replacedText: string | undefined;
    if (replacement !== undefined) {
      try {
        replacedText = testString.replace(new RegExp(pattern, flags), replacement);
      } catch {
        replacedText = testString;
      }
    }

    return {
      isValid: true,
      matches,
      matchCount: matches.length,
      replacedText,
    };
  } catch (err: any) {
    return {
      isValid: false,
      error: err.message,
      matches: [],
      matchCount: 0,
    };
  }
}

/**
 * Color Hex and RGB token extractor for CSS color swatch badges
 */
export function extractColorTokens(text: string): ColorToken[] {
  const tokens: ColorToken[] = [];
  const lines = text.split('\n');
  const hexRegex = /#(?:[0-9a-fA-F]{3,4}){1,2}\b|rgba?\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*(?:,\s*[\d.]+\s*)?\)|hsla?\(\s*\d+\s*,\s*[\d.]+%?\s*,\s*[\d.]+%?\s*(?:,\s*[\d.]+\s*)?\)/gi;

  lines.forEach((line, lineIdx) => {
    let match: RegExpExecArray | null;
    while ((match = hexRegex.exec(line)) !== null) {
      tokens.push({
        value: match[0],
        index: match.index,
        line: lineIdx + 1,
      });
    }
  });

  return tokens;
}
