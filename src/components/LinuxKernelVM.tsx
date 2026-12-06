/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useEffect, useRef } from 'react';
import {
  Play,
  Square,
  RotateCcw,
  Pause,
  Cpu,
  HardDrive,
  Activity,
  Terminal as TerminalIcon,
  Monitor,
  Camera,
  Layers,
  Trash2,
} from 'lucide-react';
import {
  RealLinuxKernelVM,
  VmTelemetry,
  CpuRegisters,
  VmSnapshot,
} from '../lib/linux/realLinuxKernelVM';
import { AnsiRenderer } from '../lib/ansiParser';
import {
  playKernelBootSound,
  playKeyClick,
  getAudioConfig,
  subscribeAudioConfig,
} from '../lib/soundSynthesizer';

export const LinuxKernelVM: React.FC = () => {
  const [vm] = useState<RealLinuxKernelVM>(() => new RealLinuxKernelVM({ autostart: true }));
  const [vmStatus, setVmStatus] = useState<'stopped' | 'booting' | 'running' | 'paused' | 'crashed'>('stopped');
  const [activeTab, setActiveTab] = useState<'serial' | 'vga' | 'hardware' | 'dmesg'>('serial');
  const [serialOutput, setSerialOutput] = useState<string>('');
  const [telemetry, setTelemetry] = useState<VmTelemetry>(vm.getTelemetry());
  const [registers, setRegisters] = useState<CpuRegisters>(vm.getRegisters());
  const [audioConfig, setAudioConfigState] = useState(() => getAudioConfig());
  const [vgaPhosphor, setVgaPhosphor] = useState<'amber' | 'green' | 'white'>('green');
  const [snapshots, setSnapshots] = useState<VmSnapshot[]>(() => {
    try {
      const stored = localStorage.getItem('nbonline_vm_snapshots');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const terminalEndRef = useRef<HTMLDivElement>(null);
  const terminalInputRef = useRef<HTMLInputElement>(null);
  const vgaCanvasRef = useRef<HTMLCanvasElement>(null);

  // Initialize VM listeners and boot
  useEffect(() => {
    vm.setListeners({
      onSerialOutput: (chunk) => {
        setSerialOutput((prev) => {
          const next = prev + chunk;
          // Keep maximum 60,000 characters to prevent memory leaks
          return next.length > 60000 ? next.slice(-40000) : next;
        });
      },
      onStateChange: (state) => {
        setVmStatus(state);
      },
      onTelemetry: (t) => {
        setTelemetry(t);
        setRegisters(vm.getRegisters());
      },
    });

    const unsubAudio = subscribeAudioConfig((cfg) => {
      setAudioConfigState(cfg);
    });

    // Auto-boot VM
    const timer = setTimeout(() => {
      playKernelBootSound();
      vm.boot();
    }, 150);

    return () => {
      unsubAudio();
      clearTimeout(timer);
      vm.stop();
    };
  }, [vm]);

  // Autoscroll terminal
  useEffect(() => {
    if (activeTab === 'serial') {
      terminalEndRef.current?.scrollIntoView({ behavior: 'auto' });
    }
  }, [serialOutput, activeTab]);

  // Render VGA CRT Screen when in VGA mode
  useEffect(() => {
    if (activeTab !== 'vga' || !vgaCanvasRef.current) return;
    const canvas = vgaCanvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;

    const render = () => {
      const w = canvas.width;
      const h = canvas.height;

      // Dark background
      ctx.fillStyle = '#05080f';
      ctx.fillRect(0, 0, w, h);

      // CRT scanlines
      ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
      for (let y = 0; y < h; y += 3) {
        ctx.fillRect(0, y, w, 1);
      }

      // Phosphor tint
      const color =
        vgaPhosphor === 'green'
          ? '#22c55e'
          : vgaPhosphor === 'amber'
          ? '#f59e0b'
          : '#e2e8f0';

      ctx.fillStyle = color;
      ctx.font = '12px "Courier New", Courier, monospace';

      // Split last 24 lines of output
      const lines = serialOutput
        .replace(/\x1b\[[0-9;]*[a-zA-Z]/g, '')
        .split('\n')
        .slice(-24);

      lines.forEach((line, i) => {
        ctx.fillText(line.slice(0, 78), 16, 24 + i * 16);
      });

      // Blinking block cursor
      if (Math.floor(Date.now() / 400) % 2 === 0) {
        const lastLine = lines[lines.length - 1] || '';
        const cx = 16 + lastLine.length * 7.2;
        const cy = 12 + (lines.length - 1) * 16;
        ctx.fillRect(cx, cy, 8, 14);
      }

      animId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animId);
  }, [activeTab, serialOutput, vgaPhosphor]);

  const handleTerminalClick = () => {
    terminalInputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    playKeyClick(audioConfig.switchType);

    if (e.key === 'Enter') {
      vm.sendInput('\r');
    } else if (e.key === 'Backspace') {
      vm.sendInput('\b');
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      vm.sendInput('\x1b[A');
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      vm.sendInput('\x1b[B');
    } else if (e.key === 'Tab') {
      e.preventDefault();
      vm.sendInput('\t');
    } else if (e.ctrlKey && e.key.toLowerCase() === 'c') {
      e.preventDefault();
      vm.sendInput('\x03');
    } else if (e.ctrlKey && e.key.toLowerCase() === 'l') {
      e.preventDefault();
      vm.sendInput('\x0c');
    } else if (e.ctrlKey && e.key.toLowerCase() === 'd') {
      e.preventDefault();
      vm.sendInput('\x04');
    } else if (e.key.length === 1 && !e.metaKey && !e.altKey) {
      vm.sendInput(e.key);
    }
  };

  const handleQuickCommand = (cmd: string) => {
    playKeyClick(audioConfig.switchType);
    vm.sendInput(cmd + '\r');
    terminalInputRef.current?.focus();
  };

  const handleSaveSnapshot = () => {
    const snap = vm.createSnapshot();
    setSnapshots((prev) => [snap, ...prev]);
  };

  const handleRestoreSnapshot = (snap: VmSnapshot) => {
    vm.restoreSnapshot(snap);
  };

  const handleDeleteSnapshot = (id: string) => {
    const filtered = snapshots.filter((s) => s.id !== id);
    setSnapshots(filtered);
    localStorage.setItem('nbonline_vm_snapshots', JSON.stringify(filtered));
  };

  return (
    <div className="flex flex-col h-full w-full bg-[#0a0f18] text-[#c9d1d9] font-mono select-none overflow-hidden border border-[#21262d] rounded-b-md shadow-2xl">
      {/* VM Machine Control Bar */}
      <div className="flex flex-wrap items-center justify-between px-3 py-1.5 bg-[#161b22] border-b border-[#30363d] gap-2 text-xs">
        {/* Left: Power & Hardware Status */}
        <div className="flex items-center gap-2">
          {/* Power status indicator */}
          <div
            className={`flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-semibold border ${
              vmStatus === 'running'
                ? 'bg-emerald-950/50 text-emerald-400 border-emerald-700/60'
                : vmStatus === 'booting'
                ? 'bg-amber-950/50 text-amber-300 border-amber-700/60'
                : vmStatus === 'paused'
                ? 'bg-blue-950/50 text-blue-300 border-blue-700/60'
                : 'bg-rose-950/50 text-rose-400 border-rose-700/60'
            }`}
          >
            <div
              className={`w-2 h-2 rounded-full ${
                vmStatus === 'running'
                  ? 'bg-emerald-400 animate-pulse'
                  : vmStatus === 'booting'
                  ? 'bg-amber-400 animate-ping'
                  : vmStatus === 'paused'
                  ? 'bg-blue-400'
                  : 'bg-rose-500'
              }`}
            />
            <span className="capitalize">{vmStatus}</span>
          </div>

          {/* Machine Controls */}
          {vmStatus === 'stopped' ? (
            <button
              onClick={() => {
                playKernelBootSound();
                vm.boot();
              }}
              className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white flex items-center gap-1 text-[11px] font-semibold transition-colors cursor-pointer shadow-sm"
              title="Power On Virtual Machine"
            >
              <Play className="w-3 h-3 fill-current" />
              <span>Boot</span>
            </button>
          ) : (
            <button
              onClick={() => vm.stop()}
              className="px-2 py-1 rounded bg-rose-600/80 hover:bg-rose-600 text-white flex items-center gap-1 text-[11px] font-semibold transition-colors cursor-pointer"
              title="ACPI Power Off"
            >
              <Square className="w-3 h-3 fill-current" />
              <span>Power Off</span>
            </button>
          )}

          {vmStatus === 'running' && (
            <button
              onClick={() => vm.pause()}
              className="px-2 py-1 rounded bg-[#21262d] hover:bg-[#30363d] text-zinc-300 flex items-center gap-1 text-[11px] transition-colors cursor-pointer border border-[#30363d]"
              title="Pause Virtual Machine Execution"
            >
              <Pause className="w-3 h-3" />
              <span>Pause</span>
            </button>
          )}

          {vmStatus === 'paused' && (
            <button
              onClick={() => vm.resume()}
              className="px-2 py-1 rounded bg-blue-600 hover:bg-blue-500 text-white flex items-center gap-1 text-[11px] font-semibold transition-colors cursor-pointer"
              title="Resume VM"
            >
              <Play className="w-3 h-3 fill-current" />
              <span>Resume</span>
            </button>
          )}

          <button
            onClick={() => {
              playKernelBootSound();
              vm.reset();
            }}
            className="px-2 py-1 rounded bg-[#21262d] hover:bg-[#30363d] text-zinc-300 flex items-center gap-1 text-[11px] transition-colors cursor-pointer border border-[#30363d]"
            title="Reset Virtual Machine (Hard Reboot)"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset</span>
          </button>

          {/* Kernel Profile */}
          <div className="hidden sm:flex items-center gap-1 text-[11px] text-zinc-400 bg-[#0d1117] px-2 py-0.5 rounded border border-[#30363d]">
            <Cpu className="w-3 h-3 text-cyan-400" />
            <span>Linux 6.1 x86_64</span>
          </div>
        </div>

        {/* Center / Right: Tabs & Tools */}
        <div className="flex items-center gap-1">
          <button
            onClick={() => setActiveTab('serial')}
            className={`px-2.5 py-1 rounded text-[11px] font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'serial'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-[#21262d]'
            }`}
          >
            <TerminalIcon className="w-3 h-3" />
            <span>Serial TTY</span>
          </button>

          <button
            onClick={() => setActiveTab('vga')}
            className={`px-2.5 py-1 rounded text-[11px] font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'vga'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-[#21262d]'
            }`}
          >
            <Monitor className="w-3 h-3" />
            <span>VGA Screen</span>
          </button>

          <button
            onClick={() => setActiveTab('hardware')}
            className={`px-2.5 py-1 rounded text-[11px] font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'hardware'
                ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-[#21262d]'
            }`}
          >
            <Activity className="w-3 h-3" />
            <span>CPU Regs</span>
          </button>

          <button
            onClick={() => setActiveTab('dmesg')}
            className={`px-2.5 py-1 rounded text-[11px] font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'dmesg'
                ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-[#21262d]'
            }`}
          >
            <Layers className="w-3 h-3" />
            <span>dmesg</span>
          </button>

          <div className="h-4 w-px bg-[#30363d] mx-1" />

          {/* Snapshot Button */}
          <button
            onClick={handleSaveSnapshot}
            className="px-2 py-1 rounded bg-[#21262d] hover:bg-[#30363d] text-zinc-300 hover:text-white flex items-center gap-1 text-[11px] transition-colors cursor-pointer border border-[#30363d]"
            title="Take RAM and Machine Snapshot"
          >
            <Camera className="w-3 h-3 text-emerald-400" />
            <span className="hidden sm:inline">Snapshot</span>
          </button>
        </div>
      </div>

      {/* Quick Shell Commands Bar */}
      <div className="flex items-center gap-1 px-3 py-1 bg-[#0d1117] border-b border-[#21262d] text-[10px] overflow-x-auto scrollbar-none">
        <span className="text-zinc-500 font-semibold uppercase tracking-wider shrink-0 mr-1">
          Quick Commands:
        </span>
        {['uname -a', 'dmesg | tail -n 15', 'free -m', 'ps aux', 'df -h', 'cat /proc/cpuinfo', 'ping 1.1.1.1', 'help'].map((cmd) => (
          <button
            key={cmd}
            onClick={() => handleQuickCommand(cmd)}
            className="px-2 py-0.5 rounded bg-[#161b22] hover:bg-[#21262d] border border-[#30363d] text-zinc-300 hover:text-cyan-300 font-mono transition-colors shrink-0 cursor-pointer"
          >
            {cmd}
          </button>
        ))}
      </div>

      {/* Main View Area */}
      <div className="relative flex-1 min-h-0 bg-[#070b12] overflow-hidden">
        {/* Hidden key-capture input */}
        <input
          ref={terminalInputRef}
          type="text"
          className="absolute opacity-0 pointer-events-none -left-9999px"
          onKeyDown={handleKeyDown}
          autoFocus
        />

        {/* Tab 1: Serial TTY Console */}
        {activeTab === 'serial' && (
          <div
            onClick={handleTerminalClick}
            className="h-full w-full p-3 overflow-y-auto text-xs leading-relaxed font-mono select-text cursor-text"
          >
            <AnsiRenderer text={serialOutput} />
            <span className="inline-block w-2 h-4 bg-cyan-400 ml-0.5 align-middle animate-pulse" />
            <div ref={terminalEndRef} />
          </div>
        )}

        {/* Tab 2: VGA Graphical Framebuffer */}
        {activeTab === 'vga' && (
          <div className="h-full w-full flex flex-col items-center justify-center p-3 bg-[#03060a]">
            <div className="relative border-4 border-[#1f2937] rounded-lg shadow-2xl p-1 bg-black">
              <canvas
                ref={vgaCanvasRef}
                width={640}
                height={400}
                className="w-full max-w-[640px] max-h-[400px] object-contain rounded"
              />
              <div className="absolute top-2 right-4 flex items-center gap-2">
                <span className="text-[10px] text-zinc-400">Phosphor:</span>
                {(['green', 'amber', 'white'] as const).map((p) => (
                  <button
                    key={p}
                    onClick={() => setVgaPhosphor(p)}
                    className={`w-3.5 h-3.5 rounded-full border ${
                      vgaPhosphor === p ? 'ring-2 ring-white border-transparent' : 'border-zinc-600 opacity-60'
                    } ${
                      p === 'green' ? 'bg-emerald-500' : p === 'amber' ? 'bg-amber-500' : 'bg-slate-200'
                    }`}
                  />
                ))}
              </div>
            </div>
            <div className="mt-2 text-[11px] text-zinc-500">
              VGA Standard 640x400 @ 70Hz • CRT Phosphor Simulation
            </div>
          </div>
        )}

        {/* Tab 3: Hardware Registers */}
        {activeTab === 'hardware' && (
          <div className="h-full w-full p-4 overflow-y-auto text-xs space-y-4">
            <div>
              <h3 className="text-sm font-bold text-purple-300 flex items-center gap-2 mb-2">
                <Cpu className="w-4 h-4 text-purple-400" />
                Virtual x86 CPU General Purpose Registers
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {Object.entries(registers).map(([reg, val]) => (
                  <div
                    key={reg}
                    className="p-2.5 rounded bg-[#161b22] border border-[#30363d] flex flex-col justify-between"
                  >
                    <span className="text-zinc-500 font-semibold uppercase">{reg}</span>
                    <span className="font-mono text-purple-300 text-xs">
                      0x{val.toString(16).padStart(8, '0').toUpperCase()}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Saved Snapshots */}
            <div>
              <h3 className="text-sm font-bold text-emerald-300 flex items-center gap-2 mb-2">
                <Camera className="w-4 h-4 text-emerald-400" />
                Machine Snapshots ({snapshots.length})
              </h3>
              {snapshots.length === 0 ? (
                <div className="p-4 rounded bg-[#161b22] border border-[#30363d] text-zinc-500 text-center">
                  No snapshots captured yet. Click the "Snapshot" button to freeze VM RAM and registers.
                </div>
              ) : (
                <div className="space-y-2">
                  {snapshots.map((snap) => (
                    <div
                      key={snap.id}
                      className="p-2.5 rounded bg-[#161b22] border border-[#30363d] flex items-center justify-between"
                    >
                      <div>
                        <div className="font-semibold text-zinc-200">{snap.name}</div>
                        <div className="text-[10px] text-zinc-500">
                          {new Date(snap.timestamp).toLocaleString()} • EIP: 0x
                          {snap.registers.eip.toString(16)}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleRestoreSnapshot(snap)}
                          className="px-2 py-1 rounded bg-emerald-600/30 hover:bg-emerald-600/50 text-emerald-300 border border-emerald-500/40 text-[11px] cursor-pointer"
                        >
                          Restore
                        </button>
                        <button
                          onClick={() => handleDeleteSnapshot(snap.id)}
                          className="p-1 rounded hover:bg-rose-950/50 text-zinc-500 hover:text-rose-400 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 4: dmesg Ring Buffer */}
        {activeTab === 'dmesg' && (
          <div className="h-full w-full p-3 overflow-y-auto text-xs leading-relaxed font-mono select-text bg-[#070b12]">
            <div className="text-indigo-400 font-bold mb-2 pb-1 border-b border-[#21262d]">
              Linux Kernel 6.1 Ring Buffer (/bin/dmesg):
            </div>
            {vm.getDmesg().map((log, i) => (
              <div key={i} className="text-zinc-300 hover:bg-[#161b22] px-1 rounded">
                <span className="text-emerald-400">{log.slice(0, 14)}</span>
                <span>{log.slice(14)}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Bottom Telemetry Bar */}
      <div className="flex flex-wrap items-center justify-between px-3 py-1.5 bg-[#161b22] border-t border-[#30363d] text-[11px] text-zinc-400 gap-2">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5 text-cyan-400" />
            <span>CPU:</span>
            <span className="text-zinc-200 font-semibold">{telemetry.cpuUsagePct}%</span>
            <div className="w-12 h-1.5 bg-[#21262d] rounded-full overflow-hidden">
              <div
                className="h-full bg-cyan-500 transition-all duration-300"
                style={{ width: `${telemetry.cpuUsagePct}%` }}
              />
            </div>
          </div>

          <div className="flex items-center gap-1">
            <Activity className="w-3.5 h-3.5 text-purple-400" />
            <span>MIPS:</span>
            <span className="text-zinc-200 font-semibold">{telemetry.mips}</span>
          </div>

          <div className="flex items-center gap-1">
            <HardDrive className="w-3.5 h-3.5 text-amber-400" />
            <span>RAM:</span>
            <span className="text-zinc-200 font-semibold">
              {telemetry.ramUsedMb}MB / {telemetry.ramTotalMb}MB
            </span>
          </div>

          <div className="hidden md:flex items-center gap-1">
            <span>UART:</span>
            <span className="text-zinc-300">115200 8N1</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div>
            <span>Uptime: </span>
            <span className="text-zinc-200 font-mono">
              {Math.floor(telemetry.uptimeSeconds / 60)}m {telemetry.uptimeSeconds % 60}s
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
