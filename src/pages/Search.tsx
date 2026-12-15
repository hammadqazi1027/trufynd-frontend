/**
 * FILE: web/src/pages/Search.tsx
 * WHAT: Explore results page: URL-driven filters, sort, grid/map toggle, pagination and active chips.
 */
import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  LayoutGrid,
  ListFilter,
  Map as MapIcon,
  X,
} from 'lucide-react';
import type { Meta, SearchResponse } from '../lib/types';
import { api, queryString } from '../lib/api';
import { useToast } from '../context/ToastContext';
import { SearchBar } from '../components/SearchBar';
import { FilterPanel } from '../components/FilterPanel';
import { SelectMenu } from '../components/SelectMenu';
import { ListingCard, ListingRow } from '../components/ListingCard';
import { ListingGridSkeleton } from '../components/Skeletons';
import { EmptyState } from '../components/EmptyState';
import { MapView } from '../components/MapView';
import { cn, formatPKR, sourceMeta } from '../lib/format';

const SORTS = [
  { value: 'recommended', label: 'Recommended' },
  { value: 'trust', label: 'Score: high to low' },
  { value: 'risk', label: 'Score: low to high' },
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

function groupLabel(value?: string): string {
  return value && Object.prototype.hasOwnProperty.call(GROUP_LABELS, value) ? GROUP_LABELS[value] : 'listings';
}

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [data, setData] = useState<SearchResponse | null>(null);
  const [meta, setMeta] = useState<Meta | null>(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'list' | 'map'>('list');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const { toast } = useToast();

  // Build all active filters from the URL so searches/filters are shareable and refresh-safe.
  const filters = useMemo(() => {
    const num = (key: string) => {
      const raw = searchParams.get(key);
      return raw ? Number(raw) : undefined;
    };
    return {
      q: searchParams.get('q') || '',
      // When a text query is present, let the backend sentence parser decide rent vs sale.
      purpose: searchParams.get('purpose') || (searchParams.get('q') ? undefined : 'for-sale'),
      group: searchParams.get('group') || undefined,
      city: searchParams.get('city') || undefined,
      minPrice: num('minPrice'),
      maxPrice: num('maxPrice'),
      beds: num('beds'),
      band: searchParams.get('band') || undefined,
      minScore: num('minScore'),
      maxScore: num('maxScore'),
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

  // Debounced search request whenever the URL filters or query change.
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

  // When the backend sentence parser understands the query, copy those filters into the URL.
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
    set('source', parsedFilters.source);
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

  // Update one or more URL params when the user clicks a filter.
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
  };

  const reset = () => {
    setSearchParams({ purpose: 'for-sale', sort: 'recommended' }, { replace: true });
  };

  const activeChips: Array<{ key: string; label: string; clear: () => void }> = [];
  if (filters.group) activeChips.push({ key: 'group', label: groupLabel(filters.group), clear: () => update({ group: undefined }) });
  if (filters.city) activeChips.push({ key: 'city', label: filters.city, clear: () => update({ city: undefined }) });
  if (filters.beds) activeChips.push({ key: 'beds', label: `${filters.beds}+ beds`, clear: () => update({ beds: undefined }) });
  if (filters.maxPrice) activeChips.push({ key: 'price', label: `Under ${formatPKR(filters.maxPrice, { compact: true })}`, clear: () => update({ maxPrice: undefined }) });
  if (filters.minPrice) activeChips.push({ key: 'min', label: `Above ${formatPKR(filters.minPrice, { compact: true })}`, clear: () => update({ minPrice: undefined }) });
  if (filters.band) activeChips.push({ key: 'band', label: filters.band === 'safe' ? 'Safe only' : filters.band === 'high' ? 'High risk only' : 'Caution only', clear: () => update({ band: undefined }) });
  if (filters.minScore !== undefined || filters.maxScore !== undefined) {
    const min = filters.minScore ?? 0;
    const max = filters.maxScore ?? 100;
    const label = min === 0 && max === 39 ? 'Low score · 0–39' : min === 70 && max === 100 ? 'High score · 70–100' : `Score ${min}–${max}`;
    activeChips.push({ key: 'score', label, clear: () => update({ minScore: undefined, maxScore: undefined }) });
  }
  if (filters.source) activeChips.push({ key: 'source', label: sourceMeta(filters.source).label, clear: () => update({ source: undefined }) });
  if (filters.q) activeChips.push({ key: 'q', label: `“${filters.q}”`, clear: () => update({ q: undefined }) });

  const parsed = data?.parsed;
  const purposeLabel = filters.purpose === 'for-rent' ? 'for rent' : 'for sale';
  const groupText = filters.group ? groupLabel(filters.group) : 'listings';
  const heading = `${groupText.charAt(0).toUpperCase()}${groupText.slice(1)} ${purposeLabel}${filters.city ? ` in ${filters.city}` : ''}`;

  const pageNumbers = useMemo(() => {
    const count = data?.pageCount || 1;
    const current = filters.page || 1;
    const start = Math.max(1, Math.min(current - 2, count - 4));
    return Array.from({ length: Math.min(5, count) }, (_, i) => start + i).filter((n) => n <= count);
  }, [data?.pageCount, filters.page]);

  const resultsTotal = data?.total ?? 0;

  return (
    <>
      <section className="border-b border-line/70 bg-paper/70">
        <div className="mx-auto w-full max-w-[1320px] px-5 py-3 sm:px-8">
          <SearchBar variant="compact" />
        </div>
      </section>

      <div className="mx-auto w-full max-w-[1320px] px-5 py-6 sm:px-8 sm:py-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <nav className="flex items-center gap-1.5 text-[11px] font-bold text-muted" aria-label="Breadcrumb">
              <Link to="/" className="transition hover:text-forest">Home</Link>
              <span>/</span>
              <span>Search</span>
            </nav>
            <h1 className="display mt-2 text-[30px] font-semibold leading-tight tracking-[-0.03em] sm:text-[40px]">
              {heading}
            </h1>
            <p className="mt-1.5 text-[12px] font-semibold text-muted">
              {loading && !data
                ? 'Checking the index…'
                : `${resultsTotal.toLocaleString('en-PK')} listings checked across 3 marketplaces`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex h-10 items-center border border-line bg-cream p-1">
              <button
                type="button"
                onClick={() => setView('list')}
                aria-pressed={view === 'list'}
                aria-label="Grid view"
                className={cn(
                  'inline-flex h-8 items-center gap-1.5 px-2.5 text-[11px] font-extrabold transition sm:px-3',
                  view === 'list' ? 'bg-forest text-white' : 'text-muted hover:text-ink',
                )}
              >
                <LayoutGrid size={13} /> <span className="hidden sm:inline">Grid</span>
              </button>
              <button
                type="button"
                id="search-view-map"
                onClick={() => setView('map')}
                aria-pressed={view === 'map'}
                aria-label="Map view"
                className={cn(
                  'inline-flex h-8 items-center gap-1.5 px-2.5 text-[11px] font-extrabold transition sm:px-3',
                  view === 'map' ? 'bg-forest text-white' : 'text-muted hover:text-ink',
                )}
              >
                <MapIcon size={13} /> <span className="hidden sm:inline">Map</span>
              </button>
            </div>

            <div className="min-w-0 flex-1 sm:w-[186px] sm:flex-none">
              <SelectMenu
                value={filters.sort}
                onChange={(value) => update({ sort: value })}
                options={SORTS}
                ariaLabel="Sort results"
                triggerClassName="h-10 gap-2 border border-line bg-cream px-3.5 text-[11.5px] font-semibold text-ink hover:border-forest/25"
              />
            </div>

            <button
              type="button"
              id="search-filters-button"
              onClick={() => setFiltersOpen(true)}
              className="inline-flex h-10 items-center gap-1.5 border border-line bg-cream px-3.5 text-[11px] font-extrabold text-ink transition hover:border-forest/25 lg:hidden"
            >
              <ListFilter size={14} /> Filters
              {activeChips.length > 0 && (
                <span className="bg-forest px-1.5 py-0.5 text-[11px] leading-none text-white">{activeChips.length}</span>
              )}
            </button>
          </div>
        </div>

        {data?.relaxed && (
          <div className="mt-4 border-l-2 border-caution bg-caution-soft px-4 py-2.5 text-[11.5px] font-semibold text-caution-deep">
            No exact match for the full phrase — showing broader results for these filters.
          </div>
        )}

        {parsed && parsed.chips?.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2 border-l-2 border-gold bg-mint-soft px-4 py-3">
            <span className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-forest">
              Read from your sentence
            </span>
            {parsed.chips.map((chip, index) => (
              <span key={`${chip.key}-${index}`} className="chip border-forest/15 bg-cream/70 text-forest">
                {chip.label}
              </span>
            ))}
          </div>
        )}

        {activeChips.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {activeChips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={chip.clear}
                className="chip bg-cream transition hover:border-risk/30 hover:bg-risk-soft hover:text-risk-deep"
              >
                {chip.label} <X size={11} />
              </button>
            ))}
            <button
              type="button"
              onClick={reset}
              className="text-[11px] font-extrabold text-muted underline decoration-line underline-offset-4 transition hover:text-ink"
            >
              Clear all
            </button>
          </div>
        )}

        <div className="mt-6 grid gap-6 lg:grid-cols-[264px_minmax(0,1fr)]">
          <aside className="hidden lg:block">
            <div className="sticky top-[84px] max-h-[calc(100vh-100px)] overflow-hidden border border-line bg-cream shadow-soft">
              <FilterPanel
                filters={filters}
                onChange={(patch) => update(patch)}
                onReset={reset}
                meta={meta}
                activeCount={activeChips.length}
              />
            </div>
          </aside>

          <div className="min-w-0">
            {view === 'list' ? (
              <>
                {loading && !data ? (
                  <ListingGridSkeleton count={6} />
                ) : data && data.items.length > 0 ? (
                  <>
                    <div
                      aria-busy={loading}
                      className={cn(
                        'grid gap-5 sm:grid-cols-2 xl:grid-cols-3',
                        loading && 'pointer-events-none opacity-60 transition-opacity',
                      )}
                    >
                      {data.items.map((listing, index) => (
                        <ListingCard key={listing.uid} listing={listing} priority={index < 4} />
                      ))}
                    </div>

                    {data.pageCount > 1 && (
                      <nav className="mt-8 flex flex-wrap items-center justify-center gap-1.5" aria-label="Pagination">
                        <button
                          type="button"
                          disabled={(filters.page || 1) <= 1}
                          onClick={() => update({ page: Math.max(1, (filters.page || 1) - 1) })}
                          className="grid h-9 w-9 place-items-center border border-line bg-cream text-muted transition hover:border-forest/25 hover:text-forest disabled:opacity-40"
                          aria-label="Previous page"
                        >
                          <ArrowLeft size={14} />
                        </button>
                        {pageNumbers.map((page) => (
                          <button
                            key={page}
                            type="button"
                            onClick={() => update({ page })}
                            aria-current={page === filters.page ? 'page' : undefined}
                            className={cn(
                              'h-9 min-w-9 border px-3 text-[11px] font-extrabold transition',
                              page === filters.page
                                ? 'border-forest bg-forest text-white'
                                : 'border-line bg-cream text-muted hover:border-forest/25 hover:text-forest',
                            )}
                          >
                            {page}
                          </button>
                        ))}
                        <button
                          type="button"
                          disabled={(filters.page || 1) >= (data.pageCount || 1)}
                          onClick={() => update({ page: Math.min(data.pageCount, (filters.page || 1) + 1) })}
                          className="grid h-9 w-9 place-items-center border border-line bg-cream text-muted transition hover:border-forest/25 hover:text-forest disabled:opacity-40"
                          aria-label="Next page"
                        >
                          <ArrowRight size={14} />
                        </button>
                        <span className="w-full text-center text-[11px] font-semibold text-muted sm:hidden">
                          Page {filters.page} of {data.pageCount}
                        </span>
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
                <div className="max-h-[76vh] space-y-3 overflow-y-auto pr-1 scrollbar-none">
                  {data?.items?.length ? (
                    data.items.map((listing) => <ListingRow key={listing.uid} listing={listing} />)
                  ) : (
                    <div className="skeleton h-96" />
                  )}
                </div>
                <div className="sticky top-[84px] h-[60vh] min-h-[380px] lg:h-[76vh]">
                  <MapView listings={data?.items || []} className="h-full" />
                </div>
              </div>
            )}

            <p className="mt-6 text-center text-[11px] font-semibold text-muted">
              Prices come from the source marketplaces and may change. Always confirm on the original ad.
            </p>
          </div>
        </div>
      </div>

      {filtersOpen && (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-forest-deep/45 backdrop-blur-sm"
            onClick={() => setFiltersOpen(false)}
            aria-label="Close filters"
          />
          <div className="absolute bottom-2 right-2 top-2 flex w-[92%] max-w-sm flex-col overflow-hidden border border-line bg-cream shadow-lift">
            <div className="min-h-0 flex-1 overflow-hidden">
              <FilterPanel
                filters={filters}
                onChange={(patch) => update(patch)}
                onReset={reset}
                meta={meta}
                onClose={() => setFiltersOpen(false)}
                activeCount={activeChips.length}
              />
            </div>
            <div className="border-t border-line p-4">
              <button type="button" onClick={() => setFiltersOpen(false)} className="btn-primary w-full">
                Show {resultsTotal.toLocaleString('en-PK')} listing{resultsTotal === 1 ? '' : 's'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
