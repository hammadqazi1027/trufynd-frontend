import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Bot, MessageCircle, Send, Sparkles, X } from 'lucide-react';
import type { Listing, SearchResponse } from '../lib/types';
import { api } from '../lib/api';
import { cn, formatPKR } from '../lib/format';
import { BandBadge } from './BandBadge';
import { fallbackPhoto } from '../lib/images';

interface Message {
  id: number;
  role: 'assistant' | 'user';
  text: string;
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
  const [sending, setSending] = useState(false);
  const [nextId, setNextId] = useState(2);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      role: 'assistant',
      text: 'Hi — I can search Zameen, PakWheels and OLX for you. Try “3 bed house in F-8 under 5 crore”, or ask for a category and budget.',
      chips: [{ key: 'tip', label: 'I understand full sentences' }],
    },
  ]);
  const bottomRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (open) bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, open, sending]);

  const send = async (text: string) => {
    const value = text.trim();
    if (!value || sending) return;
    const userMessage: Message = { id: nextId, role: 'user', text: value };
    setMessages((prev) => [...prev, userMessage]);
    setNextId((id) => id + 1);
    setInput('');
    setSending(true);

    try {
      const purpose = /rent|kiraya|kiraye|for rent/i.test(value) ? 'for-rent' : 'for-sale';
      const res = await api.get<SearchResponse>(`/listings?q=${encodeURIComponent(value)}&purpose=${purpose}&pageSize=3`);
      const chips = res.parsed?.chips || [];
      const total = res.total;
      const reply = total > 0
        ? `I found ${total.toLocaleString('en-PK')} matching listing${total === 1 ? '' : 's'}. Here are three with their trust scores.`
        : 'I could not find a match for that sentence. Try a category, a city, a sector or a budget — for example “plots in Islamabad under 2 crore”.';
      setMessages((prev) => [
        ...prev,
        {
          id: nextId + 1,
          role: 'assistant',
          text: reply,
          chips,
          items: res.items.slice(0, 3),
          query: value,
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
                <p className="text-[9px] font-semibold text-white/55">Conversational search · not a live agent</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Link
                to="/assistant"
                onClick={() => setOpen(false)}
                className="hidden rounded-full bg-surface/10 px-2.5 py-1.5 text-[9px] font-extrabold text-white/75 hover:bg-surface/20 sm:inline-block"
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
                  </div>

                  {message.chips && message.chips.length > 0 && (
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {message.chips.map((chip, index) => (
                        <span key={`${chip.key}-${index}`} className="rounded-full bg-mint-soft px-2 py-1 text-[9px] font-bold text-forest">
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
                            src={item.cover}
                            alt=""
                            className="h-12 w-14 shrink-0 rounded-lg object-cover"
                            onError={(event) => { event.currentTarget.src = fallbackPhoto(item.group); }}
                          />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[10.5px] font-extrabold text-ink">{item.title}</span>
                            <span className="mt-0.5 block text-[10px] font-bold text-forest">{formatPKR(item.price, { purpose: item.purpose })}</span>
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
                        className="inline-flex items-center gap-1 pt-1 text-[10px] font-extrabold text-forest hover:underline"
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
                  onClick={() => send(prompt)}
                  className="rounded-full border border-line bg-surface px-2.5 py-1.5 text-[9.5px] font-bold text-ink/60 transition hover:border-forest/25 hover:text-forest"
                >
                  {prompt}
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={(event) => {
              event.preventDefault();
              send(input);
            }}
            className="flex items-center gap-2 border-t border-line bg-surface p-2.5"
          >
            <Sparkles size={15} className="ml-1 shrink-0 text-forest/50" />
            <input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Ask for a listing, city or budget…"
              className="min-w-0 flex-1 bg-transparent px-1 py-2 text-[11.5px] font-semibold outline-none placeholder:font-medium placeholder:text-muted/55"
              aria-label="Message Trufynd assistant"
            />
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
      )}
    </>
  );
}
