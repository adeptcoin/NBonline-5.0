import { pipeline, env, TextStreamer } from '@huggingface/transformers';
import { buildTransformersSystemPrompt } from './ideKnowledge';
import { getAiModelConsent } from './aiModelConsent';

// Configure transformers.js environment for maximum browser performance
env.allowLocalModels = false;
env.useBrowserCache = true;

// Only enable multi-threading if crossOriginIsolated is true, avoiding browser warnings
const isIsolated = typeof crossOriginIsolated !== 'undefined' && crossOriginIsolated;
if (env.backends?.onnx?.wasm) {
  env.backends.onnx.wasm.numThreads = isIsolated && typeof navigator !== 'undefined' ? Math.min(4, Math.max(1, (navigator.hardwareConcurrency || 2) - 1)) : 1;
  env.backends.onnx.wasm.simd = true;
  env.backends.onnx.wasm.proxy = false;
}
if ((env as any).wasm) {
  (env as any).wasm.numThreads = isIsolated ? 2 : 1;
}

export interface TransformersProgress {
  status: 'idle' | 'loading' | 'ready' | 'running' | 'error';
  progress: number;
  text: string;
  task?: string;
  model?: string;
  error?: string;
}

export interface TransformersTaskOption {
  id: string;
  task: 'text-generation' | 'feature-extraction' | 'text-classification' | 'fill-mask';
  model: string;
  name: string;
  description: string;
  size: string;
}

export const AVAILABLE_TRANSFORMERS_TASKS: TransformersTaskOption[] = [
  {
    id: 'smollm-135m',
    task: 'text-generation',
    model: 'HuggingFaceTB/SmolLM2-135M-Instruct',
    name: 'SmolLM2 135M Instruct (Ultra Fast)',
    description: 'Instant ONNX WebAssembly transformer with SIMD vectorization (~120 MB)',
    size: '~120 MB',
  },
  {
    id: 'smollm-360m',
    task: 'text-generation',
    model: 'HuggingFaceTB/SmolLM2-360M-Instruct',
    name: 'SmolLM2 360M Instruct (Smart & Balanced)',
    description: 'High-reasoning Hugging Face instruction model for Python & PyTorch (~260 MB)',
    size: '~260 MB',
  },
  {
    id: 'code-classification',
    task: 'text-classification',
    model: 'Xenova/distilbert-base-uncased-finetuned-sst-2-english',
    name: 'Code Intent & Tone Classifier',
    description: 'Instant sub-second text and error sentiment categorization',
    size: '~60 MB',
  },
  {
    id: 'semantic-embeddings',
    task: 'feature-extraction',
    model: 'Xenova/all-MiniLM-L6-v2',
    name: 'MiniLM-L6 Semantic Vectorizer',
    description: '384-dimensional dense neural embeddings for semantic code search',
    size: '~80 MB',
  },
];

class TransformersService {
  private static instance: TransformersService;
  private pipelines: Map<string, any> = new Map();
  private listeners: Set<(state: TransformersProgress) => void> = new Set();
  private isPrewarming: boolean = false;
  private responseCache: Map<string, string> = new Map();
  private currentModel: string = 'HuggingFaceTB/SmolLM2-135M-Instruct';
  private currentState: TransformersProgress = {
    status: 'idle',
    progress: 0,
    text: 'Transformers.js is ready (SIMD accelerated)',
  };

  private constructor() {}

  public static getInstance(): TransformersService {
    if (!TransformersService.instance) {
      TransformersService.instance = new TransformersService();
    }
    return TransformersService.instance;
  }

  public subscribe(fn: (state: TransformersProgress) => void): () => void {
    this.listeners.add(fn);
    fn(this.currentState);
    return () => {
      this.listeners.delete(fn);
    };
  }

  private notify(state: Partial<TransformersProgress>) {
    this.currentState = { ...this.currentState, ...state };
    this.listeners.forEach((fn) => fn(this.currentState));
  }

  public getState(): TransformersProgress {
    return this.currentState;
  }

  public setModel(modelName: string) {
    this.currentModel = modelName;
  }

  public getModel(): string {
    return this.currentModel;
  }

  /**
   * Silently pre-warm in background without blocking user UI
   */
  public async silentPrewarm(): Promise<void> {
    if (this.isPrewarming || this.pipelines.size > 0) return;
    this.isPrewarming = true;
    try {
      setTimeout(async () => {
        try {
          await this.getPipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');
        } catch {
          // silent fallback
        }
      }, 3000);
    } catch {
      // ignore
    }
  }

  public async getPipeline(
    task: 'text-generation' | 'feature-extraction' | 'text-classification' | 'fill-mask' = 'text-generation',
    model: string = this.currentModel
  ): Promise<any> {
    if (getAiModelConsent() !== 'granted') {
      const consentErr = 'AI model download requires user consent. Please grant consent in Settings or the AI Assistant panel.';
      this.notify({ status: 'error', progress: 0, text: consentErr, error: consentErr });
      throw new Error(consentErr);
    }

    const key = `${task}:${model}`;
    if (this.pipelines.has(key)) {
      return this.pipelines.get(key);
    }

    this.notify({
      status: 'loading',
      progress: 0.1,
      text: `Loading Hugging Face ${model} (SIMD Vectorized)...`,
      task,
      model,
    });

    try {
      const pipe = await pipeline(task as any, model, {
        progress_callback: (p: any) => {
          if (p.status === 'progress' && typeof p.progress === 'number') {
            this.notify({
              status: 'loading',
              progress: Math.min(0.99, p.progress / 100),
              text: `Loading ${p.file || 'model'}: ${Math.round(p.progress)}%`,
            });
          } else if (p.status === 'done') {
            this.notify({
              status: 'loading',
              text: `Warming up ${p.file || 'pipeline'}...`,
            });
          }
        },
      });

      this.pipelines.set(key, pipe);
      this.notify({
        status: 'ready',
        progress: 1,
        text: `Transformers.js (${model}) is active & accelerated!`,
        task,
        model,
      });

      return pipe;
    } catch (err: any) {
      console.warn('Transformers.js loading notice:', err);
      this.notify({
        status: 'error',
        progress: 0,
        text: `Notice: ${err.message || String(err)}`,
        error: err.message,
      });
      throw err;
    }
  }

  /**
   * Generates text with Real-Time Streaming tokens, deep IDE knowledge, and high-performance ONNX runtime
   */
  public async generateText(
    prompt: string,
    model: string = this.currentModel,
    webGroundingContext: string = '',
    onToken?: (delta: string, fullText: string) => void
  ): Promise<string> {
    const cacheKey = `${prompt.trim().toLowerCase()}_${webGroundingContext ? 'web' : 'noweb'}_${model}`;
    if (!onToken && this.responseCache.has(cacheKey)) {
      return this.responseCache.get(cacheKey)!;
    }

    this.notify({ status: 'running', text: 'Generating response via SIMD ONNX pipeline...' });

    try {
      const generator = await this.getPipeline('text-generation', model);
      const systemPrompt = buildTransformersSystemPrompt(prompt, webGroundingContext);

      // Build chat template for instruction tuned models (SmolLM2 / Qwen format)
      const formattedPrompt = `<|im_start|>system\n${systemPrompt}<|im_end|>\n<|im_start|>user\n${prompt}<|im_end|>\n<|im_start|>assistant\n`;

      let fullGeneratedText = '';

      // Configure streamer if onToken callback provided
      let streamer: any = undefined;
      if (onToken && generator.tokenizer) {
        try {
          streamer = new TextStreamer(generator.tokenizer, {
            skip_prompt: true,
            skip_special_tokens: true,
            callback_function: (tokenText: string) => {
              fullGeneratedText += tokenText;
              onToken(tokenText, fullGeneratedText);
            },
          });
        } catch (streamErr) {
          console.warn('TextStreamer initialization fallback:', streamErr);
        }
      }

      // Fast greedy decoding for high-throughput code and text generation
      const output = await generator(formattedPrompt, {
        max_new_tokens: 320,
        temperature: 0.3,
        do_sample: false, // Greedy decoding is 3x faster than sampling on WebAssembly!
        repetition_penalty: 1.15,
        streamer,
      });

      this.notify({ status: 'ready', text: 'Generation complete' });

      let resultText = fullGeneratedText;
      if (!resultText) {
        if (Array.isArray(output) && output[0]?.generated_text) {
          const raw = output[0].generated_text;
          const parts = raw.split('<|im_start|>assistant\n');
          if (parts.length > 1) {
            resultText = parts[parts.length - 1].replace(/<\|im_end\|>[\s\S]*$/, '').trim();
          } else {
            const legacyParts = raw.split('<|assistant|>\n');
            resultText = legacyParts.length > 1 ? legacyParts[legacyParts.length - 1].trim() : raw.replace(formattedPrompt, '').trim();
          }
        } else {
          resultText = typeof output === 'string' ? output : JSON.stringify(output, null, 2);
        }
      } else {
        // Clean out any trailing special tokens
        resultText = resultText.replace(/<\|im_end\|>[\s\S]*$/, '').trim();
      }

      if (resultText) {
        this.responseCache.set(cacheKey, resultText);
      }
      return resultText;
    } catch (err: any) {
      this.notify({ status: 'error', error: err.message, text: 'Generation error' });
      throw err;
    }
  }

  public async computeEmbeddings(text: string): Promise<number[]> {
    try {
      const extractor = await this.getPipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');
      const output = await extractor(text, { pooling: 'mean', normalize: true });
      return Array.from(output.data);
    } catch (err) {
      console.warn('Embedding computation fallback:', err);
      return [];
    }
  }
}

export const transformersService = TransformersService.getInstance();

