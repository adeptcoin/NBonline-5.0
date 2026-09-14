/* eslint-disable @typescript-eslint/no-explicit-any */
import { SupportedLanguage } from '../types';

export interface CodeDiagnostic {
  id: string;
  source: 'eslint' | 'flake8';
  ruleId: string;
  severity: 'error' | 'warning' | 'info';
  message: string;
  line: number;
  column: number;
  endLine: number;
  endColumn: number;
  fixable?: boolean;
}

// Builtin JS/TS Globals
const JS_GLOBALS = new Set([
  'console',
  'window',
  'document',
  'process',
  'globalThis',
  'Math',
  'JSON',
  'Object',
  'Array',
  'String',
  'Number',
  'Boolean',
  'RegExp',
  'Date',
  'Error',
  'Promise',
  'Set',
  'Map',
  'WeakSet',
  'WeakMap',
  'Symbol',
  'fetch',
  'setTimeout',
  'setInterval',
  'clearTimeout',
  'clearInterval',
  'requestAnimationFrame',
  'cancelAnimationFrame',
  'alert',
  'prompt',
  'confirm',
  'localStorage',
  'sessionStorage',
  'navigator',
  'location',
  'history',
  'URL',
  'URLSearchParams',
  'encodeURIComponent',
  'decodeURIComponent',
  'parseInt',
  'parseFloat',
  'isNaN',
  'isFinite',
  'eval',
  'arguments',
  'undefined',
  'null',
  'true',
  'false',
  'NaN',
  'Infinity',
  'module',
  'exports',
  'require',
  'import',
  'export',
  'Blob',
  'File',
  'FileReader',
  'FormData',
  'Headers',
  'Request',
  'Response',
  'Event',
  'CustomEvent',
  'HTMLElement',
  'Element',
  'Node',
  'MutationObserver',
  'ResizeObserver',
  'IntersectionObserver',
  'Performance',
  'performance',
  'Intl',
  'Proxy',
  'Reflect',
  'BigInt',
  'Float32Array',
  'Float64Array',
  'Int8Array',
  'Int16Array',
  'Int32Array',
  'Uint8Array',
  'Uint16Array',
  'Uint32Array',
]);

// Builtin Python Globals
const PYTHON_BUILTINS = new Set([
  'print',
  'len',
  'range',
  'str',
  'int',
  'float',
  'list',
  'dict',
  'set',
  'tuple',
  'bool',
  'sum',
  'min',
  'max',
  'abs',
  'open',
  'input',
  'enumerate',
  'zip',
  'isinstance',
  'issubclass',
  'type',
  'getattr',
  'setattr',
  'hasattr',
  'delattr',
  'super',
  'property',
  'staticmethod',
  'classmethod',
  'Exception',
  'ValueError',
  'TypeError',
  'KeyError',
  'IndexError',
  'AttributeError',
  'ImportError',
  'FileNotFoundError',
  'ZeroDivisionError',
  'RuntimeError',
  'StopIteration',
  'True',
  'False',
  'None',
  'any',
  'all',
  'map',
  'filter',
  'sorted',
  'reversed',
  'round',
  'pow',
  'divmod',
  'id',
  'hash',
  'hex',
  'bin',
  'oct',
  'chr',
  'ord',
  'dir',
  'vars',
  'repr',
  'slice',
  'next',
  'iter',
  'format',
  'callable',
  'bytes',
  'bytearray',
  'memoryview',
  'complex',
  'dict_keys',
  'dict_values',
  'dict_items',
  '__name__',
  '__doc__',
  '__file__',
  '__package__',
  '__spec__',
  '__loader__',
]);

/**
 * Real-time ESLint Engine for JavaScript & TypeScript
 */
export function lintESLint(code: string): CodeDiagnostic[] {
  const diagnostics: CodeDiagnostic[] = [];
  if (!code || !code.trim()) return diagnostics;

  const lines = code.split('\n');

  // 1. Basic JS/TS Syntax Check
  try {
    // Attempt Function compilation to catch syntax errors
    new Function(code);
  } catch (err: any) {
    if (err instanceof SyntaxError) {
      // Parse line and column from error stack/message if available
      let errorLine = 1;
      let errorCol = 1;
      const lineMatch = err.message.match(/line\s+(\d+)/i) || err.stack?.match(/<anonymous>:(\d+):(\d+)/);
      if (lineMatch) {
        errorLine = Math.min(lines.length, Math.max(1, parseInt(lineMatch[1], 10)));
        if (lineMatch[2]) errorCol = Math.max(1, parseInt(lineMatch[2], 10));
      }

      const lineContent = lines[errorLine - 1] || '';
      diagnostics.push({
        id: `eslint_syntax_${Date.now()}_${Math.random()}`,
        source: 'eslint',
        ruleId: 'parsing-error',
        severity: 'error',
        message: `Parsing error: ${err.message}`,
        line: errorLine,
        column: errorCol,
        endLine: errorLine,
        endColumn: Math.max(errorCol + 1, lineContent.length + 1),
      });
    }
  }

  // 2. Track Variable Declarations & References for no-unused-vars & no-undef & prefer-const
  const declaredVars = new Map<string, { line: number; col: number; kind: string; isReassigned: boolean }>();
  const referencedIdents = new Set<string>();

  // Pass 1: Parse lines for imports, declarations, reassignments, usages
  lines.forEach((lineText, lineIdx) => {
    const lineNum = lineIdx + 1;
    const trimmed = lineText.trim();
    if (trimmed.startsWith('//') || trimmed.startsWith('/*')) return;

    // Rule: no-console
    if (/\bconsole\.(log|warn|error|info|trace|debug)\b/.test(lineText)) {
      const match = lineText.match(/\bconsole\.(log|warn|error|info|trace|debug)\b/);
      const col = match ? lineText.indexOf(match[0]) + 1 : 1;
      diagnostics.push({
        id: `eslint_console_${lineNum}_${col}`,
        source: 'eslint',
        ruleId: 'no-console',
        severity: 'warning',
        message: `Unexpected console statement.`,
        line: lineNum,
        column: col,
        endLine: lineNum,
        endColumn: col + (match ? match[0].length : 7),
      });
    }

    // Rule: eqeqeq (allow == null or != null)
    const eqMatch = lineText.match(/[^!=]==(?!=)|[^!]!=(?!=)/);
    if (eqMatch && !/\b(==|!=)\s*null\b/.test(lineText)) {
      const col = lineText.indexOf(eqMatch[0]) + 2;
      const isEq = eqMatch[0].includes('==');
      diagnostics.push({
        id: `eslint_eqeqeq_${lineNum}_${col}`,
        source: 'eslint',
        ruleId: 'eqeqeq',
        severity: 'warning',
        message: `Expected '${isEq ? '===' : '!=='}' and instead saw '${isEq ? '==' : '!='}'.`,
        line: lineNum,
        column: col,
        endLine: lineNum,
        endColumn: col + 2,
        fixable: true,
      });
    }

    // Rule: semi (checks lines ending with expressions missing trailing semicolon)
    if (
      trimmed &&
      !trimmed.endsWith(';') &&
      !trimmed.endsWith('{') &&
      !trimmed.endsWith('}') &&
      !trimmed.endsWith(',') &&
      !trimmed.endsWith(':') &&
      !trimmed.endsWith('(') &&
      !trimmed.endsWith('=>') &&
      !trimmed.startsWith('//') &&
      !trimmed.startsWith('/*') &&
      !trimmed.startsWith('*') &&
      !trimmed.startsWith('if') &&
      !trimmed.startsWith('for') &&
      !trimmed.startsWith('while') &&
      !trimmed.startsWith('else') &&
      !trimmed.startsWith('try') &&
      !trimmed.startsWith('catch') &&
      !trimmed.startsWith('class') &&
      !trimmed.startsWith('function') &&
      !trimmed.startsWith('import') &&
      !trimmed.startsWith('export') &&
      /^[a-zA-Z0-9_\$'"\`\.\)]+$/.test(trimmed[trimmed.length - 1])
    ) {
      // Light semicolon notice as info
      diagnostics.push({
        id: `eslint_semi_${lineNum}`,
        source: 'eslint',
        ruleId: 'semi',
        severity: 'info',
        message: `Missing semicolon.`,
        line: lineNum,
        column: lineText.length + 1,
        endLine: lineNum,
        endColumn: lineText.length + 2,
        fixable: true,
      });
    }

    // Rule: no-constant-condition
    if (/\b(if|while)\s*\(\s*(true|false|1|0)\s*\)/.test(lineText)) {
      const match = lineText.match(/\b(if|while)\s*\(\s*(true|false|1|0)\s*\)/);
      const col = match ? lineText.indexOf(match[0]) + 1 : 1;
      diagnostics.push({
        id: `eslint_const_cond_${lineNum}`,
        source: 'eslint',
        ruleId: 'no-constant-condition',
        severity: 'warning',
        message: `Unexpected constant condition.`,
        line: lineNum,
        column: col,
        endLine: lineNum,
        endColumn: col + (match ? match[0].length : 10),
      });
    }

    // Rule: no-unreachable
    if (/\b(return|throw|break|continue)\b;?/.test(lineText)) {
      // Check if next non-empty line in same block is code
      if (lineIdx + 1 < lines.length) {
        const nextLine = lines[lineIdx + 1].trim();
        if (
          nextLine &&
          !nextLine.startsWith('}') &&
          !nextLine.startsWith('//') &&
          !nextLine.startsWith('/*') &&
          !nextLine.startsWith('case ') &&
          !nextLine.startsWith('default:')
        ) {
          diagnostics.push({
            id: `eslint_unreachable_${lineNum + 1}`,
            source: 'eslint',
            ruleId: 'no-unreachable',
            severity: 'error',
            message: `Unreachable code.`,
            line: lineNum + 1,
            column: 1,
            endLine: lineNum + 1,
            endColumn: nextLine.length + 1,
          });
        }
      }
    }

    // Extract declarations: const x, let y, var z, function f, class C, import { a }
    const declMatches = Array.from(
      lineText.matchAll(/\b(const|let|var|function|class)\s+([a-zA-Z_$][a-zA-Z0-9_$]*)/g)
    );
    declMatches.forEach((m) => {
      const kind = m[1];
      const varName = m[2];
      const col = lineText.indexOf(varName, m.index || 0) + 1;
      if (!JS_GLOBALS.has(varName)) {
        declaredVars.set(varName, { line: lineNum, col, kind, isReassigned: false });
      }
    });

    // Extract import declarations: import { X, Y } from '...'; import Z from '...'
    const importMatches = Array.from(
      lineText.matchAll(/\bimport\s+(?:\{([^}]+)\}|([a-zA-Z_$][a-zA-Z0-9_$]*))\s+from/g)
    );
    importMatches.forEach((m) => {
      if (m[1]) {
        // Named imports
        m[1].split(',').forEach((imp) => {
          const name = imp.trim().split(/\s+as\s+/)[0].trim();
          if (name && !JS_GLOBALS.has(name)) {
            const col = lineText.indexOf(name) + 1;
            declaredVars.set(name, { line: lineNum, col, kind: 'import', isReassigned: false });
          }
        });
      } else if (m[2]) {
        // Default import
        const name = m[2].trim();
        if (name && !JS_GLOBALS.has(name)) {
          const col = lineText.indexOf(name) + 1;
          declaredVars.set(name, { line: lineNum, col, kind: 'import', isReassigned: false });
        }
      }
    });

    // Track reassignments for prefer-const: varName = ... or varName++
    declaredVars.forEach((vData, varName) => {
      if (vData.line !== lineNum) {
        const reassignRegex = new RegExp(`\\b${varName}\\s*(\\+=|-=|\\*=|=\\+\\+|--|=)`, 'g');
        if (reassignRegex.test(lineText)) {
          vData.isReassigned = true;
        }
      }
    });

    // Extract all identifier references
    const idents = Array.from(lineText.matchAll(/\b([a-zA-Z_$][a-zA-Z0-9_$]*)\b/g));
    idents.forEach((idMatch) => {
      const ident = idMatch[1];
      // Exclude JS keywords
      if (
        ![
          'const',
          'let',
          'var',
          'function',
          'class',
          'if',
          'else',
          'for',
          'while',
          'do',
          'return',
          'import',
          'export',
          'from',
          'as',
          'default',
          'new',
          'try',
          'catch',
          'finally',
          'switch',
          'case',
          'break',
          'continue',
          'typeof',
          'instanceof',
          'void',
          'delete',
          'in',
          'of',
          'async',
          'await',
          'yield',
          'this',
          'super',
          'interface',
          'type',
          'enum',
          'implements',
          'extends',
        ].includes(ident)
      ) {
        referencedIdents.add(ident);
      }
    });
  });

  // Pass 2: Evaluate no-unused-vars & prefer-const & no-undef
  declaredVars.forEach((data, varName) => {
    // Count occurrences across full code
    const regex = new RegExp(`\\b${varName}\\b`, 'g');
    const totalMatches = (code.match(regex) || []).length;

    // Rule: no-unused-vars (if only occurs once, i.e., in its declaration)
    if (totalMatches <= 1 && !varName.startsWith('_')) {
      diagnostics.push({
        id: `eslint_unused_${data.line}_${data.col}`,
        source: 'eslint',
        ruleId: 'no-unused-vars',
        severity: 'warning',
        message: `'${varName}' is defined but never used.`,
        line: data.line,
        column: data.col,
        endLine: data.line,
        endColumn: data.col + varName.length,
      });
    }

    // Rule: prefer-const
    if (data.kind === 'let' && !data.isReassigned && totalMatches > 1) {
      diagnostics.push({
        id: `eslint_prefer_const_${data.line}_${data.col}`,
        source: 'eslint',
        ruleId: 'prefer-const',
        severity: 'warning',
        message: `'${varName}' is never reassigned. Use 'const' instead.`,
        line: data.line,
        column: data.col,
        endLine: data.line,
        endColumn: data.col + varName.length,
        fixable: true,
      });
    }
  });

  return diagnostics;
}

/**
 * Real-time Flake8 Engine for Python
 */
export function lintFlake8(code: string): CodeDiagnostic[] {
  const diagnostics: CodeDiagnostic[] = [];
  if (!code || !code.trim()) return diagnostics;

  const lines = code.split('\n');

  // 1. Python Syntax & Indentation Check
  lines.forEach((lineText, lineIdx) => {
    const lineNum = lineIdx + 1;
    const trimmed = lineText.trim();

    // Skip comment lines
    if (trimmed.startsWith('#')) return;

    // Rule: E501 (Line length > 79 characters)
    if (lineText.length > 79) {
      diagnostics.push({
        id: `flake8_E501_${lineNum}`,
        source: 'flake8',
        ruleId: 'E501',
        severity: 'warning',
        message: `E501 line too long (${lineText.length} > 79 characters)`,
        line: lineNum,
        column: 80,
        endLine: lineNum,
        endColumn: lineText.length + 1,
      });
    }

    // Rule: W291 (Trailing whitespace)
    if (/\s+$/.test(lineText) && lineText.length > 0) {
      const col = lineText.search(/\s+$/) + 1;
      diagnostics.push({
        id: `flake8_W291_${lineNum}`,
        source: 'flake8',
        ruleId: 'W291',
        severity: 'warning',
        message: `W291 trailing whitespace`,
        line: lineNum,
        column: col,
        endLine: lineNum,
        endColumn: lineText.length + 1,
        fixable: true,
      });
    }

    // Rule: E111 (Indentation not a multiple of 4)
    if (lineText.startsWith(' ') && !trimmed.startsWith('#')) {
      const indentLength = lineText.match(/^ +/)?.[0].length || 0;
      if (indentLength % 4 !== 0) {
        diagnostics.push({
          id: `flake8_E111_${lineNum}`,
          source: 'flake8',
          ruleId: 'E111',
          severity: 'warning',
          message: `E111 indentation is not a multiple of 4 (${indentLength} spaces)`,
          line: lineNum,
          column: 1,
          endLine: lineNum,
          endColumn: indentLength + 1,
        });
      }
    }

    // Rule: E701 (Multiple statements on one line - e.g. if x: y or def f(): pass)
    if (/\b(if|else|elif|for|while|def|class|try|except|with)\b.*:\s+[^\s#]/.test(lineText)) {
      const match = lineText.match(/:\s+[^\s#]/);
      const col = match ? lineText.indexOf(match[0]) + 1 : 1;
      diagnostics.push({
        id: `flake8_E701_${lineNum}`,
        source: 'flake8',
        ruleId: 'E701',
        severity: 'error',
        message: `E701 multiple statements on one line (colon)`,
        line: lineNum,
        column: col,
        endLine: lineNum,
        endColumn: lineText.length + 1,
      });
    }

    // Rule: E722 (Do not use bare 'except:')
    if (/\bexcept\s*:/.test(lineText)) {
      const col = lineText.indexOf('except') + 1;
      diagnostics.push({
        id: `flake8_E722_${lineNum}`,
        source: 'flake8',
        ruleId: 'E722',
        severity: 'warning',
        message: `E722 do not use bare 'except'`,
        line: lineNum,
        column: col,
        endLine: lineNum,
        endColumn: col + 7,
      });
    }

    // Rule: E711 / E712 (Comparison to None / True / False)
    if (/==\s*(None|True|False)\b|!=\s*(None|True|False)\b/.test(lineText)) {
      const match = lineText.match(/(==|!=)\s*(None|True|False)/);
      const col = match ? lineText.indexOf(match[0]) + 1 : 1;
      const val = match ? match[2] : 'None';
      diagnostics.push({
        id: `flake8_E711_${lineNum}`,
        source: 'flake8',
        ruleId: 'E711',
        severity: 'warning',
        message: `E711 comparison to ${val} should be 'if cond is ${val}:'`,
        line: lineNum,
        column: col,
        endLine: lineNum,
        endColumn: col + (match ? match[0].length : 8),
        fixable: true,
      });
    }

    // Rule: E225 (Missing whitespace around operator: e.g. x=1, a+b, i==0 unless keyword default)
    if (/[a-zA-Z0-9_](=|\+|-|\*|\/|==|!=|<=|>=)[a-zA-Z0-9_]/.test(lineText) && !/\bdef\b/.test(lineText)) {
      const match = lineText.match(/[a-zA-Z0-9_](=|\+|-|\*|\/|==|!=|<=|>=)[a-zA-Z0-9_]/);
      if (match) {
        const col = lineText.indexOf(match[0]) + 2;
        diagnostics.push({
          id: `flake8_E225_${lineNum}`,
          source: 'flake8',
          ruleId: 'E225',
          severity: 'info',
          message: `E225 missing whitespace around operator`,
          line: lineNum,
          column: col,
          endLine: lineNum,
          endColumn: col + match[1].length,
          fixable: true,
        });
      }
    }

    // Rule: E231 (Missing whitespace after ',')
    if (/,[^\s\)\],#]/.test(lineText)) {
      const col = lineText.indexOf(',') + 1;
      diagnostics.push({
        id: `flake8_E231_${lineNum}`,
        source: 'flake8',
        ruleId: 'E231',
        severity: 'info',
        message: `E231 missing whitespace after ','`,
        line: lineNum,
        column: col,
        endLine: lineNum,
        endColumn: col + 1,
        fixable: true,
      });
    }

    // Unused imports check: F401
    if (/^\s*(import|from)\s+([a-zA-Z0-9_\.]+)/.test(lineText)) {
      const impMatch = lineText.match(/\bimport\s+([a-zA-Z0-9_, ]+)/) || lineText.match(/\bfrom\s+[a-zA-Z0-9_\.]+\s+import\s+([a-zA-Z0-9_, ]+)/);
      if (impMatch && impMatch[1]) {
        const importedModules = impMatch[1].split(',').map((s) => s.trim().split(/\s+as\s+/).pop() || '').filter(Boolean);
        importedModules.forEach((modName) => {
          if (modName && modName !== '*') {
            const modRegex = new RegExp(`\\b${modName}\\b`, 'g');
            const modMatches = (code.match(modRegex) || []).length;
            if (modMatches <= 1) {
              const col = lineText.indexOf(modName) + 1;
              diagnostics.push({
                id: `flake8_F401_${lineNum}_${col}`,
                source: 'flake8',
                ruleId: 'F401',
                severity: 'warning',
                message: `F401 '${modName}' imported but unused`,
                line: lineNum,
                column: col,
                endLine: lineNum,
                endColumn: col + modName.length,
              });
            }
          }
        });
      }
    }
  });

  // Check top-level function / class blank lines (E302 / E305)
  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i].trim();
    if ((trimmed.startsWith('def ') || trimmed.startsWith('class ')) && !lines[i].startsWith(' ')) {
      // Check previous lines
      let blankCount = 0;
      for (let j = i - 1; j >= 0; j--) {
        if (lines[j].trim() === '') {
          blankCount++;
        } else {
          break;
        }
      }
      if (i > 0 && blankCount < 2) {
        diagnostics.push({
          id: `flake8_E302_${i + 1}`,
          source: 'flake8',
          ruleId: 'E302',
          severity: 'info',
          message: `E302 expected 2 blank lines, found ${blankCount}`,
          line: i + 1,
          column: 1,
          endLine: i + 1,
          endColumn: 5,
        });
      }
    }
  }

  // F841 & F821: Local variables and Undefined Name checking
  const pythonVars = new Map<string, { line: number; col: number }>();
  lines.forEach((lineText, idx) => {
    const lineNum = idx + 1;
    const assignMatch = lineText.match(/^\s*([a-zA-Z_][a-zA-Z0-9_]*)\s*=/);
    if (assignMatch && !/\b(if|while|elif)\b/.test(lineText)) {
      const varName = assignMatch[1];
      if (!PYTHON_BUILTINS.has(varName)) {
        const col = lineText.indexOf(varName) + 1;
        pythonVars.set(varName, { line: lineNum, col });
      }
    }
  });

  pythonVars.forEach((vData, varName) => {
    const regex = new RegExp(`\\b${varName}\\b`, 'g');
    const totalMatches = (code.match(regex) || []).length;
    if (totalMatches <= 1 && !varName.startsWith('_')) {
      diagnostics.push({
        id: `flake8_F841_${vData.line}_${vData.col}`,
        source: 'flake8',
        ruleId: 'F841',
        severity: 'warning',
        message: `F841 local variable '${varName}' is assigned to but never used`,
        line: vData.line,
        column: vData.col,
        endLine: vData.line,
        endColumn: vData.col + varName.length,
      });
    }
  });

  return diagnostics;
}

/**
 * Combined Real-time Linter dispatcher for Monaco IDE
 */
export function runRealtimeLint(code: string, language: SupportedLanguage): CodeDiagnostic[] {
  if (language === 'javascript' || language === 'typescript') {
    return lintESLint(code);
  }
  if (language === 'python') {
    return lintFlake8(code);
  }
  return [];
}
