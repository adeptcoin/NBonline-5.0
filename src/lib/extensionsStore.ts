import { ExtensionItem } from '../types';

export const DEFAULT_EXTENSIONS: ExtensionItem[] = [
  // 1. Python Black Formatter
  {
    id: 'ext_python_black',
    name: 'python-black-formatter',
    displayName: 'Python Black Formatter',
    description: 'The uncompromising PEP 8 Python code formatter. Formats on save and command palette with strict indentation.',
    author: 'Python Software Foundation',
    version: '24.3.0',
    icon: 'format_paint',
    category: 'Formatters',
    downloads: '14.2M',
    rating: 4.9,
    isInstalled: true,
    isEnabled: true,
    tags: ['python', 'formatting', 'pep8', 'black'],
  },
  // 2. Prettier Code Formatter
  {
    id: 'ext_prettier',
    name: 'prettier-code-formatter',
    displayName: 'Prettier - Code Formatter',
    description: 'Universal opinionated code formatter for JS, TS, HTML, CSS, JSON, and Markdown.',
    author: 'Prettier Team',
    version: '3.2.5',
    icon: 'auto_fix_high',
    category: 'Formatters',
    downloads: '28.9M',
    rating: 4.8,
    isInstalled: true,
    isEnabled: true,
    tags: ['javascript', 'typescript', 'html', 'css', 'json'],
  },
  // 3. Dracula Theme Pack
  {
    id: 'ext_dracula_theme',
    name: 'dracula-pro-theme',
    displayName: 'Dracula Theme Pro',
    description: 'Official dark theme with high-contrast violet and pastel highlights for focused night coding.',
    author: 'Zeno Rocha',
    version: '2.24.1',
    icon: 'palette',
    category: 'Themes',
    downloads: '8.2M',
    rating: 5.0,
    isInstalled: true,
    isEnabled: true,
    tags: ['theme', 'dark', 'dracula', 'editor'],
  },
  // 4. One Dark Pro Theme
  {
    id: 'ext_one_dark_theme',
    name: 'one-dark-pro-theme',
    displayName: 'One Dark Pro',
    description: 'Atom iconic One Dark theme with vibrant syntax highlights and soothing dark canvas.',
    author: 'Binaryify',
    version: '3.18.2',
    icon: 'palette',
    category: 'Themes',
    downloads: '12.6M',
    rating: 4.9,
    isInstalled: true,
    isEnabled: true,
    tags: ['theme', 'atom', 'one-dark', 'colors'],
  },
  // 5. Cyberpunk 2077 Neon Theme
  {
    id: 'ext_cyberpunk_theme',
    name: 'cyberpunk-neon-theme',
    displayName: 'Cyberpunk 2077 Night City',
    description: 'High-voltage synthwave theme featuring hot neon cyan, yellow, and magenta accents.',
    author: 'NightCity Devs',
    version: '2.0.77',
    icon: 'palette',
    category: 'Themes',
    downloads: '4.5M',
    rating: 4.8,
    isInstalled: true,
    isEnabled: true,
    tags: ['theme', 'cyberpunk', 'neon', 'synthwave'],
  },
  // 6. Monokai Pro Theme
  {
    id: 'ext_monokai_theme',
    name: 'monokai-pro-theme',
    displayName: 'Monokai Pro',
    description: 'Precision designed theme by Wimer Hazenberg for sublime contrast and visual clarity.',
    author: 'Monokai',
    version: '1.7.0',
    icon: 'palette',
    category: 'Themes',
    downloads: '6.9M',
    rating: 4.9,
    isInstalled: true,
    isEnabled: true,
    tags: ['theme', 'monokai', 'contrast'],
  },
  // 7. Vim Modal Keybindings
  {
    id: 'ext_vim_mode',
    name: 'vim-emulation',
    displayName: 'Vim Modal Keybindings',
    description: 'Modal editing emulation with Normal, Insert, and Visual modes, motion keys (hjkl), and shortcuts.',
    author: 'Vim Community',
    version: '1.4.2',
    icon: 'keyboard',
    category: 'Keymaps',
    downloads: '5.8M',
    rating: 4.7,
    isInstalled: false,
    isEnabled: false,
    tags: ['vim', 'keybindings', 'modal', 'navigation'],
  },
  // 8. Bracket Pair Colorizer Pro
  {
    id: 'ext_bracket_colorizer',
    name: 'bracket-pair-colorizer-pro',
    displayName: 'Bracket Pair Colorizer Pro',
    description: 'Colorizes matching parentheses (), braces {}, and brackets [] with nested rainbow guidelines.',
    author: 'CoenraadS',
    version: '2.0.2',
    icon: 'braces',
    category: 'Productivity',
    downloads: '18.3M',
    rating: 4.9,
    isInstalled: true,
    isEnabled: true,
    tags: ['brackets', 'rainbow', 'colorizer', 'syntax'],
  },
  // 9. Mechanical Switch Sound Synthesizer
  {
    id: 'ext_mechanical_keyboard',
    name: 'mechanical-audio-synth',
    displayName: 'Mechanical Keyboard Audio Synth',
    description: 'Synthesizes authentic Cherry MX Blue / Brown / Red mechanical keystrokes in real-time via Web Audio.',
    author: 'Audio Labs',
    version: '1.4.0',
    icon: 'volume_up',
    category: 'Productivity',
    downloads: '3.4M',
    rating: 4.8,
    isInstalled: true,
    isEnabled: true,
    tags: ['audio', 'mechanical', 'keyboard', 'sound'],
  },
  // 10. Todo Tree & Task Inspector
  {
    id: 'ext_todo_highlight',
    name: 'todo-tree-inspector',
    displayName: 'Todo Tree & Task Inspector',
    description: 'Scans workspace code for TODO, FIXME, BUG, NOTE, HACK, and provides instant jump-to-line navigation.',
    author: 'Gruntfuggly',
    version: '0.24.0',
    icon: 'todo',
    category: 'Productivity',
    downloads: '15.1M',
    rating: 4.9,
    isInstalled: true,
    isEnabled: true,
    tags: ['todo', 'tasks', 'fixme', 'inspector'],
  },
  // 11. Code Metrics & Complexity Analyzer
  {
    id: 'ext_code_metrics',
    name: 'code-metrics-analyzer',
    displayName: 'Code Metrics & Complexity Analyzer',
    description: 'Live status bar metrics: code lines, comment ratios, reading time, and cyclomatic complexity scoring.',
    author: 'Quality Tools',
    version: '1.12.0',
    icon: 'metrics',
    category: 'Tools',
    downloads: '7.8M',
    rating: 4.8,
    isInstalled: true,
    isEnabled: true,
    tags: ['metrics', 'complexity', 'stats', 'analyzer'],
  },
  // 12. SQL Studio & Table Workbench
  {
    id: 'ext_sql_studio',
    name: 'sql-studio-workbench',
    displayName: 'SQL Studio & Table Workbench',
    description: 'Relational SQLite WebAssembly database workbench, table query executor, schema inspector, and CSV export.',
    author: 'NBonline SQL Tools',
    version: '2.1.0',
    icon: 'database',
    category: 'Tools',
    downloads: '5.6M',
    rating: 4.9,
    isInstalled: true,
    isEnabled: true,
    tags: ['sql', 'sqlite', 'database', 'tables'],
  },
  // 13. LeetCode & Algorithm Arena
  {
    id: 'ext_leetcode_runner',
    name: 'leetcode-challenge-suite',
    displayName: 'LeetCode & Algorithm Arena',
    description: '10+ interview algorithmic problems with starter code, multi-case test runner, and complexity benchmarks.',
    author: 'Competitive Programming Devs',
    version: '3.0.4',
    icon: 'sports_esports',
    category: 'Productivity',
    downloads: '7.1M',
    rating: 4.9,
    isInstalled: true,
    isEnabled: true,
    tags: ['algorithms', 'leetcode', 'testing', 'interview'],
  },
  // 14. GitLens & Version Control Explorer
  {
    id: 'ext_gitlens',
    name: 'gitlens-enhanced',
    displayName: 'GitLens & Version Control Explorer',
    description: 'Visual side-by-side git diff inspector, branch management, commit tree history, and stage manager.',
    author: 'GitKraken',
    version: '14.0.0',
    icon: 'commit',
    category: 'Tools',
    downloads: '22.1M',
    rating: 4.9,
    isInstalled: true,
    isEnabled: true,
    tags: ['git', 'version-control', 'diff', 'branches'],
  },
  // 15. Markdown All in One & Live Viewer
  {
    id: 'ext_markdown_aio',
    name: 'markdown-all-in-one',
    displayName: 'Markdown All in One & Live Viewer',
    description: 'Live GitHub-flavored markdown preview, math formula rendering, and auto table formatting.',
    author: 'Yu Zhang',
    version: '3.5.1',
    icon: 'article',
    category: 'Languages',
    downloads: '11.8M',
    rating: 4.9,
    isInstalled: true,
    isEnabled: true,
    tags: ['markdown', 'preview', 'documentation', 'gfm'],
  },
  // 16. Live Web Server & HTML Sandbox
  {
    id: 'ext_live_server',
    name: 'live-web-server',
    displayName: 'Live Web Server & HTML Sandbox',
    description: 'Interactive HTML, CSS, and JS web preview sandbox with multi-device viewport toggle and console log proxy.',
    author: 'Ritwick Dey',
    version: '5.7.9',
    icon: 'open_in_browser',
    category: 'Tools',
    downloads: '31.2M',
    rating: 4.8,
    isInstalled: true,
    isEnabled: true,
    tags: ['web', 'html', 'live-server', 'iframe'],
  },
  // 17. CSS Color Swatch & Palette Picker
  {
    id: 'ext_color_preview',
    name: 'color-highlight-picker',
    displayName: 'CSS Color Swatch & Palette Picker',
    description: 'Detects Hex, RGB, and HSL colors inline with visual swatch previews and interactive color picker modal.',
    author: 'Sergii N',
    version: '2.8.0',
    icon: 'palette',
    category: 'Languages',
    downloads: '9.3M',
    rating: 4.8,
    isInstalled: true,
    isEnabled: true,
    tags: ['css', 'colors', 'hex', 'palette'],
  },
  // 18. Auto Close & Rename Tag
  {
    id: 'ext_auto_close_tag',
    name: 'auto-close-tag',
    displayName: 'Auto Close & Rename Tag',
    description: 'Automatically inserts closing tags when typing closing brackets in HTML, XML, and JSX.',
    author: 'Jun Han',
    version: '0.5.15',
    icon: 'tags',
    category: 'Languages',
    downloads: '14.9M',
    rating: 4.7,
    isInstalled: true,
    isEnabled: true,
    tags: ['html', 'jsx', 'tags', 'autoclose'],
  },
  // 19. Python Docstring & Type Assistant
  {
    id: 'ext_python_docstring',
    name: 'python-docstring-generator',
    displayName: 'Python Docstring & Type Assistant',
    description: 'Generates standard Google/Sphinx PEP 257 docstrings from Python function signatures with Args and Returns.',
    author: 'Nils Werner',
    version: '1.2.3',
    icon: 'wand2',
    category: 'Languages',
    downloads: '6.4M',
    rating: 4.8,
    isInstalled: true,
    isEnabled: true,
    tags: ['python', 'docstring', 'types', 'pep257'],
  },
  // 20. JSON to TypeScript & Python Dataclass Converter
  {
    id: 'ext_json_converter',
    name: 'json-to-types-converter',
    displayName: 'JSON to TypeScript & Dataclass Converter',
    description: 'Instantly converts raw JSON data into typed TypeScript interfaces or Python @dataclass models.',
    author: 'TypeTools',
    version: '2.3.0',
    icon: 'data_object',
    category: 'Tools',
    downloads: '8.7M',
    rating: 4.9,
    isInstalled: true,
    isEnabled: true,
    tags: ['json', 'typescript', 'python', 'converter'],
  },
  // 21. Regex Previewer & Interactive Evaluator
  {
    id: 'ext_regex_tester',
    name: 'regex-previewer-evaluator',
    displayName: 'Regex Previewer & Interactive Evaluator',
    description: 'Live RegExp matching sandbox with capture groups, flags (g, i, m), and replacement preview with presets.',
    author: 'Cristiano Rastelli',
    version: '1.9.0',
    icon: 'regex',
    category: 'Tools',
    downloads: '10.2M',
    rating: 4.8,
    isInstalled: true,
    isEnabled: true,
    tags: ['regex', 'tester', 'matching', 'regular-expression'],
  },
  // 22. ESLint & Real-time Diagnostic Suite
  {
    id: 'ext_eslint_flake8',
    name: 'eslint-flake8-linter',
    displayName: 'Real-time Linter & Diagnostic Suite',
    description: 'Highlights syntax errors, type mismatches, and code quality recommendations inline.',
    author: 'OpenJS Foundation',
    version: '8.56.0',
    icon: 'verified',
    category: 'Linters',
    downloads: '16.5M',
    rating: 4.7,
    isInstalled: true,
    isEnabled: true,
    tags: ['linting', 'quality', 'diagnostics', 'errors'],
  },
];

const EXTENSIONS_STORAGE_KEY = 'nbonline_installed_extensions_v4';

export function loadExtensions(): ExtensionItem[] {
  if (typeof window === 'undefined') return DEFAULT_EXTENSIONS;
  try {
    const raw = localStorage.getItem(EXTENSIONS_STORAGE_KEY);
    if (!raw) return DEFAULT_EXTENSIONS;
    const parsed: ExtensionItem[] = JSON.parse(raw);

    // Merge any new default extensions if stored list is older
    const existingIds = new Set(parsed.map((e) => e.id));
    const missing = DEFAULT_EXTENSIONS.filter((def) => !existingIds.has(def.id));
    if (missing.length > 0) {
      const merged = [...parsed, ...missing];
      localStorage.setItem(EXTENSIONS_STORAGE_KEY, JSON.stringify(merged));
      return merged;
    }
    return parsed;
  } catch {
    return DEFAULT_EXTENSIONS;
  }
}

export function saveExtensions(extensions: ExtensionItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(EXTENSIONS_STORAGE_KEY, JSON.stringify(extensions));
  } catch {
    // ignore
  }
}
