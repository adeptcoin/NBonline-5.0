/**
 * Utility to clean code snippets from cell inputs, removing line numbers,
 * JSON metadata wrappers, line number prefixes (e.g., "1: ", "1 | ", "L1: "),
 * and returning pure executable Python code.
 */
export function cleanCellCode(codeStr: string): string {
  if (!codeStr || typeof codeStr !== 'string') return '';

  let cleaned = codeStr.trim();

  // 1. If it's a JSON string representing a cell object or ipynb cell
  if ((cleaned.startsWith('{') && cleaned.endsWith('}')) || (cleaned.startsWith('[') && cleaned.endsWith(']'))) {
    try {
      const parsed = JSON.parse(cleaned);
      if (parsed) {
        if (parsed.source) {
          if (Array.isArray(parsed.source)) {
            cleaned = parsed.source.join('');
          } else if (typeof parsed.source === 'string') {
            cleaned = parsed.source;
          }
        } else if (parsed.content) {
          cleaned = String(parsed.content);
        } else if (parsed.code) {
          cleaned = String(parsed.code);
        } else if (Array.isArray(parsed) && parsed.length > 0) {
          const first = parsed[0];
          if (first && first.content) cleaned = String(first.content);
          else if (first && first.code) cleaned = String(first.code);
        }
      }
    } catch {
      // Not valid JSON string, continue
    }
  }

  // 2. Remove markdown python code fence wrappers if the whole string is enclosed in them
  if (cleaned.startsWith('```python') && cleaned.endsWith('```')) {
    cleaned = cleaned.slice(9, -3).trim();
  } else if (cleaned.startsWith('```') && cleaned.endsWith('```')) {
    cleaned = cleaned.slice(3, -3).trim();
  }

  // 3. Strip line numbers if present on lines (e.g. "1: ", "1 | ", "L1: ", "[1] ")
  const lines = cleaned.split('\n');
  const lineNumRegex = /^\s*(?:\d+[:|]|\d+\s*\||L\d+:|\[\d+\])\s*/;

  const nonEmptyLines = lines.filter((l) => l.trim().length > 0);
  const matchingLineNums = nonEmptyLines.filter((l) => lineNumRegex.test(l));

  // If a significant portion of non-empty lines start with line numbers, strip them
  if (nonEmptyLines.length > 0 && matchingLineNums.length / nonEmptyLines.length >= 0.3) {
    cleaned = lines.map((line) => line.replace(lineNumRegex, '')).join('\n');
  }

  return cleaned.trim();
}
