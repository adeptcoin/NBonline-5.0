/* eslint-disable @typescript-eslint/no-explicit-any */

let pyodideInstance: any = null;
let pyodideLoadingPromise: Promise<any> | null = null;

export type PyodideStatus = 'unloaded' | 'loading' | 'ready' | 'error';

let currentStatus: PyodideStatus = 'unloaded';
const statusListeners: Set<(status: PyodideStatus) => void> = new Set();

export function subscribePyodideStatus(listener: (status: PyodideStatus) => void) {
  statusListeners.add(listener);
  listener(currentStatus);
  return () => {
    statusListeners.delete(listener);
  };
}

function setStatus(status: PyodideStatus) {
  currentStatus = status;
  statusListeners.forEach((fn) => fn(status));
}

export async function loadPyodideEngine(): Promise<any> {
  if (pyodideInstance) {
    return pyodideInstance;
  }
  if (pyodideLoadingPromise) {
    return pyodideLoadingPromise;
  }

  setStatus('loading');

  pyodideLoadingPromise = new Promise((resolve, reject) => {
    const checkScript = () => {
      if ((window as any).loadPyodide) {
        (window as any)
          .loadPyodide({
            indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.26.2/full/',
          })
          .then((pyodide: any) => {
            pyodideInstance = pyodide;
            setStatus('ready');
            resolve(pyodide);
          })
          .catch((err: any) => {
            setStatus('error');
            reject(err);
          });
      } else {
        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/pyodide/v0.26.2/full/pyodide.js';
        script.onload = () => {
          (window as any)
            .loadPyodide({
              indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.26.2/full/',
            })
            .then((pyodide: any) => {
              pyodideInstance = pyodide;
              setStatus('ready');
              resolve(pyodide);
            })
            .catch((err: any) => {
              setStatus('error');
              reject(err);
            });
        };
        script.onerror = (err) => {
          setStatus('error');
          reject(new Error('Failed to load Pyodide CDN script. Check network connection.'));
        };
        document.head.appendChild(script);
      }
    };

    checkScript();
  });

  return pyodideLoadingPromise;
}

export interface RunPythonOptions {
  code: string;
  onStdout: (text: string) => void;
  onStderr: (text: string) => void;
  onRequestInput: (promptText: string) => Promise<string>;
}

export async function runPythonCode(options: RunPythonOptions): Promise<any> {
  const { code, onStdout, onStderr, onRequestInput } = options;
  const pyodide = await loadPyodideEngine();

  // Set up stdout & stderr redirection
  pyodide.setStdout({
    batched: (str: string) => onStdout(str + '\n'),
  });

  pyodide.setStderr({
    batched: (str: string) => onStderr(str + '\n'),
  });

  // Attach JS global for input handling
  (window as any).__nbonline_input_handler = (promptText: string) => {
    // If promptText is supplied, print it out to stdout first so user sees it in terminal
    if (promptText) {
      onStdout(promptText);
    }
    // Trigger prompt request to UI terminal input text box
    return onRequestInput(promptText || 'Input requested:');
  };

  // Setup Python environment override for input and sys.stdout
  const setupPythonBridge = `
import sys
import builtins
import js
from pyodide.ffi import to_js

class _NBonlineStdout:
    def write(self, s):
        if s:
            js.console.log(s)
            # Send to stdout callback if needed
            return len(s)
    def flush(self):
        pass

# Custom input function that hooks into JS input prompt handler
async def _async_input(prompt=""):
    prompt_str = str(prompt)
    if prompt_str:
        print(prompt_str, end="")
    # Call JS async input request handler
    val = await js.__nbonline_input_handler(prompt_str)
    return str(val)

builtins.input = _async_input
`;

  try {
    // Check if code uses input()
    const usesInput = code.includes('input(') || code.includes('sys.stdin');

    if (usesInput) {
      // Execute with async input wrapper support
      await pyodide.runPythonAsync(setupPythonBridge);
      
      // Transform top-level input() calls to await builtins.input() if needed
      // Or run code in an async function context
      const wrappedAsyncCode = `
import asyncio
import builtins

async def __nbonline_main__():
${code.split('\n').map(line => '    ' + line).join('\n')}

await __nbonline_main__()
`;
      return await pyodide.runPythonAsync(wrappedAsyncCode);
    } else {
      // Regular execution
      return await pyodide.runPythonAsync(code);
    }
  } catch (err: any) {
    onStderr(err.message || String(err));
    throw err;
  }
}
