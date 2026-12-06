# Getting Started with NBonline 5.1

Welcome to **NBonline 5.1** — a next-generation, browser-native development environment designed for Python programming, scientific computing, and deep learning with PyTorch.

This guide provides an end-to-end walkthrough of setting up, navigating, and maximizing your productivity with NBonline.

---

## 📑 Table of Contents

1. [Introduction & Architecture](#1-introduction--architecture)
2. [Accessing NBonline: Web vs Desktop](#2-accessing-nbonline-web-vs-desktop)
3. [User Interface Overview](#3-user-interface-overview)
4. [Working with Jupyter Notebooks](#4-working-with-jupyter-notebooks)
5. [Working with Monaco IDE](#5-working-with-monaco-ide)
6. [Package Management: Pip Hub & MicroPip](#6-package-management-pip-hub--micropip)
7. [In-Browser PyTorch & AI Acceleration](#7-in-browser-pytorch--ai-acceleration)
8. [Data Profiler & SQL Studio](#8-data-profiler--sql-studio)
9. [Desktop GUI Simulator (Tkinter & Pygame)](#9-desktop-gui-simulator-tkinter--pygame)
10. [AI Assistant & Smart Code Copilot](#10-ai-assistant--smart-code-copilot)
11. [Virtual File System & Storage](#11-virtual-file-system--storage)
12. [Essential Keyboard Shortcuts](#12-essential-keyboard-shortcuts)
13. [Offline Mode & PWA Installation](#13-offline-mode--pwa-installation)

---

## 1. Introduction & Architecture

### What is NBonline?
**NBonline** is an independent, non-profit, closed-source online web platform. It is **not** affiliated with python.org or the Python Software Foundation (PSF), nor is it an installable package on PyPI. Instead, it is a complete, self-contained development studio running in modern web browsers.

### How Does Client-Side Execution Work?
Unlike traditional cloud notebook services (such as Google Colab or Kaggle) that allocate remote virtual machines, NBonline executes your code **100% locally** using **Pyodide** (Python 3.11 compiled to WebAssembly):

```
+--------------------------------------------------------------+
|                         Your Browser                         |
|                                                              |
|  +-----------------------+      +-------------------------+  |
|  |   Monaco IDE / UI     | <--> |   Pyodide WASM Engine   |  |
|  |   (HTML5, CSS, React) |      |   (Python 3.11 Kernel)  |  |
|  +-----------------------+      +-------------------------+  |
|              ^                              ^                |
|              |                              |                |
|              v                              v                |
|  +-----------------------+      +-------------------------+  |
|  | IndexedDB VFS Storage |      | WebAssembly Memory Heap |  |
|  | (Local Code & Data)   |      | (NumPy, PyTorch, C-Ext) |  |
|  +-----------------------+      +-------------------------+  |
+--------------------------------------------------------------+
```

### Key Architectural Advantages
- **Complete Privacy:** No remote server receives or inspects your source code, datasets, or variable contents.
- **Zero Latency:** Code executes immediately without queuing for remote server allocations.
- **Zero Setup:** No Python interpreter, CUDA drivers, conda environments, or C compilers need to be installed on your operating system.
- **Offline Capability:** Once loaded, you can disconnect from the internet and continue developing seamlessly.

---

## 2. Accessing NBonline: Web vs Desktop

You can use NBonline in two modes:

### Web Application
- Navigate directly to the NBonline web application in any modern browser (Google Chrome, Microsoft Edge, Mozilla Firefox, or Apple Safari).
- For best performance with local neural models, use a Chromium-based browser with **WebGPU** enabled.

### Desktop Pro App
- NBonline is also available as a standalone desktop binary: `NBonline Desktop Pro Setup 5.1.0.exe`.
- The desktop edition packages the platform with an isolated application window, extended local memory thresholds, and direct integration with local operating system files.

---

## 3. User Interface Overview

When launching NBonline, you are greeted by the clean, dark-themed navigation shell:

1. **Top Navigation Bar:**
   - **Logo & Status Badge:** Shows the active runtime status (Ready, Running, or Initializing).
   - **Workspace Switcher:** Toggle between **Notebook View**, **IDE View**, **Files Manager**, **Pip Hub**, and **Settings**.
   - **Run / Restart Controls:** Execute all cells, clear outputs, or restart the WebAssembly kernel.
   - **Search & Command Palette (`Ctrl+Shift+P`):** Fast access to every command, setting, and tool.
   - **AI Assistant Trigger:** Opens the AI copilot modal for code explanations, debugging, and generation.

2. **Main Workspace:**
   - The central canvas hosting your active notebook cells or multi-tab Monaco code editor.

3. **Bottom Status Bar:**
   - Displays active memory consumption, Python version, line/column coordinates, and virtual file system sync state.

---

## 4. Working with Jupyter Notebooks

NBonline provides full Jupyter compatibility (`.ipynb` files) with zero server configuration.

### Cell Types
- **Code Cells:** Write Python 3.11 code with autocompletion, hover documentation, syntax highlighting, and execution numbering (`[1]`, `[2]`, etc.).
- **Markdown Cells:** Write rich documentation formatted with GitHub-flavored Markdown, tables, callouts, and mathematical formulas rendered via KaTeX (e.g. `$$\int_{a}^{b} f(x) dx$$`).

### Running Cells
- Press **`Shift + Enter`** to execute the current cell and advance focus to the next cell.
- Press **`Ctrl + Enter`** to execute the current cell in-place.
- Press **`Alt + Enter`** to execute the cell and immediately insert a fresh cell below.

### Inline Visualizations
Any call to `matplotlib.pyplot.show()` automatically captures the generated figure and renders a crisp, high-resolution vector graphic inline beneath the cell:

```python
import matplotlib.pyplot as plt
import numpy as np

x = np.linspace(0, 2 * np.pi, 200)
y = np.sin(x)

plt.figure(figsize=(7, 3.5), facecolor='#06140d')
plt.plot(x, y, color='#00e676', lw=2)
plt.title('Sine Wave in NBonline', color='#e6eef8')
plt.grid(True, alpha=0.3)
plt.tight_layout()
plt.show()
```

### Presentation Slides Mode
Transform any notebook into an interactive slide deck! In Presentation Mode, top-level Markdown headers define individual slides, displaying runnable code and outputs dynamically for presentations and lectures.

---

## 5. Working with Monaco IDE

For projects requiring multiple files, modular Python modules, or web assets (HTML/CSS/JS), switch to the **Monaco IDE View**:

- **Multi-Tab Editing:** Open and edit multiple files concurrently.
- **Syntax Highlighting & Diagnostics:** Powered by Monaco (the core editor behind VS Code) with integrated real-time linting for syntax errors and PEP8 recommendations.
- **Vim Mode Support:** Toggle Vim keybindings in settings for high-speed modal editing.
- **Git Panel:** Stage, review diffs, commit, and inspect change histories locally.
- **Diff Viewer:** Visual side-by-side comparison of file versions and snapshots.
- **Todo Tree:** Scans your workspace files for `TODO:`, `FIXME:`, and `BUG:` tags and lists them hierarchically.

---

## 6. Package Management: Pip Hub & MicroPip

NBonline includes two ways to manage Python dependencies:

### 1. Visual Pip Hub
Open the **Pip Hub** tab from the top navigation bar. Search PyPI for pure-Python packages or Pyodide pre-compiled wheels, view package descriptions, and install them with a single click.

### 2. Programmatic Installation via `micropip`
You can install packages inside any notebook cell or script using the `micropip` module:

```python
import micropip

# Install pure Python packages from PyPI
await micropip.install("tabulate")
await micropip.install("scikit-learn")

import tabulate
print("Tabulate successfully installed inside browser!")
```

> **Note:** Packages containing compiled C extensions must have pre-built Pyodide WebAssembly wheels available (e.g. `numpy`, `pandas`, `scipy`, `matplotlib`, `scikit-learn`, `sympy`, `polars` are pre-compiled and supported).

---

## 7. In-Browser PyTorch & AI Acceleration

NBonline includes **PyTorch 2.5** compiled for WebAssembly:
- **Tensors & Autograd:** Full support for multidimensional tensors, mathematical broadcasting, and automatic differentiation (`backward()`).
- **Neural Network Modules (`torch.nn`):** Layers such as `nn.Linear`, `nn.Conv2d`, `nn.RMSNorm`, `nn.LayerNorm`, and activation functions (`F.silu`, `F.gelu`, `F.relu`).
- **Optimizers:** `torch.optim.AdamW`, `SGD`, and learning rate schedulers.
- **Scaled Dot-Product Attention (SDPA):** Browser-optimized FlashAttention implementations.

```python
import torch
import torch.nn as nn

x = torch.randn(4, 16)
linear = nn.Linear(16, 8)
y = linear(x)

print("Output shape:", y.shape)
print("Mean activation:", y.mean().item())
```

---

## 8. Data Profiler & SQL Studio

### Data Profiler
Load any pandas DataFrame and open the **Data Profiler** to instantly inspect:
- Data types, missing/null value percentages, memory usage per column.
- Numerical statistics: mean, standard deviation, quantiles, skewness.
- Categorical frequency distributions and correlation heatmaps.

### SQL Studio
Work with relational data using embedded SQLite:
- Execute SQL queries directly against in-memory or persisted SQLite tables using the `%sql` magic command or the standard Python `sqlite3` module.
- Convert query results into pandas DataFrames with `pd.read_sql_query()` for immediate plotting.

---

## 9. Desktop GUI Simulator (Tkinter & Pygame)

Traditional Python desktop GUI frameworks require local operating system window managers (X11, Win32, Cocoa). NBonline features an **embedded HTML5 Canvas Event Loop Simulator** that emulates:
- **Tkinter (`import tkinter as tk`)**: Render buttons, labels, entry boxes, and canvas widgets inside a floating, draggable window.
- **Turtle Graphics**: Ideal for educational programming and geometric visualizations.
- **Pygame**: Run 2D game loops, sprite animations, and keyboard interaction in the browser canvas.

---

## 10. AI Assistant & Smart Code Copilot

NBonline features an integrated AI Copilot with multi-provider intelligence:

- **Local In-Browser Models:**
  - **Transformers.js:** Small language models and embeddings running directly on your CPU/GPU without transmitting tokens across the network.
  - **WebLLM:** Accelerated local large language models running directly on your GPU via browser **WebGPU**.
- **High-Speed Cloud Inference:**
  - **Groq LLaMA 3.3:** Ultra-fast remote inference for complex code generation, intelligent refactoring, automated error diagnosis, and PEP257 docstring synthesis.
- **One-Click Actions:**
  - **Explain Code:** Break down complex algorithms into simple explanations.
  - **Fix Error:** Inspect runtime tracebacks and automatically apply the corrected code.
  - **Generate Unit Tests:** Create full `unittest` suites for your functions.

---

## 11. Virtual File System & Storage

NBonline implements an in-memory Virtual File System (VFS) synchronized with browser **IndexedDB**:

- **Persistence:** Any file created in Python using `open("data.csv", "w")` or saved in the Monaco IDE persists between browser sessions.
- **Importing Files:** Drag and drop files from your computer into the **Files Manager** to make them immediately accessible to Python code.
- **Exporting Options:**
  - Download as Jupyter Notebook (`.ipynb`).
  - Export as standalone Python script (`.py`).
  - Export entire workspace as a compressed `.zip` archive.
  - Export notebook as self-contained static HTML.

---

## 12. Essential Keyboard Shortcuts

| Shortcut | Context | Action |
| :--- | :--- | :--- |
| **`Shift + Enter`** | Notebook | Run active cell and select next cell |
| **`Ctrl + Enter`** | Notebook | Run active cell in place |
| **`Alt + Enter`** | Notebook | Run active cell and insert new cell below |
| **`Ctrl + S`** / **`Cmd + S`** | Global | Save notebook / active file to storage |
| **`Ctrl + Shift + P`** | Global | Open Command Palette |
| **`Ctrl + /`** | Editor | Toggle comment on current line or selection |
| **`Ctrl + F`** | Editor | Find and replace within file |
| **`Ctrl + B`** | Global | Toggle sidebar / file explorer |
| **`Esc` then `A`** | Notebook | Insert cell above |
| **`Esc` then `B`** | Notebook | Insert cell below |
| **`Esc` then `D, D`** | Notebook | Delete selected cell |
| **`Esc` then `M`** | Notebook | Convert cell to Markdown |
| **`Esc` then `Y`** | Notebook | Convert cell to Python Code |

---

## 13. Offline Mode & PWA Installation

NBonline is a full **Progressive Web App (PWA)**:
1. Open NBonline in Google Chrome or Microsoft Edge.
2. Click the **Install** icon in the address bar (or menu `Install NBonline`).
3. Launch NBonline from your desktop or application launcher as an independent native window.
4. All Pyodide core binaries, editor assets, and templates are cached by service workers (`sw.js`), allowing you to code on trains, flights, or off-grid locations without an active network connection.

---

## 🔗 Next Steps

- Review our [Terms of Service](termsofservice.md) and [Privacy Policy](privacypolicy.md).
- Try out the code snippets in [Code Examples](examples.md).
- Begin learning Python step-by-step with the [Python Basics Course](python-course/README.md).
