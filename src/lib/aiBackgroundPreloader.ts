/* eslint-disable @typescript-eslint/no-explicit-any */
import { dualAiChatbot } from './scikitChatbot';
import { groqClient } from './groqClient';
import { transformersService } from './transformersEngine';
import { webLlmService } from './webLlmEngine';
import { PyTorchGenerativeEngine } from './pytorchFaqEngine';
import { getAiModelConsent } from './aiModelConsent';

export interface PreloadStatus {
  isPreloading: boolean;
  isComplete: boolean;
  groqWarmed: boolean;
  sklearnWarmed: boolean;
  transformersWarmed: boolean;
  webLlmWarmed: boolean;
  pytorchWarmed: boolean;
  summary: string;
}

class AiBackgroundPreloader {
  private static instance: AiBackgroundPreloader;
  private hasStarted: boolean = false;
  private listeners: Set<(status: PreloadStatus) => void> = new Set();
  private status: PreloadStatus = {
    isPreloading: false,
    isComplete: false,
    groqWarmed: false,
    sklearnWarmed: false,
    transformersWarmed: false,
    webLlmWarmed: false,
    pytorchWarmed: false,
    summary: 'Engines standby',
  };

  private constructor() {}

  public static getInstance(): AiBackgroundPreloader {
    if (!AiBackgroundPreloader.instance) {
      AiBackgroundPreloader.instance = new AiBackgroundPreloader();
    }
    return AiBackgroundPreloader.instance;
  }

  public subscribe(fn: (status: PreloadStatus) => void): () => void {
    this.listeners.add(fn);
    fn(this.status);
    return () => {
      this.listeners.delete(fn);
    };
  }

  private notify(update: Partial<PreloadStatus>) {
    this.status = { ...this.status, ...update };
    this.listeners.forEach((fn) => fn(this.status));
  }

  public getStatus(): PreloadStatus {
    return this.status;
  }

  /**
   * Automatically boots non-blocking background workers during browser idle periods
   */
  public startSilentPreload() {
    // Only download or preload heavy AI models if user has explicitly granted consent
    if (getAiModelConsent() !== 'granted') {
      this.notify({
        isPreloading: false,
        summary: 'AI model preloading paused (Requires user consent)',
      });
      return;
    }

    if (this.hasStarted) return;
    this.hasStarted = true;

    this.notify({
      isPreloading: true,
      summary: 'Silently preloading & accelerating AI engines in background...',
    });

    const runWarmupTasks = async () => {
      // 1. PyTorch Generative Engine instant warm-up
      try {
        PyTorchGenerativeEngine.getInstance();
        this.notify({ pytorchWarmed: true });
      } catch (err) {
        console.warn('PyTorch warmup notice:', err);
      }

      // 2. Groq Server and Quota pre-fetch
      try {
        await groqClient.fetchLiveQuota();
        this.notify({ groqWarmed: true });
      } catch {
        // silent
      }

      // 3. Silently Warm Pyodide & Scikit-Learn TF-IDF in low priority queue
      setTimeout(async () => {
        try {
          await dualAiChatbot.initEngine();
          this.notify({ sklearnWarmed: true });
        } catch {
          // silent fallback
        }
      }, 1200);

      // 4. Silently Warm Transformers.js ONNX SIMD runtime
      setTimeout(async () => {
        try {
          await transformersService.silentPrewarm();
          this.notify({ transformersWarmed: true });
        } catch {
          // silent
        }
      }, 2500);

      // 5. Silently Probe WebGPU & WebLLM
      setTimeout(async () => {
        try {
          if (webLlmService.isWebGpuSupported()) {
            await webLlmService.silentPrewarm();
            this.notify({ webLlmWarmed: true });
          }
        } catch {
          // silent
        }

        this.notify({
          isPreloading: false,
          isComplete: true,
          summary: '⚡ All AI engines preloaded & optimized for instant speed',
        });
      }, 4000);
    };

    if (typeof window !== 'undefined') {
      if ('requestIdleCallback' in window) {
        (window as any).requestIdleCallback(() => runWarmupTasks(), { timeout: 2000 });
      } else {
        setTimeout(runWarmupTasks, 1000);
      }
    }
  }
}

export const aiBackgroundPreloader = AiBackgroundPreloader.getInstance();
