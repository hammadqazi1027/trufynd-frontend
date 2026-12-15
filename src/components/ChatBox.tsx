/**
 * FILE: web/src/components/ChatBox.tsx
 * WHAT: Floating Trufynd assistant chat box with voice, Urdu translation and quick replies.
 */
import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Bot, MessageCircle, Mic, Send, X } from 'lucide-react';
import type { Listing, SearchResponse } from '../lib/types';
import { api } from '../lib/api';
import { cn, formatPKR } from '../lib/format';
import { BandBadge } from './BandBadge';
import { fallbackPhoto } from '../lib/images';
import { useVoiceInput } from '../lib/voice';
import { translateToEnglish } from '../lib/translate';
import { safeImageUrl } from '../lib/url';
import { chatIntentReply } from '../lib/chatIntent';

interface Message {
  id: number;
  role: 'assistant' | 'user';
  text: string;
  translation?: string;
  chips?: Array<{ key: string; label: string }>;
  items?: Listing[];
  query?: string;
}

const QUICK_PROMPTS = [
  '3 bed house in F-8 under 5 crore',
  'Flats for rent in Islamabad',
  'Cars under 40 lakh',
];

export function ChatBox() {
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [lang, setLang] = useState<'en' | 'ur'>('en');
  const [sending, setSending] = useState(false);
  const [nextId, setNextId] = useState(2);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      role: 'assistant',
      text: 'Hi — I can search Zameen, PakWheels and OLX for you. Ask in English or Urdu, by typing or with the microphone. Try “3 bed house in F-8 under 5 crore”.',
      chips: [{ key: 'tip', label: 'English + Urdu voice' }],
    },
  ]);
  const bottomRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (open) bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, open, sending]);

  const send = async (text: string, sourceLang: 'en' | 'ur' = 'en') => {
    const original = text.trim();
    if (!original || sending) return;
    const userMessage: Message = { id: nextId, role: 'user', text: original };
    setMessages((prev) => [...prev, userMessage]);
    setNextId((id) => id + 1);
    setInput('');
    setSending(true);

    const intentReply = chatIntentReply(original);
    if (intentReply) {
      await new Promise((resolve) => window.setTimeout(resolve, 250));
      setMessages((prev) => [...prev, { id: nextId + 1, role: 'assistant', text: intentReply }]);
      setNextId((id) => id + 2);
      setSending(false);
      return;
    }

    let query = original;
    if (sourceLang === 'ur') {
      const translated = await translateToEnglish(original, 'ur');
      if (!translated.translated) {
        setMessages((prev) => [
          ...prev,
          {
            id: nextId + 1,
            role: 'assistant',
            text: 'I could not translate that Urdu query. Please try again, or type the search in English.',
          },
        ]);
        setNextId((id) => id + 2);
        setSending(false);
        return;
      }
      query = translated.text;
      if (query !== original) {
        setMessages((prev) =>
          prev.map((message) => (message.id === userMessage.id ? { ...message, translation: query } : message)),
        );
      }
    }

    try {
      const res = await api.get<SearchResponse>(`/listings?q=${encodeURIComponent(query)}&pageSize=3`);
      const chips = res.parsed?.chips || [];
      const parsedFilters = res.parsed?.filters || {};
      const noFilters = Boolean(res.parsed) && Object.keys(parsedFilters).length === 0;
      const total = res.total;
      const itemCount = noFilters ? 0 : res.items.slice(0, 3).length;
      const reply = noFilters
        ? 'I could not find a search in that sentence. Tell me a city, a category or a budget — for example “house for rent in Islamabad” or “cars under 40 lakh”.'
        : total > 0
          ? `I found ${total.toLocaleString('en-PK')} matching listing${total === 1 ? '' : 's'}. ${itemCount === 1 ? 'Here is the top match' : `Here are ${itemCount} with their trust scores`}.`
          : 'I could not find a match for that sentence. Try a category, a city, a sector or a budget — for example “plots in Islamabad under 2 crore”.';
      setMessages((prev) => [
        ...prev,
        {
          id: nextId + 1,
          role: 'assistant',
          text: reply,
          chips,
          items: noFilters ? [] : res.items.slice(0, 3),
          query: noFilters ? '' : query,
        },
      ]);
      setNextId((id) => id + 2);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: nextId + 1,
          role: 'assistant',
          text: 'I could not reach the listing index just now. Please try again in a moment.',
        },
      ]);
      setNextId((id) => id + 2);
    } finally {
      setSending(false);
    }
  };

  const voice = useVoiceInput(lang, (transcript) => {
    setInput(transcript);
    void send(transcript, lang);
  });

  if (location.pathname === '/assistant') return null;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className={cn(
          'fixed bottom-5 right-5 z-[75] inline-flex items-center gap-2 rounded-full bg-forest px-4 py-3.5 text-[12px] font-extrabold text-white shadow-lift transition hover:-translate-y-0.5 hover:bg-forest-deep sm:bottom-6 sm:right-6',
          open && 'scale-0 opacity-0',
        )}
        aria-label="Open Trufynd assistant"
      >
        <MessageCircle size={17} />
        <span className="hidden sm:inline">Ask Trufynd</span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Trufynd assistant"
          className="fixed inset-x-3 bottom-3 z-[76] flex max-h-[82vh] flex-col overflow-hidden rounded-[1.6rem] border border-line bg-cream shadow-lift animate-fade-up sm:inset-x-auto sm:bottom-6 sm:right-6 sm:w-[390px]"
        >
          <div className="flex items-center justify-between bg-forest px-4 py-3.5 text-white">
            <div className="flex items-center gap-2.5">
              <span className="grid h-8 w-8 place-items-center rounded-xl bg-surface/12">
                <Bot size={17} />
              </span>
              <div>
                <p className="text-[12px] font-extrabold">Trufynd Assistant</p>
                <p className="text-[11px] font-semibold text-white/55">Conversational search · not a live agent</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Link
                to="/assistant"
                onClick={() => setOpen(false)}
                className="hidden rounded-full bg-surface/10 px-2.5 py-1.5 text-[11px] font-extrabold text-white/75 hover:bg-surface/20 sm:inline-block"
              >
                Full page
              </Link>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="grid h-8 w-8 place-items-center rounded-full bg-surface/10 hover:bg-surface/20"
                aria-label="Close assistant"
              >
                <X size={15} />
              </button>
            </div>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto px-3 py-4">
            {messages.map((message) => (
              <div key={message.id} className={cn('flex', message.role === 'user' ? 'justify-end' : 'justify-start')}>
                <div className={cn('max-w-[92%]', message.role === 'user' && 'max-w-[85%]')}>
                  <div
                    className={cn(
                      'rounded-2xl px-3.5 py-2.5 text-[11.5px] leading-5',
                      message.role === 'user'
                        ? 'rounded-br-md bg-forest text-white'
                        : 'rounded-bl-md border border-line bg-surface text-ink/80',
                    )}
                  >
                    {message.text}
                    {message.role === 'user' && message.translation && (
                      <span className="mt-1 block border-t border-white/15 pt-1 text-[11px] font-semibold leading-4 text-white/55">
                        Translated: {message.translation}
                      </span>
                    )}
                  </div>

                  {message.chips && message.chips.length > 0 && (
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {message.chips.map((chip, index) => (
                        <span key={`${chip.key}-${index}`} className="rounded-full bg-mint-soft px-2 py-1 text-[11px] font-bold text-forest">
                          {chip.label}
                        </span>
                      ))}
                    </div>
                  )}

                  {message.items && message.items.length > 0 && (
                    <div className="mt-2 space-y-1.5">
                      {message.items.map((item) => (
                        <Link
                          key={item.uid}
                          to={`/listing/${item.uid}`}
                          onClick={() => setOpen(false)}
                          className="flex items-center gap-2 rounded-xl border border-line bg-surface p-1.5 transition hover:border-forest/25 hover:shadow-soft"
                        >
                          <img
                            src={safeImageUrl(item.cover) || fallbackPhoto(item.group)}
                            alt=""
                            className="h-12 w-14 shrink-0 rounded-lg object-cover"
                            onError={(event) => { event.currentTarget.src = fallbackPhoto(item.group); }}
                          />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[11px] font-extrabold text-ink">{item.title}</span>
                            <span className="mt-0.5 block text-[11px] font-bold text-forest">{formatPKR(item.price, { purpose: item.purpose })}</span>
                          </span>
                          <BandBadge band={item.band} score={item.score} size="xs" />
                        </Link>
                      ))}
                      <button
                        type="button"
                        onClick={() => {
                          setOpen(false);
                          navigate(`/search?q=${encodeURIComponent(message.query || '')}`);
                        }}
                        className="inline-flex items-center gap-1 pt-1 text-[11px] font-extrabold text-forest hover:underline"
                      >
                        Open all results <ArrowRight size={11} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {sending && (
              <div className="flex justify-start">
                <div className="flex items-center gap-1 rounded-2xl rounded-bl-md border border-line bg-surface px-3.5 py-3">
                  {[0, 1, 2].map((dot) => (
                    <span key={dot} className="h-1.5 w-1.5 animate-pulse rounded-full bg-forest/50" style={{ animationDelay: `${dot * 120}ms` }} />
                  ))}
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {messages.length === 1 && (
            <div className="flex flex-wrap gap-1.5 px-3 pb-2">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => send(prompt, 'en')}
                  className="rounded-full border border-line bg-surface px-2.5 py-1.5 text-[11px] font-bold text-ink/60 transition hover:border-forest/25 hover:text-forest"
                >
                  {prompt}
                </button>
              ))}
            </div>
          )}

          <div className="border-t border-line bg-surface">
            {(voice.listening || voice.interim || voice.error) && (
              <div className="px-3 pt-2">
                {voice.error ? (
                  <p className="text-[11px] font-bold leading-4 text-risk-deep">{voice.error}</p>
                ) : (
                  <p className="text-[11px] font-semibold leading-4 text-muted">
                    <span className="inline-flex items-center gap-1 text-forest">
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-risk" />
                      Listening in {lang === 'ur' ? 'Urdu' : 'English'}
                    </span>
                    {voice.interim ? ` · ${voice.interim}` : ' · speak now'}
                  </p>
                )}
              </div>
            )}
            <form
              onSubmit={(event) => {
                event.preventDefault();
                send(input, lang);
              }}
              className="flex items-center gap-1.5 p-2.5"
            >
              <button
                type="button"
                onClick={() => {
                  voice.stop();
                  setLang((value) => (value === 'en' ? 'ur' : 'en'));
                }}
                className="shrink-0 rounded-full border border-line px-2 py-1 text-[11px] font-extrabold text-muted transition hover:border-forest/25 hover:text-forest"
                aria-label={lang === 'en' ? 'Switch voice input to Urdu' : 'Switch voice input to English'}
              >
                {lang === 'en' ? 'EN' : 'اردو'}
              </button>
              <input
                value={input}
                onChange={(event) => setInput(event.target.value)}
                maxLength={300}
                placeholder={lang === 'ur' ? 'اردو میں پوچھیں…' : 'Ask for a listing, city or budget…'}
                className="min-w-0 flex-1 bg-transparent px-1 py-2 text-[11.5px] font-semibold outline-none placeholder:font-medium placeholder:text-muted/55"
                aria-label="Message Trufynd assistant"
              />
              <button
                type="button"
                onClick={voice.start}
                className={cn(
                  'grid h-9 w-9 shrink-0 place-items-center rounded-full transition',
                  voice.listening ? 'animate-pulse bg-risk text-white' : 'bg-mint-soft text-forest hover:bg-mint',
                )}
                aria-label={voice.listening ? 'Stop voice input' : 'Speak your search'}
              >
                <Mic size={15} />
              </button>
              <button
                type="submit"
                disabled={!input.trim() || sending}
                className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-forest text-white transition hover:bg-forest-deep disabled:opacity-40"
                aria-label="Send message"
              >
                <Send size={15} />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
