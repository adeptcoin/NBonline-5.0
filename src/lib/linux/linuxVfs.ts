/* eslint-disable @typescript-eslint/no-explicit-any */
import { getDB } from '../db';

export interface VfsNode {
  path: string; // Absolute path, e.g. '/etc/os-release'
  parent: string; // Parent dir, e.g. '/etc'
  name: string; // File or dir name, e.g. 'os-release'
  type: 'file' | 'dir' | 'dev' | 'symlink';
  content?: string; // Text content or base64 representation
  mode: number; // Unix mode bits, e.g. 0o755 (dir/exec), 0o644 (file)
  uid: number; // User ID (0 = root, 1000 = user)
  gid: number; // Group ID (0 = root, 1000 = user)
  size: number;
  mtime: number;
  ctime: number;
}

const STORE_NAME = 'linux_vfs';

// In-memory cache for fast synchronous lookup during execution
const vfsMemoryCache = new Map<string, VfsNode>();
let isVfsInitialized = false;

/**
 * Standard default minimal Linux files and directories
 */
const DEFAULT_SYSTEM_NODES: Omit<VfsNode, 'mtime' | 'ctime'>[] = [
  // Root and mountpoints
  { path: '/', parent: '', name: '', type: 'dir', mode: 0o755, uid: 0, gid: 0, size: 4096 },
  { path: '/bin', parent: '/', name: 'bin', type: 'dir', mode: 0o755, uid: 0, gid: 0, size: 4096 },
  { path: '/sbin', parent: '/', name: 'sbin', type: 'dir', mode: 0o755, uid: 0, gid: 0, size: 4096 },
  { path: '/etc', parent: '/', name: 'etc', type: 'dir', mode: 0o755, uid: 0, gid: 0, size: 4096 },
  { path: '/proc', parent: '/', name: 'proc', type: 'dir', mode: 0o555, uid: 0, gid: 0, size: 0 },
  { path: '/dev', parent: '/', name: 'dev', type: 'dir', mode: 0o755, uid: 0, gid: 0, size: 4096 },
  { path: '/home', parent: '/', name: 'home', type: 'dir', mode: 0o755, uid: 0, gid: 0, size: 4096 },
  { path: '/home/user', parent: '/home', name: 'user', type: 'dir', mode: 0o755, uid: 1000, gid: 1000, size: 4096 },
  { path: '/root', parent: '/', name: 'root', type: 'dir', mode: 0o700, uid: 0, gid: 0, size: 4096 },
  { path: '/tmp', parent: '/', name: 'tmp', type: 'dir', mode: 0o1777, uid: 0, gid: 0, size: 4096 },
  { path: '/var', parent: '/', name: 'var', type: 'dir', mode: 0o755, uid: 0, gid: 0, size: 4096 },
  { path: '/var/log', parent: '/var', name: 'log', type: 'dir', mode: 0o755, uid: 0, gid: 0, size: 4096 },
  { path: '/var/run', parent: '/var', name: 'run', type: 'dir', mode: 0o755, uid: 0, gid: 0, size: 4096 },
  { path: '/usr', parent: '/', name: 'usr', type: 'dir', mode: 0o755, uid: 0, gid: 0, size: 4096 },
  { path: '/usr/bin', parent: '/usr', name: 'bin', type: 'dir', mode: 0o755, uid: 0, gid: 0, size: 4096 },
  { path: '/workspace', parent: '/', name: 'workspace', type: 'dir', mode: 0o777, uid: 1000, gid: 1000, size: 4096 },

  // System Configuration & Release Files
  {
    path: '/etc/os-release',
    parent: '/etc',
    name: 'os-release',
    type: 'file',
    mode: 0o644,
    uid: 0,
    gid: 0,
    size: 260,
    content: `NAME="Minimal Linux WASM"
VERSION="6.1.0-nbonline"
ID=nbonline-linux
ID_LIKE=debian
PRETTY_NAME="Minimal Linux WASM (NBonline GNU/Linux 6.1)"
VERSION_ID="6.1"
HOME_URL="https://nbonline.dev"
SUPPORT_URL="https://nbonline.dev/docs"
BUG_REPORT_URL="https://nbonline.dev/issues"
`,
  },
  {
    path: '/etc/hostname',
    parent: '/etc',
    name: 'hostname',
    type: 'file',
    mode: 0o644,
    uid: 0,
    gid: 0,
    size: 14,
    content: 'nbonline-wasm\n',
  },
  {
    path: '/etc/hosts',
    parent: '/etc',
    name: 'hosts',
    type: 'file',
    mode: 0o644,
    uid: 0,
    gid: 0,
    size: 58,
    content: '127.0.0.1\tlocalhost\n127.0.1.1\tnbonline-wasm.localdomain\tnbonline-wasm\n',
  },
  {
    path: '/etc/passwd',
    parent: '/etc',
    name: 'passwd',
    type: 'file',
    mode: 0o644,
    uid: 0,
    gid: 0,
    size: 180,
    content: `root:x:0:0:root:/root:/bin/bash
daemon:x:1:1:daemon:/usr/sbin:/usr/sbin/nologin
bin:x:2:2:bin:/bin:/usr/sbin/nologin
sys:x:3:3:sys:/dev:/usr/sbin/nologin
nobody:x:65534:65534:nobody:/nonexistent:/usr/sbin/nologin
user:x:1000:1000:NBonline User:/home/user:/bin/bash
`,
  },
  {
    path: '/etc/group',
    parent: '/etc',
    name: 'group',
    type: 'file',
    mode: 0o644,
    uid: 0,
    gid: 0,
    size: 110,
    content: `root:x:0:
daemon:x:1:
bin:x:2:
sys:x:3:
wheel:x:10:root,user
sudo:x:27:user
user:x:1000:
`,
  },
  {
    path: '/etc/fstab',
    parent: '/etc',
    name: 'fstab',
    type: 'file',
    mode: 0o644,
    uid: 0,
    gid: 0,
    size: 210,
    content: `# /etc/fstab: static file system information.
/dev/sda1       /               ext4    defaults,noatime,indexeddb 0 1
proc            /proc           proc    defaults                   0 0
tmpfs           /tmp            tmpfs   defaults                   0 0
`,
  },
  {
    path: '/etc/motd',
    parent: '/etc',
    name: 'motd',
    type: 'file',
    mode: 0o644,
    uid: 0,
    gid: 0,
    size: 220,
    content: `\x1b[1;36m========================================================================\x1b[0m
\x1b[1;32m  Minimal Linux WASM 6.1 (NBonline GNU/Linux)\x1b[0m
  * Storage: Persistent IndexedDB VFS on ext4 (/dev/sda1)
  * Kernel:  Linux 6.1.0-nbonline-wasm (WebAssembly Multi-Core)
  * Shell:   BusyBox / Bash Compatible POSIX Subsystem
\x1b[1;36m========================================================================\x1b[0m
Type \x1b[1;33m'help'\x1b[0m for commands or \x1b[1;35m'neofetch'\x1b[0m for system metrics.
`,
  },
  {
    path: '/etc/profile',
    parent: '/etc',
    name: 'profile',
    type: 'file',
    mode: 0o644,
    uid: 0,
    gid: 0,
    size: 140,
    content: `export PATH="/bin:/usr/bin:/sbin"
export SHELL="/bin/bash"
export TERM="xterm-256color"
export USER="user"
export HOME="/home/user"
`,
  },
  {
    path: '/home/user/.bashrc',
    parent: '/home/user',
    name: '.bashrc',
    type: 'file',
    mode: 0o644,
    uid: 1000,
    gid: 1000,
    size: 150,
    content: `alias ll='ls -la'
alias py='python3'
alias cls='clear'
alias vi='vim'
export PS1='user@nbonline-wasm:\${PWD}$ '
`,
  },
  {
    path: '/root/.bashrc',
    parent: '/root',
    name: '.bashrc',
    type: 'file',
    mode: 0o600,
    uid: 0,
    gid: 0,
    size: 90,
    content: `alias ll='ls -la'
alias py='python3'
export PS1='root@nbonline-wasm:\${PWD}# '
`,
  },

  // Devices in /dev
  { path: '/dev/null', parent: '/dev', name: 'null', type: 'dev', mode: 0o666, uid: 0, gid: 0, size: 0, content: '' },
  { path: '/dev/zero', parent: '/dev', name: 'zero', type: 'dev', mode: 0o666, uid: 0, gid: 0, size: 0, content: '' },
  { path: '/dev/urandom', parent: '/dev', name: 'urandom', type: 'dev', mode: 0o444, uid: 0, gid: 0, size: 0, content: '' },
  { path: '/dev/tty', parent: '/dev', name: 'tty', type: 'dev', mode: 0o666, uid: 0, gid: 0, size: 0, content: '' },
  { path: '/dev/sda1', parent: '/dev', name: 'sda1', type: 'dev', mode: 0o660, uid: 0, gid: 0, size: 1073741824, content: 'IndexedDB Virtual Ext4 Block Device' },

  // Binaries in /bin
  ...[
    'ls', 'cat', 'echo', 'mkdir', 'rm', 'cp', 'mv', 'touch', 'grep', 'head', 'tail',
    'wc', 'find', 'uname', 'pwd', 'whoami', 'id', 'date', 'uptime', 'free', 'df',
    'ps', 'kill', 'env', 'export', 'unset', 'chmod', 'chown', 'dmesg', 'clear',
    'history', 'tree', 'neofetch', 'base64', 'curl', 'wget', 'tar', 'sync', 'hexdump',
    'sh', 'bash', 'python', 'python3', 'sqlite3', 'nano', 'vim', 'vi', 'reboot', 'su', 'sudo', 'mkfs.ext4', 'top'
  ].map((cmd) => ({
    path: `/bin/${cmd}`,
    parent: '/bin',
    name: cmd,
    type: 'file' as const,
    mode: 0o755,
    uid: 0,
    gid: 0,
    size: 32768,
    content: `#!/bin/sh\n# Minimal Linux WASM Coreutil: ${cmd}\n`,
  })),

  // Sample workspace helper
  {
    path: '/workspace/welcome.py',
    parent: '/workspace',
    name: 'welcome.py',
    type: 'file',
    mode: 0o644,
    uid: 1000,
    gid: 1000,
    size: 260,
    content: `# Minimal Linux WASM Python demo
import sys
import sqlite3

print("Hello from Minimal Linux WASM!")
print(f"Python: {sys.version.split()[0]} on {sys.platform}")

conn = sqlite3.connect(":memory:")
cur = conn.cursor()
cur.execute("SELECT sqlite_version();")
print("SQLite Version:", cur.fetchone()[0])
`,
  },
];

/**
 * Normalize path: resolve relative references, double slashes, trailing slashes
 */
export function normalizePath(path: string): string {
  if (!path) return '/';
  const clean = path.replace(/\\/g, '/');
  const parts = clean.split('/').filter(Boolean);
  const resolved: string[] = [];

  for (const part of parts) {
    if (part === '.') continue;
    if (part === '..') {
      if (resolved.length > 0) resolved.pop();
    } else {
      resolved.push(part);
    }
  }

  return '/' + resolved.join('/');
}

/**
 * Resolve relative or absolute target path against current directory
 */
export function resolvePath(currentDir: string, targetPath: string, userHome = '/home/user'): string {
  let target = (targetPath || '').trim();
  if (target === '~' || target.startsWith('~/')) {
    target = userHome + target.slice(1);
  } else if (!target.startsWith('/')) {
    target = currentDir + '/' + target;
  }
  return normalizePath(target);
}

/**
 * Initialize VFS: loads from IndexedDB store 'linux_vfs' or seeds pristine rootfs
 */
export async function initVfs(): Promise<void> {
  if (isVfsInitialized && vfsMemoryCache.size > 0) return;

  try {
    const db = await getDB();
    if (!db.objectStoreNames.contains(STORE_NAME)) {
      seedMemoryCache();
      isVfsInitialized = true;
      return;
    }

    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const countReq = store.count();

    const count = await new Promise<number>((resolve) => {
      countReq.onsuccess = () => resolve(countReq.result);
      countReq.onerror = () => resolve(0);
    });

    if (count === 0) {
      // Seed default nodes into IndexedDB
      await formatVfs();
    } else {
      // Load all nodes from IndexedDB into memory cache
      const getAllReq = store.getAll();
      const nodes: VfsNode[] = await new Promise((resolve) => {
        getAllReq.onsuccess = () => resolve(getAllReq.result || []);
        getAllReq.onerror = () => resolve([]);
      });

      vfsMemoryCache.clear();
      for (const node of nodes) {
        vfsMemoryCache.set(node.path, node);
      }
    }

    isVfsInitialized = true;
  } catch (err) {
    console.warn('VFS IndexedDB init error, using memory fallback:', err);
    seedMemoryCache();
    isVfsInitialized = true;
  }
}

/**
 * Seed memory cache with default Linux tree
 */
function seedMemoryCache() {
  const now = Date.now();
  vfsMemoryCache.clear();
  for (const item of DEFAULT_SYSTEM_NODES) {
    vfsMemoryCache.set(item.path, {
      ...item,
      mtime: now,
      ctime: now,
    });
  }
}

/**
 * Format / Reset VFS (mkfs.ext4 wipe and reseed in IndexedDB)
 */
export async function formatVfs(): Promise<void> {
  seedMemoryCache();
  try {
    const db = await getDB();
    if (!db.objectStoreNames.contains(STORE_NAME)) return;

    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.clear();

    for (const node of vfsMemoryCache.values()) {
      store.put(node);
    }

    await new Promise<void>((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch (err) {
    console.warn('VFS format IndexedDB write error:', err);
  }
}

/**
 * Persist a node into IndexedDB
 */
async function persistNode(node: VfsNode): Promise<void> {
  vfsMemoryCache.set(node.path, node);
  try {
    const db = await getDB();
    if (!db.objectStoreNames.contains(STORE_NAME)) return;
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(node);
  } catch (err) {
    console.warn(`VFS persist failed for ${node.path}:`, err);
  }
}

/**
 * Delete a node from IndexedDB
 */
async function removeNodeFromStorage(path: string): Promise<void> {
  vfsMemoryCache.delete(path);
  try {
    const db = await getDB();
    if (!db.objectStoreNames.contains(STORE_NAME)) return;
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(path);
  } catch (err) {
    console.warn(`VFS delete failed for ${path}:`, err);
  }
}

/**
 * Lookup node by path (handles dynamic /proc files)
 */
export async function getNode(path: string, kernelState?: { bootTime: number }): Promise<VfsNode | null> {
  const norm = normalizePath(path);

  // Dynamic /proc filesystem emulation
  if (norm.startsWith('/proc/')) {
    const sub = norm.slice(6);
    const now = Date.now();
    const bootTime = kernelState?.bootTime || now - 60000;
    const uptimeSec = Math.floor((now - bootTime) / 1000);

    if (sub === 'version') {
      return {
        path: norm,
        parent: '/proc',
        name: 'version',
        type: 'file',
        mode: 0o444,
        uid: 0,
        gid: 0,
        size: 110,
        mtime: now,
        ctime: now,
        content: 'Linux version 6.1.0-nbonline-wasm (wasm-build@nbonline) (clang 17.0.0, lld 17.0.0) #1 SMP PREEMPT Wed Mar 4 2026\n',
      };
    }
    if (sub === 'cpuinfo') {
      return {
        path: norm,
        parent: '/proc',
        name: 'cpuinfo',
        type: 'file',
        mode: 0o444,
        uid: 0,
        gid: 0,
        size: 340,
        mtime: now,
        ctime: now,
        content: `processor\t: 0
vendor_id\t: WebAssembly VCPU
model name\t: WASM Virtual Engine (Multi-Core WebWorker)
cpu MHz\t\t: 3400.000
cache size\t: 16384 KB
flags\t\t: fpu vme de pse tsc msr pae mce cx8 apic sep mtrr pge mca cmov pat pse36 clflush mmx fxsr sse sse2 ht syscall nx lm wasm_simd wasm_threads
`,
      };
    }
    if (sub === 'meminfo') {
      return {
        path: norm,
        parent: '/proc',
        name: 'meminfo',
        type: 'file',
        mode: 0o444,
        uid: 0,
        gid: 0,
        size: 280,
        mtime: now,
        ctime: now,
        content: `MemTotal:        1048576 kB
MemFree:          682410 kB
MemAvailable:     824500 kB
Buffers:           32140 kB
Cached:           189200 kB
SwapTotal:             0 kB
SwapFree:              0 kB
`,
      };
    }
    if (sub === 'uptime') {
      return {
        path: norm,
        parent: '/proc',
        name: 'uptime',
        type: 'file',
        mode: 0o444,
        uid: 0,
        gid: 0,
        size: 20,
        mtime: now,
        ctime: now,
        content: `${uptimeSec}.42 ${uptimeSec * 2}.18\n`,
      };
    }
    if (sub === 'mounts') {
      return {
        path: norm,
        parent: '/proc',
        name: 'mounts',
        type: 'file',
        mode: 0o444,
        uid: 0,
        gid: 0,
        size: 150,
        mtime: now,
        ctime: now,
        content: `/dev/sda1 / ext4 rw,relatime,indexeddb 0 0\nproc /proc proc rw,relatime 0 0\ntmpfs /tmp tmpfs rw,nosuid,nodev 0 0\n`,
      };
    }
    if (sub === 'cmdline') {
      return {
        path: norm,
        parent: '/proc',
        name: 'cmdline',
        type: 'file',
        mode: 0o444,
        uid: 0,
        gid: 0,
        size: 80,
        mtime: now,
        ctime: now,
        content: 'BOOT_IMAGE=/boot/vmlinuz-6.1 root=UUID=indexeddb-vfs ro quiet console=ttyS0\n',
      };
    }
    if (sub === 'loadavg') {
      return {
        path: norm,
        parent: '/proc',
        name: 'loadavg',
        type: 'file',
        mode: 0o444,
        uid: 0,
        gid: 0,
        size: 30,
        mtime: now,
        ctime: now,
        content: '0.08 0.12 0.05 1/142 8192\n',
      };
    }
  }

  // Look in memory cache
  const cached = vfsMemoryCache.get(norm);
  if (cached) return cached;

  return null;
}

/**
 * Read text content from a file
 */
export async function readFile(path: string): Promise<string> {
  const node = await getNode(path);
  if (!node) {
    throw new Error(`cat: ${path}: No such file or directory`);
  }
  if (node.type === 'dir') {
    throw new Error(`cat: ${path}: Is a directory`);
  }
  return node.content ?? '';
}

/**
 * Write or create a file in the VFS
 */
export async function writeFile(
  path: string,
  content: string,
  options?: { mode?: number; uid?: number; gid?: number }
): Promise<VfsNode> {
  const norm = normalizePath(path);
  if (norm === '/') throw new Error('Cannot write to root directory directly');

  const parentPath = normalizePath(norm.slice(0, norm.lastIndexOf('/')) || '/');
  const fileName = norm.slice(norm.lastIndexOf('/') + 1);

  // Ensure parent directory exists
  const parentNode = await getNode(parentPath);
  if (!parentNode) {
    await mkdir(parentPath, 0o755, true);
  }

  const existing = await getNode(norm);
  const now = Date.now();

  const node: VfsNode = {
    path: norm,
    parent: parentPath,
    name: fileName,
    type: 'file',
    content,
    mode: options?.mode ?? existing?.mode ?? 0o644,
    uid: options?.uid ?? existing?.uid ?? 1000,
    gid: options?.gid ?? existing?.gid ?? 1000,
    size: new Blob([content]).size,
    mtime: now,
    ctime: existing ? existing.ctime : now,
  };

  await persistNode(node);
  return node;
}

/**
 * Append content to a file
 */
export async function appendFile(path: string, contentToAppend: string): Promise<VfsNode> {
  const existing = await getNode(path);
  const prevContent = existing?.content ?? '';
  return writeFile(path, prevContent + contentToAppend);
}

/**
 * Create a directory (with optional recursive -p flag)
 */
export async function mkdir(path: string, mode = 0o755, recursive = false): Promise<void> {
  const norm = normalizePath(path);
  if (norm === '/') return;

  const parts = norm.split('/').filter(Boolean);
  let current = '';

  for (let i = 0; i < parts.length; i++) {
    current += '/' + parts[i];
    const parent = i === 0 ? '/' : current.slice(0, current.lastIndexOf('/'));
    const name = parts[i];
    const existing = await getNode(current);

    if (existing) {
      if (existing.type !== 'dir' && (i < parts.length - 1 || !recursive)) {
        throw new Error(`mkdir: cannot create directory '${norm}': File exists`);
      }
      continue;
    }

    if (!recursive && i < parts.length - 1) {
      throw new Error(`mkdir: cannot create directory '${norm}': No such file or directory`);
    }

    const now = Date.now();
    const dirNode: VfsNode = {
      path: current,
      parent,
      name,
      type: 'dir',
      mode,
      uid: 1000,
      gid: 1000,
      size: 4096,
      mtime: now,
      ctime: now,
    };
    await persistNode(dirNode);
  }
}

/**
 * List contents of directory
 */
export async function readDir(path: string): Promise<VfsNode[]> {
  const norm = normalizePath(path);
  const dirNode = await getNode(norm);
  if (!dirNode) {
    throw new Error(`ls: cannot access '${path}': No such file or directory`);
  }
  if (dirNode.type !== 'dir') {
    throw new Error(`ls: cannot access '${path}': Not a directory`);
  }

  // Handle dynamic /proc directory listing
  if (norm === '/proc') {
    const procEntries = ['version', 'cpuinfo', 'meminfo', 'uptime', 'mounts', 'cmdline', 'loadavg'];
    return procEntries.map((name) => ({
      path: `/proc/${name}`,
      parent: '/proc',
      name,
      type: 'file',
      mode: 0o444,
      uid: 0,
      gid: 0,
      size: 100,
      mtime: Date.now(),
      ctime: Date.now(),
    }));
  }

  const results: VfsNode[] = [];
  for (const node of vfsMemoryCache.values()) {
    if (node.parent === norm && node.path !== norm) {
      results.push(node);
    }
  }

  // Sort directories first, then alphabetical
  return results.sort((a, b) => {
    if (a.type === 'dir' && b.type !== 'dir') return -1;
    if (a.type !== 'dir' && b.type === 'dir') return 1;
    return a.name.localeCompare(b.name);
  });
}

/**
 * Remove a file
 */
export async function unlink(path: string): Promise<void> {
  const norm = normalizePath(path);
  const node = await getNode(norm);
  if (!node) {
    throw new Error(`rm: cannot remove '${path}': No such file or directory`);
  }
  if (node.type === 'dir') {
    throw new Error(`rm: cannot remove '${path}': Is a directory`);
  }
  await removeNodeFromStorage(norm);
}

/**
 * Remove directory (supports recursive)
 */
export async function rmdir(path: string, recursive = false): Promise<void> {
  const norm = normalizePath(path);
  if (norm === '/') throw new Error('rm: cannot remove root directory /');

  const node = await getNode(norm);
  if (!node) throw new Error(`rm: cannot remove '${path}': No such file or directory`);
  if (node.type !== 'dir') throw new Error(`rmdir: failed to remove '${path}': Not a directory`);

  const children = await readDir(norm);
  if (children.length > 0) {
    if (!recursive) {
      throw new Error(`rmdir: failed to remove '${path}': Directory not empty`);
    }
    for (const child of children) {
      if (child.type === 'dir') {
        await rmdir(child.path, true);
      } else {
        await unlink(child.path);
      }
    }
  }

  await removeNodeFromStorage(norm);
}

/**
 * Copy file or directory
 */
export async function copyNode(srcPath: string, destPath: string, recursive = false): Promise<void> {
  const src = await getNode(srcPath);
  if (!src) throw new Error(`cp: cannot stat '${srcPath}': No such file or directory`);

  let dest = normalizePath(destPath);
  const destNode = await getNode(dest);
  if (destNode && destNode.type === 'dir') {
    dest = normalizePath(dest + '/' + src.name);
  }

  if (src.type === 'dir') {
    if (!recursive) {
      throw new Error(`cp: -r not specified; omitting directory '${srcPath}'`);
    }
    await mkdir(dest, src.mode, true);
    const children = await readDir(src.path);
    for (const child of children) {
      await copyNode(child.path, dest + '/' + child.name, true);
    }
  } else {
    await writeFile(dest, src.content ?? '', { mode: src.mode, uid: src.uid, gid: src.gid });
  }
}

/**
 * Move or rename file or directory
 */
export async function moveNode(srcPath: string, destPath: string): Promise<void> {
  await copyNode(srcPath, destPath, true);
  const src = await getNode(srcPath);
  if (src?.type === 'dir') {
    await rmdir(srcPath, true);
  } else {
    await unlink(srcPath);
  }
}

/**
 * Change mode (chmod)
 */
export async function chmodNode(path: string, mode: number): Promise<void> {
  const node = await getNode(path);
  if (!node) throw new Error(`chmod: cannot access '${path}': No such file or directory`);
  node.mode = mode;
  node.mtime = Date.now();
  await persistNode(node);
}

/**
 * Change owner/group (chown)
 */
export async function chownNode(path: string, uid: number, gid: number): Promise<void> {
  const node = await getNode(path);
  if (!node) throw new Error(`chown: cannot access '${path}': No such file or directory`);
  node.uid = uid;
  node.gid = gid;
  node.mtime = Date.now();
  await persistNode(node);
}

/**
 * Get all files count and total storage size
 */
export function getVfsStats(): { totalFiles: number; totalDirs: number; totalBytes: number } {
  let totalFiles = 0;
  let totalDirs = 0;
  let totalBytes = 0;

  for (const node of vfsMemoryCache.values()) {
    if (node.type === 'dir') {
      totalDirs++;
    } else {
      totalFiles++;
      totalBytes += node.size || 0;
    }
  }

  return { totalFiles, totalDirs, totalBytes };
}

/**
 * Reset VFS store in IndexedDB and restore default system files
 */
export const initLinuxVfs = initVfs;

export async function clearVfsStorage(): Promise<void> {
  const db = await getDB();
  const tx = db.transaction([STORE_NAME], 'readwrite');
  const store = tx.objectStore(STORE_NAME);
  await new Promise<void>((resolve, reject) => {
    const req = store.clear();
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
  vfsMemoryCache.clear();
  isVfsInitialized = false;
  await initVfs();
}

/**
 * Export all VFS nodes to a JSON backup object
 */
export async function exportVfsBackup(): Promise<{ version: string; timestamp: number; nodes: VfsNode[] }> {
  await initVfs();
  const nodes = Array.from(vfsMemoryCache.values());
  return {
    version: '1.0',
    timestamp: Date.now(),
    nodes,
  };
}

/**
 * Import VFS nodes from a JSON backup object
 */
export async function importVfsBackup(backup: { nodes: VfsNode[] }): Promise<void> {
  if (!backup || !Array.isArray(backup.nodes)) {
    throw new Error('Invalid backup data format');
  }
  const db = await getDB();
  const tx = db.transaction([STORE_NAME], 'readwrite');
  const store = tx.objectStore(STORE_NAME);

  for (const node of backup.nodes) {
    if (node.path) {
      vfsMemoryCache.set(node.path, node);
      store.put(node);
    }
  }

  await new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}
