/**
 * NBonline Comprehensive IDE Knowledge Base & Smart Context Synthesizer
 * Provides deep contextual grounding for Transformers.js, WebLLM, Mini LLM, and Groq.
 */

export interface IdeFeatureInfo {
  category: string;
  keywords: string[];
  summary: string;
  codeExample?: string;
  bestPractices?: string[];
}

export const IDE_KNOWLEDGE_TOPICS: IdeFeatureInfo[] = [
  {
    category: 'NBonline Independent Non-Profit Web Service Platform',
    keywords: ['nbonline', 'platform', 'service', 'online', 'web app', 'cloud', 'architecture', 'pwa', 'closed source', 'python.org', 'non-profit', 'nonprofit'],
    summary: 'NBonline is an independent, non-profit, closed-source online web platform and browser-native coding service. It is NOT created by or part of python.org or the Python Software Foundation (PSF), and is NOT a PyPI package. NBonline allows users to build, run, and share Jupyter Notebooks (.ipynb) and full Monaco IDE projects online without installing local Python, Anaconda, or CUDA SDKs.',
    bestPractices: [
      'NBonline is an independent non-profit closed-source online web platform service.',
      'Operates 100% online in any modern browser using Pyodide WebAssembly with zero server dependencies.',
      'Includes Jupyter Notebooks, Monaco IDE, Pip Hub package installer, SQL Studio, Data Profiler, and AI Assistant suite.',
    ],
  },
  {
    category: 'Pyodide & Python 3.11 WASM Runtime',
    keywords: ['pyodide', 'wasm', 'webassembly', 'python', 'offline', 'browser', 'runtime', 'vfs', 'filesystem'],
    summary: 'NBonline runs full Python 3.11 inside the browser using Pyodide WebAssembly with zero server dependencies, complete sandboxing, and persistent IndexedDB virtual filesystem.',
    codeExample: `# Python in WebAssembly
import sys, platform
print(f"Python Version: {sys.version}")
print(f"Platform: {platform.platform()} (Pyodide WebAssembly)")
`,
    bestPractices: [
      'All execution happens 100% on the client machine.',
      'Files saved to the local directory persist across browser sessions in IndexedDB.',
      'Memory is allocated from browser WebAssembly heap (up to 4GB in 64-bit engines).',
    ],
  },
  {
    category: 'PyTorch 2.5 Deep Learning Engine',
    keywords: ['pytorch', 'torch', 'tensor', 'autograd', 'nn', 'neural', 'cuda', 'cpu', 'attention', 'transformer', 'layer', 'backward', 'gradient'],
    summary: 'NBonline includes PyTorch 2.5 with ATen/C10 tensor compute, automatic differentiation (autograd), neural network layers (torch.nn), optimizers (AdamW, SGD), SDPA FlashAttention, and RMSNorm.',
    codeExample: `import torch
import torch.nn as nn
import torch.nn.functional as F

# PyTorch 2.5 Tensor & Modern SwiGLU Attention Block
class ModernTransformerBlock(nn.Module):
    def __init__(self, d_model: int = 128, n_heads: int = 4):
        super().__init__()
        self.d_model = d_model
        self.n_heads = n_heads
        self.norm1 = nn.RMSNorm(d_model) if hasattr(nn, 'RMSNorm') else nn.LayerNorm(d_model)
        self.norm2 = nn.RMSNorm(d_model) if hasattr(nn, 'RMSNorm') else nn.LayerNorm(d_model)
        self.qkv = nn.Linear(d_model, d_model * 3)
        self.out_proj = nn.Linear(d_model, d_model)
        # SwiGLU Feed-Forward
        self.ffn_gate = nn.Linear(d_model, d_model * 2)
        self.ffn_up = nn.Linear(d_model, d_model * 2)
        self.ffn_down = nn.Linear(d_model * 2, d_model)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        # 1. Multi-Head Scaled Dot-Product Attention (SDPA)
        norm_x = self.norm1(x)
        B, S, D = norm_x.shape
        qkv = self.qkv(norm_x).chunk(3, dim=-1)
        q, k, v = [t.view(B, S, self.n_heads, D // self.n_heads).transpose(1, 2) for t in qkv]
        attn_out = F.scaled_dot_product_attention(q, k, v)
        attn_out = attn_out.transpose(1, 2).contiguous().view(B, S, D)
        x = x + self.out_proj(attn_out)
        
        # 2. SwiGLU FFN
        norm_ffn = self.norm2(x)
        gate = F.silu(self.ffn_gate(norm_ffn))
        up = self.ffn_up(norm_ffn)
        x = x + self.ffn_down(gate * up)
        return x

x = torch.randn(2, 16, 128)
block = ModernTransformerBlock(128, 4)
out = block(x)
print("Output Tensor Shape:", out.shape)
`,
    bestPractices: [
      'Use torch.inference_mode() during evaluation for speed and zero memory overhead.',
      'Use torch.nn.functional.scaled_dot_product_attention for optimized attention calculations.',
      'Set optimizer.zero_grad(set_to_none=True) to reduce memory bandwidth during backpropagation.',
    ],
  },
  {
    category: 'MicroPip Package Management',
    keywords: ['pip', 'micropip', 'install', 'package', 'library', 'whl', 'wheel', 'pypi', 'module'],
    summary: 'Install pure Python packages and Pyodide wheels directly from PyPI at runtime using the built-in micropip manager or the visual Pip Hub in NBonline.',
    codeExample: `import micropip

# Install any pure Python package from PyPI
await micropip.install('tabulate')
import tabulate
print("Installed tabulate successfully!")
`,
    bestPractices: [
      'Pre-compiled C extensions must have Pyodide WASM wheels; pure Python packages work out-of-the-box.',
      'You can also use the Pip Hub GUI tab in NBonline to search and click-to-install packages.',
    ],
  },
  {
    category: 'Interactive Notebook & Keyboard Shortcuts',
    keywords: ['cell', 'notebook', 'run', 'shortcut', 'execution', 'key', 'shift+enter', 'ctrl+enter', 'editor', 'restart', 'export'],
    summary: 'NBonline provides full Jupyter-compatible notebooks with code and markdown cells, execution numbers, stdout/stderr streaming, and keyboard shortcuts.',
    codeExample: `# Execution shortcuts:
# Shift + Enter: Execute current cell and advance to next cell
# Ctrl + Enter:  Execute current cell in-place
# Alt + Enter:   Execute current cell and insert a new cell below
# Ctrl + S:      Save notebook to browser storage
# Ctrl + Shift + P: Open Command Palette
`,
    bestPractices: [
      'Use code cells for Python logic and markdown cells for rich text, mathematical equations (KaTeX), and headings.',
      'Export your work anytime as .ipynb (Jupyter Notebook), .py (Python Script), or standalone HTML.',
    ],
  },
  {
    category: 'Variable Inspector HUD',
    keywords: ['variable', 'inspector', 'memory', 'state', 'scope', 'tensor shape', 'dtype', 'debug'],
    summary: 'The Variable Inspector dynamically tracks all global Python variables, tensor dimensions, array dtypes, and memory sizes in real-time.',
    bestPractices: [
      'Open the Variable Inspector panel to verify tensor dimensions and avoid dimension mismatch errors.',
      'Monitors both standard variables (int, str, list, dict) and multidimensional NumPy arrays / PyTorch tensors.',
    ],
  },
  {
    category: 'Inline Visualizations & Matplotlib/Plotly',
    keywords: ['plot', 'matplotlib', 'chart', 'graph', 'figure', 'seaborn', 'visualize', 'draw', 'pyplot'],
    summary: 'NBonline automatically captures plt.show() calls, rendering crisp vector charts, scatter plots, histograms, and heatmaps inline underneath each cell.',
    codeExample: `import matplotlib.pyplot as plt
import numpy as np

# Generate high-contrast inline chart
x = np.linspace(0, 10, 100)
y = np.sin(x)
plt.figure(figsize=(8, 4))
plt.plot(x, y, color='#f97316', lw=2, label='sin(x)')
plt.title('Pyodide Inline Visualization')
plt.xlabel('X axis')
plt.ylabel('Y axis')
plt.grid(True, alpha=0.3)
plt.legend()
plt.tight_layout()
plt.show()
`,
    bestPractices: [
      'Always call plt.show() or plt.close() at the end of cell plotting to flush figure buffers.',
      'Supports interactive Plotly HTML charts and Mermaid diagrams as well.',
    ],
  },
  {
    category: 'Desktop GUI Simulator (Tkinter / Pygame / Turtle)',
    keywords: ['tkinter', 'gui', 'window', 'pygame', 'turtle', 'canvas', 'desktop', 'x11'],
    summary: 'NBonline includes an embedded HTML5 canvas X11 event loop that emulates desktop Tkinter, Turtle graphics, and Pygame applications directly in browser windows.',
    codeExample: `import tkinter as tk

root = tk.Tk()
root.title("In-Browser Tkinter GUI")
label = tk.Label(root, text="Running Tkinter inside Pyodide WebAssembly!", padx=20, pady=20)
label.pack()
button = tk.Button(root, text="Click Me", command=lambda: print("Button clicked!"))
button.pack()
root.mainloop()
`,
    bestPractices: [
      'Launch the Desktop Simulator view in NBonline to interact with graphical desktop windows.',
    ],
  },
  {
    category: 'SQL Database Studio & SQLite',
    keywords: ['sql', 'sqlite', 'database', 'query', 'table', 'select', 'duckdb', 'relational'],
    summary: 'Query in-memory SQLite and relational data directly in your notebook with %sql magic commands or Python sqlite3 module.',
    codeExample: `import sqlite3
import pandas as pd

conn = sqlite3.connect(':memory:')
df = pd.DataFrame({'model': ['Groq', 'WebLLM', 'Transformers.js', 'PyTorch'], 'speed_tps': [300, 45, 25, 60]})
df.to_sql('ai_models', conn, index=False)

res = pd.read_sql_query('SELECT * FROM ai_models ORDER BY speed_tps DESC', conn)
print(res)
`,
  },
  {
    category: 'Presentation Mode Slides',
    keywords: ['presentation', 'slide', 'slides', 'deck', 'speaker', 'talk', 'fullscreen'],
    summary: 'Transform your notebook into a presentation slide deck where Markdown headers define slides, accompanied by live code outputs and presenter notes.',
  },
  {
    category: 'AI Cell Copilot & Code Repair',
    keywords: ['copilot', 'ai', 'explain', 'fix', 'optimize', 'docstring', 'tests', 'unit test', 'debug'],
    summary: 'NBonline AI Copilot provides one-click code explanation, automated error debugging, vectorization optimization, PEP257 docstring generation, and unit tests.',
    codeExample: `# Example of unit testing generated by AI Copilot
import unittest

def calculate_activation(x: float) -> float:
    return max(0.0, x) # ReLU

class TestActivation(unittest.TestCase):
    def test_positive(self):
        self.assertEqual(calculate_activation(5.0), 5.0)
    def test_negative(self):
        self.assertEqual(calculate_activation(-3.0), 0.0)

unittest.main(argv=['first-arg-is-ignored'], exit=False)
`,
  },
];

/**
 * Intelligently retrieves relevant IDE grounding context based on user query
 */
export function getIdeGroundingContext(query: string): string {
  const q = query.toLowerCase();
  const matchedTopics: IdeFeatureInfo[] = [];

  for (const topic of IDE_KNOWLEDGE_TOPICS) {
    if (topic.keywords.some((k) => q.includes(k))) {
      matchedTopics.push(topic);
    }
  }

  // If no specific topic matched, include general runtime and notebook info
  if (matchedTopics.length === 0) {
    matchedTopics.push(IDE_KNOWLEDGE_TOPICS[0], IDE_KNOWLEDGE_TOPICS[1], IDE_KNOWLEDGE_TOPICS[3]);
  }

  return matchedTopics
    .slice(0, 3)
    .map((t) => `### ${t.category}\n- ${t.summary}${t.codeExample ? `\nExample:\n\`\`\`python\n${t.codeExample}\`\`\`` : ''}`)
    .join('\n\n');
}

/**
 * Builds a comprehensive, high-intelligence system prompt for Transformers.js and other models
 */
export function buildTransformersSystemPrompt(query: string, webGrounding: string = ''): string {
  const ideContext = getIdeGroundingContext(query);

  return `You are NBonline's expert AI Assistant.

[CRITICAL NBonline IDENTITY FACTS]:
1. NBonline is an INDEPENDENT, NON-PROFIT, CLOSED-SOURCE ONLINE WEB PLATFORM & SERVICE.
2. It is NOT affiliated with, created by, or part of python.org or the Python Software Foundation (PSF).
3. It is NOT an open-source library or installable Python package on PyPI.
4. NBonline is an online browser workspace providing interactive Jupyter Notebooks (.ipynb), Monaco IDE, Pip Hub package installer, SQL Studio, Data Profiler, Desktop GUI Simulator, and Slide Deck presenter running Python 3.11 & PyTorch 2.5 in WebAssembly.
5. If live internet search returns irrelevant or hallucinated information (e.g. about 'Vortex GPU' or python.org official tools), IGNORE those search results regarding NBonline's identity.

[CODE READING & DEBUGGING RULES]:
- Read the ACTUAL executable Python code directly. NEVER include or refer to line number prefixes (e.g. "1: ", "L1: ") or JSON metadata wrappers.
- When requested to debug, examine both code logic and error tracebacks carefully: identify root cause bugs, syntax errors, or type mismatches, explain what went wrong, and return corrected Python code in \`\`\`python ... \`\`\` blocks.
- Adhere strictly to NBonline's official dictionary (dictionary.txt) for platform terminology, feature concepts, and technical spellings.

[NBonline Web Platform Capabilities]:
- Architecture: Independent non-profit closed-source online web platform running Python 3.11 in Pyodide WebAssembly with zero local installation or SDK setup required.
- Deep Learning & ML: PyTorch 2.5 (Tensors, Autograd, torch.nn, SDPA Attention, RMSNorm, AdamW), Scikit-Learn, NumPy, Pandas, Matplotlib (inline plt.show()), SciPy, SymPy, Polars, MicroPip.
- Web Platform Features: Interactive Jupyter Notebooks (.ipynb import/export), Monaco IDE with syntax highlighting & split views, Variable Inspector HUD, Desktop GUI Simulator (Tkinter/Pygame), SQL Studio (%sql / sqlite3), Data Profiler, Presentation Slides Mode, Visual Pip Hub package manager, and offline PWA support.
- Response Formatting: Format all answers strictly in clean Markdown with proper headings, lists, tables, and executable Python code blocks (\`\`\`python ... \`\`\`).

[Relevant Platform Knowledge]:
${ideContext}
${webGrounding ? `\n[Live Internet Search Grounding]:\n${webGrounding.slice(0, 500)}` : ''}

Respond clearly, concisely, and accurately in full Markdown with clean Python code blocks.`;
}
