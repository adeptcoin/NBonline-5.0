/**
 * Comprehensive Python, JavaScript, and Terminal Error Formatter
 * Cleans out internal WASM wrapper stack frames and highlights actionable diagnostic tips.
 */

export interface FormattedError {
  title: string;
  errorType: string;
  message: string;
  fileName?: string;
  lineNumber?: number;
  columnNumber?: number;
  codeSnippet?: string;
  suggestion?: string;
  cleanTraceback: string[];
}

export function formatPythonError(rawError: string | Error, sourceCode?: string, fileName: string = 'main.py'): FormattedError {
  const errStr = typeof rawError === 'string' ? rawError : rawError.message || String(rawError);

  // Default structure
  const result: FormattedError = {
    title: 'Python Execution Error',
    errorType: 'PythonError',
    message: errStr,
    fileName,
    cleanTraceback: [],
  };

  const lines = errStr.split('\n');

  // Find the Exception line (typically the last non-empty line or starting with XxxError:)
  let exceptionLine = '';
  for (let i = lines.length - 1; i >= 0; i--) {
    const l = lines[i].trim();
    if (l && !l.startsWith('at ') && !l.includes('pyodide.asm.js')) {
      exceptionLine = l;
      break;
    }
  }

  // Extract Error type and message
  const matchEx = exceptionLine.match(/^([A-Za-z_][A-Za-z0-9_]*Error|[A-Za-z_][A-Za-z0-9_]*Exception|KeyboardInterrupt):\s*(.*)/);
  if (matchEx) {
    result.errorType = matchEx[1];
    result.message = matchEx[2] || matchEx[1];
  } else if (exceptionLine.startsWith('SyntaxError:') || exceptionLine.startsWith('IndentationError:') || exceptionLine.startsWith('TabError:')) {
    const parts = exceptionLine.split(':');
    result.errorType = parts[0].trim();
    result.message = parts.slice(1).join(':').trim();
  }

  // Extract Line Number from Traceback or SyntaxError message
  const lineMatch = errStr.match(/line (\d+)/i);
  if (lineMatch) {
    result.lineNumber = parseInt(lineMatch[1], 10);
  }

  // Extract File name if present
  const fileMatch = errStr.match(/File "([^"]+)"|File '([^']+)'/i);
  if (fileMatch) {
    const parsedFile = fileMatch[1] || fileMatch[2];
    if (parsedFile && !parsedFile.includes('<exec>') && !parsedFile.includes('<string>')) {
      result.fileName = parsedFile.replace(/^\/workspace\//, '').replace(/^\//, '');
    }
  }

  // Build clean traceback lines (filter out internal pyodide / JS frames)
  const cleanTb: string[] = [];
  let inTraceback = false;

  for (const line of lines) {
    if (line.includes('Traceback (most recent call last):')) {
      inTraceback = true;
      cleanTb.push('Traceback (most recent call last):');
      continue;
    }
    if (inTraceback) {
      if (line.startsWith('  File "') || line.startsWith('  File \'')) {
        if (line.includes('pyodide') || line.includes('asyncio') || line.includes('__nbonline_')) {
          continue; // Skip internal WASM wrapper frames
        }
        // Normalize <exec> to the actual active file name
        const normalized = line.replace('<exec>', result.fileName || fileName);
        cleanTb.push(normalized);
      } else if (line.startsWith('    ') || line.startsWith('\t')) {
        cleanTb.push(line);
      } else if (line.trim().length > 0 && !line.startsWith('at ')) {
        cleanTb.push(line);
      }
    }
  }

  result.cleanTraceback = cleanTb;

  // Extract code snippet at lineNumber if source code was supplied
  if (result.lineNumber && sourceCode) {
    const srcLines = sourceCode.split('\n');
    const targetIdx = result.lineNumber - 1;
    if (targetIdx >= 0 && targetIdx < srcLines.length) {
      result.codeSnippet = srcLines[targetIdx];
    }
  }

  // Add helpful diagnostic suggestions based on Python error type
  switch (result.errorType) {
    case 'SyntaxError':
      result.suggestion = 'Check for missing colons (:), unclosed parentheses/brackets/quotes, or misspelled keywords.';
      break;
    case 'IndentationError':
    case 'TabError':
      result.suggestion = 'Python requires consistent indentation (use 4 spaces per indent level, avoid mixing tabs and spaces).';
      break;
    case 'NameError':
      result.suggestion = `Variable or function is not defined. Ensure it is defined before use or check for spelling typos.`;
      break;
    case 'TypeError':
      result.suggestion = 'An operation was applied to an incompatible data type (e.g. adding string and integer).';
      break;
    case 'ZeroDivisionError':
      result.suggestion = 'Division or modulo by zero. Ensure the divisor is non-zero before calculation.';
      break;
    case 'IndexError':
      result.suggestion = 'List or sequence index out of range. Check the length of the collection with len().';
      break;
    case 'KeyError':
      result.suggestion = 'Dictionary key not found. Use dict.get(key, default) or verify key existence with "if key in d:".';
      break;
    case 'AttributeError':
      result.suggestion = 'Attempted to access an attribute or method that does not exist on this object.';
      break;
    case 'ModuleNotFoundError':
    case 'ImportError':
      result.suggestion = `Module not found. You can install packages directly in the terminal using "pip install <package>".`;
      break;
    case 'ValueError':
      result.suggestion = 'A function received an argument with the right type but inappropriate value.';
      break;
    case 'FileNotFoundError':
      result.suggestion = 'File not found in virtual workspace. Verify file name in explorer with "ls".';
      break;
    case 'RecursionError':
      result.suggestion = 'Maximum recursion depth exceeded. Check for missing base case in recursive functions.';
      break;
  }

  return result;
}

/**
 * Format error for terminal display with clean ANSI-like styling
 */
export function formatErrorForTerminal(errInfo: FormattedError): string {
  const parts: string[] = [];

  // Header banner
  parts.push(`❌ ${errInfo.errorType}: ${errInfo.message}`);

  if (errInfo.fileName && errInfo.lineNumber) {
    parts.push(`  --> File "${errInfo.fileName}", line ${errInfo.lineNumber}`);
  }

  if (errInfo.codeSnippet) {
    parts.push(`  |`);
    parts.push(`  |  ${errInfo.codeSnippet.trim()}`);
    parts.push(`  |  ^`);
  }

  if (errInfo.suggestion) {
    parts.push(`  💡 Hint: ${errInfo.suggestion}`);
  }

  if (errInfo.cleanTraceback.length > 1) {
    parts.push(`\nStack Details:`);
    parts.push(errInfo.cleanTraceback.join('\n'));
  }

  return parts.join('\n');
}
