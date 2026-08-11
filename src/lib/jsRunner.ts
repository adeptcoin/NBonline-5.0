/* eslint-disable @typescript-eslint/no-explicit-any */

export interface RunJSOptions {
  code: string;
  onStdout: (text: string) => void;
  onStderr: (text: string) => void;
}

export async function runJavaScriptCode(options: RunJSOptions): Promise<void> {
  const { code, onStdout, onStderr } = options;

  // Intercept console output safely
  const originalLog = console.log;
  const originalError = console.error;
  const originalWarn = console.warn;
  const originalTable = console.table;

  const formatArgs = (args: any[]) =>
    args
      .map((arg) => {
        if (typeof arg === 'object') {
          try {
            return JSON.stringify(arg, null, 2);
          } catch {
            return String(arg);
          }
        }
        return String(arg);
      })
      .join(' ');

  console.log = (...args: any[]) => {
    onStdout(formatArgs(args));
    originalLog(...args);
  };

  console.error = (...args: any[]) => {
    onStderr(formatArgs(args));
    originalError(...args);
  };

  console.warn = (...args: any[]) => {
    onStdout('[WARN] ' + formatArgs(args));
    originalWarn(...args);
  };

  console.table = (data: any) => {
    try {
      onStdout(JSON.stringify(data, null, 2));
    } catch {
      onStdout(String(data));
    }
    originalTable(data);
  };

  try {
    // Create sandboxed function execution
    const runner = new Function(code);
    const result = runner();

    if (result instanceof Promise) {
      await result;
    }
  } catch (err: any) {
    onStderr('Runtime Error: ' + (err.message || String(err)));
  } finally {
    // Restore original console
    console.log = originalLog;
    console.error = originalError;
    console.warn = originalWarn;
    console.table = originalTable;
  }
}
