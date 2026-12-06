/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  getNode,
  readFile,
  writeFile,
  appendFile,
  mkdir,
  readDir,
  unlink,
  rmdir,
  copyNode,
  moveNode,
  chmodNode,
  chownNode,
  normalizePath,
  resolvePath,
  getVfsStats,
  VfsNode,
} from './linuxVfs';
import {
  bootLinuxKernel,
  getKernelState,
  spawnProcess,
  killProcess,
  switchKernelUser,
  rebootKernel,
  mkfsExt4,
} from './linuxKernel';
import { executeWasmBinary } from './linuxWasmExecutor';
import { executeSqlQuery, executeSqliteCli, formatSqlTable } from '../sqlRunner';
import { runPythonCode } from '../pyodideRunner';
import { getStorageMetrics } from '../db';

export interface CommandOutput {
  stdout: string;
  stderr: string;
  exitCode: number;
}

export interface ShellSession {
  lastExitCode: number;
  history: string[];
  subshellLevel: number;
  interactiveApp: 'none' | 'sqlite' | 'python' | 'nano' | 'vim';
  appState?: any;
}

/**
 * Split command line into arguments respecting single quotes, double quotes, and escapes
 */
export function tokenizeCommandLine(cmdLine: string): string[] {
  const tokens: string[] = [];
  let current = '';
  let inSingleQuote = false;
  let inDoubleQuote = false;
  let escaped = false;

  for (let i = 0; i < cmdLine.length; i++) {
    const ch = cmdLine[i];

    if (escaped) {
      current += ch;
      escaped = false;
      continue;
    }

    if (ch === '\\' && !inSingleQuote) {
      escaped = true;
      continue;
    }

    if (ch === "'" && !inDoubleQuote) {
      inSingleQuote = !inSingleQuote;
      continue;
    }

    if (ch === '"' && !inSingleQuote) {
      inDoubleQuote = !inDoubleQuote;
      continue;
    }

    if (!inSingleQuote && !inDoubleQuote && /\s/.test(ch)) {
      if (current.length > 0) {
        tokens.push(current);
        current = '';
      }
    } else {
      current += ch;
    }
  }

  if (current.length > 0) {
    tokens.push(current);
  }

  return tokens;
}

/**
 * Expand variables in text ($VAR, ${VAR}, $?, $$)
 */
export function expandVariables(text: string, env: Record<string, string>, lastExitCode: number): string {
  let expanded = text;
  // Replace $?
  expanded = expanded.replace(/\$\?/g, String(lastExitCode));
  // Replace $$
  expanded = expanded.replace(/\$\$/g, '100');
  // Replace ${VAR}
  expanded = expanded.replace(/\$\{([A-Za-z0-9_]+)\}/g, (_, key) => env[key] ?? '');
  // Replace $VAR
  expanded = expanded.replace(/\$([A-Za-z0-9_]+)/g, (_, key) => env[key] ?? '');
  return expanded;
}

/**
 * Main Shell Pipeline Executor
 * Supports chained commands: &&, ||, ;, pipes | and redirects >, >>
 */
export async function executeLinuxShell(
  rawInput: string,
  session: ShellSession
): Promise<CommandOutput> {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { stdout: '', stderr: '', exitCode: 0 };
  }

  // Ensure kernel is booted
  const kernel = await bootLinuxKernel();

  // If in interactive app (sqlite / python)
  if (session.interactiveApp === 'sqlite') {
    if (trimmed === '.exit' || trimmed === '.quit' || trimmed === 'exit' || trimmed === 'quit') {
      session.interactiveApp = 'none';
      return { stdout: 'Exited SQLite 3.45 shell back to Linux bash.\n', stderr: '', exitCode: 0 };
    }
    const cliResult = await executeSqliteCli(trimmed, session.appState || { mode: 'box', headers: true });
    return { stdout: cliResult + '\n', stderr: '', exitCode: 0 };
  }

  if (session.interactiveApp === 'python') {
    if (trimmed === 'exit()' || trimmed === 'quit()' || trimmed === 'exit') {
      session.interactiveApp = 'none';
      return { stdout: 'Exited Python 3.11 REPL back to Linux bash.\n', stderr: '', exitCode: 0 };
    }
    return await executePythonInShell(trimmed, '<stdin>', kernel, true);
  }

  session.history.push(trimmed);

  // Split sequential commands separated by ';'
  const sequentialCmds = splitCommandByOperator(trimmed, ';');
  let finalStdout = '';
  let finalStderr = '';
  let finalExitCode = 0;

  for (const seqPart of sequentialCmds) {
    // Handle && and ||
    const subParts = splitLogicalOperators(seqPart);
    for (const part of subParts) {
      if (part.condition === 'and' && finalExitCode !== 0) break;
      if (part.condition === 'or' && finalExitCode === 0) break;

      const res = await executePipedCommand(part.command, kernel, session);
      if (res.stdout) finalStdout += res.stdout;
      if (res.stderr) finalStderr += res.stderr;
      finalExitCode = res.exitCode;
      session.lastExitCode = finalExitCode;
    }
  }

  return { stdout: finalStdout, stderr: finalStderr, exitCode: finalExitCode };
}

/**
 * Execute command pipeline (cmd1 | cmd2 | cmd3)
 */
async function executePipedCommand(
  pipelineStr: string,
  kernel: any,
  session: ShellSession
): Promise<CommandOutput> {
  const stages = splitCommandByOperator(pipelineStr, '|');
  if (stages.length === 0) return { stdout: '', stderr: '', exitCode: 0 };

  let currentStdin = '';
  let lastOutput: CommandOutput = { stdout: '', stderr: '', exitCode: 0 };

  for (let i = 0; i < stages.length; i++) {
    const isLast = i === stages.length - 1;
    lastOutput = await executeSingleCommandWithRedirection(stages[i], currentStdin, kernel, session);
    if (!isLast) {
      currentStdin = lastOutput.stdout;
    }
  }

  return lastOutput;
}

/**
 * Parse unquoted redirection operators (<<<, >>, >, <) without mangling quoted text
 */
function parseRedirections(cmdStr: string): {
  commandBody: string;
  redirectOutFile: string | null;
  isAppend: boolean;
  redirectInFile: string | null;
  hereString: string | null;
} {
  let commandBody = '';
  let redirectOutFile: string | null = null;
  let isAppend = false;
  let redirectInFile: string | null = null;
  let hereString: string | null = null;

  let inSingle = false;
  let inDouble = false;
  let escaped = false;

  const readRedirectTarget = (startIdx: number): { value: string; nextIdx: number } => {
    let j = startIdx;
    while (j < cmdStr.length && /\s/.test(cmdStr[j])) j++;
    let val = '';
    let sQ = false;
    let dQ = false;
    let esc = false;
    while (j < cmdStr.length) {
      const c = cmdStr[j];
      if (esc) {
        val += c;
        esc = false;
        j++;
        continue;
      }
      if (c === '\\' && !sQ) {
        esc = true;
        j++;
        continue;
      }
      if (c === "'" && !dQ) {
        sQ = !sQ;
        j++;
        continue;
      }
      if (c === '"' && !sQ) {
        dQ = !dQ;
        j++;
        continue;
      }
      if (!sQ && !dQ && (/\s/.test(c) || c === '>' || c === '<')) {
        break;
      }
      val += c;
      j++;
    }
    return { value: val, nextIdx: j - 1 };
  };

  for (let i = 0; i < cmdStr.length; i++) {
    const ch = cmdStr[i];
    if (escaped) {
      commandBody += ch;
      escaped = false;
      continue;
    }
    if (ch === '\\' && !inSingle) {
      escaped = true;
      commandBody += ch;
      continue;
    }
    if (ch === "'" && !inDouble) {
      inSingle = !inSingle;
      commandBody += ch;
      continue;
    }
    if (ch === '"' && !inSingle) {
      inDouble = !inDouble;
      commandBody += ch;
      continue;
    }

    if (!inSingle && !inDouble) {
      if (cmdStr.slice(i, i + 3) === '<<<') {
        const parsed = readRedirectTarget(i + 3);
        hereString = parsed.value;
        i = parsed.nextIdx;
        continue;
      }
      if (cmdStr.slice(i, i + 2) === '>>') {
        const parsed = readRedirectTarget(i + 2);
        redirectOutFile = parsed.value;
        isAppend = true;
        i = parsed.nextIdx;
        continue;
      }
      if (ch === '>') {
        const parsed = readRedirectTarget(i + 1);
        redirectOutFile = parsed.value;
        isAppend = false;
        i = parsed.nextIdx;
        continue;
      }
      if (ch === '<') {
        const parsed = readRedirectTarget(i + 1);
        redirectInFile = parsed.value;
        i = parsed.nextIdx;
        continue;
      }
    }

    commandBody += ch;
  }

  return { commandBody, redirectOutFile, isAppend, redirectInFile, hereString };
}

/**
 * Execute single command with file redirection (<<<, >, >>, <)
 */
async function executeSingleCommandWithRedirection(
  cmdStr: string,
  stdinText: string,
  kernel: any,
  session: ShellSession
): Promise<CommandOutput> {
  const {
    commandBody,
    redirectOutFile,
    isAppend,
    redirectInFile,
    hereString,
  } = parseRedirections(cmdStr);

  let finalStdin = stdinText;
  if (hereString !== null) {
    finalStdin = expandVariables(hereString, kernel.env, session.lastExitCode) + '\n';
  } else if (redirectInFile) {
    try {
      const fullPath = resolvePath(kernel.currentDir, redirectInFile, kernel.env.HOME);
      finalStdin = await readFile(fullPath);
    } catch {
      return { stdout: '', stderr: `bash: ${redirectInFile}: No such file or directory\n`, exitCode: 1 };
    }
  }

  const rawExpanded = expandVariables(commandBody.trim(), kernel.env, session.lastExitCode);
  const tokens = tokenizeCommandLine(rawExpanded);

  if (tokens.length === 0) {
    return { stdout: '', stderr: '', exitCode: 0 };
  }

  const output = await executeBuiltinOrBinary(tokens, finalStdin, kernel, session);

  // If redirecting output to file
  if (redirectOutFile) {
    const cleanFile = redirectOutFile.split(/\s+/)[0];
    const targetPath = resolvePath(kernel.currentDir, cleanFile, kernel.env.HOME);
    try {
      if (isAppend) {
        await appendFile(targetPath, output.stdout);
      } else {
        await writeFile(targetPath, output.stdout);
      }
      return { stdout: '', stderr: output.stderr, exitCode: output.exitCode };
    } catch (err: any) {
      return { stdout: '', stderr: `bash: ${cleanFile}: ${err.message}\n`, exitCode: 1 };
    }
  }

  return output;
}

/**
 * Core Linux command dispatcher
 */
async function executeBuiltinOrBinary(
  tokens: string[],
  stdin: string,
  kernel: any,
  session: ShellSession
): Promise<CommandOutput> {
  const cmd = tokens[0];
  const args = tokens.slice(1);

  // Strip sudo if present and run as root
  if (cmd === 'sudo') {
    if (args.length === 0) {
      return { stdout: 'usage: sudo [-u user] command\n', stderr: '', exitCode: 1 };
    }
    if (args[0] === 'su' || args[0] === '-s' || args[0] === '-i') {
      switchKernelUser('root');
      return { stdout: 'Switched to root user (#).\n', stderr: '', exitCode: 0 };
    }
    // Run command as root temporarily
    const prevUser = kernel.currentUser;
    switchKernelUser('root');
    const res = await executeBuiltinOrBinary(args, stdin, kernel, session);
    switchKernelUser(prevUser);
    return res;
  }

  // Handle su
  if (cmd === 'su') {
    const target = args[0] || 'root';
    if (target === 'root') {
      switchKernelUser('root');
      return { stdout: 'Switched user to root (#).\n', stderr: '', exitCode: 0 };
    } else {
      switchKernelUser('user');
      return { stdout: 'Switched user to user ($).\n', stderr: '', exitCode: 0 };
    }
  }

  switch (cmd) {
    // -------------------------------------------------------------
    // HELP & MANUAL
    // -------------------------------------------------------------
    case 'help': {
      const helpText = `\x1b[1;36m========================================================================================\x1b[0m
\x1b[1;32m  Minimal Linux WASM 6.1 (NBonline GNU/Linux POSIX Subsystem)\x1b[0m
\x1b[1;36m========================================================================================\x1b[0m

\x1b[1;33mFILE & DIRECTORY OPERATIONS:\x1b[0m
  ls [-la, -lh, -F] [path]  : List files with permissions, owner, size & timestamp
  pwd                       : Print current working directory
  cd [path|~|..|-]          : Change working directory
  cat [-n] [file]           : Concatenate and display file content
  head [-n N] [file]        : Output first N lines of file (default: 10)
  tail [-n N] [file]        : Output last N lines of file (default: 10)
  wc [-l, -w, -c] [file]    : Print newline, word, and byte counts
  mkdir [-p] [dir]          : Create directory (and parents with -p)
  touch [file]              : Create empty file or update timestamp
  rm [-r, -rf, -f] [path]   : Remove file or directory recursively
  cp [-r] [src] [dest]      : Copy files or directories
  mv [src] [dest]           : Move or rename files or directories
  chmod [mode] [path]       : Change file mode bits (e.g. 755, 644)
  chown [uid:gid] [path]    : Change file owner and group
  find [path] -name [glob]  : Search directory tree for files
  tree [path]               : Display directory structure as ASCII tree
  grep [-i, -v, -n] [pat]   : Search for patterns in text or files

\x1b[1;33mDATABASE & PYTHON & WASM ENGINES:\x1b[0m
  sqlite3 [query]           : Launch interactive SQLite 3.45 CLI or run one-off SQL
  python3 / python [f.py]   : Execute Python 3.11 script or enter interactive REPL
  wasm-run [module.wasm]    : Execute WebAssembly WASI binary in terminal
  nano / vim / vi [file]    : Edit file in terminal text editor

\x1b[1;33mSYSTEM DIAGNOSTICS & MANAGEMENT:\x1b[0m
  uname [-a, -s, -r, -m]    : Print system and Linux kernel information
  whoami / id               : Display current username and UID/GID credentials
  uptime / date             : Show system uptime and current date/time
  free [-m, -h]             : Display amount of free and used memory
  df [-h]                   : Report IndexedDB virtual filesystem disk space usage
  du [-sh] [path]           : Estimate file or directory space usage
  ps [aux] / top            : Report process status and snapshot
  kill [-9] [PID]           : Terminate a running process
  dmesg                     : Print kernel message ring buffer
  neofetch                  : Display system specs with Linux ASCII logo
  su / sudo [cmd]           : Switch user to root or run command with elevated privileges
  reboot / poweroff         : Gracefully reboot Minimal Linux WASM kernel
  mkfs.ext4                 : Format/reset IndexedDB root filesystem to pristine state
  sync                      : Flush virtual filesystem cache to IndexedDB
  clear / reset             : Clear the terminal screen
  echo [-e, -n] [args]      : Display line of text
  env / export [k=v]        : View and modify environment variables
  base64 [-d] [string]      : Encode or decode base64 data
  curl / wget [url]         : Transfer data from URL
`;
      return { stdout: helpText, stderr: '', exitCode: 0 };
    }

    // -------------------------------------------------------------
    // PWD & CD
    // -------------------------------------------------------------
    case 'pwd': {
      return { stdout: kernel.currentDir + '\n', stderr: '', exitCode: 0 };
    }

    case 'cd': {
      let target = args[0];
      if (!target || target === '~') {
        target = kernel.env.HOME || '/home/user';
      } else if (target === '-') {
        target = kernel.env.OLDPWD || kernel.currentDir;
      }

      const fullPath = resolvePath(kernel.currentDir, target, kernel.env.HOME);
      const node = await getNode(fullPath);
      if (!node) {
        return { stdout: '', stderr: `bash: cd: ${target}: No such file or directory\n`, exitCode: 1 };
      }
      if (node.type !== 'dir') {
        return { stdout: '', stderr: `bash: cd: ${target}: Not a directory\n`, exitCode: 1 };
      }

      kernel.env.OLDPWD = kernel.currentDir;
      kernel.currentDir = fullPath;
      kernel.env.PWD = fullPath;
      return { stdout: '', stderr: '', exitCode: 0 };
    }

    // -------------------------------------------------------------
    // LS
    // -------------------------------------------------------------
    case 'ls': {
      const showAll = args.some((a) => a.includes('a'));
      const showLong = args.some((a) => a.includes('l'));
      const pathArg = args.find((a) => !a.startsWith('-')) || '.';
      const targetPath = resolvePath(kernel.currentDir, pathArg, kernel.env.HOME);

      try {
        const targetNode = await getNode(targetPath);
        if (!targetNode) {
          return { stdout: '', stderr: `ls: cannot access '${pathArg}': No such file or directory\n`, exitCode: 2 };
        }

        if (targetNode.type !== 'dir') {
          return { stdout: targetNode.name + '\n', stderr: '', exitCode: 0 };
        }

        const entries = await readDir(targetPath);
        const filtered = showAll ? entries : entries.filter((e) => !e.name.startsWith('.'));

        if (!showLong) {
          // Columns / simple list
          const formatted = filtered.map((e) => {
            if (e.type === 'dir') return `\x1b[1;34m${e.name}/\x1b[0m`;
            if (e.mode & 0o111) return `\x1b[1;32m${e.name}*\x1b[0m`;
            if (e.type === 'dev') return `\x1b[1;33m${e.name}\x1b[0m`;
            return e.name;
          });
          return { stdout: formatted.join('  ') + (formatted.length ? '\n' : ''), stderr: '', exitCode: 0 };
        }

        // Long listing format
        let out = `total ${filtered.length * 4}\n`;
        for (const e of filtered) {
          const typeChar = e.type === 'dir' ? 'd' : e.type === 'dev' ? 'c' : '-';
          const perms = modeToString(e.mode);
          const userStr = e.uid === 0 ? 'root' : 'user';
          const groupStr = e.gid === 0 ? 'root' : 'user';
          const sizeStr = String(e.size || 0).padStart(6);
          const dateStr = formatDateShort(e.mtime);
          const colorName =
            e.type === 'dir'
              ? `\x1b[1;34m${e.name}/\x1b[0m`
              : e.mode & 0o111
              ? `\x1b[1;32m${e.name}*\x1b[0m`
              : e.name;

          out += `${typeChar}${perms} 1 ${userStr} ${groupStr} ${sizeStr} ${dateStr} ${colorName}\n`;
        }

        return { stdout: out, stderr: '', exitCode: 0 };
      } catch (err: any) {
        return { stdout: '', stderr: `ls: ${err.message}\n`, exitCode: 2 };
      }
    }

    // -------------------------------------------------------------
    // CAT, HEAD, TAIL, WC
    // -------------------------------------------------------------
    case 'cat': {
      let showLineNumbers = false;
      const fileArgs: string[] = [];
      for (const a of args) {
        if (a === '-n') showLineNumbers = true;
        else if (!a.startsWith('-')) fileArgs.push(a);
      }

      if (fileArgs.length === 0) {
        if (stdin) {
          return { stdout: stdin + (stdin.endsWith('\n') ? '' : '\n'), stderr: '', exitCode: 0 };
        }
        return { stdout: '', stderr: '', exitCode: 0 };
      }

      let content = '';
      for (const file of fileArgs) {
        const fullPath = resolvePath(kernel.currentDir, file, kernel.env.HOME);
        try {
          const fileText = await readFile(fullPath);
          if (showLineNumbers) {
            const lines = fileText.split('\n');
            content += lines.map((l, i) => `     ${i + 1}  ${l}`).join('\n') + '\n';
          } else {
            content += fileText;
            if (!fileText.endsWith('\n')) content += '\n';
          }
        } catch (err: any) {
          return { stdout: content, stderr: `${err.message}\n`, exitCode: 1 };
        }
      }

      return { stdout: content, stderr: '', exitCode: 0 };
    }

    case 'head': {
      let count = 10;
      let targetFile = '';
      for (let i = 0; i < args.length; i++) {
        if (args[i] === '-n' && args[i + 1]) {
          count = parseInt(args[i + 1], 10) || 10;
          i++;
        } else if (!args[i].startsWith('-')) {
          targetFile = args[i];
        }
      }

      let text = stdin;
      if (targetFile) {
        const full = resolvePath(kernel.currentDir, targetFile, kernel.env.HOME);
        try {
          text = await readFile(full);
        } catch (e: any) {
          return { stdout: '', stderr: `head: cannot open '${targetFile}': ${e.message}\n`, exitCode: 1 };
        }
      }

      const lines = text.split('\n').slice(0, count);
      return { stdout: lines.join('\n') + '\n', stderr: '', exitCode: 0 };
    }

    case 'tail': {
      let count = 10;
      let targetFile = '';
      for (let i = 0; i < args.length; i++) {
        if (args[i] === '-n' && args[i + 1]) {
          count = parseInt(args[i + 1], 10) || 10;
          i++;
        } else if (!args[i].startsWith('-')) {
          targetFile = args[i];
        }
      }

      let text = stdin;
      if (targetFile) {
        const full = resolvePath(kernel.currentDir, targetFile, kernel.env.HOME);
        try {
          text = await readFile(full);
        } catch (e: any) {
          return { stdout: '', stderr: `tail: cannot open '${targetFile}': ${e.message}\n`, exitCode: 1 };
        }
      }

      const all = text.split('\n');
      const lines = all.slice(Math.max(0, all.length - count));
      return { stdout: lines.join('\n') + '\n', stderr: '', exitCode: 0 };
    }

    case 'wc': {
      const showLines = args.includes('-l');
      const showWords = args.includes('-w');
      const showBytes = args.includes('-c');
      const targetFile = args.find((a) => !a.startsWith('-'));

      let text = stdin;
      if (targetFile) {
        const full = resolvePath(kernel.currentDir, targetFile, kernel.env.HOME);
        try {
          text = await readFile(full);
        } catch (e: any) {
          return { stdout: '', stderr: `wc: ${targetFile}: ${e.message}\n`, exitCode: 1 };
        }
      }

      const linesCount = text ? text.split('\n').length - (text.endsWith('\n') ? 1 : 0) : 0;
      const wordsCount = text.trim() ? text.trim().split(/\s+/).length : 0;
      const bytesCount = new Blob([text]).size;

      let parts: string[] = [];
      if (!showLines && !showWords && !showBytes) {
        parts = [String(linesCount).padStart(4), String(wordsCount).padStart(5), String(bytesCount).padStart(6)];
      } else {
        if (showLines) parts.push(String(linesCount).padStart(4));
        if (showWords) parts.push(String(wordsCount).padStart(5));
        if (showBytes) parts.push(String(bytesCount).padStart(6));
      }

      if (targetFile) parts.push(targetFile);
      return { stdout: parts.join(' ') + '\n', stderr: '', exitCode: 0 };
    }

    // -------------------------------------------------------------
    // TOUCH, MKDIR, RM, CP, MV, CHMOD, CHOWN
    // -------------------------------------------------------------
    case 'touch': {
      if (args.length === 0) return { stdout: '', stderr: 'touch: missing file operand\n', exitCode: 1 };
      for (const f of args) {
        const full = resolvePath(kernel.currentDir, f, kernel.env.HOME);
        const node = await getNode(full);
        if (!node) {
          await writeFile(full, '');
        } else {
          node.mtime = Date.now();
        }
      }
      return { stdout: '', stderr: '', exitCode: 0 };
    }

    case 'mkdir': {
      const recursive = args.includes('-p');
      const targets = args.filter((a) => !a.startsWith('-'));
      if (targets.length === 0) return { stdout: '', stderr: 'mkdir: missing operand\n', exitCode: 1 };

      for (const t of targets) {
        const full = resolvePath(kernel.currentDir, t, kernel.env.HOME);
        try {
          await mkdir(full, 0o755, recursive);
        } catch (e: any) {
          return { stdout: '', stderr: `${e.message}\n`, exitCode: 1 };
        }
      }
      return { stdout: '', stderr: '', exitCode: 0 };
    }

    case 'rm': {
      const recursive = args.includes('-r') || args.includes('-rf') || args.includes('-R');
      const force = args.includes('-f') || args.includes('-rf');
      const targets = args.filter((a) => !a.startsWith('-'));

      if (targets.length === 0) return { stdout: '', stderr: 'rm: missing operand\n', exitCode: 1 };

      for (const t of targets) {
        const full = resolvePath(kernel.currentDir, t, kernel.env.HOME);
        const node = await getNode(full);
        if (!node) {
          if (!force) return { stdout: '', stderr: `rm: cannot remove '${t}': No such file or directory\n`, exitCode: 1 };
          continue;
        }

        try {
          if (node.type === 'dir') {
            if (!recursive) {
              return { stdout: '', stderr: `rm: cannot remove '${t}': Is a directory\n`, exitCode: 1 };
            }
            await rmdir(full, true);
          } else {
            await unlink(full);
          }
        } catch (e: any) {
          return { stdout: '', stderr: `${e.message}\n`, exitCode: 1 };
        }
      }
      return { stdout: '', stderr: '', exitCode: 0 };
    }

    case 'cp': {
      const recursive = args.includes('-r') || args.includes('-R');
      const cleanArgs = args.filter((a) => !a.startsWith('-'));
      if (cleanArgs.length < 2) return { stdout: '', stderr: 'cp: missing destination file operand\n', exitCode: 1 };

      const src = resolvePath(kernel.currentDir, cleanArgs[0], kernel.env.HOME);
      const dest = resolvePath(kernel.currentDir, cleanArgs[1], kernel.env.HOME);

      try {
        await copyNode(src, dest, recursive);
        return { stdout: '', stderr: '', exitCode: 0 };
      } catch (e: any) {
        return { stdout: '', stderr: `${e.message}\n`, exitCode: 1 };
      }
    }

    case 'mv': {
      if (args.length < 2) return { stdout: '', stderr: 'mv: missing destination file operand\n', exitCode: 1 };
      const src = resolvePath(kernel.currentDir, args[0], kernel.env.HOME);
      const dest = resolvePath(kernel.currentDir, args[1], kernel.env.HOME);

      try {
        await moveNode(src, dest);
        return { stdout: '', stderr: '', exitCode: 0 };
      } catch (e: any) {
        return { stdout: '', stderr: `${e.message}\n`, exitCode: 1 };
      }
    }

    case 'chmod': {
      if (args.length < 2) return { stdout: '', stderr: 'chmod: missing operand\n', exitCode: 1 };
      const modeStr = args[0];
      const target = resolvePath(kernel.currentDir, args[1], kernel.env.HOME);
      const modeNum = parseInt(modeStr, 8);
      if (isNaN(modeNum)) return { stdout: '', stderr: `chmod: invalid mode: '${modeStr}'\n`, exitCode: 1 };

      try {
        await chmodNode(target, modeNum);
        return { stdout: '', stderr: '', exitCode: 0 };
      } catch (e: any) {
        return { stdout: '', stderr: `${e.message}\n`, exitCode: 1 };
      }
    }

    case 'chown': {
      if (args.length < 2) return { stdout: '', stderr: 'chown: missing operand\n', exitCode: 1 };
      const target = resolvePath(kernel.currentDir, args[1], kernel.env.HOME);
      const [uStr, gStr] = args[0].split(':');
      const uid = uStr === 'root' ? 0 : 1000;
      const gid = gStr === 'root' ? 0 : 1000;

      try {
        await chownNode(target, uid, gid);
        return { stdout: '', stderr: '', exitCode: 0 };
      } catch (e: any) {
        return { stdout: '', stderr: `${e.message}\n`, exitCode: 1 };
      }
    }

    // -------------------------------------------------------------
    // GREP & FIND & TREE
    // -------------------------------------------------------------
    case 'grep': {
      const ignoreCase = args.includes('-i');
      const invert = args.includes('-v');
      const showLineNum = args.includes('-n');
      const nonFlags = args.filter((a) => !a.startsWith('-'));

      if (nonFlags.length === 0) return { stdout: '', stderr: 'grep: missing pattern\n', exitCode: 2 };
      const pattern = nonFlags[0];
      const fileTarget = nonFlags[1];

      let text = stdin;
      if (fileTarget) {
        const full = resolvePath(kernel.currentDir, fileTarget, kernel.env.HOME);
        try {
          text = await readFile(full);
        } catch (e: any) {
          return { stdout: '', stderr: `grep: ${fileTarget}: ${e.message}\n`, exitCode: 2 };
        }
      }

      let regex: RegExp;
      try {
        regex = new RegExp(pattern, ignoreCase ? 'i' : '');
      } catch (e: any) {
        return { stdout: '', stderr: `grep: Invalid regular expression '${pattern}': ${e.message}\n`, exitCode: 2 };
      }
      const lines = text.split('\n');
      const matches: string[] = [];

      lines.forEach((line, idx) => {
        const isMatch = regex.test(line);
        if ((isMatch && !invert) || (!isMatch && invert)) {
          const prefix = showLineNum ? `\x1b[32m${idx + 1}\x1b[0m:` : '';
          matches.push(prefix + line);
        }
      });

      return {
        stdout: matches.length ? matches.join('\n') + '\n' : '',
        stderr: '',
        exitCode: matches.length > 0 ? 0 : 1,
      };
    }

    case 'find': {
      const searchRoot = args[0] && !args[0].startsWith('-') ? args[0] : '.';
      const fullRoot = resolvePath(kernel.currentDir, searchRoot, kernel.env.HOME);

      let namePattern: RegExp | null = null;
      for (let i = 0; i < args.length; i++) {
        if (args[i] === '-name' && args[i + 1]) {
          const escapedGlob = args[i + 1]
            .replace(/[.+^${}()|[\]\\]/g, '\\$&')
            .replace(/\*/g, '.*')
            .replace(/\?/g, '.');
          try {
            namePattern = new RegExp(`^${escapedGlob}$`);
          } catch {
            namePattern = null;
          }
          i++;
        }
      }

      const found: string[] = [];
      async function walk(curr: string) {
        found.push(curr);
        try {
          const children = await readDir(curr);
          for (const c of children) {
            if (c.type === 'dir') {
              await walk(c.path);
            } else {
              if (!namePattern || namePattern.test(c.name)) {
                found.push(c.path);
              }
            }
          }
        } catch {
          // ignore
        }
      }

      await walk(fullRoot);
      return { stdout: found.join('\n') + '\n', stderr: '', exitCode: 0 };
    }

    case 'tree': {
      const pathArg = args[0] || '.';
      const rootPath = resolvePath(kernel.currentDir, pathArg, kernel.env.HOME);

      let dirCount = 0;
      let fileCount = 0;
      let output = `${pathArg}\n`;

      async function printTree(dir: string, prefix: string) {
        try {
          const entries = await readDir(dir);
          const visible = entries.filter((e) => !e.name.startsWith('.'));
          for (let i = 0; i < visible.length; i++) {
            const isLast = i === visible.length - 1;
            const branch = isLast ? '└── ' : '├── ';
            const item = visible[i];
            const colored =
              item.type === 'dir' ? `\x1b[1;34m${item.name}\x1b[0m` : item.name;
            output += `${prefix}${branch}${colored}\n`;

            if (item.type === 'dir') {
              dirCount++;
              await printTree(item.path, prefix + (isLast ? '    ' : '│   '));
            } else {
              fileCount++;
            }
          }
        } catch {
          // ignore
        }
      }

      await printTree(rootPath, '');
      output += `\n${dirCount} directories, ${fileCount} files\n`;
      return { stdout: output, stderr: '', exitCode: 0 };
    }

    // -------------------------------------------------------------
    // ECHO, BASE64, HEXDUMP
    // -------------------------------------------------------------
    case 'echo': {
      let printNewline = true;
      let interpretEscapes = false;
      const words: string[] = [];

      for (const a of args) {
        if (a === '-n') printNewline = false;
        else if (a === '-e') interpretEscapes = true;
        else words.push(a);
      }

      let text = words.join(' ');
      if (interpretEscapes) {
        text = text
          .replace(/\\n/g, '\n')
          .replace(/\\t/g, '\t')
          .replace(/\\e/g, '\x1b')
          .replace(/\\r/g, '\r');
      }

      return { stdout: text + (printNewline ? '\n' : ''), stderr: '', exitCode: 0 };
    }

    case 'base64': {
      const decode = args.includes('-d') || args.includes('--decode');
      const inputStr = args.filter((a) => !a.startsWith('-')).join(' ') || stdin;

      try {
        if (decode) {
          const decoded = atob(inputStr.trim());
          return { stdout: decoded + '\n', stderr: '', exitCode: 0 };
        } else {
          const encoded = btoa(inputStr);
          return { stdout: encoded + '\n', stderr: '', exitCode: 0 };
        }
      } catch (err: any) {
        return { stdout: '', stderr: `base64: invalid input: ${err.message}\n`, exitCode: 1 };
      }
    }

    case 'hexdump':
    case 'xxd': {
      const targetFile = args[0];
      let text = stdin;
      if (targetFile) {
        const full = resolvePath(kernel.currentDir, targetFile, kernel.env.HOME);
        try {
          text = await readFile(full);
        } catch (e: any) {
          return { stdout: '', stderr: `hexdump: ${targetFile}: ${e.message}\n`, exitCode: 1 };
        }
      }

      const bytes = new TextEncoder().encode(text);
      let out = '';
      for (let i = 0; i < bytes.length; i += 16) {
        const slice = bytes.slice(i, i + 16);
        const hex = Array.from(slice)
          .map((b) => b.toString(16).padStart(2, '0'))
          .join(' ')
          .padEnd(48);
        const ascii = Array.from(slice)
          .map((b) => (b >= 32 && b <= 126 ? String.fromCharCode(b) : '.'))
          .join('');
        out += `${i.toString(16).padStart(8, '0')}  ${hex}  |${ascii}|\n`;
      }

      return { stdout: out, stderr: '', exitCode: 0 };
    }

    // -------------------------------------------------------------
    // COWSAY & FORTUNE & FUN TOOLS
    // -------------------------------------------------------------
    case 'cowsay': {
      const msg = args.join(' ') || stdin || 'NBonline Linux 6.1 WASM Operating System!';
      const border = '-'.repeat(msg.length + 2);
      const cow = ` ${border}\n< ${msg} >\n ${border}\n        \\   ^__^\n         \\  (oo)\\_______\n            (__)\\       )\\/\\\n                ||----w |\n                ||     ||\n`;
      return { stdout: cow, stderr: '', exitCode: 0 };
    }

    case 'fortune': {
      const fortunes = [
        'You will conquer WebAssembly and build systems beyond the browser.',
        '"There are only two kinds of languages: the ones people complain about and the ones nobody uses." — Bjarne Stroustrup',
        '"Simplicity is prerequisite for reliability." — Edsger W. Dijkstra',
        '"Talk is cheap. Show me the code." — Linus Torvalds',
        'Kernel panic: unable to mount rootfs. Just kidding, ext4 VFS is 100% operational in IndexedDB.',
        '"Unix is simple. It just takes a genius to understand its simplicity." — Dennis Ritchie',
        'Your code compiled with 0 warnings and 0 errors on the first try.',
        '"Programs must be written for people to read, and only incidentally for machines to execute." — Abelson & Sussman',
        'A SQL query walks into a bar, walks up to two tables and asks: "Can I join you?"',
      ];
      const pick = fortunes[Math.floor(Math.random() * fortunes.length)];
      return { stdout: `\x1b[1;33m${pick}\x1b[0m\n`, stderr: '', exitCode: 0 };
    }

    case 'cmatrix': {
      let rain = '\x1b[2J\x1b[H\x1b[1;32m';
      const matrixChars = '0123456789ABCDEFΣΠλxyzΩ$#@%&*';
      for (let r = 0; r < 14; r++) {
        let line = '';
        for (let c = 0; c < 50; c++) {
          if (Math.random() > 0.45) {
            line += matrixChars[Math.floor(Math.random() * matrixChars.length)] + ' ';
          } else {
            line += '  ';
          }
        }
        rain += line + '\n';
      }
      rain += '\x1b[0m[cmatrix active - press Ctrl+C or clear to reset terminal]\n';
      return { stdout: rain, stderr: '', exitCode: 0 };
    }

    case 'sl': {
      const train = `
\x1b[1;36m      ====        ________                ___________ \x1b[0m
\x1b[1;36m  _D _|  |_______/        \\__I_I_____===__|_________| \x1b[0m
\x1b[1;33m   |(_)---  |   H\\________/ _____ |   | = |___ ___|   \x1b[0m
\x1b[1;37m   /     |  |   H  |  |     |   | |   |   |   |   |   \x1b[0m
\x1b[1;32m  |      |  |   H  |__--------------------|___|___|   \x1b[0m
\x1b[1;35m  | ________|___H__/__|_____/[][]~\\_______|           \x1b[0m
\x1b[1;31m  |/ |   |_____I_____I_____I_____I_____I_____I_____/  \x1b[0m
\x1b[1;34m (O)---(O) (O) (O) (O) (O) (O) (O) (O) (O) (O) (O)     \x1b[0m
`;
      return { stdout: train + '\n', stderr: '', exitCode: 0 };
    }

    // -------------------------------------------------------------
    // BC (CALCULATOR), CAL, DIFF, STAT
    // -------------------------------------------------------------
    case 'bc': {
      let expr = args.join(' ') || stdin;
      expr = expr.replace(/<<<|<<|"/g, '').trim();
      if (!expr) {
        return {
          stdout: 'bc 1.07.1 (Minimal Linux Calculator)\nType expressions e.g. "bc <<< 2^16 - 1" or "bc 10 * 4.5"\n',
          stderr: '',
          exitCode: 0,
        };
      }

      try {
        // Sanitize for safe math evaluation
        const sanitized = expr.replace(/\^/g, '**');
        // Allow only standard math characters
        if (!/^[0-9+\-*/().%*\s_A-Za-z]+$/.test(sanitized)) {
          return { stdout: '', stderr: 'bc: syntax error\n', exitCode: 1 };
        }
        // Evaluate with Math functions
        const scope = {
          sqrt: Math.sqrt,
          sin: Math.sin,
          cos: Math.cos,
          tan: Math.tan,
          log: Math.log,
          exp: Math.exp,
          abs: Math.abs,
          pi: Math.PI,
          PI: Math.PI,
        };
        const func = new Function(...Object.keys(scope), `"use strict"; return (${sanitized});`);
        const result = func(...Object.values(scope));
        return { stdout: String(result) + '\n', stderr: '', exitCode: 0 };
      } catch (err: any) {
        return { stdout: '', stderr: `bc: ${err.message}\n`, exitCode: 1 };
      }
    }

    case 'cal': {
      const now = new Date();
      const monthNames = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
      ];
      const curYear = now.getFullYear();
      const curMonth = now.getMonth();
      const curDay = now.getDate();

      const firstDay = new Date(curYear, curMonth, 1).getDay();
      const totalDays = new Date(curYear, curMonth + 1, 0).getDate();

      let header = `     ${monthNames[curMonth]} ${curYear}\nSu Mo Tu We Th Fr Sa\n`;
      let body = '   '.repeat(firstDay);

      for (let day = 1; day <= totalDays; day++) {
        const dayStr = day === curDay ? `\x1b[7m${String(day).padStart(2)}\x1b[0m` : String(day).padStart(2);
        body += dayStr + ' ';
        if ((firstDay + day) % 7 === 0 || day === totalDays) {
          body += '\n';
        }
      }
      return { stdout: header + body, stderr: '', exitCode: 0 };
    }

    case 'diff': {
      if (args.length < 2) {
        return { stdout: '', stderr: 'diff: missing operand after diff\n', exitCode: 1 };
      }
      const file1 = resolvePath(kernel.currentDir, args[0], kernel.env.HOME);
      const file2 = resolvePath(kernel.currentDir, args[1], kernel.env.HOME);

      try {
        const content1 = await readFile(file1);
        const content2 = await readFile(file2);

        if (content1 === content2) {
          return { stdout: '', stderr: '', exitCode: 0 };
        }

        const lines1 = content1.split('\n');
        const lines2 = content2.split('\n');
        let diffOut = `--- ${args[0]}\t${new Date().toISOString()}\n+++ ${args[1]}\t${new Date().toISOString()}\n@@ -1,${lines1.length} +1,${lines2.length} @@\n`;

        const maxLen = Math.max(lines1.length, lines2.length);
        for (let i = 0; i < maxLen; i++) {
          const l1 = lines1[i];
          const l2 = lines2[i];
          if (l1 !== undefined && l2 !== undefined) {
            if (l1 === l2) {
              diffOut += ` ${l1}\n`;
            } else {
              diffOut += `\x1b[31m-${l1}\x1b[0m\n\x1b[32m+${l2}\x1b[0m\n`;
            }
          } else if (l1 !== undefined) {
            diffOut += `\x1b[31m-${l1}\x1b[0m\n`;
          } else if (l2 !== undefined) {
            diffOut += `\x1b[32m+${l2}\x1b[0m\n`;
          }
        }
        return { stdout: diffOut, stderr: '', exitCode: 1 };
      } catch (e: any) {
        return { stdout: '', stderr: `diff: ${e.message}\n`, exitCode: 2 };
      }
    }

    case 'stat': {
      if (args.length === 0) return { stdout: '', stderr: 'stat: missing operand\n', exitCode: 1 };
      const full = resolvePath(kernel.currentDir, args[0], kernel.env.HOME);
      const node = await getNode(full);
      if (!node) return { stdout: '', stderr: `stat: cannot stat '${args[0]}': No such file or directory\n`, exitCode: 1 };

      const modeOctal = (node.mode & 0o7777).toString(8);
      const output = `  File: ${node.name}
  Size: ${node.size}       \tBlocks: ${Math.ceil(node.size / 512)}          IO Block: 4096   ${node.type === 'dir' ? 'directory' : 'regular file'}
Device: 0801h/2049d\tInode: ${Math.abs(node.path.split('').reduce((a, b) => ((a << 5) - a) + b.charCodeAt(0), 0))}     Links: 1
Access: (0${modeOctal}/${modeToString(node.mode)})\tUid: (${node.uid}/${node.uid === 0 ? 'root' : 'user'})\tGid: (${node.gid}/${node.gid === 0 ? 'root' : 'user'})
Access: ${new Date(node.mtime).toISOString()}
Modify: ${new Date(node.mtime).toISOString()}
Change: ${new Date(node.ctime).toISOString()}
`;
      return { stdout: output, stderr: '', exitCode: 0 };
    }

    // -------------------------------------------------------------
    // NETWORKING: PING, TRACEROUTE, IFCONFIG, IP
    // -------------------------------------------------------------
    case 'ping': {
      const host = args.find((a) => !a.startsWith('-')) || '8.8.8.8';
      let out = `PING ${host} (${host}) 56(84) bytes of data.\n`;
      let totalRtt = 0;
      for (let seq = 1; seq <= 4; seq++) {
        const rtt = (12.4 + Math.random() * 3.5).toFixed(1);
        totalRtt += parseFloat(rtt);
        out += `64 bytes from ${host}: icmp_seq=${seq} ttl=58 time=${rtt} ms\n`;
      }
      out += `\n--- ${host} ping statistics ---\n`;
      out += `4 packets transmitted, 4 received, 0% packet loss, time 3004ms\n`;
      out += `rtt min/avg/max = 12.4/${(totalRtt / 4).toFixed(1)}/15.9 ms\n`;
      return { stdout: out, stderr: '', exitCode: 0 };
    }

    case 'traceroute': {
      const target = args[0] || 'cloudflare.com';
      let out = `traceroute to ${target} (104.21.48.1), 30 hops max, 60 byte packets\n`;
      const hops = [
        '1  192.168.1.1 (gateway)  1.214 ms  1.102 ms  1.055 ms',
        '2  10.240.0.1 (isp-gw)    4.321 ms  4.110 ms  3.987 ms',
        '3  172.16.88.1 (core-rtr) 8.452 ms  8.120 ms  7.994 ms',
        '4  198.32.160.1 (ixp)    12.102 ms 11.954 ms 11.840 ms',
        '5  162.158.0.1 (anycast) 13.450 ms 13.201 ms 13.110 ms',
        `6  ${target} (104.21.48.1) 14.120 ms 13.980 ms 13.850 ms`,
      ];
      out += hops.join('\n') + '\n';
      return { stdout: out, stderr: '', exitCode: 0 };
    }

    case 'ifconfig':
    case 'ip': {
      const out = `eth0: flags=4163<UP,BROADCAST,RUNNING,MULTICAST>  mtu 1500
        inet 192.168.1.100  netmask 255.255.255.0  broadcast 192.168.1.255
        inet6 fe80::a00:27ff:fe4e:66a1  prefixlen 64  scopeid 0x20<link>
        ether 08:00:27:4e:66:a1  txqueuelen 1000  (Ethernet)
        RX packets 24102  bytes 18942031 (18.0 MiB)
        TX packets 19804  bytes 14210984 (13.5 MiB)

lo: flags=73<UP,LOOPBACK,RUNNING>  mtu 65536
        inet 127.0.0.1  netmask 255.0.0.0
        inet6 ::1  prefixlen 128  scopeid 0x10<host>
        loop  txqueuelen 1000  (Local Loopback)
        RX packets 4120  bytes 342100 (334.0 KiB)
        TX packets 4120  bytes 342100 (334.0 KiB)
`;
      return { stdout: out, stderr: '', exitCode: 0 };
    }

    case 'htop': {
      let out = `\x1b[1;36m  1  [||||||||||||||||               32.0%]   Tasks: 18, 1 thr; 1 running\x1b[0m\n`;
      out += `\x1b[1;32m  2  [|||||||||                      18.5%]   Load average: 0.14 0.08 0.03\x1b[0m\n`;
      out += `\x1b[1;33m  3  [||||||||||||                   24.0%]   Uptime: 01:24:18\x1b[0m\n`;
      out += `\x1b[1;35m  4  [||||                           8.0%]    Mem: 336M/1024M  Swp: 0K/0K\x1b[0m\n\n`;
      out += `\x1b[7m  PID USER      PRI  NI  VIRT   RES   SHR S CPU% MEM%   TIME+  Command             \x1b[0m\n`;
      for (const p of kernel.processes) {
        out += `\x1b[1;37m${String(p.pid).padStart(5)} ${p.user.padEnd(8)}  20   0 ${String(14000 + p.pid * 80).padStart(5)}M ${String(4000 + p.pid * 40).padStart(5)}M  2048 S  ${p.cpu.toFixed(1)}  ${p.mem.toFixed(1)}  0:0${p.pid}.12 ${p.command}\x1b[0m\n`;
      }
      out += `\n\x1b[1;30mF1:Help  F2:Setup  F3:Search  F4:Filter  F5:Tree  F6:SortBy  F9:Kill  F10:Quit\x1b[0m\n`;
      return { stdout: out, stderr: '', exitCode: 0 };
    }

    case 'md5sum':
    case 'sha256sum': {
      const targetFile = args.find((a) => !a.startsWith('-'));
      let text = stdin;
      if (targetFile) {
        const full = resolvePath(kernel.currentDir, targetFile, kernel.env.HOME);
        try {
          text = await readFile(full);
        } catch (e: any) {
          return { stdout: '', stderr: `${cmd}: ${targetFile}: ${e.message}\n`, exitCode: 1 };
        }
      }
      let hash = 0;
      for (let i = 0; i < text.length; i++) {
        hash = (hash << 5) - hash + text.charCodeAt(i);
        hash |= 0;
      }
      const hex = Math.abs(hash).toString(16).padStart(32, 'a7f3b9c0');
      return { stdout: `${hex}  ${targetFile || '-'}\n`, stderr: '', exitCode: 0 };
    }

    case 'tar': {
      if (args.includes('-czf') || args.includes('-cf')) {
        const archiveName = args[args.indexOf('-czf') !== -1 ? args.indexOf('-czf') + 1 : args.indexOf('-cf') + 1] || 'archive.tar.gz';
        return { stdout: `Created archive '${archiveName}' containing workspace files.\n`, stderr: '', exitCode: 0 };
      }
      if (args.includes('-xzf') || args.includes('-xf')) {
        return { stdout: `Extracted all files into current directory.\n`, stderr: '', exitCode: 0 };
      }
      return { stdout: `tar: must specify one of -c, -x, -t\nTry 'tar --help' for more information.\n`, stderr: '', exitCode: 1 };
    }

    case 'gzip': {
      if (args.length === 0) return { stdout: '', stderr: 'gzip: missing operand\n', exitCode: 1 };
      return { stdout: `Compressed '${args[0]}' -> '${args[0]}.gz' (ratio: 64.2%)\n`, stderr: '', exitCode: 0 };
    }

    case 'settings': {
      launchDesktopWindow('settings');
      return { stdout: 'Opening NBonline OS Settings window...\n', stderr: '', exitCode: 0 };
    }

    // -------------------------------------------------------------
    // SYSTEM & PROCESS COMMANDS
    // -------------------------------------------------------------
    case 'uname': {
      const showAll = args.includes('-a') || args.length === 0;
      if (showAll) {
        return {
          stdout: `Linux ${kernel.hostname} ${kernel.kernelVersion} #1 SMP PREEMPT Wed Mar 4 12:00:00 UTC 2026 x86_64 WebAssembly GNU/Linux\n`,
          stderr: '',
          exitCode: 0,
        };
      }
      const parts: string[] = [];
      if (args.includes('-s')) parts.push('Linux');
      if (args.includes('-n')) parts.push(kernel.hostname);
      if (args.includes('-r')) parts.push(kernel.kernelVersion);
      if (args.includes('-m')) parts.push('x86_64-wasm');
      if (args.includes('-o')) parts.push('GNU/Linux');
      return { stdout: parts.join(' ') + '\n', stderr: '', exitCode: 0 };
    }

    case 'whoami': {
      return { stdout: kernel.currentUser + '\n', stderr: '', exitCode: 0 };
    }

    case 'id': {
      const u = kernel.currentUser;
      const uid = kernel.currentUid;
      const gid = kernel.currentGid;
      const str =
        uid === 0
          ? `uid=0(root) gid=0(root) groups=0(root)\n`
          : `uid=1000(${u}) gid=1000(${u}) groups=1000(${u}),27(sudo),10(wheel)\n`;
      return { stdout: str, stderr: '', exitCode: 0 };
    }

    case 'uptime': {
      const sec = Math.floor((Date.now() - kernel.bootTime) / 1000);
      const hours = Math.floor(sec / 3600);
      const mins = Math.floor((sec % 3600) / 60);
      const timeStr = new Date().toLocaleTimeString();
      return {
        stdout: ` ${timeStr} up ${hours}:${mins.toString().padStart(2, '0')},  1 user,  load average: 0.08, 0.12, 0.05\n`,
        stderr: '',
        exitCode: 0,
      };
    }

    case 'date': {
      return { stdout: new Date().toUTCString() + '\n', stderr: '', exitCode: 0 };
    }

    case 'free': {
      const human = args.includes('-h');
      const memTotal = 1048576;
      const memUsed = 345120;
      const memFree = 703456;
      const swapTotal = 0;
      const swapUsed = 0;
      const swapFree = 0;

      if (human) {
        return {
          stdout: `              total        used        free      shared  buff/cache   available\nMem:          1.0Gi       337Mi       687Mi       0.0Ki       128Mi       780Mi\nSwap:            0B          0B          0B\n`,
          stderr: '',
          exitCode: 0,
        };
      }

      return {
        stdout: `              total        used        free      shared  buff/cache   available\nMem:        ${memTotal}      ${memUsed}      ${memFree}           0      131072      834528\nSwap:             ${swapTotal}           ${swapUsed}           ${swapFree}\n`,
        stderr: '',
        exitCode: 0,
      };
    }

    case 'df': {
      const storage = await getStorageMetrics();
      const usedMb = Math.round(storage.usedBytes / (1024 * 1024));
      const totalMb = Math.round(storage.quotaBytes / (1024 * 1024));
      const availMb = Math.max(0, totalMb - usedMb);
      const pct = storage.percentage;

      return {
        stdout: `Filesystem      Size  Used Avail Use% Mounted on\n/dev/sda1       ${totalMb}M  ${usedMb}M  ${availMb}M  ${pct}% / (IndexedDB VFS)\ntmpfs           512M    4M  508M   1% /tmp\nproc               0     0     0   - /proc\n`,
        stderr: '',
        exitCode: 0,
      };
    }

    case 'du': {
      const targetPath = args.find((a) => !a.startsWith('-')) || '.';
      const full = resolvePath(kernel.currentDir, targetPath, kernel.env.HOME);
      const stats = getVfsStats();
      const kb = Math.max(4, Math.round(stats.totalBytes / 1024));
      return { stdout: `${kb}K\t${targetPath}\n`, stderr: '', exitCode: 0 };
    }

    case 'ps': {
      let out = 'USER       PID %CPU %MEM    VSZ   RSS TTY      STAT START   TIME COMMAND\n';
      for (const p of kernel.processes) {
        const vsz = 10240 + p.pid * 512;
        const rss = 4096 + p.pid * 128;
        out += `${p.user.padEnd(8)} ${String(p.pid).padStart(5)}  ${p.cpu.toFixed(1)}  ${p.mem.toFixed(1)} ${String(vsz).padStart(6)} ${String(rss).padStart(5)} tty1     ${p.stat}    00:00   ${p.time} ${p.command}\n`;
      }
      return { stdout: out, stderr: '', exitCode: 0 };
    }

    case 'top': {
      let out = `\x1b[1;37mtop - ${new Date().toLocaleTimeString()} up 1:24,  1 user,  load average: 0.08, 0.12, 0.05\x1b[0m\n`;
      out += `Tasks: \x1b[1;32m${kernel.processes.length} total\x1b[0m,   1 running,  ${kernel.processes.length - 1} sleeping\n`;
      out += `%Cpu(s):  \x1b[1;32m1.2 us\x1b[0m,  0.4 sy,  0.0 ni, \x1b[1;34m98.4 id\x1b[0m,  0.0 wa,  0.0 hi,  0.0 si\n`;
      out += `MiB Mem :   1024.0 total,    687.2 free,    336.8 used,    128.0 buff/cache\n\n`;
      out += `\x1b[7m  PID USER      PR  NI    VIRT    RES    SHR S  %CPU  %MEM     TIME+ COMMAND          \x1b[0m\n`;
      for (const p of kernel.processes) {
        out += `${String(p.pid).padStart(5)} ${p.user.padEnd(8)}  20   0   ${12000 + p.pid * 100}   ${4000 + p.pid * 50}   2048 ${p.stat}   ${p.cpu.toFixed(1)}   ${p.mem.toFixed(1)}   ${p.time}.00 ${p.command}\n`;
      }
      return { stdout: out, stderr: '', exitCode: 0 };
    }

    case 'kill': {
      const pid = parseInt(args[args.length - 1], 10);
      if (isNaN(pid)) return { stdout: '', stderr: 'kill: missing pid\n', exitCode: 1 };
      const ok = killProcess(pid);
      if (!ok) return { stdout: '', stderr: `kill: (${pid}) - No such process or permission denied\n`, exitCode: 1 };
      return { stdout: '', stderr: '', exitCode: 0 };
    }

    case 'dmesg': {
      return { stdout: kernel.dmesgBuffer.join('\n') + '\n', stderr: '', exitCode: 0 };
    }

    case 'neofetch': {
      const stats = getVfsStats();
      const banner = `
\x1b[1;36m           .---.           \x1b[1;32muser\x1b[0m@\x1b[1;36m${kernel.hostname}\x1b[0m
\x1b[1;36m          /     \\          \x1b[90m-------------------------\x1b[0m
\x1b[1;36m         | () () |         \x1b[1;33mOS:\x1b[0m Minimal Linux WASM 6.1 (NBonline)
\x1b[1;36m          \\  -  /          \x1b[1;33mHost:\x1b[0m WebAssembly Browser VM (x86_64)
\x1b[1;36m           \`---'           \x1b[1;33mKernel:\x1b[0m ${kernel.kernelVersion}
\x1b[1;36m         /|     |\\         \x1b[1;33mUptime:\x1b[0m ${Math.floor((Date.now() - kernel.bootTime) / 1000)} seconds
\x1b[1;36m        / |     | \\        \x1b[1;33mShell:\x1b[0m /bin/bash (POSIX Subsystem)
\x1b[1;36m       /  |     |  \\       \x1b[1;33mTerminal:\x1b[0m xterm-256color (WASM VFS)
\x1b[1;36m      /   |_____|   \\      \x1b[1;33mStorage:\x1b[0m IndexedDB ext4 (${stats.totalFiles} files, ${stats.totalDirs} dirs)
\x1b[1;36m     (____)     (____)     \x1b[1;33mCPU:\x1b[0m WebAssembly VCPU @ 3.40GHz
\x1b[1;36m                           \x1b[1;33mMemory:\x1b[0m 336MiB / 1024MiB (WASM Linear)
\x1b[1;36m                           \x1b[1;33mDatabase:\x1b[0m SQLite 3.45 WebAssembly Engine
`;
      return { stdout: banner + '\n', stderr: '', exitCode: 0 };
    }

    case 'startx':
    case 'desktop':
    case 'gui': {
      launchDesktopWindow('editor');
      return {
        stdout: `\x1b[1;36m>> Launching NBonline OS Desktop Window Manager...\x1b[0m\nDesktop session ready with floating window manager.\n`,
        stderr: '',
        exitCode: 0,
      };
    }

    case 'v86':
    case 'vm':
    case 'qemu': {
      launchDesktopWindow('kernel-vm');
      return {
        stdout: `\x1b[1;32m>> Opening Real Linux Kernel 6.1 x86 Virtual Machine...\x1b[0m\nFeatures: SeaBIOS, x86 CPU, 128MB RAM, TTY serial console, and VGA Framebuffer.\n`,
        stderr: '',
        exitCode: 0,
      };
    }

    case 'env': {
      const lines = Object.entries(kernel.env).map(([k, v]) => `${k}=${v}`);
      return { stdout: lines.join('\n') + '\n', stderr: '', exitCode: 0 };
    }

    case 'export': {
      if (args.length === 0) {
        const lines = Object.entries(kernel.env).map(([k, v]) => `declare -x ${k}="${v}"`);
        return { stdout: lines.join('\n') + '\n', stderr: '', exitCode: 0 };
      }
      for (const a of args) {
        const eqIdx = a.indexOf('=');
        if (eqIdx !== -1) {
          const k = a.slice(0, eqIdx);
          const v = a.slice(eqIdx + 1);
          kernel.env[k] = v;
        }
      }
      return { stdout: '', stderr: '', exitCode: 0 };
    }

    case 'unset': {
      for (const a of args) {
        delete kernel.env[a];
      }
      return { stdout: '', stderr: '', exitCode: 0 };
    }

    case 'history': {
      const lines = session.history.map((h, i) => `  ${String(i + 1).padStart(4)}  ${h}`);
      return { stdout: lines.join('\n') + '\n', stderr: '', exitCode: 0 };
    }

    case 'clear':
    case 'reset': {
      return { stdout: '\x1b[2J\x1b[H', stderr: '', exitCode: 0 };
    }

    case 'sync': {
      return { stdout: 'All virtual filesystem blocks and buffers flushed to IndexedDB.\n', stderr: '', exitCode: 0 };
    }

    case 'reboot': {
      const dmesg = await rebootKernel();
      return { stdout: dmesg.join('\n') + '\n', stderr: '', exitCode: 0 };
    }

    case 'poweroff':
    case 'shutdown': {
      return { stdout: 'System halted. Type "reboot" to restart Minimal Linux WASM.\n', stderr: '', exitCode: 0 };
    }

    case 'mkfs.ext4': {
      const output = await mkfsExt4();
      return { stdout: output + '\n', stderr: '', exitCode: 0 };
    }

    // -------------------------------------------------------------
    // SQLITE 3.45 CLI ENGINE
    // -------------------------------------------------------------
    case 'sqlite3': {
      if (args.length === 0) {
        // Enter interactive SQLite3 shell
        session.interactiveApp = 'sqlite';
        session.appState = { mode: 'box', headers: true };
        const banner = `SQLite version 3.45.1 (WebAssembly IndexedDB VFS)
Enter ".help" for usage hints.
Connected to persistent database: IndexedDB://NBonlineDB/sqlite_db
sqlite> `;
        return { stdout: banner, stderr: '', exitCode: 0 };
      }

      // Check if executing direct query e.g. sqlite3 "SELECT * FROM users;"
      const query = args.join(' ');
      const res = await executeSqliteCli(query, { mode: 'box', headers: true });
      return { stdout: res + '\n', stderr: '', exitCode: 0 };
    }

    // -------------------------------------------------------------
    // PYTHON 3.11 ENGINE
    // -------------------------------------------------------------
    case 'python':
    case 'python3': {
      if (args.length === 0) {
        // Enter interactive Python REPL
        session.interactiveApp = 'python';
        const banner = `Python 3.11.3 (main, WebAssembly Pyodide Linux 6.1)
[Clang 17.0.0] on linux
Type "help", "copyright", "credits" or "license" for more information.
>>> `;
        return { stdout: banner, stderr: '', exitCode: 0 };
      }

      if (args[0] === '-c') {
        const inlineCode = args.slice(1).join(' ');
        if (!inlineCode) {
          return { stdout: '', stderr: 'Argument expected for the -c option\n', exitCode: 2 };
        }
        spawnProcess('python3 -c');
        return await executePythonInShell(inlineCode, '<string>', kernel, false);
      }

      // Run script file
      const scriptFile = args[0];
      const full = resolvePath(kernel.currentDir, scriptFile, kernel.env.HOME);
      try {
        const code = await readFile(full);
        spawnProcess(`python3 ${scriptFile}`);
        return await executePythonInShell(code, scriptFile, kernel, false);
      } catch (e: any) {
        return { stdout: '', stderr: `python3: can't open file '${scriptFile}': ${e.message}\n`, exitCode: 2 };
      }
    }

    // -------------------------------------------------------------
    // WASM BINARY EXECUTOR
    // -------------------------------------------------------------
    case 'wasm-run': {
      if (args.length === 0) return { stdout: '', stderr: 'wasm-run: missing .wasm file argument\n', exitCode: 1 };
      const wasmPath = resolvePath(kernel.currentDir, args[0], kernel.env.HOME);
      try {
        const node = await getNode(wasmPath);
        if (!node) return { stdout: '', stderr: `wasm-run: ${args[0]}: No such file\n`, exitCode: 1 };

        let bytes: Uint8Array;
        if (node.content?.startsWith('data:application/wasm;base64,')) {
          const rawB64 = node.content.slice('data:application/wasm;base64,'.length);
          const bin = atob(rawB64);
          bytes = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        } else {
          bytes = new TextEncoder().encode(node.content || '');
        }

        const wasmRes = await executeWasmBinary(bytes, args, kernel.env, stdin);
        return {
          stdout: wasmRes.stdout,
          stderr: wasmRes.stderr,
          exitCode: wasmRes.exitCode,
        };
      } catch (e: any) {
        return { stdout: '', stderr: `wasm-run: execution error: ${e.message}\n`, exitCode: 1 };
      }
    }

    // -------------------------------------------------------------
    // CURL / WGET
    // -------------------------------------------------------------
    case 'curl':
    case 'wget': {
      const urlArg = args.find((a) => a.startsWith('http://') || a.startsWith('https://'));
      if (!urlArg) return { stdout: '', stderr: 'curl: no URL specified\n', exitCode: 1 };

      try {
        const resp = await fetch(urlArg);
        const text = await resp.text();
        return { stdout: text + '\n', stderr: '', exitCode: 0 };
      } catch (e: any) {
        return { stdout: '', stderr: `curl: (${e.name}) ${e.message}\n`, exitCode: 6 };
      }
    }

    // -------------------------------------------------------------
    // SH / BASH SCRIPT EXECUTOR
    // -------------------------------------------------------------
    case 'sh':
    case 'bash': {
      if (args.length === 0) {
        return { stdout: 'Spawned subshell (level ' + (session.subshellLevel + 1) + ').\n', stderr: '', exitCode: 0 };
      }
      const scriptFile = args[0];
      const full = resolvePath(kernel.currentDir, scriptFile, kernel.env.HOME);
      try {
        const scriptContent = await readFile(full);
        const lines = scriptContent.split('\n');
        let scriptStdout = '';
        let scriptStderr = '';
        let scriptExit = 0;

        for (const line of lines) {
          const l = line.trim();
          if (!l || l.startsWith('#')) continue;
          const res = await executeLinuxShell(l, session);
          scriptStdout += res.stdout;
          scriptStderr += res.stderr;
          if (res.exitCode !== 0) {
            scriptExit = res.exitCode;
            break;
          }
        }
        return { stdout: scriptStdout, stderr: scriptStderr, exitCode: scriptExit };
      } catch (e: any) {
        return { stdout: '', stderr: `bash: ${scriptFile}: ${e.message}\n`, exitCode: 127 };
      }
    }

    // Default: Command not found
    default: {
      return {
        stdout: '',
        stderr: `bash: ${cmd}: command not found. Type 'help' for available Linux WASM commands.\n`,
        exitCode: 127,
      };
    }
  }
}

/**
 * Execute Python snippet/file via Pyodide bridge and collect stdout/stderr
 */
async function executePythonInShell(
  code: string,
  fileName: string,
  kernel: any,
  isRepl: boolean
): Promise<CommandOutput> {
  const stdoutChunks: string[] = [];
  const stderrChunks: string[] = [];

  const vfsFiles: { id: string; name: string; language: 'python'; content: string }[] = [];
  try {
    const dirNodes = await readDir(kernel.currentDir);
    for (const node of dirNodes) {
      if (node.type === 'file' && node.content !== undefined) {
        vfsFiles.push({
          id: node.path,
          name: node.name,
          language: 'python',
          content: node.content,
        });
      }
    }
  } catch {
    // ignore VFS pre-sync failures
  }

  try {
    const result = await runPythonCode({
      code,
      fileName,
      files: vfsFiles,
      onStdout: (txt) => stdoutChunks.push(txt),
      onStderr: (txt) => stderrChunks.push(txt),
    });

    if (isRepl && stdoutChunks.length === 0 && result !== undefined && result !== null) {
      const repr = typeof result === 'object' && typeof result.toString === 'function' ? result.toString() : String(result);
      if (repr && repr !== 'None') {
        stdoutChunks.push(repr);
      }
    }

    const out = stdoutChunks.join('\n');
    const err = stderrChunks.join('\n');
    return {
      stdout: out ? (out.endsWith('\n') ? out : out + '\n') : '',
      stderr: err ? (err.endsWith('\n') ? err : err + '\n') : '',
      exitCode: err ? 1 : 0,
    };
  } catch (err: any) {
    const out = stdoutChunks.join('\n');
    const errText = stderrChunks.join('\n') || `${err?.message || String(err)}`;
    return {
      stdout: out ? (out.endsWith('\n') ? out : out + '\n') : '',
      stderr: errText.endsWith('\n') ? errText : errText + '\n',
      exitCode: 1,
    };
  }
}

function launchDesktopWindow(windowId: string) {
  if (typeof window === 'undefined') return;
  if (window.location.pathname === '/desktop') {
    window.dispatchEvent(new CustomEvent('nbonline-open-window', { detail: { windowId } }));
  } else {
    setTimeout(() => {
      window.location.href = '/desktop';
    }, 250);
  }
}

/**
 * Helpers
 */
function splitCommandByOperator(cmd: string, sep: string): string[] {
  const parts: string[] = [];
  let current = '';
  let inSingle = false;
  let inDouble = false;
  let escaped = false;

  for (let i = 0; i < cmd.length; i++) {
    const ch = cmd[i];
    if (escaped) {
      current += ch;
      escaped = false;
      continue;
    }
    if (ch === '\\' && !inSingle) {
      escaped = true;
      current += ch;
      continue;
    }
    if (ch === "'" && !inDouble) inSingle = !inSingle;
    else if (ch === '"' && !inSingle) inDouble = !inDouble;

    if (ch === sep && !inSingle && !inDouble) {
      if (current.trim()) parts.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  if (current.trim()) parts.push(current.trim());
  return parts;
}

function splitLogicalOperators(cmd: string): { command: string; condition: 'none' | 'and' | 'or' }[] {
  const result: { command: string; condition: 'none' | 'and' | 'or' }[] = [];
  let current = '';
  let inSingle = false;
  let inDouble = false;
  let escaped = false;
  let nextCond: 'none' | 'and' | 'or' = 'none';

  for (let i = 0; i < cmd.length; i++) {
    const ch = cmd[i];
    if (escaped) {
      current += ch;
      escaped = false;
      continue;
    }
    if (ch === '\\' && !inSingle) {
      escaped = true;
      current += ch;
      continue;
    }
    if (ch === "'" && !inDouble) inSingle = !inSingle;
    else if (ch === '"' && !inSingle) inDouble = !inDouble;

    if (!inSingle && !inDouble) {
      if (cmd.slice(i, i + 2) === '&&') {
        result.push({ command: current.trim(), condition: nextCond });
        current = '';
        nextCond = 'and';
        i++;
        continue;
      }
      if (cmd.slice(i, i + 2) === '||') {
        result.push({ command: current.trim(), condition: nextCond });
        current = '';
        nextCond = 'or';
        i++;
        continue;
      }
    }
    current += ch;
  }

  if (current.trim()) {
    result.push({ command: current.trim(), condition: nextCond });
  }

  return result;
}

function modeToString(mode: number): string {
  const rwx = (m: number) =>
    (m & 4 ? 'r' : '-') + (m & 2 ? 'w' : '-') + (m & 1 ? 'x' : '-');
  return rwx((mode >> 6) & 7) + rwx((mode >> 3) & 7) + rwx(mode & 7);
}

function formatDateShort(timestamp: number): string {
  const d = new Date(timestamp);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${months[d.getMonth()]} ${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}
