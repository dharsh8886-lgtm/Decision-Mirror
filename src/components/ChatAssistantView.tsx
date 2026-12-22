import { useState, useRef, useEffect } from 'react';
import { Send, Trash2, X } from 'lucide-react';
import { api } from '../lib/api';
import type { ChatMessage } from '../types/decision';

const STARTER_PROMPTS = [
  'Help me decide whether to take a higher-paying job with longer hours.',
  'What hidden questions should I ask before starting a side business?',
  'How do I weigh relocation expenses against career networking value?',
  'Explain opportunity cost for an MBA in simple everyday language.',
];

interface ChatAssistantViewProps {
  activeContext?: string | null;
  onClearContext?: () => void;
}

export function ChatAssistantView({ activeContext, onClearContext }: ChatAssistantViewProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Hi — I am your Decision Mirror assistant. Share a dilemma you are working through, and I will ask sharp follow-up questions, explain trade-offs clearly, and help you spot options you may not have considered.',
      timestamp: new Date().toISOString(),
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  async function sendMessage(textToSend?: string) {
    const text = (textToSend ?? input).trim();
    if (!text || loading) return;

    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      text,
      timestamp: new Date().toISOString(),
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setError(null);
    setLoading(true);

    try {
      const apiMessages = nextHistory.map((m) => ({ role: m.role, text: m.text }));
      const res = await api.chat({
        messages: apiMessages,
        contextSummary: activeContext || undefined,
      });
      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: 'assistant',
          text: res.reply,
          timestamp: new Date().toISOString(),
        },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send message right now.');
    } finally {
      setLoading(false);
    }
  }

  function handleReset() {
    setMessages([
      {
        id: 'welcome-reset',
        role: 'assistant',
        text: 'Fresh conversation ready. What choice or scenario would you like to explore?',
        timestamp: new Date().toISOString(),
      },
    ]);
    setError(null);
  }

  return (
    <div className="space-y-5 animate-fade-in max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-blue-300 mb-1">Conversational thinking partner</p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
            AI Reflection Assistant
          </h1>
          <p className="text-sm text-slate-300 mt-1">
            Ask clarifying questions, explore alternatives, and break down complex decisions simply.
          </p>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white cursor-pointer whitespace-nowrap"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Clear chat</span>
        </button>
      </div>

      {activeContext && (
        <div className="rounded-xl border border-blue-400/30 bg-blue-500/10 px-4 py-3 flex items-start justify-between gap-3">
          <div className="text-xs text-blue-100 leading-relaxed whitespace-pre-line">
            <span className="font-semibold text-white block mb-1">Attached decision context</span>
            {activeContext}
          </div>
          {onClearContext && (
            <button
              type="button"
              onClick={onClearContext}
              aria-label="Remove attached context"
              className="p-1 text-blue-200 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      )}

      {/* Starter Prompts */}
      {messages.length <= 1 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {STARTER_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => sendMessage(prompt)}
              className="text-left rounded-xl border border-white/[0.1] bg-white/[0.03] hover:bg-white/[0.07] px-4 py-3 text-xs text-slate-200 transition-colors cursor-pointer"
            >
              {prompt}
            </button>
          ))}
        </div>
      )}

      {/* Message Stream */}
      <div className="glass-panel rounded-2xl p-4 sm:p-6 flex flex-col min-h-[420px] max-h-[580px]">
        <div className="flex-1 overflow-y-auto space-y-4 pr-1">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                  msg.role === 'user'
                    ? 'bg-blue-600 text-white'
                    : 'bg-white/[0.05] border border-white/[0.08] text-slate-100'
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="rounded-2xl bg-white/[0.05] border border-white/[0.08] px-4 py-3 text-sm text-slate-400">
                Thinking through follow-ups and alternatives...
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>

        {error && (
          <div className="mt-3 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200">
            {error}
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage();
          }}
          className="mt-4 pt-3 border-t border-white/[0.08] flex items-end gap-2.5"
        >
          <textarea
            rows={2}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendMessage();
              }
            }}
            placeholder="Describe what you're weighing or ask a follow-up question..."
            className="flex-1 rounded-xl bg-navy-950/70 border border-slate-700/70 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-400 resize-none"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            aria-label="Send message"
            className="rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 p-3 text-white transition-colors cursor-pointer shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>

      <p className="text-xs text-slate-400">
        AI reflections do not predict future outcomes with certainty. For medical, legal, or major financial decisions, consult a qualified professional.
      </p>
    </div>
  );
}
