import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  LayoutGrid,
  ListFilter,
  Map as MapIcon,
  Sparkles,
  X,
} from 'lucide-react';
import type { Listing, Meta, SearchResponse } from '../lib/types';
import { api, queryString } from '../lib/api';
import { useToast } from '../context/ToastContext';
import { SearchBar } from '../components/SearchBar';
import { FilterPanel } from '../components/FilterPanel';
import { ListingCard } from '../components/ListingCard';
import { ListingGridSkeleton } from '../components/Skeletons';
import { EmptyState } from '../components/EmptyState';
import { MapView } from '../components/MapView';
import { cn, formatPKR } from '../lib/format';

const SORTS = [
  { value: 'recommended', label: 'Recommended' },
  { value: 'trust', label: 'Trust score' },
  { value: 'price_asc', label: 'Price: low to high' },
  { value: 'price_desc', label: 'Price: high to low' },
  { value: 'newest', label: 'Newest first' },
];

const GROUP_LABELS: Record<string, string> = {
  houses: 'Houses',
  flats: 'Flats',
  plots: 'Plots',
  commercial: 'Commercial',
  cars: 'Cars',
};

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [data, setData] = useState<SearchResponse | null>(null);
  const [meta, setMeta] = useState<Meta | null>(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'list' | 'map'>('list');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const { toast } = useToast();

  const filters = useMemo(() => {
    const num = (key: string) => {
      const raw = searchParams.get(key);
      return raw ? Number(raw) : undefined;
    };
    return {
      q: searchParams.get('q') || '',
      purpose: searchParams.get('purpose') || 'for-sale',
      group: searchParams.get('group') || undefined,
      city: searchParams.get('city') || undefined,
      minPrice: num('minPrice'),
      maxPrice: num('maxPrice'),
      beds: num('beds'),
      band: searchParams.get('band') || undefined,
      source: searchParams.get('source') || undefined,
      sort: searchParams.get('sort') || 'recommended',
      page: num('page') || 1,
      pageSize: 12,
    };
  }, [searchParams]);

  const requestKey = useMemo(() => queryString(filters), [filters]);

  useEffect(() => {
    api.get<Meta>('/meta').then(setMeta).catch(() => {});
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    const timer = window.setTimeout(() => {
      api
        .get<SearchResponse>(`/listings${requestKey}`, controller.signal)
        .then((res) => {
          setData(res);
          setLoading(false);
        })
        .catch((err) => {
          if (err?.name === 'AbortError') return;
          setLoading(false);
          toast('Could not load listings. Please try again.', 'error');
        });
    }, 120);
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [requestKey, toast]);

  useEffect(() => {
    const parsedFilters = data?.parsed?.filters;
    if (!parsedFilters) return;
    const next = new URLSearchParams(searchParams);
    let changed = false;
    const set = (key: string, value: unknown) => {
      if (value === undefined || value === null || value === '') return;
      if (next.get(key) !== String(value)) {
        next.set(key, String(value));
        changed = true;
      }
    };
    set('purpose', parsedFilters.purpose);
    set('group', parsedFilters.group);
    set('city', parsedFilters.city);
    set('minPrice', parsedFilters.minPrice);
    set('maxPrice', parsedFilters.maxPrice);
    set('beds', parsedFilters.beds);
    if (parsedFilters.q !== undefined) {
      if (parsedFilters.q) set('q', parsedFilters.q);
      else if (next.get('q')) {
        next.delete('q');
        changed = true;
      }
    }
    if (changed) setSearchParams(next, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data?.parsed]);

  const update = (patch: Record<string, unknown>) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(patch).forEach(([key, value]) => {
      if (value === undefined || value === null || value === '' || value === 'all') next.delete(key);
      else next.set(key, String(value));
    });
    if (!('page' in patch)) next.delete('page');
    if (!next.get('purpose')) next.set('purpose', 'for-sale');
    if (!next.get('sort')) next.set('sort', 'recommended');
    setSearchParams(next, { replace: true });
    setFiltersOpen(false);
  };

  const reset = () => {
    setSearchParams({ purpose: 'for-sale', sort: 'recommended' }, { replace: true });
  };

  const activeChips: Array<{ key: string; label: string; clear: () => void }> = [];
  if (filters.group) activeChips.push({ key: 'group', label: GROUP_LABELS[filters.group] || filters.group, clear: () => update({ group: undefined }) });
  if (filters.city) activeChips.push({ key: 'city', label: filters.city, clear: () => update({ city: undefined }) });
  if (filters.beds) activeChips.push({ key: 'beds', label: `${filters.beds}+ beds`, clear: () => update({ beds: undefined }) });
  if (filters.maxPrice) activeChips.push({ key: 'price', label: `Under ${formatPKR(filters.maxPrice, { compact: true })}`, clear: () => update({ maxPrice: undefined }) });
  if (filters.minPrice) activeChips.push({ key: 'min', label: `Above ${formatPKR(filters.minPrice, { compact: true })}`, clear: () => update({ minPrice: undefined }) });
  if (filters.band) activeChips.push({ key: 'band', label: filters.band === 'safe' ? 'Safe only' : filters.band === 'high' ? 'High risk only' : 'Caution only', clear: () => update({ band: undefined }) });
  if (filters.source) activeChips.push({ key: 'source', label: filters.source, clear: () => update({ source: undefined }) });
  if (filters.q) activeChips.push({ key: 'q', label: `“${filters.q}”`, clear: () => update({ q: undefined }) });

  const parsed = data?.parsed;
  const purposeLabel = filters.purpose === 'for-rent' ? 'for rent' : 'for sale';
  const groupLabel = filters.group ? GROUP_LABELS[filters.group] || 'listings' : 'listings';
  const heading = `${groupLabel} ${purposeLabel}${filters.city ? ` in ${filters.city}` : ''}`;

  const pageNumbers = useMemo(() => {
    const count = data?.pageCount || 1;
    const current = filters.page || 1;
    const start = Math.max(1, Math.min(current - 2, count - 4));
    return Array.from({ length: Math.min(5, count) }, (_, i) => start + i).filter((n) => n <= count);
  }, [data?.pageCount, filters.page]);

  return (
    <>
      <section className="border-b border-line/70 bg-paper/70">
        <div className="container-x py-4">
          <SearchBar variant="compact" />
        </div>
      </section>

      <div className="container-x py-7 sm:py-9">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <nav className="flex items-center gap-1.5 text-[10px] font-bold text-muted/70" aria-label="Breadcrumb">
              <Link to="/" className="hover:text-forest">Home</Link>
              <span>/</span>
              <span>Search</span>
            </nav>
            <h1 className="display mt-2 text-3xl font-semibold capitalize leading-tight sm:text-[40px]">{heading}</h1>
            <p className="mt-1 text-xs font-semibold text-muted">
              {loading && !data ? 'Checking the index…' : `${(data?.total || 0).toLocaleString('en-PK')} listings checked across 3 marketplaces`}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex rounded-full border border-line bg-cream p-1">
              <button
                type="button"
                onClick={() => setView('list')}
                className={cn('inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-extrabold transition', view === 'list' ? 'bg-forest text-cream' : 'text-muted hover:text-ink')}
              >
                <LayoutGrid size={13} /> Grid
              </button>
              <button
                type="button"
                onClick={() => setView('map')}
                className={cn('inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-extrabold transition', view === 'map' ? 'bg-forest text-cream' : 'text-muted hover:text-ink')}
              >
                <MapIcon size={13} /> Map
              </button>
            </div>
            <div className="relative hidden sm:block">
              <select
                value={filters.sort}
                onChange={(event) => update({ sort: event.target.value })}
                className="appearance-none rounded-full border border-line bg-cream py-2.5 pl-3.5 pr-8 text-[11px] font-extrabold text-ink"
                aria-label="Sort results"
              >
                {SORTS.map((sort) => (
                  <option key={sort.value} value={sort.value}>{sort.label}</option>
                ))}
              </select>
              <ChevronDown size={13} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted" />
            </div>
            <button type="button" onClick={() => setFiltersOpen(true)} className="btn-outline btn-sm lg:hidden">
              <ListFilter size={14} /> Filters {activeChips.length > 0 && <span className="rounded-full bg-forest px-1.5 text-[9px] text-cream">{activeChips.length}</span>}
            </button>
          </div>
        </div>

        {parsed && parsed.chips?.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2 rounded-2xl border border-forest/10 bg-mint-soft px-4 py-3">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-forest">
              <Sparkles size={12} className="text-gold" /> Read from your sentence
            </span>
            {parsed.chips.map((chip, index) => (
              <span key={`${chip.key}-${index}`} className="chip border-forest/15 bg-cream/70 text-forest">{chip.label}</span>
            ))}
          </div>
        )}

        {activeChips.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {activeChips.map((chip) => (
              <button key={chip.key} type="button" onClick={chip.clear} className="chip hover:border-risk/30 hover:bg-risk-soft hover:text-risk-deep">
                {chip.label} <X size={11} />
              </button>
            ))}
            <button type="button" onClick={reset} className="text-[10px] font-extrabold text-muted underline decoration-line underline-offset-4 hover:text-ink">
              Clear all
            </button>
          </div>
        )}

        <div className="mt-6 grid gap-6 lg:grid-cols-[268px_1fr]">
          <aside className="hidden lg:block">
            <div className="sticky top-[88px] max-h-[calc(100vh-104px)] overflow-hidden rounded-[1.5rem] border border-line bg-cream shadow-soft">
              <FilterPanel
                filters={filters}
                onChange={(patch) => update(patch)}
                onReset={reset}
                meta={meta}
                activeCount={activeChips.length}
              />
            </div>
          </aside>

          <div>
            {view === 'list' ? (
              <>
                {loading && !data ? (
                  <ListingGridSkeleton count={6} />
                ) : data && data.items.length > 0 ? (
                  <>
                    <div className={cn('grid gap-5 sm:grid-cols-2', 'xl:grid-cols-3')}>
                      {data.items.map((listing, index) => (
                        <ListingCard key={listing.uid} listing={listing} priority={index < 4} />
                      ))}
                    </div>

                    {data.pageCount > 1 && (
                      <nav className="mt-8 flex items-center justify-center gap-1.5" aria-label="Pagination">
                        <button
                          type="button"
                          disabled={(filters.page || 1) <= 1}
                          onClick={() => update({ page: Math.max(1, (filters.page || 1) - 1) })}
                          className="grid h-9 w-9 place-items-center rounded-full border border-line bg-cream text-muted transition hover:border-forest/25 hover:text-forest disabled:opacity-40"
                          aria-label="Previous page"
                        >
                          <ArrowLeft size={14} />
                        </button>
                        {pageNumbers.map((page) => (
                          <button
                            key={page}
                            type="button"
                            onClick={() => update({ page })}
                            className={cn(
                              'h-9 min-w-9 rounded-full px-3 text-[11px] font-extrabold transition',
                              page === filters.page ? 'bg-forest text-cream' : 'border border-line bg-cream text-muted hover:border-forest/25 hover:text-forest',
                            )}
                          >
                            {page}
                          </button>
                        ))}
                        <button
                          type="button"
                          disabled={(filters.page || 1) >= (data.pageCount || 1)}
                          onClick={() => update({ page: Math.min(data.pageCount, (filters.page || 1) + 1) })}
                          className="grid h-9 w-9 place-items-center rounded-full border border-line bg-cream text-muted transition hover:border-forest/25 hover:text-forest disabled:opacity-40"
                          aria-label="Next page"
                        >
                          <ArrowRight size={14} />
                        </button>
                      </nav>
                    )}
                  </>
                ) : (
                  <EmptyState
                    title="No listings match this search"
                    description="Try removing a filter, widening the budget, or searching the whole city instead of one sector."
                    action={<button type="button" onClick={reset} className="btn-primary">Clear all filters</button>}
                  />
                )}
              </>
            ) : (
              <div className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
                <div className="max-h-[76vh] space-y-4 overflow-y-auto pr-1 scrollbar-none">
                  {data?.items?.length ? (
                    data.items.map((listing) => <ListingCard key={listing.uid} listing={listing} />)
                  ) : (
                    <div className="skeleton h-96 rounded-3xl" />
                  )}
                </div>
                <div className="sticky top-[88px] h-[76vh]">
                  <MapView listings={data?.items || []} className="h-full" />
                </div>
              </div>
            )}

            <p className="mt-6 text-center text-[10px] font-semibold text-muted/60">
              Prices come from the source marketplaces and may change. Always confirm on the original ad.
            </p>
          </div>
        </div>
      </div>

      {filtersOpen && (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <button type="button" className="absolute inset-0 bg-forest-deep/45 backdrop-blur-sm" onClick={() => setFiltersOpen(false)} aria-label="Close filters" />
          <div className="absolute inset-y-0 right-0 w-[92%] max-w-sm bg-cream shadow-lift">
            <FilterPanel
              filters={filters}
              onChange={(patch) => update(patch)}
              onReset={reset}
              meta={meta}
              onClose={() => setFiltersOpen(false)}
              activeCount={activeChips.length}
            />
          </div>
        </div>
      )}
    </>
  );
}
