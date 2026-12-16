import React, { useRef, useState } from 'react';
import { Bot, MessageCircle, Send, X } from 'lucide-react';
import { buildWhatsAppUrl } from '../config/contact';
import { PageRoute } from '../types';

interface FloatingAssistantProps {
  onNavigate: (page: PageRoute) => void;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

const STARTER_PROMPTS = [
  'Which service fits a growing startup?',
  'What do your pricing packages cost?',
  'How does the Free SEO Audit work?',
];

export const FloatingAssistant: React.FC<FloatingAssistantProps> = ({ onNavigate }) => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Hello! I am Spark, the LeadSparks strategy assistant. Ask me about our SEO, Paid Ads, Web Development, Pricing Packages, or how to book a free audit.',
    },
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const endRef = useRef<HTMLDivElement | null>(null);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || sending) return;

    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setErrorMsg('');
    setSending(true);

    setTimeout(() => endRef.current?.scrollIntoView({ behavior: 'smooth' }), 40);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: messages.slice(-6).map((m) => ({ role: m.role, text: m.text })),
        }),
      });
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        setErrorMsg(
          'Live AI chat requires the Node.js server runtime. Please use WhatsApp or the Contact form to reach our team.',
        );
        return;
      }
      const data = (await res.json()) as { reply?: string; error?: string };
      if (!res.ok || !data.reply) {
        setErrorMsg(
          data.error || 'Could not reach the assistant right now. Please try again.',
        );
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: `a_${Date.now()}`,
            role: 'assistant',
            text: data.reply as string,
          },
        ]);
      }
    } catch {
      setErrorMsg('Network issue while contacting the assistant. Please try again.');
    } finally {
      setSending(false);
      setTimeout(() => endRef.current?.scrollIntoView({ behavior: 'smooth' }), 40);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-3">
      {open && (
        <section
          aria-label="LeadSparks AI Assistant"
          className="w-[min(360px,calc(100vw-2rem))] bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden flex flex-col max-h-[500px]"
        >
          <div className="bg-[#0A1628] text-white px-4 py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <Bot className="w-4 h-4 text-blue-400 shrink-0" />
              <div className="truncate">
                <p className="font-display text-sm font-bold leading-tight">
                  LeadSparks Assistant
                </p>
                <p className="text-[11px] text-slate-400 leading-tight">
                  Strategy, Pricing & Services Q&A
                </p>
              </div>
            </div>
            <button
              type="button"
              aria-label="Close AI assistant"
              onClick={() => setOpen(false)}
              className="p-1 text-slate-300 hover:text-white rounded"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${
                  msg.role === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                <div
                  className={`max-w-[85%] px-3.5 py-2.5 rounded-xl text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
                    msg.role === 'user'
                      ? 'bg-blue-600 text-white'
                      : 'bg-white border border-slate-200 text-slate-800'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {sending && (
              <div className="flex justify-start">
                <div className="px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-500">
                  Thinking...
                </div>
              </div>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700"
              >
                {errorMsg}
              </div>
            )}

            {messages.length <= 2 && !sending && (
              <div className="pt-1 flex flex-wrap gap-1.5">
                {STARTER_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => void sendMessage(prompt)}
                    className="text-left text-[11px] px-2.5 py-1.5 bg-white border border-slate-200 hover:border-blue-400 text-slate-700 rounded-lg transition-colors"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}
            <div ref={endRef} />
          </div>

          <div className="px-3 py-2 bg-white border-t border-slate-200 flex items-center justify-between text-[11px]">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onNavigate('contact');
              }}
              className="font-medium text-blue-600 hover:text-blue-800"
            >
              Book Consultation →
            </button>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onNavigate('services');
              }}
              className="font-medium text-slate-600 hover:text-slate-900"
            >
              View Pricing
            </button>
          </div>

          <form
            onSubmit={handleSubmit}
            className="p-2.5 bg-white border-t border-slate-200 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about services or pricing..."
              maxLength={800}
              className="flex-1 min-w-0 px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              aria-label="Send message"
              className="p-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white rounded-lg transition-colors shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </section>
      )}

      {/* Compact bottom-right floating action bar (44px height) */}
      <div className="flex items-center gap-2.5">
        <a
          href={buildWhatsAppUrl(
            'Hello LeadSparks, I would like to discuss digital marketing services.',
          )}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat with LeadSparks on WhatsApp"
          className="h-11 px-3.5 inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg shadow-md transition-colors whitespace-nowrap"
        >
          <MessageCircle className="w-4 h-4 shrink-0" />
          <span className="hidden sm:inline">WhatsApp</span>
        </a>

        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-label={open ? 'Close AI strategy chat' : 'Open AI strategy chat'}
          className="h-11 px-3.5 inline-flex items-center gap-2 bg-[#0A1628] hover:bg-slate-800 text-white text-xs font-semibold rounded-lg border border-slate-700 shadow-md transition-colors whitespace-nowrap"
        >
          <Bot className="w-4 h-4 text-blue-400 shrink-0" />
          <span>{open ? 'Close Chat' : 'Ask Spark AI'}</span>
        </button>
      </div>
    </div>
  );
};
