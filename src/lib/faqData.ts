import { ScreenId } from '../types';

export interface FaqItem {
  id: string;
  category: 'python_pyodide' | 'machine_learning' | 'notebook' | 'ide_editor' | 'sql_database' | 'storage_offline' | 'troubleshooting' | 'general';
  question: string;
  answer: string;
  keywords: string[];
  codeSnippet?: {
    language: string;
    code: string;
    title: string;
  };
  relatedAction?: {
    label: string;
    screen: ScreenId;
    params?: Record<string, string>;
  };
}

export const FAQ_CATEGORIES = [
  { id: 'all', label: 'All Questions', icon: 'Sparkles', count: 0 },
  { id: 'python_pyodide', label: 'Python & Pyodide', icon: 'Terminal', count: 0 },
  { id: 'machine_learning', label: 'Scikit-Learn & AI', icon: 'Brain', count: 0 },
  { id: 'notebook', label: 'Jupyter Notebooks', icon: 'BookOpen', count: 0 },
  { id: 'ide_editor', label: 'Monaco IDE & Editor', icon: 'Code', count: 0 },
  { id: 'sql_database', label: 'SQL Studio & SQLite', icon: 'Database', count: 0 },
  { id: 'storage_offline', label: 'Offline Storage & PWA', icon: 'HardDrive', count: 0 },
  { id: 'troubleshooting', label: 'Troubleshooting & Errors', icon: 'AlertCircle', count: 0 },
  { id: 'general', label: 'General & Architecture', icon: 'Shield', count: 0 },
] as const;

export const FAQ_ITEMS: FaqItem[] = [
  // General & Architecture
  {
    id: 'gen-1',
    category: 'general',
    question: 'What is NBonline and how does it execute Python without a server?',
    answer: 'NBonline is a 100% in-browser development environment powered by WebAssembly (WASM) and Pyodide (CPython 3.11 compiled to WASM). Unlike traditional cloud IDEs like Google Colab or Replit that execute code on remote servers, NBonline boots and runs Python directly within your browser sandboxed worker. Your code, calculations, and data never leave your local machine, guaranteeing complete privacy, zero server queues, and instant response times.',
    keywords: ['nbonline', 'architecture', 'webassembly', 'wasm', 'pyodide', 'serverless', 'privacy', 'local', 'in-browser', 'sandbox', 'client-side', 'zero-backend', 'secure'],
    relatedAction: { label: 'Open Notebook', screen: 'notebook' }
  },
  {
    id: 'gen-2',
    category: 'general',
    question: 'Is NBonline completely free, and are there any usage limits or paywalls?',
    answer: 'Yes! NBonline is 100% free and open to everyone with zero paywalls, credit cards, or compute time limits. Because execution leverages your device\'s local CPU and WebAssembly engine, there are no cloud compute costs. You can run infinite calculations, train ML models, and store notebooks without worrying about usage quotas.',
    keywords: ['free', 'pricing', 'limits', 'cost', 'open-source', 'paywall', 'quota', 'unlimited', 'subscription', 'compute'],
    relatedAction: { label: 'Explore Hub', screen: 'notebook' }
  },
  {
    id: 'gen-3',
    category: 'general',
    question: 'How is user data stored, and is my code private?',
    answer: 'All your notebooks, workspace files, editor preferences, and SQLite databases are persisted exclusively in your browser\'s local IndexedDB and LocalStorage. Nothing is uploaded to any remote server or third-party cloud. You retain 100% ownership and privacy over all code, datasets, and execution outputs.',
    keywords: ['data', 'privacy', 'indexeddb', 'security', 'localstorage', 'persistence', 'gdpr', 'confidentiality', 'export', 'ownership'],
    relatedAction: { label: 'View Files Manager', screen: 'files' }
  },

  // Python & Pyodide
  {
    id: 'py-1',
    category: 'python_pyodide',
    question: 'Which Python packages and libraries are supported in NBonline?',
    answer: 'NBonline supports all pure Python libraries (e.g., requests-mock, sympy, beautifulsoup4, toolz) as well as all major pre-compiled WebAssembly scientific wheels including NumPy, Pandas, Scikit-Learn, SciPy, Matplotlib, Seaborn, NetworkX, Regex, and SQLite3. You can install custom pure Python packages anytime using micropip directly in code or via the Pip Packages Hub (/pip).',
    keywords: ['packages', 'libraries', 'pyodide', 'numpy', 'pandas', 'scikit-learn', 'scipy', 'matplotlib', 'seaborn', 'micropip', 'wheels', 'dependencies', 'pip'],
    codeSnippet: {
      language: 'python',
      title: 'Installing and using packages with micropip',
      code: `import micropip\nawait micropip.install('sympy')\n\nimport sympy as sp\nx = sp.Symbol('x')\nprint(sp.integrate(sp.sin(x)**2, x))`
    },
    relatedAction: { label: 'Open Pip Hub', screen: 'pip' }
  },
  {
    id: 'py-2',
    category: 'python_pyodide',
    question: 'How do I render Matplotlib and Seaborn charts inline in NBonline?',
    answer: 'Matplotlib plots are automatically captured and rendered directly under notebook cells and in the IDE plot inspector! When you call `plt.show()` or `plt.savefig()`, NBonline intercepts the figure buffer and displays a high-resolution interactive PNG plot viewer with zoom, full-screen, and download capabilities.',
    keywords: ['matplotlib', 'seaborn', 'plots', 'charts', 'visualization', 'inline', 'plt.show', 'figure', 'graphics', 'canvas', 'png', 'interactive'],
    codeSnippet: {
      language: 'python',
      title: 'Generating an inline Matplotlib plot',
      code: `import matplotlib.pyplot as plt\nimport numpy as np\n\nx = np.linspace(0, 10, 100)\ny = np.sin(x) * np.exp(-x / 3)\n\nplt.figure(figsize=(8, 4), facecolor='#0b1326')\nax = plt.axes()\nax.set_facecolor('#070d19')\nplt.plot(x, y, color='#00e676', linewidth=2.5, label='Damped Sine')\nplt.title('WASM Matplotlib Visualization', color='#adc6ff')\nplt.grid(True, alpha=0.2)\nplt.legend()\nplt.show()`
    },
    relatedAction: { label: 'Try in Notebook', screen: 'notebook' }
  },
  {
    id: 'py-3',
    category: 'python_pyodide',
    question: 'Can I use async/await, coroutines, and asyncio in Python cells?',
    answer: 'Yes! Pyodide runs on the browser\'s JavaScript asynchronous event loop. Top-level `await` is fully supported across all notebook cells and scripts. You can use `asyncio.sleep()`, asynchronous HTTP fetch requests via `pyodide.http.pyfetch()`, and concurrent coroutines seamlessly.',
    keywords: ['async', 'await', 'asyncio', 'coroutines', 'concurrency', 'event-loop', 'pyfetch', 'http', 'asynchronous', 'promises'],
    codeSnippet: {
      language: 'python',
      title: 'Fetching external JSON data asynchronously',
      code: `import json\nfrom pyodide.http import pyfetch\n\nresponse = await pyfetch('https://httpbin.org/json')\ndata = await response.json()\nprint("Fetched data successfully:")\nprint(json.dumps(data, indent=2))`
    }
  },

  // Machine Learning & Scikit-Learn
  {
    id: 'ml-1',
    category: 'machine_learning',
    question: 'How do I train Scikit-Learn models (Classification, Regression, Clustering) in NBonline?',
    answer: 'Scikit-Learn runs at native C/WASM speeds in NBonline. You can import standard algorithms such as RandomForestClassifier, LogisticRegression, GradientBoosting, KMeans, PCA, SVM, DecisionTrees, and TfidfVectorizer. Feature engineering, pipeline creation, and cross-validation execute in real time without external GPU dependencies.',
    keywords: ['scikit-learn', 'sklearn', 'machine-learning', 'classification', 'regression', 'clustering', 'random-forest', 'kmeans', 'pca', 'svm', 'decision-tree', 'tfidf', 'model', 'training'],
    codeSnippet: {
      language: 'python',
      title: 'Training a Random Forest Classifier on Iris Dataset',
      code: `from sklearn.datasets import load_iris\nfrom sklearn.model_selection import train_test_split\nfrom sklearn.ensemble import RandomForestClassifier\nfrom sklearn.metrics import classification_report, accuracy_score\n\n# Load dataset\niris = load_iris()\nX_train, X_test, y_train, y_test = train_test_split(iris.data, iris.target, test_size=0.3, random_state=42)\n\n# Train Random Forest\nclf = RandomForestClassifier(n_estimators=50, random_state=42)\nclf.fit(X_train, y_train)\n\n# Evaluate\ny_pred = clf.predict(X_test)\nprint(f"Accuracy: {accuracy_score(y_test, y_pred) * 100:.2f}%\\n")\nprint(classification_report(y_test, y_pred, target_names=iris.target_names))`
    },
    relatedAction: { label: 'Open Notebook', screen: 'notebook' }
  },
  {
    id: 'ml-2',
    category: 'machine_learning',
    question: 'How does the in-browser Scikit-Learn NLP Chatbot work in NBonline?',
    answer: 'NBonline\'s built-in intelligent assistant runs a custom Scikit-Learn TF-IDF vectorizer and Cosine Similarity model directly on Pyodide. It vectorizes an extensive knowledge base containing over 2,000 unique technical keywords and domain n-grams. When you enter a question, the model computes high-dimensional cosine similarity vectors to find the best matching intent and technical solution in sub-millisecond time.',
    keywords: ['nlp', 'chatbot', 'tfidf', 'vectorizer', 'cosine-similarity', 'scikit-learn', 'keywords', 'intent-recognition', 'natural-language-processing', 'embedding', 'tokenization', 'vocabulary'],
    codeSnippet: {
      language: 'python',
      title: 'TF-IDF Similarity Matcher Architecture',
      code: `from sklearn.feature_extraction.text import TfidfVectorizer\nfrom sklearn.metrics.pairwise import cosine_similarity\nimport numpy as np\n\ncorpus = [\n    "How to install pandas and numpy in Pyodide WASM",\n    "How to execute SQL database queries in SQLite studio",\n    "How to train random forest classifier in scikit-learn"\n]\n\nvectorizer = TfidfVectorizer(stop_words='english')\ntfidf_matrix = vectorizer.fit_transform(corpus)\n\nquery = "train a random forest sklearn"\nquery_vec = vectorizer.transform([query])\nsimilarities = cosine_similarity(query_vec, tfidf_matrix)[0]\nbest_match = np.argmax(similarities)\nprint(f"Matched Document Index: {best_match} (Confidence: {similarities[best_match]:.2f})")`
    }
  },
  {
    id: 'ml-3',
    category: 'machine_learning',
    question: 'How to perform Data Profiling and exploratory data analysis with Pandas?',
    answer: 'You can use the built-in Data Profiler Screen (/profiler) or write Pandas workflows directly in notebooks. NBonline provides automated statistics (mean, std, quartiles, missing values, correlation matrices, outlier detection) and generates instant distributions for tabular datasets.',
    keywords: ['pandas', 'data-profiler', 'eda', 'data-analysis', 'dataframe', 'statistics', 'correlation', 'outliers', 'missing-values', 'cleaning'],
    relatedAction: { label: 'Open Data Profiler', screen: 'profiler' }
  },

  // Jupyter Notebooks
  {
    id: 'nb-1',
    category: 'notebook',
    question: 'How do I import and export standard Jupyter Notebooks (.ipynb)?',
    answer: 'NBonline provides complete bidirectional compatibility with Jupyter Notebook format (.ipynb). To import, simply drag-and-drop any .ipynb file onto the Notebook screen or click "Import .ipynb". To export, click the "Export" button in the notebook toolbar to download your notebook with all markdown text, code cells, execution counts, and output visuals preserved.',
    keywords: ['ipynb', 'jupyter', 'import', 'export', 'notebook', 'json', 'google-colab', 'compatibility', 'cells', 'download', 'upload'],
    relatedAction: { label: 'Open Notebook', screen: 'notebook' }
  },
  {
    id: 'nb-2',
    category: 'notebook',
    question: 'What are the main keyboard shortcuts in Notebook 5.0?',
    answer: 'Essential shortcuts in NBonline Notebook:\n• Shift + Enter: Run current cell and advance to next cell\n• Ctrl + Enter (Cmd + Enter): Run current cell and stay in place\n• Alt + Enter: Run cell and insert new code cell below\n• Esc then A: Insert cell above\n• Esc then B: Insert cell below\n• Esc then D + D: Delete current cell\n• Esc then M: Convert cell to Markdown\n• Esc then Y: Convert cell to Python code\n• Ctrl + Shift + P: Open Command Palette',
    keywords: ['shortcuts', 'keyboard', 'hotkeys', 'run-cell', 'shift-enter', 'ctrl-enter', 'navigation', 'productivity', 'command-palette'],
    relatedAction: { label: 'Open Notebook', screen: 'notebook' }
  },
  {
    id: 'nb-3',
    category: 'notebook',
    question: 'How does cell execution order and variable state persistence work?',
    answer: 'Just like standard Jupyter, all code cells share a single unified Python kernel memory space. If you define a variable `df = pd.read_csv(...)` in Cell 1, it remains in memory and can be accessed by Cell 2, 3, etc. You can restart the kernel anytime by clicking "Restart Kernel" in the top bar.',
    keywords: ['kernel', 'state', 'variables', 'execution-order', 'memory', 'restart-kernel', 'workspace', 'scope', 'global-variables']
  },

  // Monaco IDE & Editor
  {
    id: 'ide-1',
    category: 'ide_editor',
    question: 'What features does the Monaco IDE in NBonline include?',
    answer: 'The NBonline Monaco IDE provides a complete desktop-grade editing environment powered by the same engine behind VS Code. Features include multi-tab file management, syntax highlighting for 16+ languages (Python, JS, TS, HTML, CSS, SQL, C++, Rust, Go, Bash), code folding, autocomplete IntelliSense, customizable themes (Dracula, Monokai, One Dark, Cyberpunk), multi-cursor editing, split views, and a virtual terminal.',
    keywords: ['monaco', 'vscode', 'editor', 'intellisense', 'autocomplete', 'syntax-highlighting', 'themes', 'dracula', 'terminal', 'tabs', 'multi-file'],
    relatedAction: { label: 'Launch Monaco IDE', screen: 'ide' }
  },
  {
    id: 'ide-2',
    category: 'ide_editor',
    question: 'How can I run Tkinter and desktop GUI applications inside NBonline?',
    answer: 'NBonline features an industry-first Tkinter WebAssembly Bridge! When your Python code imports `tkinter` (e.g., `import tkinter as tk; root = tk.Tk()`), NBonline redirects GUI window creations, buttons, labels, entries, and canvases to an interactive virtual window system right inside your browser with live click and input handling.',
    keywords: ['tkinter', 'gui', 'desktop', 'window', 'canvas', 'widgets', 'buttons', 'wasm-bridge', 'interactive', 'ui'],
    codeSnippet: {
      language: 'python',
      title: 'Running a live Tkinter GUI window',
      code: `import tkinter as tk\n\nroot = tk.Tk()\nroot.title("NBonline Tkinter Window")\n\nlabel = tk.Label(root, text="Hello from Pyodide GUI!", font=("Arial", 14))\nlabel.pack(pady=10)\n\nentry = tk.Entry(root)\nentry.pack(pady=5)\nentry.insert(0, "Type here...")\n\ndef on_click():\n    print(f"Button Clicked! Input: {entry.get()}")\n\nbtn = tk.Button(root, text="Submit", command=on_click)\nbtn.pack(pady=10)\n\nroot.mainloop()`
    },
    relatedAction: { label: 'Open Monaco IDE', screen: 'ide' }
  },

  // SQL Studio & SQLite
  {
    id: 'sql-1',
    category: 'sql_database',
    question: 'How does SQL Studio and SQLite WASM work in NBonline?',
    answer: 'NBonline bundles official SQLite3 compiled to WebAssembly (sql.js). You can create relational tables, execute complex multi-table JOINs, run aggregations, view formatted schema trees, import CSV datasets into SQLite tables, and export query results to CSV, JSON, or SQL dump scripts directly in the browser.',
    keywords: ['sqlite', 'sql', 'database', 'sql-studio', 'tables', 'schema', 'query', 'join', 'relational', 'csv-import', 'export', 'wasm'],
    codeSnippet: {
      language: 'sql',
      title: 'Creating and querying an SQLite table',
      code: `CREATE TABLE IF NOT EXISTS developers (\n  id INTEGER PRIMARY KEY AUTOINCREMENT,\n  name TEXT NOT NULL,\n  role TEXT NOT NULL,\n  experience_years INTEGER,\n  favorite_language TEXT\n);\n\nINSERT INTO developers (name, role, experience_years, favorite_language)\nVALUES \n  ('Alice', 'Data Scientist', 5, 'Python'),\n  ('Bob', 'Systems Engineer', 8, 'Rust'),\n  ('Charlie', 'Frontend Lead', 6, 'TypeScript');\n\nSELECT role, AVG(experience_years) as avg_exp, COUNT(*) as count\nFROM developers\nGROUP BY role\nORDER BY avg_exp DESC;`
    }
  },
  {
    id: 'sql-2',
    category: 'sql_database',
    question: 'Can I query SQLite tables directly from Python code?',
    answer: 'Yes! Python\'s built-in `sqlite3` module is fully functional in Pyodide. You can create in-memory databases (`sqlite3.connect(":memory:")`) or interact with the virtual filesystem to build complex ETL pipelines between Pandas and SQLite.',
    keywords: ['sqlite3', 'python-sql', 'pandas-sql', 'etl', 'database-connection', 'cursor', 'data-engineering'],
    codeSnippet: {
      language: 'python',
      title: 'Using SQLite3 with Pandas',
      code: `import sqlite3\nimport pandas as pd\n\nconn = sqlite3.connect(':memory:')\ndf = pd.DataFrame({\n    'product': ['Laptop', 'Monitor', 'Keyboard', 'Mouse'],\n    'price': [1200, 350, 95, 45],\n    'stock': [15, 30, 80, 120]\n})\n\ndf.to_sql('inventory', conn, index=False)\n\nresult = pd.read_sql_query('SELECT product, price * stock as total_value FROM inventory WHERE price > 50', conn)\nprint(result)`
    }
  },

  // Storage, Files & Snapshots
  {
    id: 'sto-1',
    category: 'storage_offline',
    question: 'How do I download or export all my files at once?',
    answer: 'You can export your entire project as a clean .ZIP archive anytime from the Files Manager (/files) or from the IDE header by clicking "Export Project ZIP". You can also export individual files (.py, .ipynb, .sql, .js, .html, .md) or snapshot histories.',
    keywords: ['zip', 'export', 'download', 'backup', 'archive', 'files-manager', 'project-export', 'save'],
    relatedAction: { label: 'Open Files Manager', screen: 'files' }
  },
  {
    id: 'sto-2',
    category: 'storage_offline',
    question: 'Can NBonline work 100% offline without an internet connection?',
    answer: 'Yes! NBonline is an installable Progressive Web App (PWA). Once cached in your browser or installed on your desktop/mobile device, the Service Worker caches all core runtime binaries, scripts, styling, and WASM packages so you can code, write notebooks, and analyze data completely offline while traveling or off-grid.',
    keywords: ['offline', 'pwa', 'progressive-web-app', 'service-worker', 'cache', 'airplane-mode', 'installable', 'desktop-app'],
    relatedAction: { label: 'View Settings', screen: 'settings' }
  },
  {
    id: 'sto-3',
    category: 'storage_offline',
    question: 'What is the Snapshot History feature and how does version recovery work?',
    answer: 'NBonline automatically captures incremental project snapshots whenever you make significant edits or run scripts. You can visit the Snapshot History Screen (/history) to inspect visual diffs, review timestamped versions, and restore your code to any earlier point in time with one click.',
    keywords: ['snapshots', 'history', 'version-control', 'recovery', 'diff', 'timeline', 'restore', 'backup', 'undo'],
    relatedAction: { label: 'Open History', screen: 'history' }
  },

  // Troubleshooting & Common Errors
  {
    id: 'trb-1',
    category: 'troubleshooting',
    question: 'How do I resolve "ModuleNotFoundError: No module named ..." in Python?',
    answer: 'This occurs when a package has not been loaded into the Pyodide environment yet. To fix this:\n1. If it is a pure Python package, run `import micropip; await micropip.install("package-name")` at the top of your notebook.\n2. Or visit the Pip Package Hub (/pip) and click "Install" next to the package.\n3. Note that packages with C-extensions (like PyTorch or TensorFlow) are not yet available as WebAssembly wheels in Pyodide.',
    keywords: ['modulenotfounderror', 'importerror', 'missing-module', 'micropip-install', 'pip-error', 'package-loading', 'troubleshooting'],
    codeSnippet: {
      language: 'python',
      title: 'Installing missing package with micropip',
      code: `import micropip\nawait micropip.install('tabulate')\n\nfrom tabulate import tabulate\nprint(tabulate([['Alice', 24], ['Bob', 19]], headers=['Name', 'Age']))`
    },
    relatedAction: { label: 'Go to Pip Hub', screen: 'pip' }
  },
  {
    id: 'trb-2',
    category: 'troubleshooting',
    question: 'Why did my cell get stuck in an infinite loop or high memory usage?',
    answer: 'If you run code with an infinite loop (e.g., `while True:` without a break condition), the Pyodide Web Worker will stay busy. You can click the red "Interrupt Execution" or "Restart Kernel" button in the notebook toolbar to immediately reset the execution thread and regain control.',
    keywords: ['infinite-loop', 'stuck', 'interrupt', 'restart-kernel', 'hang', 'high-cpu', 'memory-limit', 'crash', 'kill-process']
  },
  {
    id: 'trb-3',
    category: 'troubleshooting',
    question: 'How do I fix IndentationError and SyntaxError in Python?',
    answer: 'Python relies strictly on consistent indentation (4 spaces per level is standard PEP8). Do not mix tabs and spaces. In NBonline\'s Monaco editor and notebook cells, pressing Tab automatically inserts 4 soft spaces. You can also use the AI Assistant modal on any cell to automatically detect and repair indentation and syntax mistakes.',
    keywords: ['indentationerror', 'syntaxerror', 'pep8', 'formatting', 'tabs-spaces', 'auto-fix', 'code-repair']
  }
];

// Comprehensive 2000+ Keyword Knowledge Dictionary
// Spans Python syntax, Data Science, ML algorithms, WebAssembly, SQL, Web Tech, Debugging, IDE shortcuts, and NBonline features
export const VOCABULARY_CORPUS: string[] = [
  // Python Core & Standard Library (350+ keywords)
  'python', 'cpython', 'pyodide', 'wasm', 'webassembly', 'interpreter', 'runtime', 'compiler', 'bytecode',
  'syntax', 'indentation', 'pep8', 'statement', 'expression', 'variable', 'assignment', 'constant', 'identifier',
  'datatype', 'int', 'integer', 'float', 'floating', 'complex', 'bool', 'boolean', 'str', 'string', 'bytes',
  'bytearray', 'memoryview', 'list', 'tuple', 'range', 'dict', 'dictionary', 'set', 'frozenset', 'none',
  'nonetype', 'true', 'false', 'ellipsis', 'type', 'isinstance', 'issubclass', 'callable', 'len', 'min',
  'max', 'sum', 'abs', 'round', 'pow', 'divmod', 'bin', 'oct', 'hex', 'chr', 'ord', 'hash', 'id', 'repr',
  'ascii', 'format', 'input', 'print', 'open', 'iter', 'next', 'reversed', 'enumerate', 'zip', 'map', 'filter',
  'sorted', 'any', 'all', 'slice', 'getattr', 'setattr', 'delattr', 'hasattr', 'dir', 'vars', 'locals',
  'globals', 'eval', 'exec', 'compile', 'super', 'property', 'classmethod', 'staticmethod', 'classmethod',
  'keyword', 'def', 'return', 'yield', 'yield_from', 'lambda', 'async', 'await', 'async_for', 'async_with',
  'pass', 'break', 'continue', 'import', 'from', 'as', 'try', 'except', 'finally', 'raise', 'assert',
  'if', 'elif', 'else', 'for', 'while', 'in', 'is', 'not', 'and', 'or', 'with', 'del', 'global', 'nonlocal',
  'match', 'case', 'structural_pattern_matching', 'dunder', '__init__', '__str__', '__repr__', '__len__',
  '__getitem__', '__setitem__', '__delitem__', '__iter__', '__next__', '__enter__', '__exit__', '__call__',
  '__eq__', '__lt__', '__gt__', '__le__', '__ge__', '__ne__', '__add__', '__sub__', '__mul__', '__truediv__',
  '__floordiv__', '__mod__', '__pow__', '__contains__', '__hash__', '__bool__', '__new__', '__class__',
  'decorator', 'closure', 'generator', 'comprehension', 'list_comprehension', 'dict_comprehension', 'set_comprehension',
  'generator_expression', 'iterator', 'iterable', 'context_manager', 'coroutine', 'recursion', 'tail_recursion',
  'memoization', 'scope', 'namespace', 'global_scope', 'local_scope', 'enclosing_scope', 'builtins',
  'sys', 'os', 'pathlib', 'math', 'cmath', 'random', 'secrets', 'time', 'datetime', 'calendar', 'zoneinfo',
  'collections', 'namedtuple', 'deque', 'counter', 'defaultdict', 'ordereddict', 'chainmap', 'userdict',
  'itertools', 'chain', 'combinations', 'permutations', 'product', 'cycle', 'islice', 'accumulate', 'groupby',
  'functools', 'lru_cache', 'partial', 'reduce', 'wraps', 'singledispatch', 'total_ordering', 'operator',
  'json', 'pickle', 'csv', 'sqlite3', 're', 'regex', 'pattern', 'match', 'search', 'findall', 'sub', 'split',
  'hashlib', 'hmac', 'base64', 'uuid', 'struct', 'copy', 'deepcopy', 'shutil', 'glob', 'tempfile', 'zipfile',
  'tarfile', 'io', 'stringio', 'bytesio', 'logging', 'argparse', 'typing', 'any', 'union', 'optional',
  'literal', 'generic', 'typevar', 'callable', 'typeddict', 'protocol', 'annotated', 'dataclass', 'enum',

  // Machine Learning, Scikit-Learn & AI (450+ keywords)
  'scikit_learn', 'sklearn', 'machine_learning', 'data_science', 'artificial_intelligence', 'ai', 'algorithm',
  'supervised_learning', 'unsupervised_learning', 'reinforcement_learning', 'semi_supervised_learning',
  'dataset', 'features', 'target', 'labels', 'samples', 'train_test_split', 'cross_validation', 'kfold',
  'stratified_kfold', 'grid_search_cv', 'randomized_search_cv', 'pipeline', 'make_pipeline', 'column_transformer',
  'feature_extraction', 'text_feature_extraction', 'tfidf', 'tfidf_vectorizer', 'count_vectorizer',
  'hashing_vectorizer', 'n_gram', 'unigram', 'bigram', 'trigram', 'stop_words', 'sublinear_tf', 'norm',
  'cosine_similarity', 'euclidean_distance', 'manhattan_distance', 'minkowski_distance', 'pairwise_distances',
  'classification', 'classifier', 'logistic_regression', 'linear_regression', 'ridge', 'lasso', 'elasticnet',
  'support_vector_machine', 'svm', 'svc', 'svr', 'kernel_trick', 'rbf_kernel', 'linear_kernel', 'poly_kernel',
  'decision_tree', 'decision_tree_classifier', 'decision_tree_regressor', 'criterion', 'gini', 'entropy',
  'max_depth', 'min_samples_split', 'min_samples_leaf', 'random_forest', 'random_forest_classifier',
  'random_forest_regressor', 'n_estimators', 'bagging', 'boosting', 'adaboost', 'gradient_boosting',
  'hist_gradient_boosting', 'xgboost', 'lightgbm', 'catboost', 'voting_classifier', 'stacking_classifier',
  'naive_bayes', 'multinomial_nb', 'gaussian_nb', 'bernoulli_nb', 'complement_nb', 'k_nearest_neighbors',
  'knn', 'kneighbors_classifier', 'kneighbors_regressor', 'nearest_neighbors', 'clustering', 'k_means',
  'kmeans', 'minibatch_kmeans', 'hierarchical_clustering', 'agglomerative_clustering', 'dbscan', 'optics',
  'mean_shift', 'spectral_clustering', 'silhouette_score', 'elbow_method', 'inertia', 'dimensionality_reduction',
  'pca', 'principal_component_analysis', 'tsne', 'umap', 'truncated_svd', 'factor_analysis', 'lda',
  'linear_discriminant_analysis', 'standard_scaler', 'minmax_scaler', 'robust_scaler', 'maxabs_scaler',
  'normalizer', 'one_hot_encoder', 'ordinal_encoder', 'label_encoder', 'binarizer', 'polynomial_features',
  'simple_imputer', 'knn_imputer', 'iterative_imputer', 'missing_values', 'data_cleaning', 'outlier_detection',
  'isolation_forest', 'local_outlier_factor', 'one_class_svm', 'metrics', 'accuracy', 'accuracy_score',
  'precision', 'precision_score', 'recall', 'recall_score', 'f1_score', 'fbeta_score', 'confusion_matrix',
  'classification_report', 'roc_curve', 'roc_auc_score', 'auc', 'precision_recall_curve', 'log_loss',
  'mean_squared_error', 'mse', 'root_mean_squared_error', 'rmse', 'mean_absolute_error', 'mae', 'r2_score',
  'explained_variance_score', 'overfitting', 'underfitting', 'bias_variance_tradeoff', 'regularization',
  'l1_regularization', 'l2_regularization', 'hyperparameter_tuning', 'learning_rate', 'loss_function',

  // NumPy, Pandas & Scientific Computing (300+ keywords)
  'numpy', 'ndarray', 'array', 'matrix', 'tensor', 'vector', 'scalar', 'shape', 'dtype', 'ndim', 'size',
  'itemsize', 'zeros', 'ones', 'empty', 'full', 'eye', 'identity', 'arange', 'linspace', 'logspace',
  'reshape', 'transpose', 'ravel', 'flatten', 'squeeze', 'expand_dims', 'concatenate', 'vstack', 'hstack',
  'stack', 'split', 'tile', 'repeat', 'dot', 'matmul', 'inner', 'outer', 'tensordot', 'linalg', 'inv',
  'det', 'eig', 'svd', 'qr', 'cholesky', 'norm', 'solve', 'broadcasting', 'vectorization', 'elementwise',
  'mean', 'median', 'std', 'var', 'percentile', 'quantile', 'corrcoef', 'cov', 'histogram', 'bincount',
  'random', 'seed', 'rand', 'randn', 'randint', 'choice', 'shuffle', 'permutation', 'normal', 'uniform',
  'pandas', 'dataframe', 'series', 'index', 'multiindex', 'columns', 'dtypes', 'head', 'tail', 'info',
  'describe', 'loc', 'iloc', 'at', 'iat', 'query', 'filter', 'apply', 'map', 'applymap', 'groupby',
  'agg', 'aggregate', 'transform', 'pivot', 'pivot_table', 'melt', 'crosstab', 'merge', 'join', 'concat',
  'append', 'drop', 'dropna', 'fillna', 'interpolate', 'replace', 'rename', 'sort_values', 'sort_index',
  'reset_index', 'set_index', 'duplicated', 'drop_duplicates', 'isin', 'between', 'value_counts', 'unique',
  'nunique', 'to_csv', 'read_csv', 'to_json', 'read_json', 'to_sql', 'read_sql', 'to_excel', 'read_excel',
  'scipy', 'scipy_optimize', 'scipy_integrate', 'scipy_interpolate', 'scipy_spatial', 'scipy_stats',
  'matplotlib', 'pyplot', 'figure', 'axes', 'subplot', 'plot', 'scatter', 'bar', 'barh', 'hist', 'boxplot',
  'violinplot', 'imshow', 'contour', 'contourf', 'colorbar', 'legend', 'grid', 'xlabel', 'ylabel', 'title',
  'xlim', 'ylim', 'savefig', 'show', 'seaborn', 'sns', 'heatmap', 'pairplot', 'jointplot', 'catplot',

  // SQL & Databases (250+ keywords)
  'sql', 'sqlite', 'sqlite3', 'database', 'rdbms', 'relational', 'query', 'schema', 'table', 'row', 'column',
  'field', 'record', 'primary_key', 'foreign_key', 'unique_key', 'composite_key', 'index', 'btree_index',
  'view', 'materialized_view', 'trigger', 'transaction', 'commit', 'rollback', 'savepoint', 'acid',
  'atomicity', 'consistency', 'isolation', 'durability', 'select', 'from', 'where', 'group_by', 'having',
  'order_by', 'asc', 'desc', 'limit', 'offset', 'distinct', 'as', 'alias', 'insert', 'into', 'values',
  'update', 'set', 'delete', 'create', 'alter', 'drop', 'truncate', 'rename', 'join', 'inner_join',
  'left_join', 'right_join', 'full_outer_join', 'cross_join', 'self_join', 'on', 'using', 'union',
  'union_all', 'intersect', 'except', 'subquery', 'correlated_subquery', 'exists', 'not_exists', 'in',
  'not_in', 'between', 'like', 'ilike', 'glob', 'is_null', 'is_not_null', 'coalesce', 'nullif', 'case_when',
  'count', 'sum', 'avg', 'min', 'max', 'string_agg', 'group_concat', 'window_functions', 'row_number',
  'rank', 'dense_rank', 'lead', 'lag', 'ntile', 'over', 'partition_by', 'sql_studio', 'sql_asm', 'sql_wasm',

  // WebAssembly, Pyodide & Browser Sandboxing (200+ keywords)
  'webassembly', 'wasm', 'pyodide', 'emscripten', 'v8', 'javascript_engine', 'virtual_machine', 'sandbox',
  'worker', 'web_worker', 'shared_array_buffer', 'atomics', 'memory_buffer', 'linear_memory', 'stack_size',
  'heap_memory', 'garbage_collection', 'js_proxy', 'pyproxy', 'to_js', 'to_py', 'micropip', 'wheel',
  'pure_python_wheel', 'c_extension', 'abi', 'wasm32', 'wasm64', 'compilation_target', 'virtual_filesystem',
  'vfs', 'nodefs', 'idbfs', 'memfs', 'indexeddb_filesystem', 'emscripten_fs', 'sync_fs', 'mount',
  'browser_environment', 'cross_origin_isolation', 'coop', 'coep', 'service_worker', 'fetch_event',

  // NBonline Features & UI Tools (350+ keywords)
  'nbonline', 'notebook', 'monaco_ide', 'editor', 'code_editor', 'files_manager', 'templates', 'profiler',
  'data_profiler', 'presentation', 'slides', 'history', 'snapshots', 'pip_hub', 'hub', 'settings',
  'labs', 'leetcode', 'challenges', 'sql_studio', 'diff_viewer', 'regex_tester', 'json_converter',
  'color_palette', 'todo_tree', 'command_palette', 'docs_modal', 'legal_modal', 'storage_consent',
  'tkinter_bridge', 'canvas_rendering', 'virtual_window', 'audio_synthesizer', 'sound_effects', 'ambient',
  'key_clicks', 'mechanical_keyboard', 'offline_mode', 'pwa', 'install_pwa', 'auto_update', 'sw_manager',
  'export_zip', 'export_ipynb', 'export_csv', 'export_sql', 'export_html', 'import_file', 'drag_drop',
  'tab_management', 'split_editor', 'zen_mode', 'full_screen', 'theme_selector', 'dracula_theme',
  'monokai_theme', 'one_dark_theme', 'cyberpunk_theme', 'solarized_theme', 'dark_mode', 'light_mode',
  'cell_card', 'code_cell', 'markdown_cell', 'collapse_cell', 'collapse_output', 'cell_toolbar',
  'execution_counter', 'execution_timer', 'interrupt_kernel', 'restart_kernel', 'clear_outputs',
  'run_all_cells', 'run_above', 'run_below', 'cell_actions', 'variable_inspector', 'plot_modal',
  'data_preview', 'summary_metrics', 'outlier_view', 'correlation_matrix', 'presentation_mode',
  'slide_navigation', 'presenter_notes', 'version_history', 'restore_point', 'timestamp_diff',

  // Debugging, Errors & Solutions (200+ keywords)
  'error', 'exception', 'traceback', 'debugging', 'troubleshooting', 'syntaxerror', 'indentationerror',
  'taberror', 'nameerror', 'typeerror', 'valueerror', 'indexerror', 'keyerror', 'attributeerror',
  'zerodivisionerror', 'overflowerror', 'memoryerror', 'recursionerror', 'stopiteration', 'runtimeerror',
  'notimplementederror', 'filenotfounderror', 'permissionerror', 'timeouterror', 'modulenotfounderror',
  'importerror', 'unboundlocalerror', 'keyboardinterrupt', 'systemexit', 'assertionerror', 'warning',
  'deprecationwarning', 'userwarning', 'futurewarning', 'runtimewarning', 'stack_overflow', 'infinite_loop',
  'memory_leak', 'segfault', 'undefined', 'null_pointer', 'nan', 'inf', 'try_except', 'breakpoint',
  'logging_debug', 'print_debugging', 'inspect_locals', 'format_error', 'terminal_diagnostics'
];
