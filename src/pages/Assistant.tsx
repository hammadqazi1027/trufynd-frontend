/**
 * FILE: web/src/pages/Assistant.tsx
 * WHAT: Full-page Agent Trufynd chat UI with saved chats, voice input and Urdu translation.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUp,
  Check,
  Copy,
  Loader2,
  LogOut,
  Menu,
  Mic,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type { Listing, SearchResponse } from '../lib/types';
import { api } from '../lib/api';
import { cn, formatPKR, initials } from '../lib/format';
import { BandBadge } from '../components/BandBadge';
import { Logo } from '../components/Logo';
import { ThemeToggle } from '../components/ThemeToggle';
import { useAuth } from '../context/AuthContext';
import { fallbackPhoto } from '../lib/images';
import { safeImageUrl } from '../lib/url';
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
const MAX_SESSIONS = 40;
const MAX_MESSAGES = 120;

const SUGGESTIONS = [
  { title: 'Find a safe house under 5 crore', copy: 'Houses in Islamabad with a Safe trust band' },
  { title: 'Show me low-risk plots', copy: 'Plots with a strong photo and price check' },
  { title: 'Which ads have buyer reports?', copy: 'Listings with open reports and caution bands' },
  { title: 'Cars under 40 lakh', copy: 'PakWheels listings ranked by trust score' },
];

const QUICK_ASKS = [
  'Flats for rent in Islamabad',
  '3 bed house in F-8 under 5 crore',
  'Cars under 40 lakh',
  'High risk listings',
];

function makeId() {
  return `c_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

function newSession(): ChatSession {
  const now = new Date().toISOString();
  return { id: makeId(), title: 'New chat', createdAt: now, updatedAt: now, messages: [] };
}

function isMessage(value: unknown): value is ChatMessage {
  if (!value || typeof value !== 'object') return false;
  const message = value as Partial<ChatMessage>;
  if (
    typeof message.id !== 'number' ||
    !Number.isFinite(message.id) ||
    (message.role !== 'user' && message.role !== 'assistant') ||
    typeof message.text !== 'string'
  ) {
    return false;
  }
  if (message.translation !== undefined && typeof message.translation !== 'string') return false;
  if (message.query !== undefined && typeof message.query !== 'string') return false;
  if (
    message.chips !== undefined &&
    (!Array.isArray(message.chips) ||
      !message.chips.every(
        (chip) =>
          chip &&
          typeof chip === 'object' &&
          typeof (chip as { key?: unknown }).key === 'string' &&
          typeof (chip as { label?: unknown }).label === 'string',
      ))
  ) {
    return false;
  }
  if (
    message.items !== undefined &&
    (!Array.isArray(message.items) ||
      !message.items.every(
        (item) =>
          item &&
          typeof item === 'object' &&
          typeof (item as { uid?: unknown }).uid === 'string' &&
          typeof (item as { title?: unknown }).title === 'string',
      ))
  ) {
    return false;
  }
  return true;
}

function isSession(value: unknown): value is ChatSession {
  if (!value || typeof value !== 'object') return false;
  const session = value as Partial<ChatSession>;
  return (
    typeof session.id === 'string' &&
    typeof session.title === 'string' &&
    typeof session.createdAt === 'string' &&
    typeof session.updatedAt === 'string' &&
    Array.isArray(session.messages) &&
    session.messages.every(isMessage)
  );
}

function loadSessions(): ChatSession[] {
  try {
    const raw = window.localStorage.getItem(STORAGE);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(isSession)
      .slice(0, MAX_SESSIONS)
      .map((session) => ({ ...session, messages: session.messages.slice(-MAX_MESSAGES) }));
  } catch {
    return [];
  }
}

function saveSessions(sessions: ChatSession[]) {
  const trimmed = sessions.slice(0, MAX_SESSIONS);
  try {
    window.localStorage.setItem(STORAGE, JSON.stringify(trimmed));
  } catch {
    try {
      window.localStorage.setItem(STORAGE, JSON.stringify(trimmed.slice(0, 10)));
    } catch {
      // storage unavailable or full
    }
  }
}

function groupSessions(sessions: ChatSession[]) {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfYesterday = startOfToday - 86_400_000;
  const startOfWeek = startOfToday - 6 * 86_400_000;
  const groups: Array<{ label: string; items: ChatSession[] }> = [
    { label: 'Today', items: [] },
    { label: 'Yesterday', items: [] },
    { label: 'Previous 7 days', items: [] },
    { label: 'Older', items: [] },
  ];
  for (const session of sessions) {
    const time = new Date(session.updatedAt).getTime();
    if (time >= startOfToday) groups[0].items.push(session);
    else if (time >= startOfYesterday) groups[1].items.push(session);
    else if (time >= startOfWeek) groups[2].items.push(session);
    else groups[3].items.push(session);
  }
  return groups.filter((group) => group.items.length > 0);
}

function greetingFor(name?: string) {
  const hour = new Date().getHours();
  const part = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const first = name?.trim().split(/\s+/)[0];
  return first ? `${part}, ${first}` : 'How can I help you today?';
}

export function AssistantPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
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
      let savedActive: string | null = null;
      try {
        savedActive = window.localStorage.getItem(ACTIVE);
      } catch {
        savedActive = null;
      }
      setActiveId(stored.some((session) => session.id === savedActive) ? savedActive! : stored[0].id);
    } else {
      const session = newSession();
      setSessions([session]);
      setActiveId(session.id);
    }
    try {
      setDraft(window.localStorage.getItem(DRAFT) || '');
    } catch {
      setDraft('');
    }
  }, []);

  useEffect(() => {
    if (!sessions.length) return;
    saveSessions(sessions);
  }, [sessions]);

  useEffect(() => {
    if (!activeId) return;
    try {
      window.localStorage.setItem(ACTIVE, activeId);
    } catch {
      // ignore
    }
  }, [activeId]);

  useEffect(() => {
    try {
      window.localStorage.setItem(DRAFT, draft);
    } catch {
      // ignore
    }
  }, [draft]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [sessions, activeId, sending]);

  const active = sessions.find((session) => session.id === activeId) || sessions[0];
  const messages = active?.messages || [];

  const filtered = useMemo(() => {
    const q = chatSearch.trim().toLowerCase();
    return [...sessions]
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      .filter((session) => !q || session.title.toLowerCase().includes(q));
  }, [sessions, chatSearch]);

  const grouped = useMemo(() => groupSessions(filtered), [filtered]);
  const greeting = useMemo(() => greetingFor(user?.name), [user?.name]);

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
      const next = prev.filter((session) => session.id !== id);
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
    setSessions((prev) =>
      prev.map((session) => {
        if (session.id !== activeId) return session;
        const next = updater(session);
        return { ...next, messages: next.messages.slice(-MAX_MESSAGES) };
      }),
    );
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

  const signOut = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="flat-page flex h-screen overflow-hidden bg-cream text-ink">
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-[80] flex h-full w-[272px] -translate-x-full flex-col border-r border-line/70 bg-paper transition-transform lg:static lg:translate-x-0',
          sidebarOpen && 'translate-x-0',
        )}
      >
        <div className="flex items-center justify-between px-4 pb-2 pt-4">
          <div className="flex items-center gap-2.5">
            <Logo />
            <span className="border-l border-line/80 pl-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
              Agent
            </span>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="grid h-8 w-8 place-items-center text-muted transition hover:bg-cream hover:text-ink lg:hidden"
            aria-label="Close chats"
          >
            <X size={16} />
          </button>
        </div>

        <div className="px-3 pt-2">
          <button
            type="button"
            onClick={createChat}
            className="flex w-full items-center gap-2 px-3 py-2.5 text-[13px] font-semibold text-ink transition hover:bg-cream"
          >
            <Plus size={16} /> New chat
          </button>
        </div>

        <div className="relative px-3 pt-1">
          <Search size={14} className="pointer-events-none absolute left-6 top-1/2 -translate-y-1/2 text-muted" />
          <input
            value={chatSearch}
            onChange={(event) => setChatSearch(event.target.value)}
            placeholder="Search chats"
            className="w-full border border-line/80 bg-cream py-2 pl-9 pr-3 text-[12px] font-medium text-ink outline-none placeholder:text-muted focus:border-forest/30"
            aria-label="Search chats"
          />
        </div>

        <div className="mt-4 flex-1 overflow-y-auto px-2 pb-2">
          {grouped.map((group) => (
            <div key={group.label} className="mb-4">
              <p className="px-3 pb-1.5 text-[11px] font-semibold text-muted">{group.label}</p>
              <div className="space-y-0.5">
                {group.items.map((session) => (
                  <div key={session.id} className="group relative">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveId(session.id);
                        setSidebarOpen(false);
                      }}
                      className={cn(
                        'w-full truncate px-3 py-2 pr-9 text-left text-[13px] transition',
                        session.id === activeId ? 'bg-cream text-ink' : 'text-ink/70 hover:bg-cream/70',
                      )}
                    >
                      {session.title}
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteId(session.id)}
                      className="absolute right-1.5 top-1/2 hidden -translate-y-1/2 p-1.5 text-muted transition hover:bg-cream hover:text-risk group-hover:block"
                      aria-label={`Delete ${session.title}`}
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
          {grouped.length === 0 && (
            <p className="px-3 py-4 text-[12px] leading-5 text-muted">
              No chats match “{chatSearch}”.
            </p>
          )}
        </div>

        <div className="border-t border-line/70 p-3">
          {user ? (
            <div className="flex items-center gap-2">
              <Link to="/watchlist" className="flex min-w-0 flex-1 items-center gap-2.5 px-1 py-1 transition hover:bg-cream">
                <span className="grid h-8 w-8 shrink-0 place-items-center bg-forest text-[11px] font-semibold text-white">
                  {initials(user.name)}
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-[12px] font-semibold">{user.name}</span>
                  <span className="block truncate text-[11px] text-muted">{user.email}</span>
                </span>
              </Link>
              <button
                type="button"
                onClick={signOut}
                className="grid h-8 w-8 shrink-0 place-items-center text-muted transition hover:bg-cream hover:text-risk"
                aria-label="Sign out"
              >
                <LogOut size={14} />
              </button>
            </div>
          ) : (
            <Link to="/login" className="btn-primary w-full py-2.5 text-[12px]">Sign in</Link>
          )}
          <p className="mt-2 px-1 text-[11px] text-muted">
            {sessions.length} chat{sessions.length === 1 ? '' : 's'} saved on this device
          </p>
        </div>
      </aside>

      {sidebarOpen && (
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-[75] bg-forest-deep/40 backdrop-blur-sm lg:hidden"
          aria-label="Close chat sidebar"
        />
      )}

      <section className="flex min-w-0 flex-1 flex-col bg-cream">
        <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-line/60 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="grid h-9 w-9 place-items-center border border-line/80 bg-cream text-muted transition hover:text-ink lg:hidden"
              aria-label="Open chats"
            >
              <Menu size={16} />
            </button>
            <p className="truncate text-[13px] font-semibold">
              {active?.messages.length ? active.title : 'Agent Trufynd'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to="/search"
              className="hidden px-2 py-1.5 text-[12px] font-medium text-muted transition hover:text-ink sm:inline"
            >
              Explore listings
            </Link>
            <ThemeToggle />
          </div>
        </header>

        <div className="flex-1 overflow-y-auto">
          {messages.length === 0 ? (
            <div className="mx-auto flex min-h-full w-full max-w-[760px] flex-col items-center justify-center px-4 py-10 text-center sm:px-6">
              <h1 className="display max-w-[620px] text-[34px] font-semibold leading-[1.15] tracking-[-0.03em] sm:text-[42px]">
                {greeting}
              </h1>
              <p className="mt-3 max-w-[520px] text-[14px] leading-6 text-muted">
                Search Zameen, PakWheels and OLX, read a trust report, or find safer listings by city, sector, type or
                budget.
              </p>

              <div className="mt-8 grid w-full max-w-[640px] gap-2 sm:grid-cols-2">
                {SUGGESTIONS.map((item) => (
                  <button
                    key={item.title}
                    type="button"
                    onClick={() => send(item.title)}
                    className="border border-line/80 bg-paper/60 p-4 text-left transition hover:bg-paper"
                  >
                    <span className="block text-[13px] font-semibold">{item.title}</span>
                    <span className="mt-1 block text-[11.5px] leading-5 text-muted">{item.copy}</span>
                  </button>
                ))}
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                <span className="text-[11px] text-muted">Try</span>
                {QUICK_ASKS.map((ask) => (
                  <button
                    key={ask}
                    type="button"
                    onClick={() => send(ask)}
                    className="border border-line/70 px-2.5 py-1.5 text-[11px] font-medium text-muted transition hover:bg-paper hover:text-ink"
                  >
                    {ask}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="mx-auto w-full max-w-[760px] space-y-7 px-4 py-8 sm:px-6">
              {messages.map((message) => (
                <div key={message.id} className={cn('flex', message.role === 'user' ? 'justify-end' : 'justify-start')}>
                  <div className={cn('min-w-0', message.role === 'user' ? 'max-w-[82%]' : 'w-full')}>
                    {message.role === 'user' ? (
                      <div className="bg-paper px-4 py-2.5 text-[14px] leading-6 text-ink">
                        {message.text}
                        {message.translation && (
                          <span className="mt-1 block border-t border-line/70 pt-1 text-[11px] text-muted">
                            Translated: {message.translation}
                          </span>
                        )}
                      </div>
                    ) : (
                      <div className="group relative">
                        <p className="whitespace-pre-line pr-8 text-[14px] leading-7 text-ink">{message.text}</p>
                        <button
                          type="button"
                          onClick={() => copy(message)}
                          className="absolute right-0 top-0 grid h-7 w-7 place-items-center border border-line/70 bg-cream text-muted opacity-0 transition hover:text-ink group-hover:opacity-100"
                          aria-label="Copy response"
                        >
                          {copiedId === message.id ? <Check size={12} className="text-safe" /> : <Copy size={12} />}
                        </button>

                        {message.chips && message.chips.length > 0 && (
                          <div className="mt-2.5 flex flex-wrap gap-1.5">
                            {message.chips.map((chip, index) => (
                              <span
                                key={`${chip.key}-${index}`}
                                className="border border-line/70 bg-paper px-2 py-1 text-[11px] font-medium text-muted"
                              >
                                {chip.label}
                              </span>
                            ))}
                          </div>
                        )}

                        {message.items && message.items.length > 0 && (
                          <div className="mt-3 space-y-1.5">
                            {message.items.map((item) => (
                              <Link
                                key={item.uid}
                                to={`/listing/${item.uid}`}
                                className="flex items-center gap-3 border border-line/80 bg-surface p-2.5 transition hover:border-forest/25 hover:bg-cream"
                              >
                                <img
                                  src={safeImageUrl(item.cover) || fallbackPhoto(item.group)}
                                  alt=""
                                  className="h-12 w-16 shrink-0 bg-paper object-cover"
                                  onError={(event) => {
                                    event.currentTarget.src = fallbackPhoto(item.group);
                                  }}
                                />
                                <span className="min-w-0 flex-1">
                                  <span className="block truncate text-[12.5px] font-semibold">{item.title}</span>
                                  <span className="mt-0.5 block text-[11.5px] text-muted">
                                    {formatPKR(item.price, { purpose: item.purpose })}
                                  </span>
                                </span>
                                <BandBadge band={item.band} score={item.score} size="xs" />
                              </Link>
                            ))}
                            <button
                              type="button"
                              onClick={() => navigate(`/search?q=${encodeURIComponent(message.query || '')}`)}
                              className="inline-flex items-center gap-1 pt-1 text-[12px] font-semibold text-ink transition hover:text-gold"
                            >
                              Open all results <ArrowRight size={12} />
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {sending && (
                <div className="flex justify-start">
                  <div className="flex items-center gap-2 text-[12px] text-muted">
                    <Loader2 size={14} className="animate-spin" />
                    Searching the live index…
                  </div>
                </div>
              )}
              <div ref={endRef} />
            </div>
          )}
        </div>

        <div className="shrink-0 bg-cream px-4 pb-4 pt-2 sm:px-6">
          {(voice.listening || voice.interim || voice.error) && (
            <div className="mx-auto mb-2 w-full max-w-[760px]">
              {voice.error ? (
                <p className="text-[11px] font-semibold leading-4 text-risk-deep">{voice.error}</p>
              ) : (
                <p className="text-[11px] leading-4 text-muted">
                  <span className="inline-flex items-center gap-1.5 text-ink">
                    <span className="h-1.5 w-1.5 animate-pulse bg-risk" />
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
              void send(draft, lang);
            }}
            className="mx-auto w-full max-w-[760px]"
          >
            <div className="border border-line bg-surface px-3 pb-2.5 pt-3 shadow-soft focus-within:border-forest/30">
              <textarea
                ref={textareaRef}
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && !event.shiftKey) {
                    event.preventDefault();
                    void send(draft, lang);
                  }
                }}
                rows={1}
                maxLength={500}
                placeholder={lang === 'ur' ? 'اردو میں پوچھیں…' : 'How can I help you today?'}
                className="max-h-40 min-h-[44px] w-full resize-none bg-transparent px-1 text-[14px] leading-6 text-ink outline-none placeholder:text-muted"
                aria-label="Message Agent Trufynd"
              />
              <div className="mt-2 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    voice.stop();
                    setLang((value) => (value === 'en' ? 'ur' : 'en'));
                  }}
                  className="px-2 py-1.5 text-[11px] font-semibold text-muted transition hover:bg-paper hover:text-ink"
                  aria-label={lang === 'en' ? 'Switch voice input to Urdu' : 'Switch voice input to English'}
                >
                  {lang === 'en' ? 'EN' : 'اردو'}
                </button>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={voice.start}
                    className={cn(
                      'grid h-9 w-9 place-items-center transition',
                      voice.listening ? 'animate-pulse bg-risk text-white' : 'text-muted hover:bg-paper hover:text-ink',
                    )}
                    aria-label={voice.listening ? 'Stop voice input' : 'Speak your search'}
                  >
                    <Mic size={16} />
                  </button>
                  <button
                    type="submit"
                    disabled={!draft.trim() || sending}
                    className="grid h-9 w-9 place-items-center bg-[#B85C3F] text-white transition hover:bg-[#A34F34] disabled:opacity-40"
                    aria-label="Send message"
                  >
                    <ArrowUp size={16} />
                  </button>
                </div>
              </div>
            </div>
            <p className="mt-2 text-center text-[11px] leading-4 text-muted">
              Agent Trufynd can make mistakes. Check the original listing before you pay.
            </p>
          </form>
        </div>
      </section>

      {deleteId && (
        <div className="fixed inset-0 z-[90] grid place-items-center bg-forest-deep/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm border border-line bg-cream p-5 shadow-lift">
            <p className="text-[14px] font-semibold">Delete this chat?</p>
            <p className="mt-1.5 text-[12px] leading-5 text-muted">
              This removes the conversation from this device. It cannot be undone.
            </p>
            <div className="mt-5 flex gap-2">
              <button type="button" onClick={() => setDeleteId(null)} className="btn-outline flex-1">Cancel</button>
              <button
                type="button"
                onClick={() => removeChat(deleteId)}
                className="btn flex-1 bg-risk text-white hover:bg-risk-deep"
              >
                Delete chat
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
