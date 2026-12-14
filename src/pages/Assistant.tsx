import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bot,
  Check,
  Copy,
  Home,
  Loader2,
  Menu,
  MessageSquarePlus,
  Mic,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  TrendingUp,
  X,
} from 'lucide-react';
import type { Listing, SearchResponse } from '../lib/types';
import { api } from '../lib/api';
import { cn, formatPKR, initials, timeAgo } from '../lib/format';
import { BandBadge } from '../components/BandBadge';
import { Logo } from '../components/Logo';
import { ThemeToggle } from '../components/ThemeToggle';
import { useAuth } from '../context/AuthContext';
import { fallbackPhoto } from '../lib/images';
import { useVoiceInput } from '../lib/voice';
import { translateToEnglish } from '../lib/translate';
import { chatIntentReply } from '../lib/chatIntent';

interface ChatMessage {
  id: number;
  role: 'assistant' | 'user';
  text: string;
  translation?: string;
  chips?: Array<{ key: string; label: string }>;
  items?: Listing[];
  query?: string;
  at: string;
}

interface ChatSession {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  messages: ChatMessage[];
}

const STORAGE = 'tf_chat_sessions_v2';
const ACTIVE = 'tf_chat_active_v2';
const DRAFT = 'tf_chat_draft_v2';

const SUGGESTIONS = [
  { icon: TrendingUp, title: 'Find a safe house under 5 crore', copy: 'Houses in Islamabad with a Safe trust band' },
  { icon: Search, title: 'Show me low-risk plots', copy: 'Plots with a strong photo and price check' },
  { icon: ShieldCheck, title: 'Which ads have buyer reports?', copy: 'Listings with open reports and caution bands' },
  { icon: Home, title: 'Cars under 40 lakh', copy: 'PakWheels listings ranked by trust score' },
];

const CATEGORY_CHIPS = ['Houses', 'Plots', 'Flats', 'Cars', 'Commercial'];

const QUICK_ASKS = ['Flats for rent in Islamabad', '3 bed house in F-8 under 5 crore', 'Cars under 40 lakh', 'High risk listings'];

function makeId() {
  return `c_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

function newSession(): ChatSession {
  const now = new Date().toISOString();
  return { id: makeId(), title: 'New chat', createdAt: now, updatedAt: now, messages: [] };
}

function loadSessions(): ChatSession[] {
  try {
    const raw = localStorage.getItem(STORAGE);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function relative(value: string) {
  return timeAgo(value);
}

export function AssistantPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeId, setActiveId] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [chatSearch, setChatSearch] = useState('');
  const [draft, setDraft] = useState('');
  const [lang, setLang] = useState<'en' | 'ur'>('en');
  const [sending, setSending] = useState(false);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const stored = loadSessions();
    if (stored.length) {
      setSessions(stored);
      const savedActive = localStorage.getItem(ACTIVE);
      setActiveId(stored.some((s) => s.id === savedActive) ? savedActive! : stored[0].id);
    } else {
      const session = newSession();
      setSessions([session]);
      setActiveId(session.id);
    }
    setDraft(localStorage.getItem(DRAFT) || '');
  }, []);

  useEffect(() => {
    if (!sessions.length) return;
    localStorage.setItem(STORAGE, JSON.stringify(sessions));
  }, [sessions]);

  useEffect(() => {
    if (activeId) localStorage.setItem(ACTIVE, activeId);
  }, [activeId]);

  useEffect(() => {
    localStorage.setItem(DRAFT, draft);
  }, [draft]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [sessions, activeId, sending]);

  const active = sessions.find((s) => s.id === activeId) || sessions[0];
  const messages = active?.messages || [];
  const filtered = useMemo(() => {
    const q = chatSearch.trim().toLowerCase();
    return [...sessions]
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      .filter((s) => !q || s.title.toLowerCase().includes(q));
  }, [sessions, chatSearch]);

  const createChat = () => {
    const session = newSession();
    setSessions((prev) => [session, ...prev]);
    setActiveId(session.id);
    setDraft('');
    setSidebarOpen(false);
    textareaRef.current?.focus();
  };

  const removeChat = (id: string) => {
    setSessions((prev) => {
      const next = prev.filter((s) => s.id !== id);
      if (!next.length) {
        const session = newSession();
        setActiveId(session.id);
        return [session];
      }
      if (activeId === id) setActiveId(next[0].id);
      return next;
    });
    setDeleteId(null);
  };

  const updateActive = (updater: (session: ChatSession) => ChatSession) => {
    setSessions((prev) => prev.map((session) => (session.id === activeId ? updater(session) : session)));
  };

  const send = async (value = draft, sourceLang: 'en' | 'ur' = 'en') => {
    const original = value.trim();
    if (!original || sending || !active) return;
    const now = new Date().toISOString();
    const userMessage: ChatMessage = { id: Date.now(), role: 'user', text: original, at: now };
    updateActive((session) => ({
      ...session,
      title: session.messages.length === 0 ? original.slice(0, 52) : session.title,
      updatedAt: now,
      messages: [...session.messages, userMessage],
    }));
    setDraft('');
    setSending(true);

    const intentReply = chatIntentReply(original);
    if (intentReply) {
      await new Promise((resolve) => window.setTimeout(resolve, 250));
      const assistant: ChatMessage = {
        id: Date.now() + 1,
        role: 'assistant',
        text: intentReply,
        at: new Date().toISOString(),
      };
      updateActive((session) => ({ ...session, updatedAt: assistant.at, messages: [...session.messages, assistant] }));
      setSending(false);
      textareaRef.current?.focus();
      return;
    }

    let query = original;
    if (sourceLang === 'ur') {
      const translated = await translateToEnglish(original, 'ur');
      if (!translated.translated) {
        const assistant: ChatMessage = {
          id: Date.now() + 1,
          role: 'assistant',
          text: 'I could not translate that Urdu query. Please try again, or type the search in English.',
          at: new Date().toISOString(),
        };
        updateActive((session) => ({ ...session, updatedAt: assistant.at, messages: [...session.messages, assistant] }));
        setSending(false);
        return;
      }
      query = translated.text;
      if (query !== original) {
        updateActive((session) => ({
          ...session,
          messages: session.messages.map((message) =>
            message.id === userMessage.id ? { ...message, translation: query } : message,
          ),
        }));
      }
    }

    try {
      const res = await api.get<SearchResponse>(`/listings?q=${encodeURIComponent(query)}&pageSize=3`);
      const chips = res.parsed?.chips || [];
      const parsedFilters = res.parsed?.filters || {};
      const noFilters = Boolean(res.parsed) && Object.keys(parsedFilters).length === 0;
      const shown = noFilters ? [] : res.items.slice(0, 3);
      const reply = noFilters
        ? 'I could not find a search in that sentence. Tell me a city, a category or a budget — for example “house for rent in Islamabad” or “cars under 40 lakh”.'
        : res.total > 0
          ? `I found ${res.total.toLocaleString('en-PK')} matching listing${res.total === 1 ? '' : 's'}. ${shown.length === 1 ? 'Here is the top match' : `Here are ${shown.length} with the strongest trust signals`}.`
          : 'I could not find a match for that sentence. Try a category, a city, a sector or a budget — for example “plots in Islamabad under 2 crore”.';
      const assistant: ChatMessage = {
        id: Date.now() + 1,
        role: 'assistant',
        text: reply,
        chips,
        items: shown,
        query: noFilters ? '' : query,
        at: new Date().toISOString(),
      };
      updateActive((session) => ({ ...session, updatedAt: assistant.at, messages: [...session.messages, assistant] }));
    } catch {
      const assistant: ChatMessage = {
        id: Date.now() + 1,
        role: 'assistant',
        text: 'I could not reach the listing index just now. Please try again in a moment.',
        at: new Date().toISOString(),
      };
      updateActive((session) => ({ ...session, updatedAt: assistant.at, messages: [...session.messages, assistant] }));
    } finally {
      setSending(false);
      textareaRef.current?.focus();
    }
  };

  const voice = useVoiceInput(lang, (transcript) => {
    setDraft(transcript);
    void send(transcript, lang);
  });

  const copy = async (message: ChatMessage) => {
    try {
      await navigator.clipboard.writeText(message.text);
      setCopiedId(message.id);
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // clipboard may be blocked by the browser
    }
  };

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-paper">
      <header className="flex h-16 shrink-0 items-center justify-between border-b border-line bg-cream px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <Logo />
          <span className="hidden h-6 w-px bg-line sm:block" />
          <span className="hidden text-[11px] font-extrabold text-muted sm:block">Agent Trufynd</span>
        </div>
        <div className="flex items-center gap-2">
          <Link to="/search" className="hidden rounded-full px-3 py-2 text-[11px] font-extrabold text-ink/60 hover:bg-paper hover:text-ink sm:block">
            Explore listings
          </Link>
          <ThemeToggle />
          {user ? (
            <Link to="/watchlist" className="flex items-center gap-2 rounded-full border border-line bg-paper py-1 pl-1 pr-2.5">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-forest text-[9px] font-black text-white">{initials(user.name)}</span>
              <span className="hidden max-w-[80px] truncate text-[10px] font-extrabold sm:block">{user.name.split(' ')[0]}</span>
            </Link>
          ) : (
            <Link to="/login" className="btn-primary btn-sm">Sign in</Link>
          )}
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        {/* Sidebar */}
        <aside
          className={cn(
            'fixed inset-y-0 left-0 z-[80] flex h-full w-[286px] -translate-x-full flex-col border-r border-line bg-cream p-4 transition-transform lg:static lg:translate-x-0',
            sidebarOpen && 'translate-x-0',
          )}
        >
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-forest text-white">
                <Bot size={17} />
              </span>
              <span className="text-[14px] font-extrabold">My Chats</span>
            </Link>
            <button type="button" onClick={() => setSidebarOpen(false)} className="grid h-8 w-8 place-items-center rounded-full hover:bg-paper lg:hidden" aria-label="Close chats">
              <X size={16} />
            </button>
          </div>

          <div className="relative mt-5">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input
              value={chatSearch}
              onChange={(event) => setChatSearch(event.target.value)}
              placeholder="Search chats"
              className="field py-2.5 pl-9 text-[11px]"
              aria-label="Search chats"
            />
          </div>

          <div className="mt-5 flex items-center justify-between">
            <p className="text-[9px] font-extrabold uppercase tracking-[0.16em] text-muted">Chats</p>
            <span className="text-[9px] font-bold text-muted/50">{filtered.length}</span>
          </div>

          <div className="mt-2 flex-1 space-y-1 overflow-y-auto pr-1">
            {filtered.map((session) => (
              <div key={session.id} className="group relative">
                <button
                  type="button"
                  onClick={() => { setActiveId(session.id); setSidebarOpen(false); }}
                  className={cn(
                    'w-full rounded-xl px-3 py-2.5 pr-8 text-left transition',
                    session.id === activeId ? 'bg-mint-soft text-forest' : 'hover:bg-paper',
                  )}
                >
                  <p className="truncate text-[11px] font-extrabold">{session.title}</p>
                  <p className="mt-0.5 text-[9px] font-semibold text-muted">{relative(session.updatedAt)}</p>
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteId(session.id)}
                  className="absolute right-1 top-1/2 hidden -translate-y-1/2 rounded-full p-1.5 text-muted hover:bg-risk-soft hover:text-risk group-hover:block"
                  aria-label={`Delete ${session.title}`}
                >
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
            {filtered.length === 0 && (
              <p className="rounded-xl bg-paper px-3 py-4 text-center text-[10px] font-semibold text-muted">
                No chats match “{chatSearch}”.
              </p>
            )}
          </div>

          <button type="button" onClick={createChat} className="btn-primary mt-3 w-full py-3">
            <MessageSquarePlus size={15} /> New chat
          </button>
          <p className="mt-2 text-center text-[8.5px] font-semibold text-muted/50">
            {sessions.length} chat{sessions.length === 1 ? '' : 's'} saved on this device
          </p>
        </aside>

        {sidebarOpen && (
          <button type="button" onClick={() => setSidebarOpen(false)} className="fixed inset-0 z-[75] bg-forest-deep/45 lg:hidden" aria-label="Close chat sidebar" />
        )}

        {/* Main */}
        <section className="flex min-w-0 flex-1 flex-col">
          <div className="flex items-center justify-between border-b border-line bg-cream/80 px-4 py-3 backdrop-blur sm:px-6">
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => setSidebarOpen(true)} className="grid h-8 w-8 place-items-center rounded-full border border-line lg:hidden" aria-label="Open chats">
                <Menu size={15} />
              </button>
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-[0.15em] text-muted">Conversational search</p>
                <p className="text-[13px] font-extrabold">{active?.title || 'New chat'}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="hidden items-center gap-1.5 rounded-full bg-safe-soft px-2.5 py-1.5 text-[9px] font-extrabold text-safe-deep sm:inline-flex">
                <span className="h-1.5 w-1.5 rounded-full bg-safe" /> Live index
              </span>
              <button type="button" onClick={createChat} className="btn-outline btn-sm">
                <MessageSquarePlus size={13} /> New
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-4 pb-4 pt-6 sm:px-8">
            {messages.length === 0 ? (
              <div className="mx-auto flex max-w-3xl flex-col items-center pt-4 text-center sm:pt-10">
                <span className="grid h-20 w-20 place-items-center rounded-full border border-line bg-cream shadow-soft">
                  <span className="grid h-12 w-12 place-items-center rounded-full bg-forest text-white">
                    <ShieldCheck size={23} />
                  </span>
                </span>
                <h1 className="display mt-5 text-3xl font-semibold sm:text-[38px]">How can I help you today?</h1>
                <p className="mt-2 max-w-lg text-[12px] leading-6 text-muted">
                  I&apos;m your Trufynd assistant. I can search Zameen, PakWheels and OLX, explain a trust score, and
                  find safer listings by city, sector, type or budget.
                </p>

                <div className="mt-7 w-full rounded-2xl border border-line bg-cream p-3 text-left shadow-soft">
                  <div className="flex items-center gap-1.5 px-1 text-[9px] font-extrabold uppercase tracking-[0.14em] text-muted">
                    <TrendingUp size={11} className="text-gold-deep" /> Trending searches
                    <span className="ml-auto normal-case tracking-normal text-muted/50">Click to ask</span>
                  </div>
                  <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                    {QUICK_ASKS.map((ask) => (
                      <button
                        key={ask}
                        type="button"
                        onClick={() => send(ask)}
                        className="rounded-xl border border-line bg-surface px-2.5 py-2 text-left text-[10px] font-bold leading-4 text-ink/70 transition hover:border-forest/25 hover:text-forest"
                      >
                        <span className="text-forest">#</span> {ask}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-3 grid w-full gap-2 sm:grid-cols-2">
                  {SUGGESTIONS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.title}
                        type="button"
                        onClick={() => send(item.title)}
                        className="flex items-start gap-3 rounded-2xl border border-line bg-cream p-3.5 text-left transition hover:-translate-y-0.5 hover:border-forest/20 hover:shadow-soft"
                      >
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-mint-soft text-forest">
                          <Icon size={16} />
                        </span>
                        <span>
                          <span className="block text-[11.5px] font-extrabold">{item.title}</span>
                          <span className="mt-0.5 block text-[9.5px] leading-4 text-muted">{item.copy}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-3 flex flex-wrap justify-center gap-1.5">
                  {CATEGORY_CHIPS.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => send(`${chip.toLowerCase()} in Islamabad`)}
                      className="rounded-full border border-line bg-cream px-3 py-1.5 text-[9.5px] font-bold text-ink/60 transition hover:border-forest/25 hover:text-forest"
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="mx-auto max-w-3xl space-y-4">
                {messages.map((message) => (
                  <div key={message.id} className={cn('flex', message.role === 'user' ? 'justify-end' : 'justify-start')}>
                    <div className={cn('max-w-[92%]', message.role === 'user' && 'max-w-[80%]')}>
                      <div
                        className={cn(
                          'group relative rounded-2xl px-4 py-3 text-[12px] leading-6',
                          message.role === 'user'
                            ? 'rounded-br-md bg-forest text-white'
                            : 'rounded-bl-md border border-line bg-cream text-ink/80',
                        )}
                      >
                        {message.text}
                        {message.role === 'user' && message.translation && (
                          <span className="mt-1 block border-t border-white/15 pt-1 text-[9px] font-semibold leading-4 text-white/55">
                            Translated: {message.translation}
                          </span>
                        )}
                        {message.role === 'assistant' && (
                          <button
                            type="button"
                            onClick={() => copy(message)}
                            className="absolute right-2 top-2 rounded-full p-1.5 text-muted opacity-0 transition hover:bg-paper group-hover:opacity-100"
                            aria-label="Copy response"
                          >
                            {copiedId === message.id ? <Check size={12} className="text-safe" /> : <Copy size={12} />}
                          </button>
                        )}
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
                              className="flex items-center gap-2 rounded-xl border border-line bg-cream p-2 transition hover:border-forest/25 hover:shadow-soft"
                            >
                              <img
                                src={item.cover}
                                alt=""
                                className="h-12 w-16 shrink-0 rounded-lg object-cover"
                                onError={(event) => { event.currentTarget.src = fallbackPhoto(item.group); }}
                              />
                              <span className="min-w-0 flex-1">
                                <span className="block truncate text-[10.5px] font-extrabold">{item.title}</span>
                                <span className="mt-0.5 block text-[9.5px] font-bold text-forest">{formatPKR(item.price, { purpose: item.purpose })}</span>
                              </span>
                              <BandBadge band={item.band} score={item.score} size="xs" />
                            </Link>
                          ))}
                          <button
                            type="button"
                            onClick={() => navigate(`/search?q=${encodeURIComponent(message.query || '')}`)}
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
                    <div className="flex items-center gap-2 rounded-2xl rounded-bl-md border border-line bg-cream px-3.5 py-3">
                      <Loader2 size={13} className="animate-spin text-forest" />
                      <span className="text-[10.5px] font-semibold text-muted">Checking the live index…</span>
                    </div>
                  </div>
                )}
                <div ref={endRef} />
              </div>
            )}
          </div>

          <div className="border-t border-line bg-cream px-4 py-3 sm:px-6">
            {(voice.listening || voice.interim || voice.error) && (
              <div className="mx-auto mb-2 max-w-3xl px-1">
                {voice.error ? (
                  <p className="text-[9.5px] font-bold leading-4 text-risk-deep">{voice.error}</p>
                ) : (
                  <p className="text-[9.5px] font-semibold leading-4 text-muted">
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
              onSubmit={(event) => { event.preventDefault(); send(draft, lang); }}
              className="mx-auto flex max-w-3xl items-end gap-2 rounded-2xl border border-line bg-surface p-2 shadow-soft focus-within:border-forest/30"
            >
              <button
                type="button"
                onClick={() => {
                  voice.stop();
                  setLang((value) => (value === 'en' ? 'ur' : 'en'));
                }}
                className="mb-1.5 shrink-0 rounded-full border border-line px-2 py-1 text-[9px] font-extrabold text-muted transition hover:border-forest/25 hover:text-forest"
                aria-label={lang === 'en' ? 'Switch voice input to Urdu' : 'Switch voice input to English'}
              >
                {lang === 'en' ? 'EN' : 'اردو'}
              </button>
              <Sparkles size={15} className="mb-2.5 ml-1 shrink-0 text-forest/50" />
              <textarea
                ref={textareaRef}
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && !event.shiftKey) {
                    event.preventDefault();
                    send(draft, lang);
                  }
                }}
                rows={1}
                placeholder={lang === 'ur' ? 'اردو میں پوچھیں…' : 'Ask for a listing, city, sector or budget…'}
                className="max-h-28 min-h-[36px] flex-1 resize-none bg-transparent px-1 py-2 text-[12px] font-semibold outline-none placeholder:font-medium placeholder:text-muted/55"
                aria-label="Message Agent Trufynd"
              />
              <button
                type="button"
                onClick={voice.start}
                className={cn(
                  'mb-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full transition',
                  voice.listening ? 'animate-pulse bg-risk text-white' : 'bg-mint-soft text-forest hover:bg-mint',
                )}
                aria-label={voice.listening ? 'Stop voice input' : 'Speak your search'}
              >
                <Mic size={15} />
              </button>
              <button
                type="submit"
                disabled={!draft.trim() || sending}
                className="mb-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-forest text-white transition hover:bg-forest-deep disabled:opacity-40"
                aria-label="Send message"
              >
                <Send size={15} />
              </button>
            </form>
          </div>
        </section>
      </div>

      {deleteId && (
        <div className="fixed inset-0 z-[90] grid place-items-center bg-forest-deep/45 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-[1.5rem] border border-line bg-cream p-5 shadow-lift">
            <p className="text-sm font-extrabold">Delete this chat?</p>
            <p className="mt-1 text-[11px] leading-5 text-muted">This removes the conversation from this device. It cannot be undone.</p>
            <div className="mt-4 flex gap-2">
              <button type="button" onClick={() => setDeleteId(null)} className="btn-outline flex-1">Cancel</button>
              <button type="button" onClick={() => removeChat(deleteId)} className="btn bg-risk px-4 py-3 text-white hover:bg-risk-deep">Delete chat</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
