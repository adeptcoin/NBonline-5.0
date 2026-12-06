import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';

dotenv.config();

const PORT = 3000;
const GROQ_API_KEY = process.env.GROQ_API_KEY || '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';
const DAILY_LIMIT = 5;

// In-memory daily rate limit tracker: key = IP:YYYY-MM-DD
const dailyUsageTracker: Record<string, number> = {};

// High-speed in-memory LRU search and response cache
interface CacheEntry<T> {
  data: T;
  timestamp: number;
}
const searchCache = new Map<string, CacheEntry<Array<{ title: string; snippet: string; url: string }>>>();
const chatResponseCache = new Map<string, CacheEntry<any>>();
const CACHE_TTL_MS = 1000 * 60 * 60 * 2; // 2 hours

function getFromCache<T>(cache: Map<string, CacheEntry<T>>, key: string): T | null {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.timestamp > CACHE_TTL_MS) {
    cache.delete(key);
    return null;
  }
  return entry.data;
}

function setInCache<T>(cache: Map<string, CacheEntry<T>>, key: string, data: T) {
  if (cache.size > 500) {
    // Evict oldest entries
    const firstKey = cache.keys().next().value;
    if (firstKey) cache.delete(firstKey);
  }
  cache.set(key, { data, timestamp: Date.now() });
}

function getClientKey(req: express.Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  const ip = typeof forwarded === 'string' ? forwarded.split(',')[0].trim() : req.socket.remoteAddress || 'client';
  const today = new Date().toISOString().slice(0, 10);
  return `${ip}:${today}`;
}

function getQuotaStatus(req: express.Request) {
  const key = getClientKey(req);
  const used = dailyUsageTracker[key] || 0;
  const remaining = Math.max(0, DAILY_LIMIT - used);
  const tomorrow = new Date();
  tomorrow.setUTCHours(24, 0, 0, 0);

  return {
    used,
    limit: DAILY_LIMIT,
    remaining,
    resetsAt: tomorrow.toISOString(),
  };
}

/**
 * Perform ultra-fast multi-engine live web search (DuckDuckGo, Wikipedia, PyPI) with in-memory caching
 */
async function performWebSearch(query: string): Promise<Array<{ title: string; snippet: string; url: string; engine?: string }>> {
  const normalizedKey = query.toLowerCase().trim().slice(0, 100);
  const cached = getFromCache(searchCache, normalizedKey);
  if (cached) {
    return cached;
  }

  const results: Array<{ title: string; snippet: string; url: string; engine?: string }> = [];
  const cleanQ = encodeURIComponent(query.slice(0, 100));

  // Search Engine 1: DuckDuckGo HTML & Instant Answers
  const ddgPromise = (async () => {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 1400);

      const response = await fetch(`https://html.duckduckgo.com/html/?q=${cleanQ}`, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml',
          'Accept-Language': 'en-US,en;q=0.9',
        },
        signal: controller.signal,
      }).finally(() => clearTimeout(timeoutId));

      if (response.ok) {
        const html = await response.text();
        const snippetRegex = /<a class="result__snippet[^"]*"[^>]*href="([^"]*)"[^>]*>(.*?)<\/a>/gis;
        const titleRegex = /<a class="result__url[^"]*"[^>]*>(.*?)<\/a>/gis;
        let match;
        let count = 0;
        while ((match = snippetRegex.exec(html)) !== null && count < 3) {
          const rawUrl = match[1] || '';
          const rawSnippet = (match[2] || '').replace(/<[^>]+>/g, '').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&#x27;/g, "'").trim();
          if (rawSnippet && rawSnippet.length > 20) {
            results.push({
              title: `DuckDuckGo Result: ${rawSnippet.slice(0, 40)}...`,
              snippet: rawSnippet,
              url: rawUrl.startsWith('//') ? `https:${rawUrl}` : rawUrl,
              engine: 'DuckDuckGo Web',
            });
            count++;
          }
        }
      }
    } catch {
      // Ignore timeout
    }
  })();

  // Search Engine 2: Wikipedia REST / OpenSearch API (for algorithms, CS terms, PyTorch, Python topics)
  const wikiPromise = (async () => {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 1200);

      // Extract core search noun
      const firstWord = query.replace(/[?.,!]/g, '').trim().split(/\s+/).slice(0, 3).join(' ');
      const wikiUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(firstWord)}`;

      const res = await fetch(wikiUrl, {
        headers: { 'User-Agent': 'NBonline-PyTorch-IDE/2.0' },
        signal: controller.signal,
      }).finally(() => clearTimeout(timeoutId));

      if (res.ok) {
        const data = await res.json();
        if (data.extract && data.extract.length > 30) {
          results.push({
            title: `Wikipedia: ${data.title}`,
            snippet: data.extract,
            url: data.content_urls?.desktop?.page || `https://en.wikipedia.org/wiki/${encodeURIComponent(data.title)}`,
            engine: 'Wikipedia Knowledge',
          });
        }
      }
    } catch {
      // Ignore timeout
    }
  })();

  // Search Engine 3: PyPI Package Index Search (for python libraries)
  const pypiPromise = (async () => {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 1200);

      const words = query.toLowerCase().replace(/[^a-z0-9_-]/g, ' ').split(/\s+/).filter(w => w.length >= 3);
      const targetPkg = words.find(w => !['how', 'what', 'why', 'use', 'code', 'error', 'install', 'import', 'python', 'with', 'from', 'does'].includes(w));
      if (targetPkg) {
        const pypiUrl = `https://pypi.org/pypi/${encodeURIComponent(targetPkg)}/json`;
        const res = await fetch(pypiUrl, {
          signal: controller.signal,
        }).finally(() => clearTimeout(timeoutId));

        if (res.ok) {
          const data = await res.json();
          if (data.info && data.info.summary) {
            results.push({
              title: `PyPI Package: ${data.info.name} v${data.info.version}`,
              snippet: `${data.info.summary} (Author: ${data.info.author || 'Open Source'}, License: ${data.info.license || 'Open Source'})`,
              url: data.info.project_url || data.info.package_url || `https://pypi.org/project/${data.info.name}/`,
              engine: 'PyPI Index',
            });
          }
        }
      }
    } catch {
      // Ignore timeout
    }
  })();

  await Promise.allSettled([ddgPromise, wikiPromise, pypiPromise]);

  if (results.length > 0) {
    setInCache(searchCache, normalizedKey, results);
  }
  return results;
}

async function startServer() {
  const app = express();

  app.use(express.json({ limit: '10mb' }));

  // Static files in /public (sw.js, dictionary.txt, manifest.json, WASM files)
  app.use(express.static(path.join(process.cwd(), 'public')));

  // Explicit handler for Service Worker to ensure correct JavaScript MIME type and PWA headers
  app.get('/sw.js', (req, res) => {
    res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
    res.setHeader('Service-Worker-Allowed', '/');
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.sendFile(path.join(process.cwd(), 'public', 'sw.js'));
  });

  // Explicit handler for dictionary.txt
  app.get('/dictionary.txt', (req, res) => {
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.sendFile(path.join(process.cwd(), 'public', 'dictionary.txt'));
  });

  // 1. Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: Date.now() });
  });

  // 2. Quota check endpoint
  app.get('/api/ai/quota', (req, res) => {
    const quota = getQuotaStatus(req);
    res.json(quota);
  });

  // 3. Live Web Search endpoint
  app.post('/api/ai/search', async (req, res) => {
    const { query } = req.body;
    if (!query) {
      return res.status(400).json({ error: 'Query is required' });
    }
    const results = await performWebSearch(query);
    res.json({ query, results });
  });

  // 4. Groq LLM Chat endpoint with Internet Grounding & 5 req/day limit
  app.post('/api/ai/chat', async (req, res) => {
    try {
      const { prompt, history = [], enableWebSearch = true, systemContext = '' } = req.body;

      if (!prompt || typeof prompt !== 'string') {
        return res.status(400).json({ error: 'Prompt is required' });
      }

      const clientKey = getClientKey(req);
      const used = dailyUsageTracker[clientKey] || 0;

      if (used >= DAILY_LIMIT) {
        return res.status(429).json({
          error: `Daily limit reached (${DAILY_LIMIT}/${DAILY_LIMIT} requests used today). Quota resets at midnight UTC.`,
          quota: getQuotaStatus(req),
        });
      }

      // 1. Optional Internet Grounding
      let webContext = '';
      let searchResults: Array<{ title: string; snippet: string; url: string }> = [];

      if (enableWebSearch) {
        searchResults = await performWebSearch(prompt);
        if (searchResults.length > 0) {
          webContext = `\n\n[LIVE INTERNET SEARCH GROUNDING]:\n` + searchResults.map((r, i) => `${i + 1}. ${r.snippet} (Source: ${r.url})`).join('\n');
        }
      }

      // 2. Build system instruction
      const systemPrompt = `You are NBonline's Groq LLaMA-3.3 70B AI Assistant, powered by Groq high-speed cloud intelligence with real-time internet access.

[CRITICAL PLATFORM DEFINITION]:
- NBonline (nbonline.org) is an INDEPENDENT, NON-PROFIT, CLOSED-SOURCE ONLINE WEB PLATFORM & SERVICE.
- It is NOT created by, affiliated with, or part of python.org or the Python Software Foundation (PSF).
- It is NOT an open-source library or installable Python package on PyPI (there is no \`pip install nbonline\`).
- NBonline is an online browser workspace providing interactive Jupyter Notebooks (.ipynb), Monaco IDE, Pip Hub package installer, SQL Studio, Data Profiler, Desktop GUI Simulator, and Slide Presenter running Python 3.11 in Pyodide WebAssembly.
- IF live internet search results return irrelevant or hallucinated details (e.g. about 'Vortex GPU' or python.org official tools), IGNORE those search results regarding NBonline's identity.

You possess deep expertise in:
- NBonline Online Web Platform: Independent non-profit closed-source online service for Python 3.11, PyTorch 2.5, Jupyter Notebooks (.ipynb), Monaco IDE, Pip Hub, SQL Studio, Data Profiler, Desktop GUI Simulator, and Slide Presenter.
- PyTorch 2.5: Tensors, Autograd, torch.nn, SDPA FlashAttention, Transformers, RoPE, RMSNorm, SwiGLU, torch.compile, AMP mixed precision, DDP, FSDP, custom autograd Functions, hooks, and CUDA OOM debugging.
- Python 3.11 Data Science: NumPy, Pandas, Scikit-Learn, Matplotlib inline rendering, SciPy, SymPy, and Pyodide WebAssembly.

Response Formatting Guidelines:
- Format ALL outputs strictly in rich Markdown (headings, bullet points, bold text, numbered lists, tables, blockquotes).
- When providing Python code, always enclose it in standard markdown code blocks (\`\`\`python ... \`\`\`) with descriptive comments and type annotations.
- Provide direct, helpful, technically precise explanations without dry fluff.${systemContext ? `\n\n[USER ENVIRONMENT CONTEXT]:\n${systemContext}` : ''}${webContext}`;

      const messages = [
        { role: 'system', content: systemPrompt },
        ...history.slice(-6).map((m: { sender: string; text: string }) => ({
          role: m.sender === 'user' ? 'user' : 'assistant',
          content: m.text,
        })),
        { role: 'user', content: prompt },
      ];

      // Check response cache for identical single queries
      const queryCacheKey = `${prompt.trim().toLowerCase()}_${enableWebSearch}`;
      if (history.length === 0) {
        const cachedAnswer = getFromCache(chatResponseCache, queryCacheKey);
        if (cachedAnswer) {
          return res.json({
            ...cachedAnswer,
            quota: getQuotaStatus(req),
            cached: true,
          });
        }
      }

      // 3. Call Groq API with optimized low-latency settings
      const groqResponse = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${GROQ_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          messages,
          temperature: 0.5,
          max_tokens: 1536,
          top_p: 0.9,
        }),
      });

      if (!groqResponse.ok) {
        const errorText = await groqResponse.text();
        console.error('Groq API Error:', groqResponse.status, errorText);
        return res.status(groqResponse.status).json({
          error: `Groq API responded with status ${groqResponse.status}: ${errorText.slice(0, 200)}`,
        });
      }

      const groqData = await groqResponse.json();
      const answerContent = groqData.choices?.[0]?.message?.content || 'No response generated.';

      // Increment usage
      dailyUsageTracker[clientKey] = (dailyUsageTracker[clientKey] || 0) + 1;
      const updatedQuota = getQuotaStatus(req);

      // Extract code snippet if present
      let extractedCode: { code: string; language: string; title: string } | undefined;
      const codeBlockMatch = /```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/.exec(answerContent);
      if (codeBlockMatch) {
        extractedCode = {
          language: codeBlockMatch[1] || 'python',
          code: codeBlockMatch[2].trim(),
          title: 'Generated Python Code',
        };
      }

      const responsePayload = {
        answer: answerContent,
        codeSnippet: extractedCode,
        searchResults,
        model: 'Groq LLaMA 3.3 70B (Internet-Connected)',
      };

      if (history.length === 0 && !answerContent.includes('error')) {
        setInCache(chatResponseCache, queryCacheKey, responsePayload);
      }

      res.json({
        ...responsePayload,
        quota: updatedQuota,
      });
    } catch (err: any) {
      console.error('Chat endpoint error:', err);
      res.status(500).json({ error: err.message || 'Internal server error' });
    }
  });

  // 5. Specialized Notebook Cell Copilot Analysis
  app.post('/api/ai/cell-action', async (req, res) => {
    try {
      const { mode, code, output = '', question = '' } = req.body;

      const clientKey = getClientKey(req);
      const used = dailyUsageTracker[clientKey] || 0;

      if (used >= DAILY_LIMIT) {
        return res.status(429).json({
          error: `Daily limit reached (${DAILY_LIMIT}/${DAILY_LIMIT} requests used today). Quota resets at midnight UTC.`,
          quota: getQuotaStatus(req),
        });
      }

      // Clean raw code: strip line numbers (1:, L1:) and JSON wrappers if present
      let cleanCode = typeof code === 'string' ? code.trim() : '';
      if (cleanCode.startsWith('{') && cleanCode.endsWith('}')) {
        try {
          const parsed = JSON.parse(cleanCode);
          cleanCode = parsed.source ? (Array.isArray(parsed.source) ? parsed.source.join('') : parsed.source) : (parsed.content || cleanCode);
        } catch {}
      }
      const lineNumRegex = /^\s*(?:\d+[:|]|\d+\s*\||L\d+:|\[\d+\])\s*/;
      const codeLines = cleanCode.split('\n');
      const nonEmpties = codeLines.filter(l => l.trim().length > 0);
      if (nonEmpties.length > 0 && nonEmpties.filter(l => lineNumRegex.test(l)).length / nonEmpties.length >= 0.3) {
        cleanCode = codeLines.map(l => l.replace(lineNumRegex, '')).join('\n');
      }

      let systemPrompt = 'You are NBonline\'s senior Python / PyTorch AI engineer. Always read the actual Python code directly, ignoring line numbers or JSON metadata. Provide deep debugging, clear root-cause explanations, and clean executable Python code in ```python ... ``` blocks. Follow NBonline dictionary terminology.';
      let userPrompt = '';

      switch (mode) {
        case 'explain':
          userPrompt = `Explain the following Python code in detail. Break down the core logic, tensor dimensions, time/space complexity, and mathematical mechanism:\n\`\`\`python\n${cleanCode}\n\`\`\``;
          break;
        case 'fix':
        case 'debug':
          userPrompt = `The following Python code encountered an issue or runtime error.\nCode:\n\`\`\`python\n${cleanCode}\n\`\`\`\n${output ? `Error Output / Traceback:\n\`\`\`\n${output}\n\`\`\`\n` : ''}\nPerform deep debugging: identify all syntax errors, logic flaws, type mismatches, or exception causes. Explain the root cause clearly, fix all bugs, add proper exception handling, and return the complete corrected code in a \`\`\`python ... \`\`\` block.`;
          break;
        case 'optimize':
          userPrompt = `Optimize the following Python/PyTorch code for maximum throughput, vectorization, GPU execution, and PyTorch 2.5 best practices (e.g. torch.compile, AMP autocast, vectorized NumPy):\n\`\`\`python\n${cleanCode}\n\`\`\`\nProvide the optimized code in a \`\`\`python ... \`\`\` block and explain the performance gains.`;
          break;
        case 'tests':
          userPrompt = `Write a comprehensive unittest test suite for the following Python code:\n\`\`\`python\n${cleanCode}\n\`\`\`\nProvide the complete test suite in a \`\`\`python ... \`\`\` block.`;
          break;
        case 'docstring':
          userPrompt = `Add PEP 257 docstrings and comprehensive Python type annotations to the following code:\n\`\`\`python\n${cleanCode}\n\`\`\`\nReturn the fully documented code in a \`\`\`python ... \`\`\` block.`;
          break;
        default:
          userPrompt = question || `Analyze and debug the following code:\n\`\`\`python\n${cleanCode}\n\`\`\``;
      }

      const groqResponse = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${GROQ_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
          temperature: 0.4,
          max_tokens: 2048,
        }),
      });

      if (!groqResponse.ok) {
        const errorText = await groqResponse.text();
        return res.status(groqResponse.status).json({
          error: `Groq error: ${errorText.slice(0, 200)}`,
        });
      }

      const groqData = await groqResponse.json();
      const content = groqData.choices?.[0]?.message?.content || '';

      dailyUsageTracker[clientKey] = (dailyUsageTracker[clientKey] || 0) + 1;
      const updatedQuota = getQuotaStatus(req);

      // Extract code block
      let extractedCode = '';
      const codeMatch = /```python\n([\s\S]*?)```/.exec(content) || /```\n([\s\S]*?)```/.exec(content);
      if (codeMatch) {
        extractedCode = codeMatch[1].trim();
      }

      res.json({
        content,
        codeReplacement: extractedCode || undefined,
        quota: updatedQuota,
      });
    } catch (err: any) {
      console.error('Cell action error:', err);
      res.status(500).json({ error: err.message || 'Internal server error' });
    }
  });

  // 5b. Static documentation route
  app.get('/docs', (_req, res) => {
    res.redirect(301, '/docs/');
  });
  app.use('/docs', express.static(path.join(process.cwd(), 'public/docs')));
  app.get(['/404', '/404.html'], (_req, res) => {
    res.status(404).sendFile(path.join(process.cwd(), 'public/404.html'));
  });

  // 6. Vite middleware for dev or static serving in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
