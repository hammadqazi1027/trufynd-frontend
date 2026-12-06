import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, MapPin, Mic, Search, Sparkles, X } from 'lucide-react';
import { api, queryString } from '../lib/api';
import type { ParsedQuery } from '../lib/types';
import { cn, formatPKR } from '../lib/format';
import { useToast } from '../context/ToastContext';

const CITIES = [
  'Islamabad',
  'Rawalpindi',
  'Lahore',
  'Karachi',
  'Faisalabad',
  'Peshawar',
  'Multan',
  'Quetta',
  'Hyderabad',
  'Gujranwala',
  'Sialkot',
  'Bahawalpur',
  'Abbottabad',
  'Taxila',
];

const GROUPS = [
  { value: '', label: 'All types' },
  { value: 'houses', label: 'Houses' },
  { value: 'flats', label: 'Flats' },
  { value: 'plots', label: 'Plots' },
  { value: 'commercial', label: 'Commercial' },
  { value: 'cars', label: 'Cars' },
];

const SALE_BUDGETS = [5_000_000, 10_000_000, 20_000_000, 50_000_000, 100_000_000, 250_000_000];
const RENT_BUDGETS = [25_000, 50_000, 100_000, 200_000, 500_000];

type SpeechRecognitionLike = {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: (event: { results: { 0: { 0: { transcript: string } } } }) => void;
  onerror: () => void;
  onend: () => void;
  start: () => void;
  stop: () => void;
};

export function SearchBar({ variant = 'hero' }: { variant?: 'hero' | 'compact' }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const [q, setQ] = useState('');
  const [purpose, setPurpose] = useState<'for-sale' | 'for-rent'>('for-sale');
  const [group, setGroup] = useState('');
  const [city, setCity] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [listening, setListening] = useState(false);
  const [parsed, setParsed] = useState<ParsedQuery | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const debounceRef = useRef<number | null>(null);

  useEffect(() => {
    if (location.pathname !== '/search') return;
    const params = new URLSearchParams(location.search);
    setQ(params.get('q') || '');
    setPurpose(params.get('purpose') === 'for-rent' ? 'for-rent' : 'for-sale');
    setGroup(params.get('group') || '');
    setCity(params.get('city') || '');
    setMaxPrice(params.get('maxPrice') || '');
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (debounceRef.current) window.clearTimeout(debounceRef.current);
    if (q.trim().length < 8) {
      setParsed(null);
      return;
    }
    debounceRef.current = window.setTimeout(() => {
      api
        .get<ParsedQuery>(`/parse?q=${encodeURIComponent(q)}`)
        .then((res) => {
          const structured = ['purpose', 'group', 'city', 'minPrice', 'maxPrice', 'beds'].some(
            (key) => res.filters[key as keyof typeof res.filters] !== undefined,
          );
          setParsed(structured ? res : null);
        })
        .catch(() => setParsed(null));
    }, 650);
    return () => {
      if (debounceRef.current) window.clearTimeout(debounceRef.current);
    };
  }, [q]);

  const budgets = purpose === 'for-rent' ? RENT_BUDGETS : SALE_BUDGETS;

  const submit = (event?: React.FormEvent) => {
    event?.preventDefault();
    const search = queryString({
      q: q.trim(),
      purpose,
      group,
      city,
      maxPrice,
      page: 1,
      sort: 'recommended',
    });
    navigate(`/search${search}`);
  };

  const startVoice = () => {
    const Speech =
      (window as unknown as { SpeechRecognition?: new () => SpeechRecognitionLike; webkitSpeechRecognition?: new () => SpeechRecognitionLike })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => SpeechRecognitionLike }).webkitSpeechRecognition;

    if (!Speech) {
      toast('Voice search needs Chrome, Edge or Safari. You can still type the request.', 'info');
      return;
    }

    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    const recognition = new Speech();
    recognition.lang = 'en-PK';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setQ(transcript);
      setListening(false);
      const search = queryString({ q: transcript, purpose, group, city, page: 1 });
      navigate(`/search${search}`);
    };
    recognition.onerror = () => {
      setListening(false);
      toast('We could not hear that. Please try again or type it.', 'error');
    };
    recognition.onend = () => setListening(false);
    recognitionRef.current = recognition;
    setListening(true);
    recognition.start();
  };

  const applyParsed = () => {
    if (!parsed) return;
    const f = parsed.filters;
    if (f.purpose) setPurpose(f.purpose === 'for-rent' ? 'for-rent' : 'for-sale');
    if (f.group) setGroup(f.group);
    if (f.city) setCity(f.city);
    if (f.maxPrice) setMaxPrice(String(f.maxPrice));
    if (f.q !== undefined) setQ(f.q || '');
    toast('Search filters updated from your sentence.', 'success');
    setParsed(null);
  };

  return (
    <form
      onSubmit={submit}
      className={cn(
        'relative w-full rounded-[1.75rem] border border-line bg-cream shadow-card',
        variant === 'hero' ? 'p-2.5 sm:p-3' : 'p-2',
      )}
      role="search"
    >
      <div className="flex items-center gap-1 px-1.5 pb-2 pt-1">
        <button
          type="button"
          onClick={() => {
            setPurpose('for-sale');
            setGroup('');
          }}
          className={cn(
            'rounded-full px-3.5 py-1.5 text-[12px] font-extrabold transition',
            purpose === 'for-sale' ? 'bg-forest text-cream shadow-soft' : 'text-ink/55 hover:bg-surface',
          )}
        >
          Buy
        </button>
        <button
          type="button"
          onClick={() => {
            setPurpose('for-rent');
            setGroup('');
          }}
          className={cn(
            'rounded-full px-3.5 py-1.5 text-[12px] font-extrabold transition',
            purpose === 'for-rent' ? 'bg-forest text-cream shadow-soft' : 'text-ink/55 hover:bg-surface',
          )}
        >
          Rent
        </button>
        <button
          type="button"
          onClick={() => {
            setPurpose('for-sale');
            setGroup('cars');
          }}
          className={cn(
            'rounded-full px-3.5 py-1.5 text-[12px] font-extrabold transition',
            group === 'cars' ? 'bg-forest text-cream shadow-soft' : 'text-ink/55 hover:bg-surface',
          )}
        >
          Cars
        </button>
        <span className="ml-auto hidden items-center gap-1 pr-1 text-[10px] font-bold text-muted/60 sm:flex">
          <Sparkles size={11} className="text-gold" /> Try a full sentence
        </span>
      </div>

      <div className="flex flex-col gap-1.5 rounded-[1.25rem] bg-surface p-1.5 ring-1 ring-line/70 md:flex-row md:items-center md:rounded-full">
        <div className="flex min-w-0 flex-1 items-center gap-2 px-3 py-2">
          <Search size={18} className="shrink-0 text-forest/60" />
          <input
            value={q}
            onChange={(event) => setQ(event.target.value)}
            placeholder="Try “3 bed house in F-8 under 5 crore”"
            className="w-full bg-transparent text-[13px] font-semibold text-ink outline-none placeholder:font-medium placeholder:text-muted/55 sm:text-sm"
            aria-label="Search property or cars"
          />
          {q && (
            <button
              type="button"
              onClick={() => {
                setQ('');
                setParsed(null);
              }}
              className="grid h-6 w-6 shrink-0 place-items-center rounded-full text-muted hover:bg-paper"
              aria-label="Clear search"
            >
              <X size={13} />
            </button>
          )}
          <button
            type="button"
            onClick={startVoice}
            className={cn(
              'relative grid h-8 w-8 shrink-0 place-items-center rounded-full transition',
              listening ? 'bg-risk text-white' : 'bg-mint-soft text-forest hover:bg-mint',
            )}
            aria-label={listening ? 'Stop voice search' : 'Search by voice'}
          >
            {listening && <span className="absolute inset-0 animate-ping rounded-full bg-risk/30" />}
            <Mic size={15} />
          </button>
        </div>

        <span className="hidden h-7 w-px bg-line md:block" />

        <label className="relative flex items-center gap-1.5 px-3 py-2 md:w-[160px]">
          <MapPin size={15} className="shrink-0 text-forest/50" />
          <select
            value={city}
            onChange={(event) => setCity(event.target.value)}
            className="w-full appearance-none bg-transparent pr-4 text-[12px] font-bold text-ink outline-none"
            aria-label="City"
          >
            <option value="">All cities</option>
            {CITIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <ChevronDown size={13} className="pointer-events-none absolute right-2 text-muted" />
        </label>

        <span className="hidden h-7 w-px bg-line md:block" />

        <label className="relative flex items-center px-3 py-2 md:w-[145px]">
          <select
            value={group}
            onChange={(event) => setGroup(event.target.value)}
            className="w-full appearance-none bg-transparent pr-4 text-[12px] font-bold text-ink outline-none"
            aria-label="Property type"
          >
            {GROUPS.map((g) => (
              <option key={g.value} value={g.value}>
                {g.label}
              </option>
            ))}
          </select>
          <ChevronDown size={13} className="pointer-events-none absolute right-2 text-muted" />
        </label>

        <span className="hidden h-7 w-px bg-line md:block" />

        <label className="relative flex items-center px-3 py-2 md:w-[150px]">
          <select
            value={maxPrice}
            onChange={(event) => setMaxPrice(event.target.value)}
            className="w-full appearance-none bg-transparent pr-4 text-[12px] font-bold text-ink outline-none"
            aria-label="Budget"
          >
            <option value="">Any budget</option>
            {budgets.map((value) => (
              <option key={value} value={value}>
                Under {formatPKR(value, { compact: true })}
              </option>
            ))}
          </select>
          <ChevronDown size={13} className="pointer-events-none absolute right-2 text-muted" />
        </label>

        <button
          type="submit"
          className={cn(
            'btn-primary shrink-0',
            variant === 'hero' ? 'w-full py-3.5 md:w-auto md:px-6' : 'w-full py-3 md:w-auto md:px-5',
          )}
        >
          <Search size={16} /> Search
        </button>
      </div>

      {parsed && parsed.chips.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 px-2 pb-1 pt-3">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-forest">
            <Sparkles size={12} className="text-gold" /> We understood
          </span>
          {parsed.chips.map((chip, index) => (
            <span key={`${chip.key}-${index}`} className="chip chip-forest">
              {chip.label}
            </span>
          ))}
          <button
            type="button"
            onClick={applyParsed}
            className="text-[11px] font-extrabold text-gold-deep underline decoration-gold/40 underline-offset-4 hover:text-gold"
          >
            Use these filters
          </button>
        </div>
      )}
    </form>
  );
}
