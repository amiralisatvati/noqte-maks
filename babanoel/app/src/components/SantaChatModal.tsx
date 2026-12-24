import { useEffect, useRef, useState } from 'react';
import { Send, X, Sparkles, MessageCircleHeart } from 'lucide-react';
import { PERSONAS, type PersonaId } from '../data/santaContent';
import { getFreeSantaChatReply } from '../lib/freeSantaBrain';

interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export interface ChatSeed {
  id: number;
  userText: string;
  santaReply: string;
}

interface SantaChatModalProps {
  isOpen: boolean;
  persona: PersonaId;
  userName: string;
  seededTopic?: ChatSeed | null;
  onClose: () => void;
}

const SUGGESTIONS: Record<PersonaId, string[]> = {
  kind: [
    'بابانوئل، سال ۲۰۲۷ برام چطور میشه؟',
    'امتیاز بچه خوب بودنم چنده؟',
    'آرزوم برای پول و موفقیت چیه؟',
  ],
  iranian: [
    'یه فال یلدایی برای ۲۰۲۷ برام بگیر!',
    'چرا رژیم از شنبه نشد؟',
    'درباره عشق و یار چه خبری داری؟',
  ],
  grumpy: [
    'چرا انقدر خسته‌ای؟',
    'امتیاز شیطنت من چند میشه؟',
    '۲۰۲۷ برام چطور میشه؟',
  ],
};

export function SantaChatModal({ isOpen, persona, userName, seededTopic, onClose }: SantaChatModalProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const lastSeedIdRef = useRef<number | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const pCfg = PERSONAS[persona];

  useEffect(() => {
    if (isOpen && messages.length === 0 && !seededTopic) {
      setMessages([{ role: 'model', text: pCfg.greetings[0] }]);
    }
  }, [isOpen, messages.length, pCfg.greetings, seededTopic]);

  // Inject live Silver/Ice box result into the chat and reply immediately!
  useEffect(() => {
    if (!isOpen || !seededTopic || lastSeedIdRef.current === seededTopic.id) return;
    lastSeedIdRef.current = seededTopic.id;
    setMessages((prev) => [
      ...prev,
      { role: 'user', text: seededTopic.userText },
    ]);
    setTyping(true);
    const timer = window.setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        { role: 'model', text: seededTopic.santaReply },
      ]);
      setTyping(false);
    }, 480);
    return () => window.clearTimeout(timer);
  }, [isOpen, seededTopic]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, typing]);

  if (!isOpen) return null;

  const sendMessage = (textOverride?: string) => {
    const text = (textOverride ?? input).trim();
    if (!text || typing) return;

    setMessages((prev) => [...prev, { role: 'user', text }]);
    if (!textOverride) setInput('');
    setTyping(true);

    // Quick natural typing pause before instant zero-cost smart reply
    window.setTimeout(() => {
      const reply = getFreeSantaChatReply(persona, text, userName);
      setMessages((prev) => [...prev, { role: 'model', text: reply }]);
      setTyping(false);
    }, 360);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 md:p-6 bg-[#030712]/82"
      role="dialog"
      aria-modal="true"
      aria-label={`گفتگو با ${pCfg.title}`}
      onClick={onClose}
    >
      <div
        className="glass-panel-gold relative w-full max-w-lg h-[540px] max-h-[85vh] rounded-3xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-white/12 flex items-center justify-between gap-3 bg-white/[0.03]">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#FFB703] to-[#D90429] flex items-center justify-center shadow-[0_0_16px_rgba(255,183,3,0.45)]">
              <MessageCircleHeart className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-sm md:text-base font-black text-white">{pCfg.title}</h2>
              <p className="text-[11px] text-emerald-300 flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                <span>گفتگوی سریع و رایگان قطب شمال</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="بستن چت"
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-slate-200 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
          {messages.map((m, idx) => (
            <div key={idx} className={`speech-in flex ${m.role === 'user' ? 'justify-start' : 'justify-end'}`}>
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                  m.role === 'user'
                    ? 'bg-gradient-to-b from-[#FFB703] to-[#D98A00] text-[#1A1203] font-semibold rounded-tr-sm'
                    : 'bg-white/[0.08] border border-[#FFB703]/28 text-slate-50 rounded-tl-sm'
                }`}
              >
                {m.text}
              </div>
            </div>
          ))}

          {typing && (
            <div className="flex justify-end">
              <div className="bg-white/[0.08] border border-[#FFB703]/25 rounded-2xl px-4 py-3 flex items-center gap-1.5">
                <span className="ai-dot-1 w-2 h-2 rounded-full bg-[#FFB703]" />
                <span className="ai-dot-2 w-2 h-2 rounded-full bg-[#FFD166]" />
                <span className="ai-dot-3 w-2 h-2 rounded-full bg-white" />
              </div>
            </div>
          )}
        </div>

        <div className="px-4 pb-2 flex items-center gap-2 overflow-x-auto">
          {SUGGESTIONS[persona].map((q, i) => (
            <button
              key={i}
              type="button"
              onClick={() => sendMessage(q)}
              disabled={typing}
              className="shrink-0 whitespace-nowrap rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/12 px-3 py-1.5 text-[11px] text-amber-100 transition disabled:opacity-50"
            >
              {q}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage();
          }}
          className="p-3.5 border-t border-white/12 bg-black/25 flex items-center gap-2"
        >
          <input
            type="text"
            maxLength={240}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`پیامی برای ${pCfg.title} بنویس...`}
            className="flex-1 rounded-xl bg-[#07101C]/90 border border-[#FFB703]/30 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-400/70 focus:border-[#FFB703] focus:outline-none"
          />
          <button
            type="submit"
            disabled={typing || !input.trim()}
            aria-label="ارسال پیام"
            className="w-11 h-11 rounded-xl bg-gradient-to-b from-[#FFD166] to-[#D98A00] text-[#1A1203] flex items-center justify-center shadow-[0_6px_18px_rgba(255,183,3,0.35)] hover:brightness-105 disabled:opacity-45 transition shrink-0"
          >
            <Send className="w-4 h-4 rotate-180" />
          </button>
        </form>
      </div>
    </div>
  );
}
