/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import { FileItem, FolderItem, SupportedLanguage } from '../types';
import { runPythonCode, loadPyodideEngine, installPyodidePackage } from './pyodideRunner';
import { runJavaScriptCode } from './jsRunner';
import { dbSaveFile, dbDeleteFile, dbSaveFolder, dbExportWorkspaceJSON } from './db';
import { formatPythonError, formatErrorForTerminal } from './errorFormatter';

export interface ShellContext {
  files: FileItem[];
  folders: FolderItem[];
  setFiles: React.Dispatch<React.SetStateAction<FileItem[]>>;
  setFolders: React.Dispatch<React.SetStateAction<FolderItem[]>>;
  activeFileId: string;
  setActiveFileId: (id: string) => void;
  appendLog: (type: any, text: string) => void;
  clearLogs: () => void;
  setTheme: (theme: any) => void;
  onRequestInput: (promptText: string) => Promise<string>;
  isReplMode: boolean;
  setIsReplMode: (val: boolean) => void;
  currentDir: string;
  setCurrentDir: (dir: string) => void;
  setActiveBottomTab?: (tab: 'terminal' | 'preview' | 'markdown') => void;
}

export async function processShellCommand(
  rawCmd: string,
  ctx: ShellContext
): Promise<void> {
  const {
    files,
    folders,
    setFiles,
    setFolders,
    setActiveFileId,
    appendLog,
    clearLogs,
    setTheme,
    onRequestInput,
    isReplMode,
    setIsReplMode,
    currentDir,
    setCurrentDir,
    setActiveBottomTab,
  } = ctx;

  const trimmed = rawCmd.trim();
  if (!trimmed) return;

  // Echo command
  if (isReplMode) {
    appendLog('cmd', `>>> ${trimmed}`);
  } else {
    appendLog('cmd', `$ ${trimmed}`);
  }

  // Handle REPL Python execution mode
  if (isReplMode) {
    if (trimmed === 'exit()' || trimmed === 'quit()' || trimmed === 'exit') {
      setIsReplMode(false);
      appendLog('system', 'Exited Python REPL mode back to bash shell.');
      return;
    }

    try {
      const pyodide = await loadPyodideEngine();
      pyodide.setStdout({ batched: (str: string) => appendLog('stdout', str) });
      pyodide.setStderr({ batched: (str: string) => appendLog('stderr', str) });

      const res = await pyodide.runPythonAsync(trimmed);
      if (res !== undefined) {
        appendLog('success', String(res));
      }
    } catch (err: any) {
      const formatted = formatPythonError(err, trimmed, '<repl>');
      appendLog('stderr', formatErrorForTerminal(formatted));
    }
    return;
  }

  // Split command arguments safely
  const args = trimmed.match(/(?:[^\s"]+|"[^"]*")+/g)?.map((a) => a.replace(/^"|"$/g, '')) || [];
  const cmd = args[0].toLowerCase();

  switch (cmd) {
    case 'help': {
      appendLog(
        'system',
        `Minimal Linux WASM & Developer Shell Commands:
  • sqlite3 [query]    : Run SQLite 3.45 query or enter interactive CLI
  • python [file.py]   : Run Python 3.11 script or enter interactive REPL
  • neofetch           : Display Linux WASM specs & system metrics
  • dmesg              : Print Linux kernel ring buffer log
  • df [-h]            : Display IndexedDB virtual filesystem disk usage
  • free [-m]          : Display WebAssembly memory allocation
  • ps / uptime        : Inspect running processes and uptime
  • md / render [f.md] : Autorender Markdown file with rich formatting
  • pip install [pkg]  : Install WASM package (numpy, pandas, scipy, matplotlib)
  • node [file.js]     : Execute JavaScript / TypeScript in runtime
  • preview            : Switch bottom panel to Live Web Preview
  • ls [-la]           : List workspace files and directories
  • pwd / cd [dir]     : Print / change working directory
  • cat / head / tail  : Display contents of files
  • touch / mkdir / rm : Create or remove files and directories
  • grep / wc          : Search patterns and count words/lines
  • theme [name]       : Change IDE theme (vs-dark, light, dracula, one-dark)
  • export / clear     : Export workspace or clear terminal output`
      );
      break;
    }

    case 'sqlite':
    case 'sqlite3':
    case 'sql': {
      const sqlQuery = args.slice(1).join(' ').trim();
      const { executeSqliteCli, getDatabaseSchema } = await import('./sqlRunner');
      if (!sqlQuery) {
        const schemas = await getDatabaseSchema();
        const tableNames = schemas.map((s) => s.name).join(', ') || 'none';
        appendLog(
          'system',
          `SQLite 3.45.1 WebAssembly Engine (Persistent IndexedDB)
Usage: sqlite3 "SELECT * FROM users;"
Available tables: ${tableNames}
Dot commands: .tables, .schema, .dump, .help`
        );
        return;
      }

      try {
        const output = await executeSqliteCli(sqlQuery, { mode: 'box', headers: true });
        appendLog('stdout', output);
      } catch (err: any) {
        appendLog('stderr', `sqlite3 error: ${err.message || String(err)}`);
      }
      break;
    }

    case 'neofetch': {
      const { getKernelState, bootLinuxKernel } = await import('./linux/linuxKernel');
      const { getVfsStats } = await import('./linux/linuxVfs');
      await bootLinuxKernel();
      const k = getKernelState();
      const stats = getVfsStats();
      const banner = `
\x1b[1;36m           .---.           \x1b[1;32muser\x1b[0m@\x1b[1;36m${k.hostname}\x1b[0m
\x1b[1;36m          /     \\          \x1b[90m-------------------------\x1b[0m
\x1b[1;36m         | () () |         \x1b[1;33mOS:\x1b[0m Minimal Linux WASM 6.1 (NBonline)
\x1b[1;36m          \\  -  /          \x1b[1;33mHost:\x1b[0m WebAssembly Browser VM (x86_64)
\x1b[1;36m           \`---'           \x1b[1;33mKernel:\x1b[0m ${k.kernelVersion}
\x1b[1;36m         /|     |\\         \x1b[1;33mStorage:\x1b[0m IndexedDB ext4 (${stats.totalFiles} files)
\x1b[1;36m        / |     | \\        \x1b[1;33mDatabase:\x1b[0m SQLite 3.45 WebAssembly (Persistent)
\x1b[1;36m       /  |     |  \\       \x1b[1;33mMemory:\x1b[0m 336MiB / 1024MiB (WASM Linear)
\x1b[1;36m      /   |_____|   \\      \x1b[1;33mShell:\x1b[0m /bin/bash (POSIX Subsystem)
\x1b[1;36m     (____)     (____)     \x1b[1;33mCPU:\x1b[0m WebAssembly VCPU @ 3.40GHz
`;
      appendLog('stdout', banner);
      break;
    }

    case 'dmesg': {
      const { bootLinuxKernel, getKernelState } = await import('./linux/linuxKernel');
      await bootLinuxKernel();
      const k = getKernelState();
      appendLog('stdout', k.dmesgBuffer.join('\n'));
      break;
    }

    case 'df': {
      const { getStorageMetrics } = await import('./db');
      const storage = await getStorageMetrics();
      const usedMb = Math.round(storage.usedBytes / (1024 * 1024));
      const totalMb = Math.round(storage.quotaBytes / (1024 * 1024));
      appendLog(
        'stdout',
        `Filesystem      Size  Used Avail Use% Mounted on\n/dev/sda1       ${totalMb}M  ${usedMb}M  ${Math.max(0, totalMb - usedMb)}M  ${storage.percentage}% / (IndexedDB VFS)\ntmpfs           512M    4M  508M   1% /tmp`
      );
      break;
    }

    case 'free': {
      appendLog(
        'stdout',
        `              total        used        free      shared  buff/cache   available\nMem:        1048576      345120      703456           0      131072      834528\nSwap:             0           0           0`
      );
      break;
    }

    case 'uptime': {
      appendLog('stdout', ` ${new Date().toLocaleTimeString()} up 1:42,  1 user,  load average: 0.08, 0.12, 0.05`);
      break;
    }

    case 'ps': {
      appendLog(
        'stdout',
        `USER       PID %CPU %MEM    VSZ   RSS TTY      STAT START   TIME COMMAND\nroot         1  0.1  0.8  10752  4224 tty1     S    00:00   0:01 /sbin/init\nroot         2  0.0  0.0  11264  4352 tty1     S    00:00   0:00 [kthreadd]\nroot        42  0.1  1.2  32512  6144 tty1     S    00:00   0:00 /lib/systemd/systemd-journald\nuser       100  0.2  2.1  25600  8192 tty1     S    00:00   0:02 /bin/bash`
      );
      break;
    }

    case 'clear':
    case 'cls': {
      clearLogs();
      break;
    }

    case 'pwd': {
      appendLog('stdout', currentDir);
      break;
    }

    case 'preview': {
      if (setActiveBottomTab) {
        setActiveBottomTab('preview');
        appendLog('system', 'Switched to Live Web Preview panel.');
      }
      break;
    }

    case 'cd': {
      const target = args[1];
      if (!target || target === '~' || target === '/') {
        setCurrentDir('/workspace');
        appendLog('stdout', 'Changed directory to /workspace');
      } else if (target === '..') {
        setCurrentDir('/workspace');
        appendLog('stdout', 'Changed directory to /workspace');
      } else {
        const foundFolder = folders.find((f) => f.name.toLowerCase() === target.toLowerCase());
        if (foundFolder) {
          setCurrentDir(`/workspace/${foundFolder.name}`);
          appendLog('stdout', `Changed directory to /workspace/${foundFolder.name}`);
        } else {
          appendLog('stderr', `cd: no such directory: ${target}`);
        }
      }
      break;
    }

    case 'ls': {
      const showDetails = args.includes('-l') || args.includes('-la') || args.includes('-al');
      let output = '';

      // Folders
      folders.forEach((f) => {
        output += showDetails
          ? `drwxr-xr-x 2 user user  4096 ${new Date().toLocaleDateString()} ${f.name}/\n`
          : `${f.name}/   `;
      });

      // Files
      files.forEach((f) => {
        const size = new Blob([f.content]).size;
        const dateStr = f.updatedAt ? new Date(f.updatedAt).toLocaleDateString() : '2026-08-14';
        output += showDetails
          ? `-rw-r--r-- 1 user user ${size.toString().padStart(5, ' ')} ${dateStr} ${f.name}\n`
          : `${f.name}   `;
      });

      appendLog('stdout', output.trim() || 'Directory is empty.');
      break;
    }

    case 'md':
    case 'render': {
      const fileName = args[1];
      if (!fileName) {
        appendLog('stderr', 'Usage: md <filename.md> or render <filename.md>');
        return;
      }
      const file = files.find((f) => f.name.toLowerCase() === fileName.toLowerCase());
      if (file) {
        appendLog('markdown', file.content);
        if (setActiveBottomTab) {
          setActiveBottomTab('terminal');
        }
      } else {
        appendLog('stderr', `render: ${fileName}: No such file in workspace`);
      }
      break;
    }

    case 'cat': {
      const fileName = args[1];
      if (!fileName) {
        appendLog('stderr', 'Usage: cat <filename>');
        return;
      }
      const file = files.find((f) => f.name.toLowerCase() === fileName.toLowerCase());
      if (file) {
        const ext = file.name.split('.').pop()?.toLowerCase() || '';
        if (ext === 'md' || ext === 'markdown') {
          appendLog('markdown', file.content);
        } else {
          appendLog('stdout', file.content);
        }
      } else {
        appendLog('stderr', `cat: ${fileName}: No such file or directory`);
      }
      break;
    }

    case 'touch': {
      const fileName = args[1];
      if (!fileName) {
        appendLog('stderr', 'Usage: touch <filename>');
        return;
      }
      const existing = files.find((f) => f.name.toLowerCase() === fileName.toLowerCase());
      if (existing) {
        appendLog('system', `File ${fileName} already exists.`);
        return;
      }

      const ext = fileName.split('.').pop()?.toLowerCase() || '';
      let lang: SupportedLanguage = 'python';
      if (ext === 'js') lang = 'javascript';
      else if (ext === 'ts') lang = 'typescript';
      else if (ext === 'html') lang = 'html';
      else if (ext === 'css') lang = 'css';
      else if (ext === 'json') lang = 'json';
      else if (ext === 'md') lang = 'markdown';
      else if (ext === 'sql') lang = 'sql';
      else if (ext === 'cpp') lang = 'cpp';

      const newFile: FileItem = {
        id: 'file_' + Date.now(),
        name: fileName,
        language: lang,
        content: '',
        updatedAt: Date.now(),
      };

      setFiles((prev) => [...prev, newFile]);
      dbSaveFile(newFile);
      appendLog('success', `Created empty file ${fileName}`);
      break;
    }

    case 'mkdir': {
      const folderName = args[1];
      if (!folderName) {
        appendLog('stderr', 'Usage: mkdir <foldername>');
        return;
      }
      const newFolder: FolderItem = {
        id: 'folder_' + Date.now(),
        name: folderName,
        isOpen: true,
      };
      setFolders((prev) => [...prev, newFolder]);
      dbSaveFolder(newFolder);
      appendLog('success', `Created folder ${folderName}/`);
      break;
    }

    case 'rm': {
      const targetName = args[1];
      if (!targetName) {
        appendLog('stderr', 'Usage: rm <filename/foldername>');
        return;
      }
      const targetFile = files.find((f) => f.name.toLowerCase() === targetName.toLowerCase());
      if (targetFile) {
        setFiles((prev) => prev.filter((f) => f.id !== targetFile.id));
        dbDeleteFile(targetFile.id);
        appendLog('success', `Removed file ${targetFile.name}`);
        return;
      }

      const targetFolder = folders.find((f) => f.name.toLowerCase() === targetName.toLowerCase());
      if (targetFolder) {
        setFolders((prev) => prev.filter((f) => f.id !== targetFolder.id));
        appendLog('success', `Removed folder ${targetFolder.name}/`);
        return;
      }

      appendLog('stderr', `rm: ${targetName}: No such file or directory`);
      break;
    }

    case 'echo': {
      const redirectionIndex = args.indexOf('>');
      if (redirectionIndex !== -1) {
        const textToEcho = args.slice(1, redirectionIndex).join(' ');
        const targetFileName = args[redirectionIndex + 1];

        if (!targetFileName) {
          appendLog('stderr', 'Usage: echo "text" > <filename>');
          return;
        }

        const existingFile = files.find((f) => f.name.toLowerCase() === targetFileName.toLowerCase());
        if (existingFile) {
          const updated = { ...existingFile, content: textToEcho, updatedAt: Date.now() };
          setFiles((prev) => prev.map((f) => (f.id === existingFile.id ? updated : f)));
          dbSaveFile(updated);
        } else {
          const ext = targetFileName.split('.').pop()?.toLowerCase() || '';
          let lang: SupportedLanguage = 'python';
          if (ext === 'js') lang = 'javascript';
          else if (ext === 'json') lang = 'json';
          else if (ext === 'md') lang = 'markdown';

          const newFile: FileItem = {
            id: 'file_' + Date.now(),
            name: targetFileName,
            language: lang,
            content: textToEcho,
            updatedAt: Date.now(),
          };
          setFiles((prev) => [...prev, newFile]);
          dbSaveFile(newFile);
        }
        appendLog('success', `Wrote output to ${targetFileName}`);
      } else {
        appendLog('stdout', args.slice(1).join(' '));
      }
      break;
    }

    case 'python':
    case 'python3': {
      const scriptName = args[1];
      if (!scriptName) {
        // Launch interactive REPL mode
        setIsReplMode(true);
        appendLog(
          'system',
          'Python 3.11.4 (Pyodide WebAssembly Kernel)\nType "help()", "copyright()", or "exit()" to return to bash shell.'
        );
        return;
      }

      const fileToRun = files.find((f) => f.name.toLowerCase() === scriptName.toLowerCase());
      if (!fileToRun) {
        appendLog('stderr', `python: can't open file '${scriptName}': No such file in workspace`);
        return;
      }

      appendLog('system', `[Executing ${fileToRun.name}]`);
      try {
        await runPythonCode({
          code: fileToRun.content,
          fileName: fileToRun.name,
          files,
          onStdout: (text) => appendLog('stdout', text),
          onStderr: (text) => appendLog('stderr', text),
          onRequestInput: onRequestInput,
        });
        appendLog('success', `[${fileToRun.name} execution complete]`);
      } catch {
        // Formatted error already emitted via onStderr
      }
      break;
    }

    case 'node': {
      const scriptName = args[1];
      if (!scriptName) {
        appendLog('stderr', 'Usage: node <file.js>');
        return;
      }
      const fileToRun = files.find((f) => f.name.toLowerCase() === scriptName.toLowerCase());
      if (!fileToRun) {
        appendLog('stderr', `node: can't open file '${scriptName}': No such file or directory`);
        return;
      }
      appendLog('system', `[Executing ${fileToRun.name} in JS Runtime]`);
      await runJavaScriptCode({
        code: fileToRun.content,
        onStdout: (text) => appendLog('stdout', text),
        onStderr: (text) => appendLog('stderr', text),
      });
      appendLog('success', `[${fileToRun.name} finished]`);
      break;
    }

    case 'pip':
    case 'micropip': {
      if (args[1] === 'install') {
        const pkg = args[2];
        if (!pkg) {
          appendLog('stderr', 'Usage: pip install <package_name>');
          return;
        }
        appendLog('system', `Collecting ${pkg}...`);
        try {
          await installPyodidePackage(pkg, (msg) => appendLog('system', msg));
          appendLog('success', `Successfully installed ${pkg}`);
        } catch (err: any) {
          appendLog('stderr', `pip error: ${err.message || String(err)}`);
        }
      } else {
        appendLog('stderr', 'Usage: pip install <package>');
      }
      break;
    }

    case 'grep': {
      const pattern = args[1];
      const targetFile = args[2];
      if (!pattern) {
        appendLog('stderr', 'Usage: grep <pattern> [filename]');
        return;
      }

      const filesToSearch = targetFile
        ? files.filter((f) => f.name.toLowerCase() === targetFile.toLowerCase())
        : files;

      let matchCount = 0;
      filesToSearch.forEach((f) => {
        const lines = f.content.split('\n');
        lines.forEach((line, idx) => {
          if (line.toLowerCase().includes(pattern.toLowerCase())) {
            matchCount++;
            appendLog('stdout', `${f.name}:${idx + 1}: ${line.trim()}`);
          }
        });
      });

      if (matchCount === 0) {
        appendLog('system', `No matches found for '${pattern}'`);
      }
      break;
    }

    case 'wc': {
      const fileName = args[1];
      if (!fileName) {
        appendLog('stderr', 'Usage: wc <filename>');
        return;
      }
      const file = files.find((f) => f.name.toLowerCase() === fileName.toLowerCase());
      if (file) {
        const lines = file.content.split('\n').length;
        const words = file.content.trim().split(/\s+/).filter(Boolean).length;
        const chars = file.content.length;
        appendLog('stdout', `  ${lines}  ${words}  ${chars} ${file.name}`);
      } else {
        appendLog('stderr', `wc: ${fileName}: No such file or directory`);
      }
      break;
    }

    case 'theme': {
      const themeName = args[1];
      if (!themeName) {
        appendLog(
          'system',
          'Available Themes: vs-dark, light, one-dark, dracula, github-dark, monokai, cyberpunk, solarized-dark'
        );
        return;
      }
      setTheme(themeName);
      appendLog('success', `Theme updated to '${themeName}'`);
      break;
    }

    case 'export': {
      try {
        const jsonStr = await dbExportWorkspaceJSON();
        const blob = new Blob([jsonStr], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `nbonline_workspace_${Date.now()}.json`;
        a.click();
        URL.revokeObjectURL(url);
        appendLog('success', 'Project workspace exported as JSON download.');
      } catch (err: any) {
        appendLog('stderr', `Export failed: ${err.message}`);
      }
      break;
    }

    case 'env': {
      appendLog(
        'stdout',
        `SHELL=/bin/nbonline-bash
PATH=/usr/local/bin:/usr/bin:/bin
PYTHON_VERSION=3.11.4
RUNTIME=Pyodide WASM v0.26.2
MONACO_VERSION=0.47.0
STORAGE_ENGINE=IndexedDB (NBonlineDB v1)
HOST_PLATFORM=Browser WebAssembly`
      );
      break;
    }

    default: {
      appendLog('stderr', `command not found: ${cmd}. Type 'help' for available shell commands.`);
      break;
    }
  }
}
