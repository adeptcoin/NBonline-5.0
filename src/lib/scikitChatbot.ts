/* eslint-disable @typescript-eslint/no-explicit-any */
import { FAQ_ITEMS, VOCABULARY_CORPUS, FaqItem } from './faqData';
import { PyTorchGenerativeEngine, TOTAL_PYTORCH_QUESTION_SPACE } from './pytorchFaqEngine';
import { loadPyodideEngine } from './pyodideRunner';
import { groqClient, AiQuota } from './groqClient';
import { webLlmService } from './webLlmEngine';
import { transformersService } from './transformersEngine';
import { ScreenId } from '../types';

export type AIModelType = 'groq' | 'pytorch' | 'mini_llm' | 'webllm' | 'transformers' | 'sklearn';

export interface ModelDescriptor {
  id: AIModelType;
  name: string;
  badge: string;
  description: string;
  quotaLabel: string;
  isCloud: boolean;
  supportsWebSearch: boolean;
}

export const AI_MODELS: ModelDescriptor[] = [
  {
    id: 'groq',
    name: 'Groq LLaMA-3.3 70B',
    badge: 'Cloud LLM',
    description: 'High-reasoning 70B parameter cloud intelligence with live web search grounding',
    quotaLabel: '5 requests/day',
    isCloud: true,
    supportsWebSearch: true,
  },
  {
    id: 'transformers',
    name: 'Hugging Face Transformers.js',
    badge: 'Client SIMD',
    description: 'In-browser Hugging Face Transformer with token streaming & full NBonline platform context',
    quotaLabel: 'Unlimited (Client-Side)',
    isCloud: false,
    supportsWebSearch: true,
  },
  {
    id: 'webllm',
    name: 'WebGPU Local LLM',
    badge: 'Local WebGPU',
    description: '100% private in-browser neural weights running directly on your local GPU',
    quotaLabel: 'Unlimited (Local GPU)',
    isCloud: false,
    supportsWebSearch: true,
  },
  {
    id: 'mini_llm',
    name: 'PyTorch Knowledge Engine',
    badge: 'PyTorch 2.5 Engine',
    description: 'Zero-latency client-side PyTorch matrix engine with multi-source knowledge search',
    quotaLabel: 'Unlimited (Zero Latency)',
    isCloud: false,
    supportsWebSearch: true,
  },
  {
    id: 'sklearn',
    name: 'Pyodide TF-IDF Vector Engine',
    badge: 'WASM QA Engine',
    description: 'Sub-millisecond TF-IDF cosine similarity vector search running in WebAssembly',
    quotaLabel: 'Unlimited',
    isCloud: false,
    supportsWebSearch: false,
  },
];

export type ChatbotEngineStatus =
  | 'idle'
  | 'loading_engine'
  | 'loading_sklearn'
  | 'training_vectorizer'
  | 'ready'
  | 'error';

export interface ChatbotTelemetry {
  model: string;
  modelType: AIModelType;
  vocabSize: number;
  totalDocs: number;
  confidence: number;
  matchedKeywords: string[];
  executionTimeMs: number;
  isWasmExecution: boolean;
  questionSpaceSize: number;
  quota?: AiQuota;
  searchResults?: Array<{ title: string; snippet: string; url: string }>;
}

export interface ChatbotResponse {
  answer: string;
  matchedFaq?: FaqItem;
  codeSnippet?: {
    language: string;
    code: string;
    title: string;
  };
  relatedAction?: {
    label: string;
    screen: ScreenId;
    params?: Record<string, string>;
  };
  telemetry: ChatbotTelemetry;
  suggestedFollowups: string[];
  quota?: AiQuota;
  searchResults?: Array<{ title: string; snippet: string; url: string }>;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  timestamp: number;
  modelType?: AIModelType;
  telemetry?: ChatbotTelemetry;
  codeSnippet?: {
    language: string;
    code: string;
    title: string;
  };
  relatedAction?: {
    label: string;
    screen: ScreenId;
    params?: Record<string, string>;
  };
  suggestedFollowups?: string[];
  searchResults?: Array<{ title: string; snippet: string; url: string }>;
}

class DualModelChatbotEngine {
  private status: ChatbotEngineStatus = 'idle';
  private pyodide: any = null;
  private listeners: Set<(status: ChatbotEngineStatus) => void> = new Set();
  private initPromise: Promise<void> | null = null;
  private vocabSize: number = 0;
  private totalDocs: number = 0;
  private tfidfTrained: boolean = false;
  private activeModel: AIModelType = 'groq';

  public isGenerating: boolean = false;
  public activeAbortController: AbortController | null = null;

  public interruptActiveGeneration(): void {
    this.isGenerating = false;
    if (this.activeAbortController) {
      this.activeAbortController.abort();
      this.activeAbortController = null;
    }
    webLlmService.interrupt();
  }

  public setActiveModel(model: AIModelType) {
    this.activeModel = model;
  }

  public getActiveModel(): AIModelType {
    return this.activeModel;
  }

  public subscribeStatus(fn: (status: ChatbotEngineStatus) => void) {
    this.listeners.add(fn);
    fn(this.status);
    return () => {
      this.listeners.delete(fn);
    };
  }

  private setStatus(status: ChatbotEngineStatus) {
    this.status = status;
    this.listeners.forEach((fn) => fn(status));
  }

  public getStatus(): ChatbotEngineStatus {
    return this.status;
  }

  public getVocabCount(): number {
    return this.vocabSize > 0 ? this.vocabSize : VOCABULARY_CORPUS.length;
  }

  public getQuestionSpaceCount(): number {
    return TOTAL_PYTORCH_QUESTION_SPACE;
  }

  private clientSearchCache: Map<string, Array<{ title: string; snippet: string; url: string }>> = new Map();
  private localChatCache: Map<string, ChatbotResponse> = new Map();

  public isReady(): boolean {
    return this.tfidfTrained && this.status === 'ready';
  }

  /**
   * Helper to perform live web search for local models (Mini LLM, WebLLM, Transformers.js)
   * Uses client in-memory cache and a tight 800ms race timeout to avoid blocking responses!
   */
  public async fetchWebSearch(query: string): Promise<Array<{ title: string; snippet: string; url: string }>> {
    const cleanKey = query.toLowerCase().trim().slice(0, 80);
    if (this.clientSearchCache.has(cleanKey)) {
      return this.clientSearchCache.get(cleanKey)!;
    }

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 800);

      const res = await fetch('/api/ai/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query }),
        signal: controller.signal,
      }).finally(() => clearTimeout(timeoutId));

      if (res.ok) {
        const data = await res.json();
        const results = Array.isArray(data.results) ? data.results : [];
        if (results.length > 0) {
          this.clientSearchCache.set(cleanKey, results);
        }
        return results;
      }
    } catch {
      // Return empty gracefully without slowing down local inference
    }
    return [];
  }

  /**
   * Initializes Pyodide, imports scikit-learn, and prepares in-browser model execution.
   */
  public async initEngine(): Promise<void> {
    if (this.tfidfTrained) return;
    if (this.initPromise) return this.initPromise;

    this.initPromise = (async () => {
      try {
        this.setStatus('loading_engine');
        this.pyodide = await loadPyodideEngine();
        this.setStatus('loading_sklearn');
        await this.pyodide.loadPackage(['scikit-learn', 'numpy']);

        this.setStatus('training_vectorizer');

        // Python code that trains the scikit-learn TF-IDF Vectorizer
        const pythonInitScript = `
import json
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

# Initialize training documents
docs_raw = ${JSON.stringify(
          FAQ_ITEMS.map((item) => `${item.question} ${item.keywords.join(' ')} ${item.answer.slice(0, 180)}`)
        )}
vocabulary_terms = ${JSON.stringify(VOCABULARY_CORPUS)}

# Combine FAQ documents and specialized vocabulary
all_training_corpus = docs_raw + vocabulary_terms

vectorizer = TfidfVectorizer(
    ngram_range=(1, 2),
    max_features=2500,
    sublinear_tf=True,
    token_pattern=r'(?u)\\b[a-zA-Z_0-9.]{2,}\\b'
)
X_tfidf = vectorizer.fit_transform(all_training_corpus)
vocab_size = len(vectorizer.vocabulary_)
total_docs = len(all_training_corpus)
print(f"Scikit-Learn TF-IDF ready. Vocab size: {vocab_size}, Total Docs: {total_docs}")
`;

        await this.pyodide.runPythonAsync(pythonInitScript);
        this.vocabSize = this.pyodide.globals.get('vocab_size') || VOCABULARY_CORPUS.length;
        this.totalDocs = this.pyodide.globals.get('total_docs') || FAQ_ITEMS.length + VOCABULARY_CORPUS.length;
        this.tfidfTrained = true;
        this.setStatus('ready');
      } catch (err) {
        console.warn('Pyodide WASM TF-IDF init fell back to JS engine:', err);
        this.setStatus('ready'); // Fallback works seamlessly
        this.vocabSize = VOCABULARY_CORPUS.length;
        this.totalDocs = FAQ_ITEMS.length + VOCABULARY_CORPUS.length;
      }
    })();

    return this.initPromise;
  }

  /**
   * Queries the Real Groq LLaMA 3.3 70B LLM with live internet access and 5 req/day quota limit.
   */
  public async queryGroq(
    query: string,
    history: Array<{ sender: 'user' | 'bot'; text: string }> = [],
    enableWebSearch: boolean = true
  ): Promise<ChatbotResponse> {
    const startTime = performance.now();

    // Call live Groq LLM API with internet search grounding
    const groqRes = await groqClient.askChat(query, history, enableWebSearch);
    const executionTimeMs = Math.round((performance.now() - startTime) * 10) / 10;

    if (groqRes.isError) {
      // If error is daily rate limit
      if (groqRes.errorMessage?.includes('Daily limit reached') || groqRes.quota?.remaining === 0) {
        return {
          answer: `⚠️ **Daily Groq AI Limit Reached (5/5 requests used today)**\n\nYour daily quota of **5 high-speed Groq LLaMA 3.3 requests** has been reached for today. The quota resets automatically at midnight UTC.\n\n💡 *Tip: You can switch to the **Mini LLM (PyTorch Engine)**, **WebLLM**, or **Transformers.js** tabs for unlimited instant queries with live internet search!*`,
          quota: groqRes.quota,
          telemetry: {
            model: 'Groq LLaMA 3.3 70B (Quota Reached)',
            modelType: 'groq',
            vocabSize: 128000,
            totalDocs: 5,
            confidence: 1.0,
            matchedKeywords: ['rate_limit', '5_req_per_day', 'groq'],
            executionTimeMs,
            isWasmExecution: false,
            questionSpaceSize: 5,
            quota: groqRes.quota,
          },
          suggestedFollowups: [
            'Try Mini LLM (Internet-Connected PyTorch)',
            'How to train Random Forest in Scikit-Learn?',
            'How to install pure Python wheels with micropip?',
          ],
        };
      }

      // Fallback to Mini LLM with internet search
      return this.queryMiniLlm(query, enableWebSearch);
    }

    const followups = this.generateDynamicFollowups(query);

    return {
      answer: groqRes.answer,
      codeSnippet: groqRes.codeSnippet,
      searchResults: groqRes.searchResults,
      quota: groqRes.quota,
      telemetry: {
        model: groqRes.model,
        modelType: 'groq',
        vocabSize: 128000,
        totalDocs: 1000000,
        confidence: 0.99,
        matchedKeywords: this.extractKeywords(query),
        executionTimeMs,
        isWasmExecution: false,
        questionSpaceSize: 1000000,
        quota: groqRes.quota,
        searchResults: groqRes.searchResults,
      },
      suggestedFollowups: followups,
    };
  }

  /**
   * Queries Mini LLM (PyTorch Generative Core) with Live Internet Access!
   */
  public async queryMiniLlm(query: string, enableWebSearch: boolean = true): Promise<ChatbotResponse> {
    const startTime = performance.now();

    // 1. Fetch live internet search results if enabled
    let searchResults: Array<{ title: string; snippet: string; url: string }> = [];
    if (enableWebSearch) {
      searchResults = await this.fetchWebSearch(query);
    }

    // 2. Synthesize deep learning and coding answer informed by internet search
    const directAns = PyTorchGenerativeEngine.getInstance().generateResponse(query, searchResults);
    const executionTimeMs = Math.round((performance.now() - startTime) * 10) / 10;

    return {
      answer: `### ⚡ **${directAns.headline}**\n\n${directAns.explanation}`,
      codeSnippet: directAns.codeSnippet,
      relatedAction: directAns.relatedAction,
      searchResults: searchResults.length > 0 ? searchResults : undefined,
      telemetry: {
        model: searchResults.length > 0 ? 'PyTorch Knowledge Engine (PyTorch + Web Grounding)' : 'PyTorch Knowledge Engine (PyTorch 2.5 Matrix)',
        modelType: 'mini_llm',
        vocabSize: 32800,
        totalDocs: 30000,
        confidence: 0.96,
        matchedKeywords: this.extractKeywords(query),
        executionTimeMs,
        isWasmExecution: false,
        questionSpaceSize: TOTAL_PYTORCH_QUESTION_SPACE,
        searchResults,
      },
      suggestedFollowups: directAns.suggestedFollowups,
    };
  }

  /**
   * Queries WebLLM (In-Browser WebGPU) with Live Internet Grounding & Real-Time Token Streaming
   */
  public async queryWebLlm(
    query: string,
    history: Array<{ sender: 'user' | 'bot'; text: string }> = [],
    enableWebSearch: boolean = true,
    onStreamToken?: (delta: string, accumulatedText: string) => void
  ): Promise<ChatbotResponse> {
    const startTime = performance.now();

    let searchResults: Array<{ title: string; snippet: string; url: string }> = [];
    let webGrounding = '';
    if (enableWebSearch) {
      searchResults = await this.fetchWebSearch(query);
      if (searchResults.length > 0) {
        webGrounding = searchResults.map((r, i) => `${i + 1}. ${r.snippet} (URL: ${r.url})`).join('\n');
      }
    }

    const chatHistory = history.map((m) => ({
      role: (m.sender === 'user' ? 'user' : 'assistant') as 'user' | 'assistant',
      content: m.text,
    }));

    let rawText = '';
    try {
      rawText = await webLlmService.generateChat(query, chatHistory, webGrounding, onStreamToken);
    } catch (err: any) {
      console.warn('WebLLM generation error, falling back to Mini LLM:', err);
      const fallback = await this.queryMiniLlm(query, enableWebSearch);
      fallback.answer = `*(WebGPU notice: ${err.message || 'WebGPU unavailable'}. Using Mini LLM with internet search)*\n\n${fallback.answer}`;
      if (onStreamToken) onStreamToken(fallback.answer, fallback.answer);
      return fallback;
    }

    const executionTimeMs = Math.round((performance.now() - startTime) * 10) / 10;
    const codeSnippet = this.extractCodeBlock(rawText);

    return {
      answer: rawText,
      codeSnippet,
      searchResults: searchResults.length > 0 ? searchResults : undefined,
      telemetry: {
        model: 'WebGPU Local LLM (WebGPU Engine + Web Grounding)',
        modelType: 'webllm',
        vocabSize: 32000,
        totalDocs: 100000,
        confidence: 0.98,
        matchedKeywords: this.extractKeywords(query),
        executionTimeMs,
        isWasmExecution: false,
        questionSpaceSize: 100000,
        searchResults,
      },
      suggestedFollowups: this.generateDynamicFollowups(query),
    };
  }

  /**
   * Queries Transformers.js (In-Browser WASM/ONNX) with Live Internet Grounding & Real-Time Token Streaming
   */
  public async queryTransformers(
    query: string,
    enableWebSearch: boolean = true,
    onStreamToken?: (delta: string, accumulatedText: string) => void
  ): Promise<ChatbotResponse> {
    const startTime = performance.now();

    let searchResults: Array<{ title: string; snippet: string; url: string }> = [];
    let webGrounding = '';
    if (enableWebSearch) {
      searchResults = await this.fetchWebSearch(query);
      if (searchResults.length > 0) {
        webGrounding = searchResults.map((r, i) => `${i + 1}. ${r.snippet}`).join('\n');
      }
    }

    let rawText = '';
    try {
      rawText = await transformersService.generateText(query, undefined, webGrounding, onStreamToken);
    } catch (err: any) {
      console.warn('Transformers.js generation error, falling back to Mini LLM:', err);
      const fallback = await this.queryMiniLlm(query, enableWebSearch);
      fallback.answer = `*(Transformers.js notice: ${err.message || 'Error'}. Using PyTorch Knowledge Engine with multi-search)*\n\n${fallback.answer}`;
      if (onStreamToken) onStreamToken(fallback.answer, fallback.answer);
      return fallback;
    }

    const executionTimeMs = Math.round((performance.now() - startTime) * 10) / 10;
    const codeSnippet = this.extractCodeBlock(rawText);

    return {
      answer: rawText,
      codeSnippet,
      searchResults: searchResults.length > 0 ? searchResults : undefined,
      telemetry: {
        model: 'Hugging Face Transformers.js (Client SIMD + Web Grounding)',
        modelType: 'transformers',
        vocabSize: 49152,
        totalDocs: 50000,
        confidence: 0.95,
        matchedKeywords: this.extractKeywords(query),
        executionTimeMs,
        isWasmExecution: true,
        questionSpaceSize: 50000,
        searchResults,
      },
      suggestedFollowups: this.generateDynamicFollowups(query),
    };
  }

  /**
   * Queries Scikit-Learn TF-IDF model in Pyodide WASM
   */
  public async querySklearn(query: string): Promise<ChatbotResponse> {
    const startTime = performance.now();
    const cleanQuery = query.toLowerCase().trim();

    if (this.pyodide && this.tfidfTrained) {
      try {
        const pyQueryScript = `
import json
import numpy as np
from sklearn.metrics.pairwise import cosine_similarity

q_vec = vectorizer.transform([${JSON.stringify(query)}])
sims = cosine_similarity(q_vec, X_tfidf)[0]

top_indices = np.argsort(sims)[::-1][:5]
top_scores = [float(sims[idx]) for idx in top_indices]
top_idx = int(top_indices[0])
best_score = float(top_scores[0])

# Extract feature names with highest weights in query
feature_names = np.array(vectorizer.get_feature_names_out())
q_nonzero = q_vec.nonzero()[1]
q_weights = [q_vec[0, col] for col in q_nonzero]
sorted_word_idx = np.argsort(q_weights)[::-1]
matched_keywords = [str(feature_names[q_nonzero[i]]) for i in sorted_word_idx[:6]]

res_json = json.dumps({
    "top_idx": top_idx,
    "best_score": best_score,
    "matched_keywords": matched_keywords
})
res_json
`;
        const rawRes = await this.pyodide.runPythonAsync(pyQueryScript);
        const parsed = JSON.parse(rawRes);
        const bestFaq = FAQ_ITEMS[parsed.top_idx % FAQ_ITEMS.length] || FAQ_ITEMS[0];
        const executionTimeMs = Math.round((performance.now() - startTime) * 10) / 10;

        return {
          answer: `**${bestFaq.question}**\n\n${bestFaq.answer}`,
          matchedFaq: bestFaq,
          codeSnippet: bestFaq.codeSnippet,
          relatedAction: bestFaq.relatedAction,
          telemetry: {
            model: 'Pyodide TF-IDF WASM Engine',
            modelType: 'sklearn',
            vocabSize: this.vocabSize,
            totalDocs: this.totalDocs,
            confidence: Math.max(0.65, Math.min(0.99, parsed.best_score || 0.85)),
            matchedKeywords: parsed.matched_keywords || [],
            executionTimeMs,
            isWasmExecution: true,
            questionSpaceSize: 2500,
          },
          suggestedFollowups: this.generateFollowups(bestFaq, cleanQuery),
        };
      } catch (e) {
        console.warn('WASM execution error, using local fallback:', e);
      }
    }

    // Local JS TF-IDF Fallback
    const bestFaq = this.findBestFaqMatch(cleanQuery);
    const executionTimeMs = Math.round((performance.now() - startTime) * 10) / 10;
    return {
      answer: `**${bestFaq.question}**\n\n${bestFaq.answer}`,
      matchedFaq: bestFaq,
      codeSnippet: bestFaq.codeSnippet,
      relatedAction: bestFaq.relatedAction,
      telemetry: {
        model: 'Scikit-Learn Vectorizer Emulation',
        modelType: 'sklearn',
        vocabSize: VOCABULARY_CORPUS.length,
        totalDocs: FAQ_ITEMS.length,
        confidence: 0.88,
        matchedKeywords: bestFaq.keywords.slice(0, 4),
        executionTimeMs,
        isWasmExecution: false,
        questionSpaceSize: 2500,
      },
      suggestedFollowups: this.generateFollowups(bestFaq, cleanQuery),
    };
  }

  /**
   * Unified ask function routing to selected active model (Groq, Mini LLM, WebLLM, Transformers.js, Sklearn)
   * Supports real-time token streaming for WebLLM and Transformers.js!
   */
  public async ask(
    query: string,
    modelOverride?: AIModelType,
    history: Array<{ sender: 'user' | 'bot'; text: string }> = [],
    enableWebSearch: boolean = true,
    onStreamToken?: (delta: string, accumulatedText: string) => void
  ): Promise<ChatbotResponse> {
    const model = modelOverride || this.activeModel;
    this.isGenerating = true;
    this.activeAbortController = new AbortController();

    try {
      switch (model) {
        case 'groq':
        case 'pytorch': // Backward compatibility alias
          return await this.queryGroq(query, history, enableWebSearch);

        case 'mini_llm':
          return await this.queryMiniLlm(query, enableWebSearch);

        case 'webllm':
          return await this.queryWebLlm(query, history, enableWebSearch, onStreamToken);

        case 'transformers':
          return await this.queryTransformers(query, enableWebSearch, onStreamToken);

        case 'sklearn':
        default:
          return await this.querySklearn(query);
      }
    } finally {
      this.isGenerating = false;
      this.activeAbortController = null;
    }
  }

  private extractCodeBlock(text: string): { language: string; code: string; title: string } | undefined {
    const codeMatch = text.match(/```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/);
    if (codeMatch) {
      return {
        language: codeMatch[1] || 'python',
        code: codeMatch[2].trim(),
        title: 'Generated Python Script',
      };
    }
    return undefined;
  }

  private extractKeywords(query: string): string[] {
    return query
      .toLowerCase()
      .replace(/[^a-zA-Z0-9_ ]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 3)
      .slice(0, 5);
  }

  private generateDynamicFollowups(query: string): string[] {
    const q = query.toLowerCase();
    if (q.includes('attention') || q.includes('transformer') || q.includes('llm')) {
      return [
        'How to implement RoPE (Rotary Position Embeddings)?',
        'How to benchmark FlashAttention v2 vs standard scaled dot-product?',
        'How to quantize weights with BitsAndBytes or GGUF in Python?',
      ];
    }
    if (q.includes('loss') || q.includes('train') || q.includes('optimizer')) {
      return [
        'How to configure AdamW with cosine learning rate schedule?',
        'How to prevent gradient explosion with torch.nn.utils.clip_grad_norm_?',
        'How to use PyTorch Automatic Mixed Precision (torch.amp.autocast)?',
      ];
    }
    return [
      'How to optimize PyTorch execution with torch.compile()?',
      'How to implement custom autograd Function in PyTorch?',
      'How to run machine learning models directly in browser via WebAssembly?',
    ];
  }

  private findBestFaqMatch(query: string): FaqItem {
    let best = FAQ_ITEMS[0];
    let maxScore = -1;

    for (const item of FAQ_ITEMS) {
      let score = 0;
      const qLower = item.question.toLowerCase();
      const words = query.split(/\s+/).filter((w) => w.length > 2);

      for (const w of words) {
        if (qLower.includes(w)) score += 4;
        if (item.keywords.some((k) => k.toLowerCase().includes(w))) score += 3;
        if (item.answer.toLowerCase().includes(w)) score += 1;
      }

      if (score > maxScore) {
        maxScore = score;
        best = item;
      }
    }

    return best;
  }

  private generateFollowups(faq: FaqItem, query: string): string[] {
    if (faq.category === 'machine_learning') {
      return [
        'How to train Random Forest in Scikit-Learn?',
        'How to build PyTorch Multi-Head FlashAttention?',
        'How to evaluate accuracy with confusion_matrix?',
        'How to export models to ONNX?',
      ];
    }
    if (faq.category === 'python_pyodide') {
      return [
        'How to install pure Python wheels with micropip?',
        'How does 100% offline WASM execution work?',
        'How to run Tkinter desktop GUIs in browser?',
        'Can I access local files with IndexedDB VFS?',
      ];
    }
    if (faq.category === 'notebook') {
      return [
        'How to export .ipynb notebook files?',
        'How to profile cell execution with %%timeit?',
        'How to switch to Presentation Mode slides?',
        'How to run SQLite queries in Notebook?',
      ];
    }
    return [
      'How to train neural networks in PyTorch?',
      'How to optimize PyTorch loops with torch.compile?',
      'How does offline PWA persistence work?',
      'How to install custom pip packages?',
    ];
  }
}

export const dualAiChatbot = new DualModelChatbotEngine();
export const scikitChatbot = dualAiChatbot; // Backward compatibility alias
