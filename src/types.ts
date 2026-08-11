export type ScreenId = 'landing' | 'settings' | 'loading' | 'labs' | 'ide';

export type TransitionType = 'push' | 'push_back' | 'slide_up';

export interface NavigationProps {
  onNavigate: (screen: ScreenId, transition?: TransitionType) => void;
  activeFileId?: string;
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
  | 'rust';

export interface FileItem {
  id: string;
  name: string;
  language: SupportedLanguage;
  content: string;
  readOnly?: boolean;
}

export interface TerminalMessage {
  id: string;
  type: 'stdout' | 'stderr' | 'system' | 'input-prompt' | 'input-response' | 'error' | 'success';
  text: string;
  timestamp: string;
}

export interface InputRequest {
  promptText: string;
  resolve: (input: string) => void;
}
