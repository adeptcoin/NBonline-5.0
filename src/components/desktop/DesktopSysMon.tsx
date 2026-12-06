/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useEffect } from 'react';
import { Cpu, HardDrive, Activity, Terminal, Shield, Play, Trash2, Search, RefreshCw } from 'lucide-react';
import { getKernelState, spawnProcess, killProcess, ProcessEntry } from '../../lib/linux/linuxKernel';

export const DesktopSysMon: React.FC = () => {
  const [processes, setProcesses] = useState<ProcessEntry[]>([]);
  const [cpuHistory, setCpuHistory] = useState<number[]>([12, 18, 14, 25, 20, 32, 19, 22, 15, 28]);
  const [filterQuery, setFilterQuery] = useState('');
  const [uptimeSec, setUptimeSec] = useState(0);

  const refreshProcesses = () => {
    try {
      const state = getKernelState();
      setProcesses([...state.processes]);
      setUptimeSec(state.uptimeSeconds);
    } catch {
      // Fallback
      setProcesses([
        { pid: 1, ppid: 0, user: 'root', cpu: 0.2, mem: 1.2, stat: 'S', time: '0:02', command: '/sbin/init' },
        { pid: 2, ppid: 0, user: 'root', cpu: 0.0, mem: 0.0, stat: 'S', time: '0:00', command: '[kthreadd]' },
        { pid: 42, ppid: 1, user: 'root', cpu: 0.1, mem: 0.8, stat: 'S', time: '0:00', command: '/usr/lib/systemd-journald' },
        { pid: 88, ppid: 1, user: 'user', cpu: 0.5, mem: 3.4, stat: 'S', time: '0:04', command: 'monaco-editor-host' },
        { pid: 95, ppid: 1, user: 'user', cpu: 1.1, mem: 4.8, stat: 'R', time: '0:06', command: 'sqlite3-wasm-engine' },
        { pid: 102, ppid: 1, user: 'user', cpu: 0.2, mem: 2.1, stat: 'S', time: '0:01', command: '/bin/bash' },
      ]);
    }
  };

  useEffect(() => {
    refreshProcesses();
    const interval = setInterval(() => {
      refreshProcesses();
      setCpuHistory((prev) => {
        const nextVal = Math.min(100, Math.max(4, Math.round(18 + Math.random() * 25)));
        return [...prev.slice(1), nextVal];
      });
    }, 1500);

    return () => clearInterval(interval);
  }, []);

  const handleKill = (pid: number) => {
    killProcess(pid);
    refreshProcesses();
  };

  const handleSpawn = () => {
    const apps = ['python3 script.py', 'sqlite3 data.db', 'grep -r "test"', 'node server.js'];
    const chosen = apps[Math.floor(Math.random() * apps.length)];
    spawnProcess(chosen, 'user');
    refreshProcesses();
  };

  const currentCpu = cpuHistory[cpuHistory.length - 1] || 15;
  const filteredProcs = processes.filter(
    (p) =>
      p.command.toLowerCase().includes(filterQuery.toLowerCase()) ||
      p.user.toLowerCase().includes(filterQuery.toLowerCase()) ||
      p.pid.toString().includes(filterQuery)
  );

  return (
    <div className="flex flex-col h-full w-full bg-[#090d16] text-[#cbd5e1] font-sans text-xs select-none overflow-hidden">
      {/* Top Hardware Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 p-3 border-b border-zinc-800 bg-[#0d1322]">
        {/* CPU Card */}
        <div className="p-2.5 rounded-lg bg-[#141b2e] border border-cyan-500/20 flex flex-col justify-between">
          <div className="flex items-center justify-between text-zinc-400 mb-1">
            <span className="flex items-center gap-1.5 font-semibold text-cyan-300">
              <Cpu className="w-3.5 h-3.5" /> CPU Load
            </span>
            <span className="font-mono text-cyan-400 font-bold">{currentCpu}%</span>
          </div>
          {/* Mini SVG Sparkline */}
          <div className="h-8 w-full flex items-end gap-1">
            {cpuHistory.map((val, idx) => (
              <div
                key={idx}
                className="flex-1 bg-cyan-500/30 hover:bg-cyan-400 rounded-t transition-all"
                style={{ height: `${Math.max(10, val)}%` }}
                title={`${val}%`}
              />
            ))}
          </div>
          <div className="text-[10px] text-zinc-500 mt-1 flex justify-between">
            <span>4 Virtual Cores</span>
            <span>3.40 GHz (SIMD128)</span>
          </div>
        </div>

        {/* Memory Card */}
        <div className="p-2.5 rounded-lg bg-[#141b2e] border border-purple-500/20 flex flex-col justify-between">
          <div className="flex items-center justify-between text-zinc-400 mb-1">
            <span className="flex items-center gap-1.5 font-semibold text-purple-300">
              <Activity className="w-3.5 h-3.5" /> Memory Allocation
            </span>
            <span className="font-mono text-purple-400 font-bold">42 MB / 128 MB</span>
          </div>
          <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden my-auto">
            <div className="h-full bg-gradient-to-r from-purple-500 to-indigo-500 rounded-full w-[33%]" />
          </div>
          <div className="text-[10px] text-zinc-500 flex justify-between mt-1">
            <span>Ext4 VFS: 8.4 MB</span>
            <span>Heap: 33.6 MB</span>
          </div>
        </div>

        {/* Disk & Storage Card */}
        <div className="p-2.5 rounded-lg bg-[#141b2e] border border-emerald-500/20 flex flex-col justify-between">
          <div className="flex items-center justify-between text-zinc-400 mb-1">
            <span className="flex items-center gap-1.5 font-semibold text-emerald-300">
              <HardDrive className="w-3.5 h-3.5" /> IndexedDB Ext4
            </span>
            <span className="font-mono text-emerald-400 font-bold">Mounted</span>
          </div>
          <div className="flex items-center gap-2 text-[11px] text-zinc-300 my-auto">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Store: NBonlineDB:linux_vfs</span>
          </div>
          <div className="text-[10px] text-zinc-500 flex justify-between mt-1">
            <span>Read/Write Cache: OK</span>
            <span>Async WAL</span>
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex items-center justify-between px-3 py-2 bg-[#0b101b] border-b border-zinc-800 gap-2">
        <div className="flex items-center gap-2 flex-1 max-w-sm">
          <div className="relative w-full">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-2 text-zinc-500" />
            <input
              type="text"
              value={filterQuery}
              onChange={(e) => setFilterQuery(e.target.value)}
              placeholder="Search PID, User, Command..."
              className="w-full bg-[#161c2d] border border-zinc-700/60 rounded px-2 pl-8 py-1 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-cyan-500"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleSpawn}
            className="px-2.5 py-1 rounded bg-cyan-600/20 hover:bg-cyan-600/30 border border-cyan-500/40 text-cyan-300 flex items-center gap-1 text-[11px] cursor-pointer transition-colors"
          >
            <Play className="w-3 h-3" />
            <span>Spawn Process</span>
          </button>
          <button
            onClick={refreshProcesses}
            className="p-1.5 rounded hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer"
            title="Refresh"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Process Table */}
      <div className="flex-1 min-h-0 overflow-y-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead className="sticky top-0 bg-[#101625] text-zinc-400 border-b border-zinc-800 text-[11px] font-semibold">
            <tr>
              <th className="py-2 px-3">PID</th>
              <th className="py-2 px-3">USER</th>
              <th className="py-2 px-3">STAT</th>
              <th className="py-2 px-3">%CPU</th>
              <th className="py-2 px-3">%MEM</th>
              <th className="py-2 px-3">TIME</th>
              <th className="py-2 px-3">COMMAND</th>
              <th className="py-2 px-3 text-right">ACTION</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/40 font-mono text-[11px]">
            {filteredProcs.map((p) => (
              <tr key={p.pid} className="hover:bg-zinc-800/30 transition-colors">
                <td className="py-1.5 px-3 text-cyan-400">{p.pid}</td>
                <td className="py-1.5 px-3 text-zinc-300">{p.user}</td>
                <td className="py-1.5 px-3">
                  <span
                    className={`px-1 rounded text-[10px] ${
                      p.stat === 'R'
                        ? 'bg-emerald-950 text-emerald-400'
                        : 'bg-zinc-800 text-zinc-400'
                    }`}
                  >
                    {p.stat}
                  </span>
                </td>
                <td className="py-1.5 px-3 text-zinc-200">{p.cpu}%</td>
                <td className="py-1.5 px-3 text-zinc-400">{p.mem}%</td>
                <td className="py-1.5 px-3 text-zinc-500">{p.time}</td>
                <td className="py-1.5 px-3 text-zinc-200 truncate max-w-xs">{p.command}</td>
                <td className="py-1.5 px-3 text-right">
                  {p.pid > 1 && (
                    <button
                      onClick={() => handleKill(p.pid)}
                      className="px-2 py-0.5 rounded bg-rose-950/40 hover:bg-rose-900/60 border border-rose-800/50 text-rose-400 text-[10px] cursor-pointer transition-colors"
                      title="Kill Process (SIGTERM)"
                    >
                      Kill
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Footer Info */}
      <div className="flex items-center justify-between px-3 py-1.5 bg-[#0b101b] border-t border-zinc-800 text-[10px] text-zinc-500">
        <div>
          <span>Kernel: </span>
          <span className="text-zinc-300 font-mono">Linux 6.1.0-nbonline-wasm</span>
        </div>
        <div>
          <span>Total Processes: </span>
          <span className="text-zinc-300 font-mono">{processes.length}</span>
        </div>
      </div>
    </div>
  );
};
