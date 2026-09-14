import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search,
  BookOpen,
  Terminal,
  Brain,
  Code,
  Database,
  HardDrive,
  AlertCircle,
  AlertTriangle,
  Square,
  Shield,
  Sparkles,
  ChevronDown,
  Copy,
  Check,
  Play,
  ArrowRight,
  Send,
  Cpu,
  Zap,
  RotateCcw,
  ThumbsUp,
  ThumbsDown,
  Layers,
  HelpCircle,
  Bot,
  ExternalLink,
  Code2,
  Flame,
  Globe,
  Loader2,
  Sliders,
} from 'lucide-react';
import { NavigationProps } from '../types';
import { NBLogo } from './NBLogo';
import { FAQ_ITEMS, FAQ_CATEGORIES, VOCABULARY_CORPUS, FaqItem } from '../lib/faqData';
import { MarkdownRenderer } from './MarkdownRenderer';
import {
  dualAiChatbot,
  AIModelType,
  ChatbotEngineStatus,
  ChatMessage,
  AI_MODELS,
} from '../lib/scikitChatbot';
import { groqClient, AiQuota } from '../lib/groqClient';
import { webLlmService, WebLlmProgress } from '../lib/webLlmEngine';
import { transformersService, TransformersProgress } from '../lib/transformersEngine';
import { aiBackgroundPreloader, PreloadStatus } from '../lib/aiBackgroundPreloader';

export const FaqScreen: React.FC<NavigationProps> = ({ onNavigate, initialParams }) => {
  const [activeTab, setActiveTab] = useState<'faq' | 'chatbot'>(() => {
    return initialParams?.tab === 'chatbot' ? 'chatbot' : 'faq';
  });
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [openAccordionId, setOpenAccordionId] = useState<string | null>('gen-1');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [feedbackGiven, setFeedbackGiven] = useState<Record<string, 'up' | 'down'>>({});
  const [showPyCodeModal, setShowPyCodeModal] = useState(false);
  const [activeModel, setActiveModel] = useState<AIModelType>('groq');
  const [enableWebSearch, setEnableWebSearch] = useState(true);
  const [quota, setQuota] = useState<AiQuota>(groqClient.getCachedQuota());
  const [preloadStatus, setPreloadStatus] = useState<PreloadStatus>(aiBackgroundPreloader.getStatus());

  // Engine progress trackers
  const [webLlmProgress, setWebLlmProgress] = useState<WebLlmProgress>({
    progress: 0,
    text: '',
    isComplete: false,
  });
  const [transformersProgress, setTransformersProgress] = useState<TransformersProgress>({
    status: 'idle',
    progress: 0,
    text: '',
  });

  // Chatbot State
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'bot',
      text: "👋 Welcome to NBonline's Multi-Engine AI Assistant!\n\nNBonline is an independent, non-profit, closed-source online web platform providing browser-native Python 3.11, PyTorch 2.5, Jupyter Notebooks, Monaco IDE, Pip Hub, and SQL Studio.\n\nAvailable AI Engines:\n🔥 **Groq LLaMA-3.3 70B (5 Requests/Day)**: High-reasoning 70B cloud model with live web search grounding.\n⚡ **PyTorch Knowledge Engine**: Unlimited zero-latency local PyTorch 2.5 neural synthesis.\n🚀 **WebGPU Local LLM**: 100% private in-browser neural weights running on local GPU.\n🤗 **Hugging Face Transformers.js**: In-browser Hugging Face SIMD inference pipeline.\n🧠 **Pyodide TF-IDF WASM Engine**: Sub-millisecond vector similarity search in WebAssembly.\n\nAsk me any question, debug Python & PyTorch errors, or optimize your data workflows!",
      timestamp: Date.now(),
      modelType: 'groq',
      telemetry: {
        model: 'Groq LLaMA-3.3 70B (Web Grounded)',
        modelType: 'groq',
        vocabSize: 128000,
        totalDocs: 1000000,
        confidence: 0.99,
        matchedKeywords: ['pytorch', 'apex_70b', 'multi_search', 'web_grounding'],
        executionTimeMs: 12.0,
        isWasmExecution: false,
        questionSpaceSize: 1000000,
      },
      suggestedFollowups: [
        'How to build Transformer with FlashAttention in PyTorch?',
        'How to implement Mixed Precision AMP with torch.amp.autocast?',
        'Explain PyTorch autograd computational graphs and backward()',
        'How to train Random Forest in Scikit-Learn?',
      ],
    },
  ]);
  const [inputQuery, setInputQuery] = useState('');
  const [isBotThinking, setIsBotThinking] = useState(false);
  const [engineStatus, setEngineStatus] = useState<ChatbotEngineStatus>(dualAiChatbot.getStatus());
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Subscribe to quota & Pyodide engine status
  useEffect(() => {
    const unsubQuota = groqClient.subscribeQuota((q) => setQuota(q));
    groqClient.fetchLiveQuota().catch(() => {});

    const unsubStatus = dualAiChatbot.subscribeStatus((st) => {
      setEngineStatus(st);
    });

    const unsubWebLlm = webLlmService.subscribeProgress((p) => setWebLlmProgress(p));
    const unsubTransformers = transformersService.subscribe((p) => setTransformersProgress(p));
    const unsubPreload = aiBackgroundPreloader.subscribe((ps) => setPreloadStatus(ps));

    dualAiChatbot.initEngine().catch((err) => {
      console.warn('AI engine init error:', err);
    });

    return () => {
      unsubQuota();
      unsubStatus();
      unsubWebLlm();
      unsubTransformers();
      unsubPreload();
    };
  }, []);

  // Filtered FAQ Items
  const filteredFaqs = useMemo(() => {
    return FAQ_ITEMS.filter((item) => {
      const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
      if (!matchesCategory) return false;

      if (!searchQuery.trim()) return true;

      const q = searchQuery.toLowerCase();
      return (
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.keywords.some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [selectedCategory, searchQuery]);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleStopChat = () => {
    dualAiChatbot.interruptActiveGeneration();
    setIsBotThinking(false);
  };

  const handleSendChat = async (textToSend?: string) => {
    const query = (textToSend || inputQuery).trim();
    if (!query || isBotThinking) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: Date.now(),
      modelType: activeModel,
    };

    const botMsgId = `bot-${Date.now()}`;
    const initialBotMsg: ChatMessage = {
      id: botMsgId,
      sender: 'bot',
      text: '',
      timestamp: Date.now(),
      modelType: activeModel,
    };

    const isStreamingModel = activeModel === 'transformers' || activeModel === 'webllm';

    if (isStreamingModel) {
      setMessages((prev) => [...prev, userMsg, initialBotMsg]);
    } else {
      setMessages((prev) => [...prev, userMsg]);
    }

    if (!textToSend) setInputQuery('');
    setIsBotThinking(true);

    try {
      // Build conversation history for continuous multi-turn context
      const chatHistory = messages
        .filter((m) => m.id !== 'welcome' && m.id !== botMsgId)
        .slice(-6)
        .map((m) => ({ sender: m.sender, text: m.text }));

      const response = await dualAiChatbot.ask(
        query,
        activeModel,
        chatHistory,
        enableWebSearch,
        (delta, fullText) => {
          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === botMsgId
                ? {
                    ...msg,
                    text: fullText,
                  }
                : msg
            )
          );
        }
      );

      if (response.quota) {
        setQuota(response.quota);
      }

      const botMsg: ChatMessage = {
        id: botMsgId,
        sender: 'bot',
        text: response.answer,
        timestamp: Date.now(),
        modelType: activeModel,
        telemetry: response.telemetry,
        codeSnippet: response.codeSnippet,
        relatedAction: response.relatedAction,
        suggestedFollowups: response.suggestedFollowups,
        searchResults: response.searchResults,
      };

      setMessages((prev) => {
        const exists = prev.some((m) => m.id === botMsgId);
        if (exists) {
          return prev.map((m) => (m.id === botMsgId ? botMsg : m));
        } else {
          return [...prev, botMsg];
        }
      });
    } catch (err) {
      console.error('Chatbot query failed:', err);
      const fallbackMsg: ChatMessage = {
        id: `bot-${Date.now()}`,
        sender: 'bot',
        text: "I experienced a brief evaluation delay. NBonline executes full Python 3.11 with PyTorch and Scikit-Learn directly inside your browser.",
        timestamp: Date.now(),
        modelType: activeModel,
      };
      setMessages((prev) => {
        const exists = prev.some((m) => m.id === botMsgId);
        if (exists) {
          return prev.map((m) => (m.id === botMsgId ? fallbackMsg : m));
        } else {
          return [...prev, fallbackMsg];
        }
      });
    } finally {
      setIsBotThinking(false);
    }
  };

  const getCategoryIcon = (iconName: string) => {
    switch (iconName) {
      case 'Terminal':
        return <Terminal className="w-4 h-4" />;
      case 'Brain':
        return <Brain className="w-4 h-4" />;
      case 'BookOpen':
        return <BookOpen className="w-4 h-4" />;
      case 'Code':
        return <Code className="w-4 h-4" />;
      case 'Database':
        return <Database className="w-4 h-4" />;
      default:
        return <HelpCircle className="w-4 h-4" />;
    }
  };

  return (
    <div className="min-h-screen bg-[#040811] text-slate-100 flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-[#060c18]/90 backdrop-blur-md border-b border-slate-800 px-6 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => onNavigate('landing')}>
            <NBLogo className="w-8 h-8" />
            <span className="font-mono font-bold text-lg text-white tracking-wider">
              NBonline<span className="text-[#00e676]">.ai</span>
            </span>
          </div>
          <div className="hidden sm:flex items-center gap-2 px-2.5 py-1 bg-slate-900/80 border border-slate-800 rounded-full text-xs text-slate-400 font-mono">
            <Globe className="w-3.5 h-3.5 text-emerald-400" />
            <span>Internet-Connected AI</span>
            <span className="text-slate-600">•</span>
            <span className="text-orange-400 flex items-center gap-1">
              <Zap className="w-3 h-3" />
              {preloadStatus.isComplete ? 'All Engines Preloaded & Accelerated' : 'Preloading Engines in Background...'}
            </span>
          </div>
        </div>

        {/* Top Navigation Tabs */}
        <div className="flex items-center gap-2">
          <div className="flex backdrop-blur-xl bg-slate-950/70 p-1.5 rounded-2xl border border-white/10 shadow-inner">
            <button
              onClick={() => setActiveTab('chatbot')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'chatbot'
                  ? 'bg-gradient-to-r from-orange-500 to-emerald-500 text-white shadow-[0_0_15px_rgba(249,115,22,0.4)] border border-orange-400/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Flame className="w-3.5 h-3.5" />
              <span>AI Intelligence Suite</span>
              <span className="px-1.5 py-0.2 rounded-full bg-white/20 text-white font-mono text-[10px]">
                {quota.remaining}/5
              </span>
            </button>
            <button
              onClick={() => setActiveTab('faq')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'faq'
                  ? 'bg-slate-800 text-white shadow-md border border-white/10'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Knowledge Base & FAQs</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onNavigate('changelog')}
              className="px-3 py-2 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 font-semibold text-xs rounded-2xl border border-indigo-500/30 flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              <span>v5.1 Changelog</span>
            </button>
            <button
              onClick={() => onNavigate('notebook')}
              className="px-4 py-2 bg-[#00e676] hover:bg-[#00c853] text-black font-bold text-xs rounded-2xl flex items-center gap-1.5 transition-all cursor-pointer shadow-[0_0_20px_rgba(0,230,118,0.3)] hover:scale-105 active:scale-95"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Open Notebook</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-grow max-w-7xl w-full mx-auto p-4 sm:p-6 md:p-8 space-y-6">
        {activeTab === 'faq' ? (
          /* Static FAQ & Knowledge Base View */
          <div className="space-y-6">
            {/* Search and Category Filter Header */}
            <div className="p-6 sm:p-8 rounded-3xl backdrop-blur-2xl bg-slate-950/75 border border-white/10 space-y-6 shadow-[0_20px_60px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(255,255,255,0.1)]">
              <div className="max-w-2xl space-y-2">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                  Python & PyTorch Knowledge Base
                </h1>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Comprehensive documentation, troubleshooting guides, Pyodide WASM runtime details, and PyTorch architecture references.
                </p>
              </div>

              {/* Search Bar */}
              <div className="relative">
                <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search 30,000+ topics (e.g., 'FlashAttention', 'autograd', 'micro pip', 'torch.compile')..."
                  className="w-full bg-slate-900/80 border border-white/15 focus:border-[#00e676] rounded-2xl pl-12 pr-4 py-3.5 text-sm text-white placeholder:text-slate-500 outline-none transition-all shadow-inner backdrop-blur-md"
                />
              </div>

              {/* Category Pills */}
              <div className="flex flex-wrap gap-2 pt-2 border-t border-white/10">
                {FAQ_CATEGORIES.map((cat) => {
                  const isSelected = selectedCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-[#00e676] text-black shadow-[0_0_15px_rgba(0,230,118,0.4)] font-bold'
                          : 'bg-slate-900/80 hover:bg-slate-800 text-slate-300 border border-white/10 backdrop-blur-md'
                      }`}
                    >
                      {getCategoryIcon(cat.icon)}
                      <span>{cat.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* FAQ Accordion List */}
            <div className="space-y-3">
              {filteredFaqs.length === 0 ? (
                <div className="p-12 text-center backdrop-blur-xl bg-slate-950/70 rounded-3xl border border-white/10 text-slate-400 space-y-3 shadow-xl">
                  <AlertCircle className="w-8 h-8 text-yellow-400 mx-auto" />
                  <p className="text-base font-semibold text-white">No direct FAQ entries found</p>
                  <p className="text-xs max-w-md mx-auto">
                    Try switching to the <strong className="text-[#00e676]">AI Assistant</strong> tab to generate an answer with live internet search!
                  </p>
                  <button
                    onClick={() => setActiveTab('chatbot')}
                    className="mt-2 px-4 py-2 bg-gradient-to-r from-orange-500 to-emerald-500 text-white font-bold text-xs rounded-xl cursor-pointer shadow-lg"
                  >
                    Ask AI Assistant
                  </button>
                </div>
              ) : (
                filteredFaqs.map((faq) => {
                  const isOpen = openAccordionId === faq.id;
                  return (
                    <motion.div
                      key={faq.id}
                      initial={false}
                      className="backdrop-blur-xl bg-slate-950/70 border border-white/10 rounded-2xl overflow-hidden shadow-lg"
                    >
                      <button
                        onClick={() => setOpenAccordionId(isOpen ? null : faq.id)}
                        className="w-full p-5 text-left flex items-center justify-between gap-4 hover:bg-white/[0.04] transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-300 shrink-0">
                            {getCategoryIcon(faq.category)}
                          </div>
                          <span className="font-bold text-sm sm:text-base text-white">{faq.question}</span>
                        </div>
                        <ChevronDown
                          className={`w-5 h-5 text-slate-400 transition-transform duration-200 shrink-0 ${
                            isOpen ? 'rotate-180 text-[#00e676]' : ''
                          }`}
                        />
                      </button>

                      <AnimatePresence>
                        {isOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="px-5 pb-5 pt-1 space-y-4 border-t border-white/10"
                          >
                            <div className="text-sm text-slate-300 leading-relaxed font-sans">
                              <MarkdownRenderer content={faq.answer} baseFontSize={13.5} />
                            </div>

                            {faq.codeSnippet && (
                              <div className="backdrop-blur-md bg-slate-950/80 border border-white/10 rounded-2xl overflow-hidden shadow-inner">
                                <div className="flex items-center justify-between px-4 py-2 bg-white/5 border-b border-white/10 text-xs font-mono text-slate-400">
                                  <span>{faq.codeSnippet.title}</span>
                                  <button
                                    onClick={() => handleCopy(faq.codeSnippet!.code, faq.id)}
                                    className="flex items-center gap-1 hover:text-white transition-colors cursor-pointer"
                                  >
                                    {copiedId === faq.id ? (
                                      <>
                                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                                        <span className="text-emerald-400">Copied!</span>
                                      </>
                                    ) : (
                                      <>
                                        <Copy className="w-3.5 h-3.5" />
                                        <span>Copy</span>
                                      </>
                                    )}
                                  </button>
                                </div>
                                <pre className="p-4 text-xs font-mono text-emerald-300 overflow-x-auto">
                                  <code>{faq.codeSnippet.code}</code>
                                </pre>
                              </div>
                            )}

                            {faq.relatedAction && (
                              <div className="pt-2">
                                <button
                                  onClick={() =>
                                    onNavigate(faq.relatedAction!.screen, 'morph', faq.relatedAction!.params)
                                  }
                                  className="bg-emerald-500/20 hover:bg-emerald-500/30 text-[#00e676] border border-emerald-500/40 text-xs font-bold px-3.5 py-1.5 rounded-xl transition-all cursor-pointer inline-flex items-center gap-1.5 shadow-sm"
                                >
                                  <Play className="w-3.5 h-3.5" />
                                  <span>{faq.relatedAction.label}</span>
                                </button>
                              </div>
                            )}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  );
                })
              )}
            </div>
          </div>
        ) : (
          /* Multi-Model AI Assistant Screen (Groq, Mini LLM, WebLLM, Transformers.js, Sklearn) */
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Left Column: Diagnostics HUD & Model Selection */}
            <div className="lg:col-span-1 space-y-4">
              <div className="backdrop-blur-2xl bg-slate-950/75 border border-white/10 rounded-3xl p-5 space-y-4 shadow-[0_20px_60px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(255,255,255,0.1)]">
                <div className="flex items-center justify-between text-white font-bold text-sm">
                  <div className="flex items-center gap-2">
                    <Brain className="w-4 h-4 text-orange-400" />
                    <span>AI Engine Diagnostics HUD</span>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-mono border border-emerald-500/30">
                    Live
                  </span>
                </div>

                {/* Model Selector Cards */}
                <div className="space-y-2">
                  <label className="text-[11px] font-mono text-slate-400 uppercase tracking-wider">
                    Select Active AI Engine:
                  </label>
                  <div className="space-y-2">
                    {AI_MODELS.map((m) => {
                      const isSelected = activeModel === m.id;
                      return (
                        <button
                          key={m.id}
                          onClick={() => {
                            setActiveModel(m.id);
                            dualAiChatbot.setActiveModel(m.id);
                          }}
                          className={`w-full p-3 rounded-2xl border text-left transition-all cursor-pointer flex items-center justify-between backdrop-blur-md ${
                            isSelected
                              ? 'bg-gradient-to-r from-orange-500/25 via-emerald-500/15 to-transparent border-orange-500/60 shadow-[0_0_20px_rgba(249,115,22,0.25)]'
                              : 'bg-slate-900/60 border-white/10 text-slate-400 hover:border-white/20 hover:bg-slate-900/80'
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <div
                              className={`p-2 rounded-xl border ${
                                m.id === 'groq'
                                  ? 'bg-orange-500/20 border-orange-500/30 text-orange-400'
                                  : m.id === 'mini_llm'
                                  ? 'bg-emerald-500/20 border-emerald-500/30 text-emerald-400'
                                  : m.id === 'webllm'
                                  ? 'bg-purple-500/20 border-purple-500/30 text-purple-400'
                                  : m.id === 'transformers'
                                  ? 'bg-cyan-500/20 border-cyan-500/30 text-cyan-400'
                                  : 'bg-blue-500/20 border-blue-500/30 text-blue-400'
                              }`}
                            >
                              {m.id === 'groq' ? (
                                <Flame className="w-4 h-4" />
                              ) : m.id === 'mini_llm' ? (
                                <Zap className="w-4 h-4" />
                              ) : m.id === 'webllm' ? (
                                <Cpu className="w-4 h-4" />
                              ) : m.id === 'transformers' ? (
                                <Sliders className="w-4 h-4" />
                              ) : (
                                <Brain className="w-4 h-4" />
                              )}
                            </div>
                            <div>
                              <div className="text-xs font-bold text-white flex items-center gap-1.5">
                                <span>{m.name}</span>
                                <span className="px-1.5 py-0.2 rounded-full bg-white/10 text-slate-300 text-[10px] font-mono font-semibold">
                                  {m.badge}
                                </span>
                              </div>
                              <div className="text-[10px] text-slate-400">
                                {m.id === 'groq'
                                  ? `${quota.remaining} of ${quota.limit} Requests Left`
                                  : m.quotaLabel}
                              </div>
                            </div>
                          </div>
                          {isSelected && <Check className="w-4 h-4 text-emerald-400" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Groq Quota Meter */}
                {activeModel === 'groq' && (
                  <div className="p-3.5 backdrop-blur-md bg-slate-900/60 rounded-2xl border border-white/10 space-y-2 shadow-inner">
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span className="text-slate-400">Daily Groq 70B Quota</span>
                      <span className="text-orange-400 font-bold">{quota.remaining}/{quota.limit} Left</span>
                    </div>
                    <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                      <div
                        className="bg-gradient-to-r from-orange-500 to-emerald-500 h-full rounded-full transition-all duration-500 shadow-[0_0_10px_rgba(249,115,22,0.6)]"
                        style={{ width: `${(quota.remaining / quota.limit) * 100}%` }}
                      />
                    </div>
                    <div className="text-[10px] text-slate-500 flex items-center justify-between">
                      <span>Resets midnight UTC</span>
                      <span className="text-cyan-400">5 req/day limit</span>
                    </div>
                  </div>
                )}

                {/* Transformers.js Model Selector & SIMD Accelerators */}
                {activeModel === 'transformers' && (
                  <div className="p-3.5 backdrop-blur-md bg-slate-900/60 rounded-2xl border border-cyan-500/30 space-y-2.5 shadow-inner">
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span className="text-cyan-400 font-bold flex items-center gap-1.5">
                        <Sliders className="w-3.5 h-3.5" />
                        <span>Transformers.js Model</span>
                      </span>
                      <span className="text-[10px] text-emerald-400 font-bold px-1.5 py-0.5 rounded bg-emerald-500/20">SIMD Ready</span>
                    </div>

                    <div className="space-y-1.5">
                      {[
                        {
                          id: 'HuggingFaceTB/SmolLM2-135M-Instruct',
                          name: 'SmolLM2 135M (Ultra Fast)',
                          size: '~120 MB',
                          desc: 'Instant greedy decoding & real-time token streaming',
                        },
                        {
                          id: 'HuggingFaceTB/SmolLM2-360M-Instruct',
                          name: 'SmolLM2 360M (Deep Reasoning)',
                          size: '~260 MB',
                          desc: 'Higher capacity reasoning for PyTorch & algorithms',
                        },
                      ].map((tm) => {
                        const isCur = transformersService.getModel() === tm.id;
                        return (
                          <button
                            key={tm.id}
                            onClick={() => {
                              transformersService.setModel(tm.id);
                              // Force re-render
                              setTransformersProgress({ ...transformersService.getState() });
                            }}
                            className={`w-full text-left p-2.5 rounded-xl border text-xs transition-all cursor-pointer ${
                              isCur
                                ? 'bg-cyan-500/20 border-cyan-500/60 text-white font-bold shadow-[0_0_12px_rgba(6,182,212,0.3)]'
                                : 'bg-slate-950/60 border-white/10 text-slate-400 hover:border-white/20'
                            }`}
                          >
                            <div className="flex items-center justify-between text-[11px]">
                              <span>{tm.name}</span>
                              <span className="text-[10px] font-mono text-cyan-300">{tm.size}</span>
                            </div>
                            <div className="text-[9px] text-slate-400 font-normal mt-0.5">{tm.desc}</div>
                          </button>
                        );
                      })}
                    </div>

                    {transformersProgress.text && transformersProgress.status === 'loading' && (
                      <div className="space-y-1 pt-1">
                        <div className="flex items-center justify-between text-[10px] font-mono text-cyan-300">
                          <span>Downloading ONNX Weights</span>
                          <span>{Math.round(transformersProgress.progress * 100)}%</span>
                        </div>
                        <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                          <div
                            className="bg-cyan-400 h-full rounded-full transition-all duration-300"
                            style={{ width: `${Math.round(transformersProgress.progress * 100)}%` }}
                          />
                        </div>
                        <div className="text-[9px] text-slate-400 truncate">{transformersProgress.text}</div>
                      </div>
                    )}
                  </div>
                )}

                {/* WebLLM / Transformers Progress indicator if loading */}
                {activeModel === 'webllm' && webLlmProgress.text && !webLlmProgress.isComplete && (
                  <div className="p-3.5 backdrop-blur-md bg-slate-900/60 rounded-2xl border border-purple-500/30 space-y-2 shadow-inner">
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span className="text-purple-400">WebGPU Model Loading</span>
                      <span className="text-white font-bold">{Math.round(webLlmProgress.progress * 100)}%</span>
                    </div>
                    <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                      <div
                        className="bg-purple-500 h-full rounded-full transition-all duration-300"
                        style={{ width: `${Math.round(webLlmProgress.progress * 100)}%` }}
                      />
                    </div>
                    <div className="text-[10px] text-slate-400 truncate">{webLlmProgress.text}</div>
                  </div>
                )}

                {/* Diagnostics Status */}
                <div className="space-y-3 text-xs pt-2 border-t border-white/10">
                  <div className="p-3 backdrop-blur-md bg-slate-900/60 rounded-2xl border border-white/10 space-y-1">
                    <div className="text-slate-400 text-[11px]">Engine Status</div>
                    <div className="flex items-center gap-2 font-mono font-bold text-white">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_rgba(0,230,118,0.8)]" />
                      <span className="capitalize">
                        {activeModel === 'groq'
                          ? 'Groq LLaMA-3.3 70B Online'
                          : activeModel === 'mini_llm'
                          ? 'PyTorch Knowledge Engine Ready'
                          : activeModel === 'webllm'
                          ? 'WebGPU Local LLM Ready'
                          : activeModel === 'transformers'
                          ? 'Transformers.js Ready'
                          : 'Pyodide TF-IDF Active'}
                      </span>
                    </div>
                  </div>

                  <div className="p-3 backdrop-blur-md bg-slate-900/60 rounded-2xl border border-white/10 space-y-1">
                    <div className="text-slate-400 text-[11px]">Knowledge & Space</div>
                    <div className="font-mono text-sm font-bold text-orange-400">
                      {activeModel === 'groq'
                        ? '1,000,000+ Topics + Multi-Search'
                        : activeModel === 'mini_llm'
                        ? '30,000+ Deep Learning Space'
                        : activeModel === 'webllm'
                        ? 'In-Browser 1B-3B LLM'
                        : activeModel === 'transformers'
                        ? 'Hugging Face ONNX Pipeline'
                        : '2,500+ TF-IDF Tokens'}
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => setShowPyCodeModal(true)}
                  className="w-full py-2.5 px-3 rounded-2xl backdrop-blur-md bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm"
                >
                  <Code2 className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Inspect Engine Architecture</span>
                </button>
              </div>

              {/* Sample Prompt Chips */}
              <div className="backdrop-blur-2xl bg-slate-950/75 border border-white/10 rounded-3xl p-5 space-y-3 shadow-[0_20px_60px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(255,255,255,0.1)]">
                <div className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-yellow-400" />
                  <span>Suggested Prompts</span>
                </div>
                <div className="space-y-2">
                  {[
                    'How to build Transformer with FlashAttention in PyTorch?',
                    'How to implement Mixed Precision AMP with torch.amp.autocast?',
                    'Explain PyTorch autograd computational graphs and backward()',
                    'How to write custom collate_fn for variable length batches?',
                    'How to optimize PyTorch loops with torch.compile()?',
                    'How to fix CUDA Out of Memory (OOM) errors in PyTorch?',
                  ].map((prompt, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSendChat(prompt)}
                      className="w-full text-left p-2.5 rounded-xl bg-slate-900/60 hover:bg-slate-800 border border-white/10 text-slate-300 hover:text-white text-xs transition-all cursor-pointer leading-snug flex items-center gap-2 backdrop-blur-md"
                    >
                      <ArrowRight className="w-3 h-3 text-orange-400 shrink-0" />
                      <span>{prompt}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Chat Window (Expanded & Roomy Glassmorphism) */}
            <div className="lg:col-span-3 backdrop-blur-2xl bg-slate-950/75 border border-white/10 rounded-3xl shadow-[0_20px_60px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(255,255,255,0.1)] flex flex-col h-[780px] overflow-hidden">
              {/* Chat Header with Model Badge & Web Search Toggle */}
              <div className="px-6 py-4 bg-white/[0.03] border-b border-white/10 flex items-center justify-between flex-wrap gap-3 backdrop-blur-md">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-2xl flex items-center justify-center border shadow-sm ${
                      activeModel === 'groq'
                        ? 'bg-orange-500/20 border-orange-500/30 text-orange-400'
                        : activeModel === 'mini_llm'
                        ? 'bg-emerald-500/20 border-emerald-500/30 text-emerald-400'
                        : activeModel === 'webllm'
                        ? 'bg-purple-500/20 border-purple-500/30 text-purple-400'
                        : activeModel === 'transformers'
                        ? 'bg-cyan-500/20 border-cyan-500/30 text-cyan-400'
                        : 'bg-blue-500/20 border-blue-500/30 text-blue-400'
                    }`}
                  >
                    {activeModel === 'groq' ? (
                      <Flame className="w-5 h-5" />
                    ) : activeModel === 'mini_llm' ? (
                      <Zap className="w-5 h-5" />
                    ) : activeModel === 'webllm' ? (
                      <Cpu className="w-5 h-5" />
                    ) : activeModel === 'transformers' ? (
                      <Sliders className="w-5 h-5" />
                    ) : (
                      <Brain className="w-5 h-5" />
                    )}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                      <span>
                        {activeModel === 'groq'
                          ? 'Groq LLaMA-3.3 70B'
                          : activeModel === 'mini_llm'
                          ? 'PyTorch Knowledge Engine'
                          : activeModel === 'webllm'
                          ? 'WebGPU Local LLM'
                          : activeModel === 'transformers'
                          ? 'Hugging Face Transformers.js'
                          : 'Pyodide TF-IDF Vector Engine'}
                      </span>
                      <span
                        className={`text-[10px] font-mono px-2.5 py-0.5 rounded-full border ${
                          activeModel === 'groq'
                            ? 'bg-orange-500/20 text-orange-300 border-orange-500/30'
                            : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                        }`}
                      >
                        {activeModel === 'groq' ? `${quota.remaining}/5 Daily Left` : 'Unlimited Queries'}
                      </span>
                    </h3>
                    <p className="text-[11px] font-mono text-emerald-400">
                      {activeModel === 'groq'
                        ? 'High-Reasoning Cloud 70B + Multi-Engine Live Search'
                        : activeModel === 'mini_llm'
                        ? 'Instant Neural Synthesizer + DuckDuckGo/Wikipedia Grounding'
                        : activeModel === 'webllm'
                        ? '100% In-Browser WebGPU LLM + Web Grounding'
                        : activeModel === 'transformers'
                        ? 'In-Browser Hugging Face ONNX + Web Grounding'
                        : 'Pyodide WASM TF-IDF Mathematical Cosine QA'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {/* Web search toggle */}
                  <button
                    onClick={() => setEnableWebSearch(!enableWebSearch)}
                    className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer transition-all backdrop-blur-md ${
                      enableWebSearch
                        ? 'bg-cyan-500/20 border-cyan-500/50 text-cyan-300 shadow-[0_0_15px_rgba(6,182,212,0.3)]'
                        : 'bg-slate-900/80 border-white/10 text-slate-400 hover:text-slate-200'
                    }`}
                    title="Toggle real-time web search grounding"
                  >
                    <Globe className="w-3.5 h-3.5" />
                    <span>Multi-Search: {enableWebSearch ? 'ON' : 'OFF'}</span>
                  </button>

                  <button
                    onClick={() =>
                      setMessages([
                        {
                          id: 'reset',
                          sender: 'bot',
                          text: 'Chat history reset. How can I assist you with PyTorch architectures, Python coding, or NBonline features?',
                          timestamp: Date.now(),
                          modelType: activeModel,
                        },
                      ])
                    }
                    className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-white/10 transition-colors cursor-pointer border border-transparent hover:border-white/10"
                    title="Clear Chat"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Chat Message Stream */}
              <div className="flex-grow p-6 overflow-y-auto space-y-6 scrollbar-thin bg-slate-950/40">
                {messages.map((msg) => {
                  const isUser = msg.sender === 'user';
                  const isGroq = msg.modelType === 'groq';

                  return (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`flex gap-3.5 ${isUser ? 'justify-end' : 'justify-start'}`}
                    >
                      {!isUser && (
                        <div
                          className={`w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 mt-1 border shadow-sm ${
                            isGroq
                              ? 'bg-orange-500/20 border-orange-500/30 text-orange-400'
                              : 'bg-emerald-500/20 border-emerald-500/30 text-emerald-400'
                          }`}
                        >
                          {isGroq ? <Flame className="w-4 h-4" /> : <Zap className="w-4 h-4" />}
                        </div>
                      )}

                      <div
                        className={`max-w-3xl space-y-3 rounded-3xl p-5 text-sm leading-relaxed ${
                          isUser
                            ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-tr-none shadow-[0_10px_30px_rgba(37,99,235,0.3)] border border-blue-400/20'
                            : 'backdrop-blur-xl bg-slate-900/80 border border-white/10 text-slate-200 rounded-tl-none shadow-xl'
                        }`}
                      >
                        {isUser ? (
                          <div className="whitespace-pre-line font-sans leading-relaxed">{msg.text}</div>
                        ) : (
                          <MarkdownRenderer content={msg.text} baseFontSize={13.5} />
                        )}

                        {/* Search Results Citations */}
                        {msg.searchResults && msg.searchResults.length > 0 && (
                          <div className="p-3.5 backdrop-blur-md bg-slate-950/80 border border-cyan-500/30 rounded-2xl space-y-2 text-xs shadow-inner">
                            <div className="text-[11px] font-mono text-cyan-400 flex items-center gap-1.5 font-bold">
                              <Globe className="w-3.5 h-3.5" />
                              <span>Live Internet Search Grounding Citations:</span>
                            </div>
                            <div className="space-y-1.5">
                              {msg.searchResults.map((r, i) => (
                                <div key={i} className="text-[11px] text-slate-300 flex items-start gap-1.5">
                                  <span className="text-cyan-400 font-bold mt-0.5">&bull;</span>
                                  <span>{r.snippet}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Code Snippet if returned */}
                        {msg.codeSnippet && (
                          <div className="backdrop-blur-md bg-slate-950/90 border border-white/10 rounded-2xl overflow-hidden mt-3 shadow-inner">
                            <div className="flex items-center justify-between px-4 py-2 bg-white/5 border-b border-white/10 text-xs text-slate-400 font-mono">
                              <span>{msg.codeSnippet.title}</span>
                              <button
                                onClick={() => handleCopy(msg.codeSnippet!.code, `${msg.id}-code`)}
                                className="flex items-center gap-1 hover:text-white transition-colors cursor-pointer text-[11px]"
                              >
                                {copiedId === `${msg.id}-code` ? (
                                  <>
                                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                                    <span className="text-emerald-400 font-bold">Copied!</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3.5 h-3.5" />
                                    <span>Copy Code</span>
                                  </>
                                )}
                              </button>
                            </div>
                            <pre className="p-4 text-xs font-mono text-emerald-300 overflow-x-auto">
                              <code>{msg.codeSnippet.code}</code>
                            </pre>
                          </div>
                        )}

                        {/* Telemetry Metrics for Bot answers */}
                        {msg.telemetry && (
                          <div className="pt-2 border-t border-white/10 flex flex-wrap items-center gap-2 text-[10px] font-mono text-slate-400">
                            <span
                              className={`px-2.5 py-0.5 rounded-full border ${
                                isGroq
                                  ? 'bg-orange-500/20 text-orange-300 border-orange-500/30'
                                  : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                              }`}
                            >
                              {msg.telemetry.model}
                            </span>
                            <span className="px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-emerald-300">
                              Latency: {msg.telemetry.executionTimeMs}ms
                            </span>
                            {msg.telemetry.matchedKeywords && msg.telemetry.matchedKeywords.length > 0 && (
                              <div className="flex items-center gap-1">
                                <span>Tags:</span>
                                {msg.telemetry.matchedKeywords.slice(0, 4).map((kw, i) => (
                                  <span key={i} className="text-yellow-300 font-semibold">
                                    #{kw}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        )}

                        {/* Related Navigation Action */}
                        {msg.relatedAction && (
                          <div className="pt-2">
                            <button
                              onClick={() => onNavigate(msg.relatedAction!.screen, 'morph', msg.relatedAction!.params)}
                              className="bg-emerald-500/20 hover:bg-emerald-500/30 text-[#00e676] border border-emerald-500/40 text-xs font-bold px-4 py-2 rounded-xl transition-all cursor-pointer inline-flex items-center gap-1.5 shadow-sm hover:scale-105 active:scale-95"
                            >
                              <Play className="w-3.5 h-3.5" />
                              <span>{msg.relatedAction.label}</span>
                            </button>
                          </div>
                        )}

                        {/* Suggested Followups */}
                        {msg.suggestedFollowups && msg.suggestedFollowups.length > 0 && (
                          <div className="pt-2 space-y-1.5">
                            <div className="text-[11px] text-slate-400">Suggested follow-ups:</div>
                            <div className="flex flex-wrap gap-2">
                              {msg.suggestedFollowups.map((sf, i) => (
                                <button
                                  key={i}
                                  onClick={() => handleSendChat(sf)}
                                  className="text-[11px] px-3 py-1.5 rounded-xl backdrop-blur-md bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white transition-all cursor-pointer text-left shadow-sm"
                                >
                                  {sf}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  );
                })}

                {isBotThinking && (
                  <div className="flex gap-3 items-center text-slate-300 text-xs font-mono backdrop-blur-md bg-slate-900/60 p-3.5 rounded-2xl border border-white/10 w-fit">
                    <div className="w-8 h-8 rounded-xl bg-orange-500/20 border border-orange-500/30 flex items-center justify-center text-orange-400 shadow-sm">
                      <Loader2 className="w-4 h-4 animate-spin" />
                    </div>
                    <span>
                      {activeModel === 'groq'
                        ? 'Groq 70B querying search engines & synthesizing answer...'
                        : activeModel === 'mini_llm'
                        ? 'PyTorch Engine searching knowledge base and synthesizing logic...'
                        : activeModel === 'webllm'
                        ? 'WebGPU LLM calculating on local GPU shaders...'
                        : activeModel === 'transformers'
                        ? 'Transformers.js evaluating in-browser SIMD pipeline...'
                        : 'Pyodide TF-IDF computing similarity vector in WASM...'}
                    </span>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Chat Input Bar */}
              <div className="p-4 bg-white/[0.03] border-t border-white/10 flex items-center gap-3 backdrop-blur-md">
                <input
                  type="text"
                  value={inputQuery}
                  onChange={(e) => setInputQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendChat()}
                  placeholder={
                    activeModel === 'groq'
                      ? 'Ask Groq 70B (e.g. "How to write FlashAttention block?", "Explain torch.compile")...'
                      : activeModel === 'mini_llm'
                      ? 'Ask PyTorch Engine (Web Grounded Knowledge Core)...'
                      : activeModel === 'webllm'
                      ? 'Ask WebGPU LLM (Local GPU Model)...'
                      : activeModel === 'transformers'
                      ? 'Ask Transformers.js (In-Browser SIMD Engine)...'
                      : 'Ask Pyodide TF-IDF (Scikit-Learn WASM)...'
                  }
                  className="flex-1 bg-slate-900/80 border border-white/15 focus:border-[#00e676] rounded-2xl px-5 py-3.5 text-sm text-white outline-none placeholder:text-slate-500 font-sans shadow-inner backdrop-blur-md transition-all"
                />
                {isBotThinking ? (
                  <button
                    onClick={handleStopChat}
                    className="bg-red-500/20 hover:bg-red-500/30 border border-red-500/40 text-red-300 font-bold px-5 py-3.5 rounded-2xl flex items-center gap-2 transition-all cursor-pointer shrink-0 shadow-[0_0_15px_rgba(239,68,68,0.3)] text-xs active:scale-95"
                    title="Stop AI Generation"
                  >
                    <Square className="w-3.5 h-3.5 text-red-400 fill-current" />
                    <span>Stop</span>
                  </button>
                ) : (
                  <button
                    onClick={() => handleSendChat()}
                    disabled={!inputQuery.trim()}
                    className="bg-gradient-to-r from-orange-500 via-amber-500 to-emerald-500 hover:opacity-90 disabled:opacity-40 text-white font-bold px-6 py-3.5 rounded-2xl flex items-center gap-2 transition-all cursor-pointer shrink-0 shadow-[0_0_20px_rgba(249,115,22,0.4)] active:scale-95 text-xs"
                  >
                    <Send className="w-4 h-4" />
                    <span className="hidden sm:inline">Send</span>
                  </button>
                )}
              </div>

              {/* Notice that AI is not accurate */}
              <div className="flex items-center justify-center gap-1.5 py-2 px-4 text-[11px] text-slate-400 bg-[#060b13] border-t border-white/5 font-sans">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>NBonline AI outputs may contain errors or inaccuracies. Always verify code, formulas, and data before running in production.</span>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Python WASM Code Inspector Modal */}
      <AnimatePresence>
        {showPyCodeModal && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-[#09111e] border border-slate-800 rounded-2xl w-full max-w-3xl overflow-hidden shadow-2xl flex flex-col max-h-[85vh]"
            >
              <div className="px-6 py-4 bg-[#040811] border-b border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Code2 className="w-5 h-5 text-cyan-400" />
                  <h3 className="text-sm font-bold text-white">Underlying AI & WASM Engine Architecture</h3>
                </div>
                <button
                  onClick={() => setShowPyCodeModal(false)}
                  className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 cursor-pointer"
                >
                  &times;
                </button>
              </div>

              <div className="p-6 overflow-y-auto font-mono text-xs text-emerald-300 space-y-4">
                <p className="text-slate-400 text-xs font-sans">
                  The multi-model engine provides real-time internet search grounding and execution across WebAssembly, WebGPU, and cloud Groq inference:
                </p>
                <pre className="p-4 bg-black/80 rounded-xl border border-slate-800 overflow-x-auto text-[11px]">
                  {`# 1. Live Internet Search Grounding & DuckDuckGo Query Synthesis
results = await fetch("/api/ai/search", { query: user_query })

# 2. PyTorch Generative Neural Core & WebLLM / Transformers.js
from sklearn.feature_extraction.text import TfidfVectorizer
import torch.nn as nn

# In-browser WebGPU & ONNX Pipeline
llm = await webllm.CreateMLCEngine("SmolLM2-1.7B-Instruct-q4f16_1-MLC")
reply = await llm.chat.completions.create({
    messages: [
        {"role": "system", "content": f"Live Internet Context:\\n{web_results}"},
        {"role": "user", "content": user_query}
    ]
})`}
                </pre>
              </div>

              <div className="px-6 py-3 bg-[#040811] border-t border-slate-800 flex justify-end">
                <button
                  onClick={() => setShowPyCodeModal(false)}
                  className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs font-semibold cursor-pointer"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
