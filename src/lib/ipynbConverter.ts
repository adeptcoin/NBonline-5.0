/* eslint-disable @typescript-eslint/no-explicit-any */
import { NotebookCell } from '../types';

export interface IpynbRawFormat {
  cells: {
    cell_type: 'code' | 'markdown';
    metadata: Record<string, any>;
    source: string[] | string;
    outputs?: any[];
    execution_count?: number | null;
  }[];
  metadata: {
    language_info?: {
      name: string;
      version?: string;
      mimetype?: string;
      file_extension?: string;
    };
    kernelspec?: {
      display_name: string;
      language: string;
      name: string;
    };
    [key: string]: any;
  };
  nbformat: number;
  nbformat_minor: number;
}

/**
 * Converts internal NotebookCell array into a standard Jupyter Notebook v4 .ipynb JSON string
 */
export function cellsToIpynbJson(cells: NotebookCell[], title?: string): string {
  const ipynb: IpynbRawFormat = {
    cells: cells.map((cell) => {
      // Split content into lines preserving newlines according to .ipynb spec
      const lines = cell.content.split('\n');
      const formattedSource = lines.map((line, index) =>
        index === lines.length - 1 ? line : line + '\n'
      );

      if (cell.type === 'markdown') {
        return {
          cell_type: 'markdown',
          metadata: {},
          source: formattedSource,
        };
      }

      // Code cell outputs
      const outputs: any[] = [];
      if (cell.output) {
        if (cell.outputType === 'error') {
          outputs.push({
            output_type: 'error',
            ename: 'ExecutionError',
            evalue: cell.output.split('\n')[0] || 'Error',
            traceback: cell.output.split('\n'),
          });
        } else {
          outputs.push({
            output_type: 'stream',
            name: 'stdout',
            text: cell.output.split('\n').map((l, i, arr) => (i === arr.length - 1 ? l : l + '\n')),
          });
        }
      }

      if (cell.plotUrl) {
        // Matplotlib base64 image output
        const base64Data = cell.plotUrl.replace(/^data:image\/png;base64,/, '');
        outputs.push({
          output_type: 'display_data',
          data: {
            'image/png': base64Data,
            'text/plain': '<Figure size 750x380 with 1 Axes>',
          },
          metadata: {},
        });
      }

      return {
        cell_type: 'code',
        metadata: {},
        execution_count: cell.executionCount || null,
        source: formattedSource,
        outputs,
      };
    }),
    metadata: {
      title: title || 'NBonline Notebook 3.0',
      language_info: {
        name: 'python',
        version: '3.11.3',
        mimetype: 'text/x-python',
        file_extension: '.py',
      },
      kernelspec: {
        display_name: 'Python 3 (Pyodide WebAssembly)',
        language: 'python',
        name: 'python3_wasm',
      },
      nbonline: {
        version: '3.0',
        exportedAt: new Date().toISOString(),
      },
    },
    nbformat: 4,
    nbformat_minor: 5,
  };

  return JSON.stringify(ipynb, null, 2);
}

/**
 * Parses any .ipynb JSON string or object into NotebookCell[]
 */
export function ipynbJsonToCells(content: string | object): {
  cells: NotebookCell[];
  title?: string;
  metadata?: any;
} {
  let parsed: any;
  if (typeof content === 'string') {
    const trimmed = content.trim();
    if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
      try {
        parsed = JSON.parse(content);
      } catch (_) {
        parsed = null;
      }
    }
    if (!parsed) {
      return {
        cells: [
          {
            id: `cell_${Date.now()}_1`,
            type: 'code',
            content: content,
          },
        ],
      };
    }
  } else {
    parsed = content;
  }

  // If it's directly an array of cells
  if (Array.isArray(parsed)) {
    return {
      cells: parsed.map((c, i) => ({
        id: c.id || `cell_${Date.now()}_${i}`,
        type: c.type === 'markdown' ? 'markdown' : 'code',
        content: typeof c.content === 'string' ? c.content : '',
        output: c.output,
        outputType: c.outputType,
        plotUrl: c.plotUrl,
        executionCount: c.executionCount,
      })),
    };
  }

  // Standard Jupyter .ipynb object structure
  if (parsed && Array.isArray(parsed.cells)) {
    const cells: NotebookCell[] = parsed.cells.map((c: any, index: number) => {
      // Source can be string array or single string
      let cellContent = '';
      if (Array.isArray(c.source)) {
        cellContent = c.source.join('');
      } else if (typeof c.source === 'string') {
        cellContent = c.source;
      }

      const cellType: 'code' | 'markdown' = c.cell_type === 'markdown' ? 'markdown' : 'code';

      // Parse outputs if available
      let outputText: string | undefined = undefined;
      let outputType: 'text' | 'image' | 'error' | undefined = undefined;
      let plotUrl: string | undefined = undefined;

      if (Array.isArray(c.outputs) && c.outputs.length > 0) {
        for (const out of c.outputs) {
          if (out.output_type === 'stream' && out.text) {
            const text = Array.isArray(out.text) ? out.text.join('') : out.text;
            outputText = (outputText ? outputText + '\n' : '') + text;
            outputType = outputType || 'text';
          } else if (out.output_type === 'execute_result' && out.data) {
            const text = out.data['text/plain'];
            if (text) {
              const textVal = Array.isArray(text) ? text.join('') : text;
              outputText = (outputText ? outputText + '\n' : '') + textVal;
              outputType = outputType || 'text';
            }
          } else if (out.output_type === 'error') {
            const tb = Array.isArray(out.traceback)
              ? out.traceback.join('\n')
              : out.evalue || 'Error';
            outputText = tb;
            outputType = 'error';
          }

          // Check for image data in display_data or execute_result
          if (out.data && out.data['image/png']) {
            plotUrl = `data:image/png;base64,${out.data['image/png']}`;
            outputType = 'image';
          }
        }
      }

      return {
        id: c.id || `cell_${Date.now()}_${index}`,
        type: cellType,
        content: cellContent,
        output: outputText,
        outputType,
        plotUrl,
        executionCount: c.execution_count || null,
      };
    });

    return {
      cells: cells.length > 0 ? cells : [
        {
          id: `cell_${Date.now()}_empty`,
          type: 'code',
          content: '# Empty notebook\n',
        }
      ],
      title: parsed.metadata?.title,
      metadata: parsed.metadata,
    };
  }

  // Fallback
  return {
    cells: [
      {
        id: `cell_${Date.now()}_fallback`,
        type: 'code',
        content: '# Untitled Python Cell\n',
      },
    ],
  };
}
