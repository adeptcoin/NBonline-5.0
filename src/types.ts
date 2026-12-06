export type ScreenId =
  | 'landing'
  | 'settings'
  | 'loading'
  | 'labs'
  | 'ide'
  | 'notebook'
  | 'privacy'
  | 'terms'
  | 'hub'
  | 'files'
  | 'templates'
  | 'profiler'
  | 'presentation'
  | 'history'
  | 'pip'
  | 'faq'
  | 'terminal'
  | 'changelog'
  | 'desktop';

export type TransitionType = 'push' | 'push_back' | 'slide_up' | 'morph';

export interface NavigationProps {
  onNavigate: (screen: ScreenId, transition?: TransitionType, params?: Record<string, string>) => void;
  activeFileId?: string;
  initialParams?: Record<string, string>;
  embedded?: boolean;
}

export interface NotebookCell {
  id: string;
  type: 'code' | 'markdown';
  content: string;
  output?: string;
  outputType?: 'text' | 'image' | 'error';
  plotUrl?: string;
  executionCount?: number | null;
  executionTimeMs?: number;
  isCollapsed?: boolean;
  isOutputCollapsed?: boolean;
  isRunning?: boolean;
}

export interface StoredNotebook {
  id: string;
  name: string;
  folderId?: string;
  cells: NotebookCell[];
  createdAt: number;
  updatedAt: number;
  metadata?: {
    kernel?: string;
    language?: string;
    description?: string;
  };
}

export type SupportedLanguage =
  | 'python'
  | 'javascript'
  | 'typescript'
  | 'html'
  | 'css'
  | 'json'
  | 'markdown'
  | 'sql'
  | 'cpp'
  | 'rust'
  | 'bash'
  | 'yaml'
  | 'lua'
  | 'php'
  | 'java'
  | 'go';

export interface FileItem {
  id: string;
  name: string;
  folderId?: string;
  language: SupportedLanguage;
  content: string;
  readOnly?: boolean;
  createdAt?: number;
  updatedAt?: number;
  isModified?: boolean;
  sizeBytes?: number;
}

export interface FolderItem {
  id: string;
  name: string;
  parentId?: string;
  isOpen?: boolean;
  createdAt?: number;
}

export type EditorTheme =
  | 'vs-dark'
  | 'light'
  | 'one-dark'
  | 'dracula'
  | 'github-dark'
  | 'monokai'
  | 'cyberpunk'
  | 'solarized-dark';

export interface TerminalMessage {
  id: string;
  type: 'stdout' | 'stderr' | 'system' | 'input-prompt' | 'input-response' | 'error' | 'success' | 'cmd' | 'markdown';
  text: string;
  timestamp: string;
}

export interface InputRequest {
  promptText: string;
  resolve: (input: string) => void;
}

export interface IDESettings {
  theme: EditorTheme;
  fontSize: number;
  fontFamily: string;
  tabSize: number;
  minimap: boolean;
  lineNumbers: 'on' | 'off' | 'relative';
  wordWrap: 'on' | 'off' | 'wordWrapColumn';
  autoSave: boolean;
  formatOnSave: boolean;
  autoCopyOutput?: boolean;
  autoMinimizeTerminal?: boolean;
  autoMinimizeDelay?: number;
  vimMode?: boolean;
  soundEffects?: boolean;
  soundType?: 'cherry-blue' | 'cherry-brown' | 'cherry-red';
  splitOrientation?: 'horizontal' | 'vertical';
  zenMode?: boolean;
  bracketPairColorization?: boolean;
  cursorBlinking?: 'blink' | 'smooth' | 'phase' | 'expand' | 'solid';
}

export type InfoModalType = 'privacy' | 'terms' | 'dmca' | 'license' | 'github' | 'support' | null;

export interface CommandPaletteAction {
  id: string;
  label?: string;
  title?: string;
  shortcut?: string;
  category: string;
  icon: string;
  action?: () => void;
  perform?: () => void;
}

export interface PlotData {
  id: string;
  src: string;
  title?: string;
  timestamp: string;
}

export interface CanvasItem {
  id: string | number;
  type: 'line' | 'rectangle' | 'oval' | 'text' | 'arc' | 'polygon';
  coords: number[];
  fill?: string;
  outline?: string;
  width?: number;
  text?: string;
  font?: string;
}

export interface GuiMenuItem {
  label: string;
  cmdId?: string;
  isSeparator?: boolean;
  subItems?: GuiMenuItem[];
}

export interface GuiElement {
  id: string;
  type:
    | 'label'
    | 'button'
    | 'entry'
    | 'text'
    | 'checkbox'
    | 'radio'
    | 'listbox'
    | 'combobox'
    | 'scale'
    | 'spinbox'
    | 'progressbar'
    | 'canvas'
    | 'notebook'
    | 'frame'
    | 'labelframe'
    | 'message'
    | 'menu'
    | 'custom';
  text?: string;
  value?: string | number | boolean;
  values?: string[];
  options?: string[];
  cmdId?: string;
  bg?: string;
  fg?: string;
  font?: string;
  width?: number;
  height?: number;
  from?: number;
  to?: number;
  step?: number;
  variableName?: string;
  checked?: boolean;
  selectedIdx?: number;
  canvasItems?: CanvasItem[];
  tabs?: { title: string; elementIds: string[] }[];
  menuItems?: GuiMenuItem[];
  rawHtml?: string;
  relief?: string;
  bd?: number;
  padX?: number;
  padY?: number;
  gridRow?: number;
  gridCol?: number;
}

export interface GuiDialogState {
  type: 'info' | 'warning' | 'error' | 'question' | 'file_open' | 'file_save' | 'color' | 'prompt';
  title: string;
  message: string;
  isOpen: boolean;
  callbackId?: string;
  promptDefault?: string;
}

export interface GuiWindow {
  id: string;
  title: string;
  geometry?: { width: number; height: number };
  elements: GuiElement[];
  dialog?: GuiDialogState | null;
  isOpen: boolean;
}

export interface ExtensionItem {
  id: string;
  name: string;
  displayName: string;
  description: string;
  author: string;
  version: string;
  icon: string;
  category: 'Languages' | 'Formatters' | 'Linters' | 'Themes' | 'Keymaps' | 'Productivity' | 'Tools';
  downloads: string;
  rating: number;
  isInstalled: boolean;
  isEnabled: boolean;
  tags: string[];
}

export interface GitCommit {
  id: string;
  hash: string;
  message: string;
  author: string;
  timestamp: number;
  filesChanged: number;
}

export interface GitStatus {
  currentBranch: string;
  branches: string[];
  stagedFiles: string[];
  modifiedFiles: string[];
  untrackedFiles: string[];
  commits: GitCommit[];
}

export interface ChallengeTestCase {
  input: string;
  expected: string;
}

export interface ChallengeProblem {
  id: string;
  title: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  category: 'Algorithms' | 'Data Structures' | 'Strings' | 'Arrays' | 'Math' | 'Dynamic Programming';
  description: string;
  starterCode: string;
  testCases: ChallengeTestCase[];
  solutionCode?: string;
}

export interface CodeDiagnostic {
  id: string;
  fileName: string;
  line: number;
  col: number;
  severity: 'error' | 'warning' | 'info';
  message: string;
  source: string;
}
