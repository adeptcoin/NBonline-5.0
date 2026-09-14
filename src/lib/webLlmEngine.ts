import * as webllm from '@mlc-ai/web-llm';
import { buildTransformersSystemPrompt } from './ideKnowledge';
import { getAiModelConsent } from './aiModelConsent';

export interface WebLlmProgress {

  progress: number;
  text: string;
  isComplete: boolean;
  error?: string;
}

export type WebLlmModelId =
  | 'SmolLM2-135M-Instruct-q0f16-MLC'
  | 'SmolLM2-360M-Instruct-q4f16_1-MLC'
  | 'Qwen2.5-0.5B-Instruct-q4f16_1-MLC'
  | 'Llama-3.2-1B-Instruct-q4f16_1-MLC';

export interface WebLlmModelOption {
  id: WebLlmModelId;
  name: string;
  size: string;
  description: string;
  recommendedVram: string;
}

export const AVAILABLE_WEBLLM_MODELS: WebLlmModelOption[] = [
  {
    id: 'SmolLM2-135M-Instruct-q0f16-MLC',
    name: 'SmolLM2 135M Instruct',
    size: '~140 MB',
    description: 'Ultra-fast, lightweight in-browser LLM with near-instant download',
    recommendedVram: 'Low (Any GPU / WebGPU)',
  },
  {
    id: 'SmolLM2-360M-Instruct-q4f16_1-MLC',
    name: 'SmolLM2 360M Instruct',
    size: '~250 MB',
    description: 'Balanced in-browser LLM for coding and instruction following',
    recommendedVram: 'Moderate (500MB VRAM)',
  },
  {
    id: 'Qwen2.5-0.5B-Instruct-q4f16_1-MLC',
    name: 'Qwen 2.5 0.5B Instruct',
    size: '~350 MB',
    description: 'Strong coding, reasoning, and technical explanation model',
    recommendedVram: 'Standard (1GB VRAM)',
  },
  {
    id: 'Llama-3.2-1B-Instruct-q4f16_1-MLC',
    name: 'Llama 3.2 1B Instruct',
    size: '~800 MB',
    description: 'High-capability Meta Llama model running 100% on client WebGPU',
    recommendedVram: 'Higher (1.5GB+ VRAM)',
  },
];

class WebLlmService {
  private static instance: WebLlmService;
  private engine: webllm.MLCEngineInterface | null = null;
  private currentModelId: WebLlmModelId = 'SmolLM2-135M-Instruct-q0f16-MLC';
  private isInitializing: boolean = false;
  private isReady: boolean = false;
  private progressListeners: Set<(report: WebLlmProgress) => void> = new Set();
  private lastProgress: WebLlmProgress = {
    progress: 0,
    text: 'Not initialized',
    isComplete: false,
  };

  private constructor() {}

  public static getInstance(): WebLlmService {
    if (!WebLlmService.instance) {
      WebLlmService.instance = new WebLlmService();
    }
    return WebLlmService.instance;
  }

  public subscribeProgress(fn: (report: WebLlmProgress) => void): () => void {
    this.progressListeners.add(fn);
    fn(this.lastProgress);
    return () => {
      this.progressListeners.delete(fn);
    };
  }

  private notifyProgress(report: WebLlmProgress) {
    this.lastProgress = report;
    this.progressListeners.forEach((fn) => fn(report));
  }

  public isWebGpuSupported(): boolean {
    return typeof navigator !== 'undefined' && 'gpu' in navigator;
  }

  public getStatus() {
    return {
      isReady: this.isReady,
      isInitializing: this.isInitializing,
      currentModel: this.currentModelId,
      lastProgress: this.lastProgress,
      isWebGpuSupported: this.isWebGpuSupported(),
    };
  }

  public async initialize(modelId: WebLlmModelId = 'SmolLM2-135M-Instruct-q0f16-MLC'): Promise<boolean> {
    if (getAiModelConsent() !== 'granted') {
      const consentErr = 'WebGPU AI model download requires user consent. Please grant consent in Settings or the AI Assistant panel.';
      this.notifyProgress({
        progress: 0,
        text: consentErr,
        isComplete: false,
        error: consentErr,
      });
      return false;
    }

    if (this.engine && this.currentModelId === modelId && this.isReady) {
      return true;
    }

    if (!this.isWebGpuSupported()) {
      this.notifyProgress({
        progress: 0,
        text: 'WebGPU is not supported in this browser. Please use Chrome 113+, Edge, or Firefox Nightly with WebGPU.',
        isComplete: false,
        error: 'WebGPU unsupported',
      });
      return false;
    }

    this.isInitializing = true;
    this.isReady = false;
    this.currentModelId = modelId;

    try {
      this.notifyProgress({
        progress: 0.05,
        text: `Starting WebGPU engine for ${modelId}...`,
        isComplete: false,
      });

      const initProgressCallback = (report: webllm.InitProgressReport) => {
        this.notifyProgress({
          progress: report.progress,
          text: report.text,
          isComplete: report.progress >= 1,
        });
      };

      this.engine = await webllm.CreateMLCEngine(modelId, {
        initProgressCallback,
      });

      this.isReady = true;
      this.isInitializing = false;
      this.notifyProgress({
        progress: 1,
        text: `${modelId} loaded and ready on WebGPU!`,
        isComplete: true,
      });

      return true;
    } catch (err: any) {
      console.error('WebLLM Init Error:', err);
      this.isInitializing = false;
      this.isReady = false;
      this.notifyProgress({
        progress: 0,
        text: `Failed to initialize WebLLM: ${err.message || String(err)}`,
        isComplete: false,
        error: err.message,
      });
      return false;
    }
  }

  private responseCache: Map<string, string> = new Map();
  private isInterrupted: boolean = false;

  public async interrupt(): Promise<void> {
    this.isInterrupted = true;
    if (this.engine) {
      try {
        await this.engine.interruptGenerate();
      } catch (err) {
        console.warn('WebLLM interrupt call:', err);
      }
    }
  }

  /**
   * Silently pre-warm WebLLM engine in the background when WebGPU is available
   */
  public async silentPrewarm(): Promise<void> {
    if (this.isReady || this.isInitializing || !this.isWebGpuSupported()) return;
    try {
      // Defer slightly so main thread and initial render complete with zero contention
      setTimeout(async () => {
        if (!this.isReady && !this.isInitializing) {
          try {
            await this.initialize(this.currentModelId);
          } catch {
            // silent catch
          }
        }
      }, 4000);
    } catch {
      // ignore
    }
  }

  public async generateChat(
    prompt: string,
    history: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [],
    webGroundingContext: string = '',
    onToken?: (delta: string, fullText: string) => void
  ): Promise<string> {
    this.isInterrupted = false;
    const cacheKey = `${prompt.trim().toLowerCase()}_${webGroundingContext ? 'web' : 'noweb'}`;
    if (!onToken && history.length === 0 && this.responseCache.has(cacheKey)) {
      return this.responseCache.get(cacheKey)!;
    }

    if (!this.engine || !this.isReady) {
      const ok = await this.initialize(this.currentModelId);
      if (!ok || !this.engine) {
        throw new Error('WebLLM WebGPU engine failed to initialize');
      }
    }

    const systemPrompt = buildTransformersSystemPrompt(prompt, webGroundingContext);

    const messages: webllm.ChatCompletionMessageParam[] = [
      { role: 'system', content: systemPrompt },
      ...history,
      { role: 'user', content: prompt },
    ];

    const completionOptions = {
      messages,
      temperature: 0.4,
      max_tokens: 600,
      repetition_penalty: 1.25,
      presence_penalty: 0.3,
      frequency_penalty: 0.4,
    };

    if (onToken) {
      const chunks = await this.engine.chat.completions.create({
        ...completionOptions,
        stream: true,
      });

      let fullText = '';
      let consecutiveLineReps = 0;
      let lastLineSeen = '';

      for await (const chunk of chunks) {
        if (this.isInterrupted) {
          try {
            await this.engine.interruptGenerate();
          } catch {
            // ignore
          }
          break;
        }

        const delta = chunk.choices[0]?.delta?.content || '';
        if (delta) {
          fullText += delta;

          // Repetition loop detector: monitor line repetition in streaming
          const currentLines = fullText.split('\n');
          const currentLastLine = currentLines[currentLines.length - 1].trim();
          
          if (currentLastLine.length > 10) {
            if (currentLastLine === lastLineSeen) {
              consecutiveLineReps++;
            } else {
              lastLineSeen = currentLastLine;
              consecutiveLineReps = 0;
            }

            // If same line repeated 3 times, interrupt loop to prevent runaway repetition
            if (consecutiveLineReps >= 3) {
              console.warn('WebGPU LLM repetition loop detected. Terminating streaming output.');
              try {
                await this.engine.interruptGenerate();
              } catch {
                // ignore
              }
              // Trim off repeating lines
              const trimmedLines = currentLines.slice(0, currentLines.length - consecutiveLineReps);
              fullText = trimmedLines.join('\n').trim();
              onToken('', fullText);
              break;
            }
          }

          onToken(delta, fullText);
        }
      }
      if (history.length === 0 && fullText && !this.isInterrupted) {
        this.responseCache.set(cacheKey, fullText);
      }
      return fullText;
    } else {
      const reply = await this.engine.chat.completions.create(completionOptions);
      const result = reply.choices[0]?.message?.content || '';
      if (history.length === 0 && result) {
        this.responseCache.set(cacheKey, result);
      }
      return result;
    }
  }
}

export const webLlmService = WebLlmService.getInstance();
