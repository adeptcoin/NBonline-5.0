/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Minimal WebAssembly Execution Runtime for the Linux Terminal
 * Provides WASI (WebAssembly System Interface) imports for running .wasm binaries.
 */

export interface WasmExecutionResult {
  exitCode: number;
  stdout: string;
  stderr: string;
  executionTimeMs: number;
}

export async function executeWasmBinary(
  wasmBytes: Uint8Array | ArrayBuffer,
  args: string[] = [],
  env: Record<string, string> = {},
  stdin = ''
): Promise<WasmExecutionResult> {
  const startTime = performance.now();
  let stdoutText = '';
  let stderrText = '';
  let exitCode = 0;

  let memory: WebAssembly.Memory | null = null;
  let stdinOffset = 0;

  // WASI snapshot preview 1 implementation
  const wasiImports: Record<string, any> = {
    args_sizes_get: (argcPtr: number, argvBufSizePtr: number) => {
      if (!memory) return 1;
      const view = new DataView(memory.buffer);
      view.setUint32(argcPtr, args.length, true);
      let bufSize = 0;
      args.forEach((a) => (bufSize += new TextEncoder().encode(a).length + 1));
      view.setUint32(argvBufSizePtr, bufSize, true);
      return 0; // success
    },

    args_get: (argvPtr: number, argvBufPtr: number) => {
      if (!memory) return 1;
      const mem = new Uint8Array(memory.buffer);
      const view = new DataView(memory.buffer);
      let currBuf = argvBufPtr;

      args.forEach((arg, i) => {
        view.setUint32(argvPtr + i * 4, currBuf, true);
        const encoded = new TextEncoder().encode(arg);
        mem.set(encoded, currBuf);
        mem[currBuf + encoded.length] = 0;
        currBuf += encoded.length + 1;
      });
      return 0;
    },

    environ_sizes_get: (countPtr: number, sizePtr: number) => {
      if (!memory) return 1;
      const view = new DataView(memory.buffer);
      const entries = Object.entries(env);
      view.setUint32(countPtr, entries.length, true);
      let totalSize = 0;
      entries.forEach(([k, v]) => (totalSize += new TextEncoder().encode(`${k}=${v}`).length + 1));
      view.setUint32(sizePtr, totalSize, true);
      return 0;
    },

    environ_get: (environPtr: number, environBufPtr: number) => {
      if (!memory) return 1;
      const mem = new Uint8Array(memory.buffer);
      const view = new DataView(memory.buffer);
      let currBuf = environBufPtr;

      Object.entries(env).forEach(([k, v], i) => {
        view.setUint32(environPtr + i * 4, currBuf, true);
        const encoded = new TextEncoder().encode(`${k}=${v}`);
        mem.set(encoded, currBuf);
        mem[currBuf + encoded.length] = 0;
        currBuf += encoded.length + 1;
      });
      return 0;
    },

    fd_write: (fd: number, iovsPtr: number, iovsLen: number, nwrittenPtr: number) => {
      if (!memory) return 1;
      const view = new DataView(memory.buffer);
      const mem = new Uint8Array(memory.buffer);
      let totalWritten = 0;
      let text = '';

      for (let i = 0; i < iovsLen; i++) {
        const ptr = view.getUint32(iovsPtr + i * 8, true);
        const len = view.getUint32(iovsPtr + i * 8 + 4, true);
        const chunk = mem.slice(ptr, ptr + len);
        text += new TextDecoder('utf-8').decode(chunk);
        totalWritten += len;
      }

      view.setUint32(nwrittenPtr, totalWritten, true);

      if (fd === 1) {
        stdoutText += text;
      } else if (fd === 2) {
        stderrText += text;
      }
      return 0;
    },

    fd_read: (fd: number, iovsPtr: number, iovsLen: number, nreadPtr: number) => {
      if (!memory) return 1;
      if (fd !== 0) return 1; // Only stdin supported
      const view = new DataView(memory.buffer);
      const mem = new Uint8Array(memory.buffer);
      let totalRead = 0;
      const inputBytes = new TextEncoder().encode(stdin);

      for (let i = 0; i < iovsLen; i++) {
        const ptr = view.getUint32(iovsPtr + i * 8, true);
        const len = view.getUint32(iovsPtr + i * 8 + 4, true);
        const available = Math.min(len, inputBytes.length - stdinOffset);
        if (available > 0) {
          mem.set(inputBytes.slice(stdinOffset, stdinOffset + available), ptr);
          stdinOffset += available;
          totalRead += available;
        }
      }

      view.setUint32(nreadPtr, totalRead, true);
      return 0;
    },

    fd_close: () => 0,
    fd_seek: () => 0,
    fd_fdstat_get: (_fd: number, statPtr: number) => {
      if (!memory) return 1;
      const view = new DataView(memory.buffer);
      view.setUint8(statPtr, 2); // Character device (TTY)
      view.setUint16(statPtr + 2, 0, true);
      return 0;
    },

    clock_time_get: (_clockId: number, _precision: bigint, timePtr: number) => {
      if (!memory) return 1;
      const view = new DataView(memory.buffer);
      const nowNs = BigInt(Date.now()) * 1000000n;
      view.setBigUint64(timePtr, nowNs, true);
      return 0;
    },

    proc_exit: (rval: number) => {
      exitCode = rval;
      throw new Error(`WASI_PROC_EXIT_${rval}`);
    },

    random_get: (bufPtr: number, bufLen: number) => {
      if (!memory) return 1;
      const mem = new Uint8Array(memory.buffer);
      const randomVals = new Uint8Array(bufLen);
      crypto.getRandomValues(randomVals);
      mem.set(randomVals, bufPtr);
      return 0;
    },
  };

  const importObject = {
    wasi_snapshot_preview1: wasiImports,
    env: {
      memory: new WebAssembly.Memory({ initial: 256, maximum: 2048 }),
      abort: () => {
        stderrText += 'Aborted execution.\n';
        exitCode = 1;
      },
      ...wasiImports,
    },
  };

  try {
    const { instance } = await WebAssembly.instantiate(wasmBytes, importObject);
    memory = (instance.exports.memory as WebAssembly.Memory) || importObject.env.memory;

    if (typeof (instance.exports as any)._start === 'function') {
      try {
        (instance.exports as any)._start();
      } catch (e: any) {
        if (!e.message?.startsWith('WASI_PROC_EXIT_')) {
          stderrText += `Runtime exception: ${e.message}\n`;
          exitCode = 1;
        }
      }
    } else if (typeof (instance.exports as any).main === 'function') {
      try {
        exitCode = (instance.exports as any).main();
      } catch (e: any) {
        stderrText += `Runtime exception: ${e.message}\n`;
        exitCode = 1;
      }
    } else {
      stdoutText += `WASM module loaded successfully. Exported functions: ${Object.keys(instance.exports).join(', ')}\n`;
    }
  } catch (err: any) {
    stderrText += `WASM instantiation failed: ${err.message || String(err)}\n`;
    exitCode = 1;
  }

  const endTime = performance.now();
  return {
    exitCode,
    stdout: stdoutText,
    stderr: stderrText,
    executionTimeMs: Math.round((endTime - startTime) * 10) / 10,
  };
}
