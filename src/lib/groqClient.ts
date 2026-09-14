export interface AiQuota {
  used: number;
  limit: number;
  remaining: number;
  resetsAt: string;
}

export interface ChatApiResult {
  answer: string;
  codeSnippet?: {
    language: string;
    code: string;
    title: string;
  };
  searchResults?: Array<{
    title: string;
    snippet: string;
    url: string;
  }>;
  quota?: AiQuota;
  model: string;
  isError?: boolean;
  errorMessage?: string;
}

const LOCAL_STORAGE_QUOTA_KEY = 'nbonline_groq_quota_v1';

export class GroqClientService {
  private static instance: GroqClientService;
  private quotaListeners: Set<(quota: AiQuota) => void> = new Set();
  private cachedQuota: AiQuota = {
    used: 0,
    limit: 5,
    remaining: 5,
    resetsAt: new Date(Date.now() + 86400000).toISOString(),
  };

  private constructor() {
    this.loadCachedQuota();
  }

  public static getInstance(): GroqClientService {
    if (!GroqClientService.instance) {
      GroqClientService.instance = new GroqClientService();
    }
    return GroqClientService.instance;
  }

  private loadCachedQuota() {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_QUOTA_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        const today = new Date().toISOString().slice(0, 10);
        if (parsed.date === today) {
          this.cachedQuota = {
            used: parsed.used || 0,
            limit: 5,
            remaining: Math.max(0, 5 - (parsed.used || 0)),
            resetsAt: parsed.resetsAt || new Date(Date.now() + 86400000).toISOString(),
          };
        } else {
          // New day, reset quota
          this.cachedQuota = {
            used: 0,
            limit: 5,
            remaining: 5,
            resetsAt: new Date(Date.now() + 86400000).toISOString(),
          };
          this.saveCachedQuota();
        }
      }
    } catch {
      // ignore
    }
  }

  private saveCachedQuota() {
    try {
      const today = new Date().toISOString().slice(0, 10);
      localStorage.setItem(
        LOCAL_STORAGE_QUOTA_KEY,
        JSON.stringify({
          date: today,
          used: this.cachedQuota.used,
          resetsAt: this.cachedQuota.resetsAt,
        })
      );
    } catch {
      // ignore
    }
  }

  public subscribeQuota(fn: (quota: AiQuota) => void): () => void {
    this.quotaListeners.add(fn);
    fn(this.cachedQuota);
    return () => {
      this.quotaListeners.delete(fn);
    };
  }

  private notifyQuota(quota: AiQuota) {
    this.cachedQuota = quota;
    this.saveCachedQuota();
    this.quotaListeners.forEach((fn) => fn(quota));
  }

  public getCachedQuota(): AiQuota {
    return this.cachedQuota;
  }

  public async fetchLiveQuota(): Promise<AiQuota> {
    try {
      const res = await fetch('/api/ai/quota');
      if (res.ok) {
        const data = await res.json();
        this.notifyQuota(data);
        return data;
      }
    } catch (e) {
      console.warn('Could not fetch live quota, using cached:', e);
    }
    return this.cachedQuota;
  }

  public async askChat(
    prompt: string,
    history: Array<{ sender: 'user' | 'bot'; text: string }> = [],
    enableWebSearch: boolean = true
  ): Promise<ChatApiResult> {
    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          history,
          enableWebSearch,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (data.quota) {
          this.notifyQuota(data.quota);
        }
        return {
          answer: data.error || 'Rate limit or server error occurred.',
          model: 'Groq LLaMA 3.3 70B',
          isError: true,
          errorMessage: data.error,
          quota: data.quota || this.cachedQuota,
        };
      }

      if (data.quota) {
        this.notifyQuota(data.quota);
      }

      return {
        answer: data.answer,
        codeSnippet: data.codeSnippet,
        searchResults: data.searchResults,
        quota: data.quota || this.cachedQuota,
        model: data.model || 'Groq LLaMA 3.3 70B (Internet-Connected)',
      };
    } catch (err: any) {
      return {
        answer: `Network connection error: ${err.message}. Please verify your connection.`,
        model: 'Groq LLaMA 3.3 70B',
        isError: true,
        errorMessage: err.message,
        quota: this.cachedQuota,
      };
    }
  }

  public async executeCellAction(
    mode: 'explain' | 'fix' | 'optimize' | 'tests' | 'docstring',
    code: string,
    output: string = ''
  ): Promise<{ content: string; codeReplacement?: string; quota?: AiQuota; error?: string }> {
    try {
      const res = await fetch('/api/ai/cell-action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode,
          code,
          output,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        if (data.quota) this.notifyQuota(data.quota);
        return {
          content: data.error || 'Could not complete cell analysis.',
          error: data.error,
          quota: data.quota || this.cachedQuota,
        };
      }

      if (data.quota) this.notifyQuota(data.quota);

      return {
        content: data.content,
        codeReplacement: data.codeReplacement,
        quota: data.quota || this.cachedQuota,
      };
    } catch (err: any) {
      return {
        content: `Error contacting Groq AI server: ${err.message}`,
        error: err.message,
      };
    }
  }
}

export const groqClient = GroqClientService.getInstance();
