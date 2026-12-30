import React, { useState, useRef, useEffect } from 'react';
import { 
  MessageSquareCode, 
  Send, 
  Sparkles, 
  Globe, 
  MapPin, 
  BrainCircuit, 
  Zap, 
  RotateCcw, 
  Bot, 
  User as UserIcon, 
  Loader2,
  ExternalLink,
  ShieldCheck,
  Building,
  Calculator,
  HardHat
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { ChatMessage, GroundingMetadata } from '../services/geminiService';
import { sendChatMessage } from '../services/geminiService';

interface ChatEntry extends ChatMessage {
  id: string;
  groundingMetadata?: GroundingMetadata | null;
  thinkingUsed?: boolean;
}

export function GeminiChatbot() {
  const [messages, setMessages] = useState<ChatEntry[]>([
    {
      id: 'welcome-1',
      role: 'model',
      text: 'Hello! I am **Structura AI**, your specialized architectural, engineering, and construction intelligence agent. How can I assist you with blueprints, structural calculations, building codes, or materials procurement today?',
    },
  ]);

  const [input, setInput] = useState('');
  const [model, setModel] = useState<'gemini-3.1-pro-preview' | 'gemini-3.5-flash' | 'gemini-3.1-flash-lite'>('gemini-3.1-pro-preview');
  const [rolePreset, setRolePreset] = useState<'architect' | 'safety' | 'estimator' | 'contractor'>('architect');
  const [useThinking, setUseThinking] = useState(true);
  const [useSearch, setUseSearch] = useState(false);
  const [useMaps, setUseMaps] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const roleInstructions = {
    architect: 'You are an elite Chief Architect & Structural Engineer. Provide deep technical calculations, load path reasoning, seismic/wind analysis, and code compliance advice.',
    safety: 'You are an authoritative OSHA Safety Compliance Inspector. Focus on worker safety, fall protection, crane rigging, scaffold standards, and hazard mitigation.',
    estimator: 'You are an expert Chief Estimator. Focus on itemized material costs, unit pricing, labor formulas, scrap percentages, and procurement timing.',
    contractor: 'You are a seasoned Site General Contractor. Focus on construction sequencing, trade coordination, crane scheduling, and on-site logistics.',
  };

  const handleSend = async (textToSend?: string) => {
    const text = textToSend || input;
    if (!text.trim() || isLoading) return;

    const userMessage: ChatEntry = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: text.trim(),
    };

    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    if (!textToSend) setInput('');
    setIsLoading(true);

    try {
      const response = await sendChatMessage(
        updatedMessages.map((m) => ({ role: m.role, text: m.text })),
        {
          model,
          systemInstruction: roleInstructions[rolePreset],
          thinkingLevel: useThinking && model === 'gemini-3.1-pro-preview' ? 'HIGH' : undefined,
          useSearch,
          useMaps,
        }
      );

      const botMessage: ChatEntry = {
        id: `bot-${Date.now()}`,
        role: 'model',
        text: response.text,
        groundingMetadata: response.groundingMetadata,
        thinkingUsed: useThinking && model === 'gemini-3.1-pro-preview',
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch (err: any) {
      console.error('Chat error:', err);
      const errorMessage: ChatEntry = {
        id: `err-${Date.now()}`,
        role: 'model',
        text: `⚠️ **Error encountered:** ${err.message || 'Failed to process response.'}`,
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearHistory = () => {
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        role: 'model',
        text: 'Conversation reset. Ask any structural or construction question!',
      },
    ]);
  };

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-4">
      {/* Header Controls Bar */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        {/* Model and Role Selection */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Model Selector */}
          <div className="flex items-center gap-1 bg-zinc-950 p-1 rounded-lg border border-zinc-800 text-xs">
            <button
              type="button"
              onClick={() => setModel('gemini-3.1-pro-preview')}
              className={`px-2.5 py-1 rounded font-medium transition ${
                model === 'gemini-3.1-pro-preview'
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
              title="Complex reasoning & deep calculations"
            >
              gemini-3.1-pro
            </button>
            <button
              type="button"
              onClick={() => setModel('gemini-3.5-flash')}
              className={`px-2.5 py-1 rounded font-medium transition ${
                model === 'gemini-3.5-flash'
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
              title="General versatile tasks"
            >
              gemini-3.5-flash
            </button>
            <button
              type="button"
              onClick={() => setModel('gemini-3.1-flash-lite')}
              className={`px-2.5 py-1 rounded font-medium transition ${
                model === 'gemini-3.1-flash-lite'
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
              title="Ultra-fast low latency"
            >
              <Zap className="w-3 h-3 inline mr-1 text-yellow-400" />
              flash-lite
            </button>
          </div>

          {/* Persona / Role Selector */}
          <div className="flex items-center gap-1 bg-zinc-950 p-1 rounded-lg border border-zinc-800 text-xs">
            {[
              { id: 'architect' as const, label: 'Architect', icon: Building },
              { id: 'safety' as const, label: 'Safety (OSHA)', icon: ShieldCheck },
              { id: 'estimator' as const, label: 'Estimator', icon: Calculator },
              { id: 'contractor' as const, label: 'GC Superintendent', icon: HardHat },
            ].map((p) => {
              const Icon = p.icon;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setRolePreset(p.id)}
                  className={`flex items-center gap-1 px-2 py-1 rounded font-medium transition ${
                    rolePreset === p.id
                      ? 'bg-zinc-800 text-amber-300 border border-zinc-700'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <Icon className="w-3 h-3" />
                  <span className="hidden sm:inline">{p.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Feature Toggles: Thinking Mode, Search Grounding, Maps Grounding */}
        <div className="flex items-center gap-2 flex-wrap">
          {model === 'gemini-3.1-pro-preview' && (
            <button
              type="button"
              onClick={() => setUseThinking(!useThinking)}
              className={`flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg border transition ${
                useThinking
                  ? 'bg-purple-500/15 border-purple-500/40 text-purple-300 font-semibold'
                  : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <BrainCircuit className="w-3.5 h-3.5" />
              Thinking Mode
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setUseSearch(!useSearch);
              if (!useSearch) setUseMaps(false);
            }}
            className={`flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg border transition ${
              useSearch
                ? 'bg-blue-500/15 border-blue-500/40 text-blue-300 font-semibold'
                : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            Google Search
          </button>

          <button
            type="button"
            onClick={() => {
              setUseMaps(!useMaps);
              if (!useMaps) setUseSearch(false);
            }}
            className={`flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg border transition ${
              useMaps
                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300 font-semibold'
                : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <MapPin className="w-3.5 h-3.5" />
            Google Maps
          </button>

          <button
            type="button"
            onClick={handleClearHistory}
            className="p-1.5 text-zinc-400 hover:text-zinc-200 bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 rounded-lg transition"
            title="Reset conversation"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Chat Thread */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden shadow-lg flex flex-col h-[600px]">
        {/* Messages Scroll Area */}
        <div className="flex-1 p-4 sm:p-5 overflow-y-auto space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-start gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.role !== 'user' && (
                <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 flex-shrink-0 mt-0.5">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div
                className={`max-w-2xl rounded-xl p-3.5 text-xs leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-amber-500 text-zinc-950 font-medium ml-12 shadow-sm'
                    : 'bg-zinc-950 border border-zinc-850 text-zinc-200 mr-12 space-y-2'
                }`}
              >
                {msg.role !== 'user' && msg.thinkingUsed && (
                  <div className="flex items-center gap-1 text-[10px] text-purple-400 font-mono border-b border-zinc-800 pb-1.5 mb-1.5">
                    <BrainCircuit className="w-3 h-3" />
                    <span>High Thinking Reasoning Applied</span>
                  </div>
                )}

                <div className="prose prose-invert prose-xs max-w-none">
                  <ReactMarkdown>{msg.text}</ReactMarkdown>
                </div>

                {/* Grounding Metadata if present */}
                {msg.groundingMetadata?.groundingChunks && msg.groundingMetadata.groundingChunks.length > 0 && (
                  <div className="pt-2 border-t border-zinc-800/80 space-y-1.5">
                    <p className="text-[10px] text-zinc-400 font-semibold flex items-center gap-1">
                      <Globe className="w-3 h-3 text-blue-400" />
                      Grounded Real-Time Sources:
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {msg.groundingMetadata.groundingChunks.map((chunk, cIdx) => {
                        const title = chunk.web?.title || chunk.maps?.title || 'Verified Reference';
                        const uri = chunk.web?.uri;
                        return uri ? (
                          <a
                            key={cIdx}
                            href={uri}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[10px] bg-zinc-900 hover:bg-zinc-850 text-blue-400 hover:text-blue-300 border border-blue-500/20 px-2 py-0.5 rounded flex items-center gap-1 transition"
                          >
                            <span className="truncate max-w-[200px]">{title}</span>
                            <ExternalLink className="w-2.5 h-2.5" />
                          </a>
                        ) : (
                          <span
                            key={cIdx}
                            className="text-[10px] bg-zinc-900 text-zinc-400 border border-zinc-800 px-2 py-0.5 rounded"
                          >
                            {title}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {msg.role === 'user' && (
                <div className="w-8 h-8 rounded-lg bg-zinc-800 border border-zinc-700 flex items-center justify-center text-zinc-300 flex-shrink-0 mt-0.5">
                  <UserIcon className="w-4 h-4" />
                </div>
              )}
            </div>
          ))}

          {isLoading && (
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                <Bot className="w-4 h-4" />
              </div>
              <div className="bg-zinc-950 border border-zinc-850 rounded-xl p-3.5 text-xs text-zinc-400 flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-amber-400" />
                <span>Structura AI is calculating reasoning and formulating response...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Prompt Suggestions Bar */}
        <div className="px-4 py-2 bg-zinc-950/80 border-t border-zinc-800/80 flex items-center gap-2 overflow-x-auto scrollbar-none">
          <span className="text-[10px] text-zinc-500 font-mono whitespace-nowrap">Suggested:</span>
          {[
            'Calculate beam size for a 22ft span living room',
            'OSHA regulations for 4-story scaffold tie-backs',
            'Find concrete ready-mix suppliers nearby in Seattle',
            'Current cost estimates for structural steel W12x26',
          ].map((sug, sIdx) => (
            <button
              key={sIdx}
              type="button"
              onClick={() => handleSend(sug)}
              className="text-[10px] bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 text-zinc-300 px-2.5 py-1 rounded-full whitespace-nowrap transition"
            >
              {sug}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <div className="p-3.5 bg-zinc-950 border-t border-zinc-800 flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder={`Ask ${rolePreset} about structural design, materials, codes...`}
            className="flex-1 bg-zinc-900 border border-zinc-800 rounded-lg px-3.5 py-2.5 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-amber-500 transition"
          />
          <button
            type="button"
            onClick={() => handleSend()}
            disabled={!input.trim() || isLoading}
            className="bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold p-2.5 rounded-lg disabled:opacity-40 transition shadow-md shadow-amber-500/20"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
