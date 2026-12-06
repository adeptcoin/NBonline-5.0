/* eslint-disable @typescript-eslint/no-explicit-any */
import { initVfs, formatVfs } from './linuxVfs';

export interface ProcessEntry {
  pid: number;
  ppid: number;
  user: string;
  cpu: number;
  mem: number;
  stat: 'S' | 'R' | 'Z' | 'D';
  time: string;
  command: string;
}

export interface KernelState {
  bootTime: number;
  uptimeSeconds: number;
  kernelVersion: string;
  hostname: string;
  currentUser: string;
  currentUid: number;
  currentGid: number;
  currentDir: string;
  env: Record<string, string>;
  dmesgBuffer: string[];
  processes: ProcessEntry[];
  nextPid: number;
  isBooted: boolean;
}

let kernelState: KernelState | null = null;

const DEFAULT_KERNEL_VERSION = '6.1.0-nbonline-wasm';
const DEFAULT_HOSTNAME = 'nbonline-wasm';

const INITIAL_PROCESSES: ProcessEntry[] = [
  { pid: 1, ppid: 0, user: 'root', cpu: 0.1, mem: 0.8, stat: 'S', time: '0:01', command: '/sbin/init' },
  { pid: 2, ppid: 0, user: 'root', cpu: 0.0, mem: 0.0, stat: 'S', time: '0:00', command: '[kthreadd]' },
  { pid: 3, ppid: 2, user: 'root', cpu: 0.0, mem: 0.0, stat: 'S', time: '0:00', command: '[rcu_gp]' },
  { pid: 9, ppid: 2, user: 'root', cpu: 0.0, mem: 0.0, stat: 'S', time: '0:00', command: '[kworker/0:0]' },
  { pid: 42, ppid: 1, user: 'root', cpu: 0.1, mem: 1.2, stat: 'S', time: '0:00', command: '/lib/systemd/systemd-journald' },
  { pid: 78, ppid: 1, user: 'root', cpu: 0.0, mem: 0.5, stat: 'S', time: '0:00', command: '/usr/sbin/cron' },
  { pid: 100, ppid: 1, user: 'user', cpu: 0.2, mem: 2.1, stat: 'S', time: '0:02', command: '/bin/bash' },
];

/**
 * Boot Linux kernel
 */
export async function bootLinuxKernel(forceReboot = false): Promise<KernelState> {
  if (kernelState && kernelState.isBooted && !forceReboot) {
    return kernelState;
  }

  const bootStart = Date.now();
  const dmesgLog: string[] = [
    '[    0.000000] Linux version 6.1.0-nbonline-wasm (wasm-linux@build-host) (clang 17.0.0, lld 17.0.0) #1 SMP PREEMPT Wed Mar 4 2026',
    '[    0.000000] Command line: BOOT_IMAGE=/boot/vmlinuz-6.1 root=UUID=indexeddb-vfs-001 ro quiet console=ttyS0',
    '[    0.000000] x86_64/WASM: CPU: WebAssembly Virtual Core (4 VCPUs @ 3.40GHz, SIMD128, Atomics enabled)',
    '[    0.002140] Memory: 524288K/1048576K available (WebAssembly Linear Memory 1024MB allocated)',
    '[    0.005420] Mount-cache hash table entries: 1024 (order: 0, 4096 bytes)',
    '[    0.008920] PCI: Probing virtual PCI devices...',
    '[    0.012040] vfs: Mounting root (indexeddb/ext4) on /',
    '[    0.018900] indexeddb-vfs: initialized IndexedDB backing store "NBonlineDB:linux_vfs" (inodes: OK, superblock: ext4-vfs)',
    '[    0.024500] systemd[1]: Detected architecture x86-64-wasm.',
    '[    0.029800] systemd[1]: Reached target Local File Systems.',
    '[    0.035400] systemd[1]: Started SQLite 3.45 WebAssembly Service.',
    '[    0.040100] systemd[1]: Started User Manager for UID 1000 (user).',
    '[    0.048900] systemd[1]: Started Pyodide WASM Runtime Bridge.',
    '[    0.051200] systemd[1]: Reached target Graphical Interface / Shell.',
    '[    0.052800] Welcome to Minimal Linux WASM (NBonline GNU/Linux 6.1)!',
  ];

  await initVfs();

  kernelState = {
    bootTime: bootStart,
    uptimeSeconds: 0,
    kernelVersion: DEFAULT_KERNEL_VERSION,
    hostname: DEFAULT_HOSTNAME,
    currentUser: 'user',
    currentUid: 1000,
    currentGid: 1000,
    currentDir: '/home/user',
    env: {
      PATH: '/bin:/usr/bin:/sbin',
      USER: 'user',
      HOME: '/home/user',
      SHELL: '/bin/bash',
      TERM: 'xterm-256color',
      COLORTERM: 'truecolor',
      LANG: 'en_US.UTF-8',
      PS1: 'user@nbonline-wasm:\\w$ ',
      HOSTNAME: DEFAULT_HOSTNAME,
      PWD: '/home/user',
      OLDPWD: '/home/user',
    },
    dmesgBuffer: dmesgLog,
    processes: [...INITIAL_PROCESSES],
    nextPid: 120,
    isBooted: true,
  };

  return kernelState;
}

/**
 * Get active kernel state
 */
export function getKernelState(): KernelState {
  if (!kernelState) {
    throw new Error('Linux Kernel is not booted yet.');
  }
  kernelState.uptimeSeconds = Math.floor((Date.now() - kernelState.bootTime) / 1000);
  return kernelState;
}

/**
 * Spawn a process in the process table
 */
export function spawnProcess(command: string, user = kernelState?.currentUser || 'user'): number {
  if (!kernelState) return 999;
  const pid = kernelState.nextPid++;
  kernelState.processes.push({
    pid,
    ppid: 100,
    user,
    cpu: Math.round(Math.random() * 5 * 10) / 10,
    mem: Math.round(Math.random() * 3 * 10) / 10 + 0.5,
    stat: 'R',
    time: '0:00',
    command,
  });
  return pid;
}

/**
 * Terminate a process
 */
export function killProcess(pid: number): boolean {
  if (!kernelState) return false;
  if (pid <= 1) return false; // Cannot kill PID 1
  const idx = kernelState.processes.findIndex((p) => p.pid === pid);
  if (idx !== -1) {
    kernelState.processes.splice(idx, 1);
    return true;
  }
  return false;
}

/**
 * Switch user (su / sudo)
 */
export function switchKernelUser(targetUser: 'root' | 'user'): void {
  if (!kernelState) return;
  kernelState.currentUser = targetUser;
  if (targetUser === 'root') {
    kernelState.currentUid = 0;
    kernelState.currentGid = 0;
    kernelState.env.USER = 'root';
    kernelState.env.HOME = '/root';
    kernelState.env.PS1 = 'root@nbonline-wasm:\\w# ';
  } else {
    kernelState.currentUid = 1000;
    kernelState.currentGid = 1000;
    kernelState.env.USER = 'user';
    kernelState.env.HOME = '/home/user';
    kernelState.env.PS1 = 'user@nbonline-wasm:\\w$ ';
  }
}

/**
 * Perform clean reboot
 */
export async function rebootKernel(): Promise<string[]> {
  if (kernelState) {
    kernelState.dmesgBuffer.push(`[   ${(Date.now() - kernelState.bootTime) / 1000}] reboot: Restarting system`);
  }
  const state = await bootLinuxKernel(true);
  return state.dmesgBuffer;
}

/**
 * Wipe and reformat the IndexedDB virtual drive (mkfs.ext4)
 */
export async function mkfsExt4(): Promise<string> {
  await formatVfs();
  if (kernelState) {
    kernelState.currentDir = '/home/user';
    kernelState.env.PWD = '/home/user';
    kernelState.dmesgBuffer.push(`[   ${(Date.now() - kernelState.bootTime) / 1000}] ext4: /dev/sda1 re-formatted with 4096-byte blocks on IndexedDB`);
  }
  return `mke2fs 1.47.0 (5-Feb-2023)
Creating filesystem with 262144 4k blocks and 65536 inodes
Filesystem UUID: 9f72b531-e4ac-4827-af7b-094ee76e96ff
Superblock backups stored on blocks: 
\t32768, 98304, 163840, 229376

Allocating group tables: done
Writing inode tables: done
Creating journal (8192 blocks): done
Writing superblocks and filesystem accounting information: done

IndexedDB Virtual Filesystem successfully formatted.`;
}
