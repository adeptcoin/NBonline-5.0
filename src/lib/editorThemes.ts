/* eslint-disable @typescript-eslint/no-explicit-any */
import { EditorTheme } from '../types';

export const THEME_OPTIONS: { id: EditorTheme; label: string; bg: string; color: string }[] = [
  { id: 'vs-dark', label: 'VS Code Dark Default', bg: '#1e1e1e', color: '#d4d4d4' },
  { id: 'light', label: 'VS Code Light', bg: '#ffffff', color: '#000000' },
  { id: 'one-dark', label: 'One Dark Pro', bg: '#282c34', color: '#abb2bf' },
  { id: 'dracula', label: 'Dracula Dark', bg: '#282a36', color: '#f8f8f2' },
  { id: 'github-dark', label: 'GitHub Dark', bg: '#0d1117', color: '#c9d1d9' },
  { id: 'monokai', label: 'Monokai Pro', bg: '#272822', color: '#f8f8f2' },
  { id: 'cyberpunk', label: 'Cyberpunk Night', bg: '#080811', color: '#00f0ff' },
  { id: 'solarized-dark', label: 'Solarized Dark', bg: '#002b36', color: '#839496' },
];

export function defineCustomMonacoThemes(monaco: any) {
  // One Dark Pro
  monaco.editor.defineTheme('one-dark', {
    base: 'vs-dark',
    inherit: true,
    rules: [
      { token: 'comment', foreground: '5c6370', fontStyle: 'italic' },
      { token: 'keyword', foreground: 'c678dd' },
      { token: 'string', foreground: '98c379' },
      { token: 'number', foreground: 'd19a66' },
      { token: 'type', foreground: 'e5c07b' },
      { token: 'function', foreground: '61afef' },
      { token: 'variable', foreground: 'e06c75' },
    ],
    colors: {
      'editor.background': '#131929',
      'editor.foreground': '#abb2bf',
      'editor.lineHighlightBackground': '#2c313a50',
      'editorCursor.foreground': '#528bff',
      'editorWhitespace.foreground': '#3b4048',
    },
  });

  // Dracula
  monaco.editor.defineTheme('dracula', {
    base: 'vs-dark',
    inherit: true,
    rules: [
      { token: 'comment', foreground: '6272a4', fontStyle: 'italic' },
      { token: 'keyword', foreground: 'ff79c6' },
      { token: 'string', foreground: 'f1fa8c' },
      { token: 'number', foreground: 'bd93f9' },
      { token: 'type', foreground: '8be9fd' },
      { token: 'function', foreground: '50fa7b' },
      { token: 'variable', foreground: 'f8f8f2' },
    ],
    colors: {
      'editor.background': '#282a36',
      'editor.foreground': '#f8f8f2',
      'editor.lineHighlightBackground': '#44475a50',
      'editorCursor.foreground': '#f8f8f2',
    },
  });

  // GitHub Dark
  monaco.editor.defineTheme('github-dark', {
    base: 'vs-dark',
    inherit: true,
    rules: [
      { token: 'comment', foreground: '8b949e', fontStyle: 'italic' },
      { token: 'keyword', foreground: 'ff7b72' },
      { token: 'string', foreground: 'a5d6ff' },
      { token: 'number', foreground: '79c0ff' },
      { token: 'type', foreground: 'ffa657' },
      { token: 'function', foreground: 'd2a8ff' },
    ],
    colors: {
      'editor.background': '#0d1117',
      'editor.foreground': '#c9d1d9',
      'editor.lineHighlightBackground': '#161b22',
      'editorCursor.foreground': '#58a6ff',
    },
  });

  // Monokai Pro
  monaco.editor.defineTheme('monokai', {
    base: 'vs-dark',
    inherit: true,
    rules: [
      { token: 'comment', foreground: '75715e', fontStyle: 'italic' },
      { token: 'keyword', foreground: 'f92672' },
      { token: 'string', foreground: 'e6db74' },
      { token: 'number', foreground: 'ae81ff' },
      { token: 'type', foreground: '66d9ef' },
      { token: 'function', foreground: 'a6e22e' },
    ],
    colors: {
      'editor.background': '#272822',
      'editor.foreground': '#f8f8f2',
      'editor.lineHighlightBackground': '#3e3d32',
      'editorCursor.foreground': '#f8f8f0',
    },
  });

  // Cyberpunk Night
  monaco.editor.defineTheme('cyberpunk', {
    base: 'vs-dark',
    inherit: true,
    rules: [
      { token: 'comment', foreground: '00ff9f', fontStyle: 'italic' },
      { token: 'keyword', foreground: 'ff007f' },
      { token: 'string', foreground: '00f0ff' },
      { token: 'number', foreground: 'ffe600' },
      { token: 'type', foreground: 'ff00ff' },
      { token: 'function', foreground: '00ffff' },
    ],
    colors: {
      'editor.background': '#080811',
      'editor.foreground': '#00f0ff',
      'editor.lineHighlightBackground': '#121226',
      'editorCursor.foreground': '#ff007f',
    },
  });

  // Solarized Dark
  monaco.editor.defineTheme('solarized-dark', {
    base: 'vs-dark',
    inherit: true,
    rules: [
      { token: 'comment', foreground: '586e75', fontStyle: 'italic' },
      { token: 'keyword', foreground: '859900' },
      { token: 'string', foreground: '2aa198' },
      { token: 'number', foreground: 'd33682' },
      { token: 'type', foreground: 'cb4b16' },
      { token: 'function', foreground: '268bd2' },
    ],
    colors: {
      'editor.background': '#002b36',
      'editor.foreground': '#839496',
      'editor.lineHighlightBackground': '#073642',
      'editorCursor.foreground': '#d33682',
    },
  });
}
