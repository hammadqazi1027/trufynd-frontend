import { useEffect, useState } from 'react';
import {
  Building2,
  CarFront,
  Check,
  Home,
  MapPin,
  RotateCcw,
  SlidersHorizontal,
  Store,
  Trees,
  X,
} from 'lucide-react';
import type { Meta, SearchFilters } from '../lib/types';
import { cn, formatPKR, sourceMeta } from '../lib/format';
import { SelectMenu } from './SelectMenu';

const GROUP_OPTIONS = [
  { value: '', label: 'All', icon: SlidersHorizontal },
  { value: 'houses', label: 'Houses', icon: Home },
  { value: 'flats', label: 'Flats', icon: Building2 },
  { value: 'plots', label: 'Plots', icon: Trees },
  { value: 'commercial', label: 'Commercial', icon: Store },
  { value: 'cars', label: 'Cars', icon: CarFront },
];

const BAND_OPTIONS = [
  { value: '', label: 'Any trust level', color: '#DED5C6' },
  { value: 'safe', label: 'Safe · 70–100', color: '#16A34A' },
  { value: 'caution', label: 'Caution · 40–69', color: '#D97706' },
  { value: 'high', label: 'High risk · below 40', color: '#DC2626' },
];

const FALLBACK_SOURCES = [
  { source: 'zameen', source_label: 'Zameen', count: 0 },
  { source: 'pakwheels', source_label: 'PakWheels', count: 0 },
  { source: 'olx', source_label: 'OLX', count: 0 },
];

export function FilterPanel({
  filters,
  onChange,
  onReset,
  meta,
  onClose,
  activeCount,
}: {
  filters: SearchFilters;
  onChange: (patch: Partial<SearchFilters>) => void;
  onReset: () => void;
  meta: Meta | null;
  onClose?: () => void;
  activeCount: number;
}) {
  const [minPrice, setMinPrice] = useState(filters.minPrice ? String(filters.minPrice) : '');
  const [maxPrice, setMaxPrice] = useState(filters.maxPrice ? String(filters.maxPrice) : '');

  useEffect(() => {
    setMinPrice(filters.minPrice ? String(filters.minPrice) : '');
    setMaxPrice(filters.maxPrice ? String(filters.maxPrice) : '');
  }, [filters.minPrice, filters.maxPrice]);

  const cities = meta?.cities?.filter((c) => c.count > 0) || [];
  const isCars = filters.group === 'cars';

  const sources = meta?.sources?.length ? meta.sources : FALLBACK_SOURCES;
  const totalListings = sources.reduce((sum, source) => sum + (source.count || 0), 0);

  const budgetPresets = isCars
    ? [1_000_000, 2_500_000, 4_000_000, 5_000_000]
    : filters.purpose === 'for-rent'
      ? [25_000, 50_000, 100_000, 200_000]
      : [10_000_000, 25_000_000, 50_000_000, 100_000_000];

  const applyPrice = () => {
    onChange({
      minPrice: minPrice ? Number(minPrice) : undefined,
      maxPrice: maxPrice ? Number(maxPrice) : undefined,
      page: 1,
    });
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-line/70 px-5 py-4">
        <div className="flex items-center gap-2">
          <p className="text-[15px] font-extrabold">Filters</p>
          {activeCount > 0 && (
            <span className="bg-forest px-1.5 py-0.5 text-[11px] font-black leading-none text-white">{activeCount}</span>
          )}
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1 px-2 py-1.5 text-[11px] font-extrabold text-muted transition hover:text-ink"
          >
            <RotateCcw size={12} /> Reset
          </button>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="grid h-8 w-8 place-items-center border border-line bg-cream text-muted transition hover:text-ink lg:hidden"
              aria-label="Close filters"
            >
              <X size={15} />
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        <section className="px-5 py-5">
          <p className="label">I want to</p>
          <div className="grid grid-cols-2 gap-1 bg-paper p-1">
            {[
              { value: 'for-sale', label: 'Buy' },
              { value: 'for-rent', label: 'Rent' },
            ].map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => onChange({ purpose: option.value, page: 1 })}
                className={cn(
                  'py-2.5 text-[12px] font-extrabold transition',
                  (filters.purpose || 'for-sale') === option.value
                    ? 'bg-forest text-white'
                    : 'text-ink/70 hover:bg-surface',
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
        </section>

        <section className="border-t border-line/70 px-5 py-5">
          <p className="label">Type</p>
          <div className="grid grid-cols-2 gap-2">
            {GROUP_OPTIONS.map((option) => {
              const Icon = option.icon;
              const active = (filters.group || '') === option.value;
              return (
                <button
                  key={option.value || 'all'}
                  type="button"
                  onClick={() => onChange({ group: option.value || undefined, page: 1 })}
                  className={cn(
                    'flex items-center gap-2 px-3 py-2.5 text-[12px] font-bold transition',
                    active ? 'bg-forest text-white' : 'bg-paper text-ink/70 hover:bg-surface',
                  )}
                >
                  <Icon size={14} className={active ? 'text-white' : 'text-muted'} />
                  {option.label}
                </button>
              );
            })}
          </div>
        </section>

        <section className="border-t border-line/70 px-5 py-5">
          <p className="label">City</p>
          <div className="relative">
            <MapPin size={14} className="pointer-events-none absolute left-3 top-1/2 z-10 -translate-y-1/2 text-forest/50" />
            <SelectMenu
              value={filters.city || ''}
              onChange={(value) => onChange({ city: value || undefined, page: 1 })}
              options={[
                { value: '', label: 'All cities' },
                ...cities.map((city) => ({
                  value: city.city,
                  label: `${city.city} (${city.count.toLocaleString('en-PK')})`,
                })),
              ]}
              ariaLabel="City"
              triggerClassName="field py-2.5 pl-9 pr-3 text-[13px] font-semibold"
            />
          </div>
        </section>

        <section className="border-t border-line/70 px-5 py-5">
          <p className="label">Budget (PKR)</p>
          <div className="flex items-center gap-2">
            <input
              value={minPrice}
              onChange={(event) => setMinPrice(event.target.value.replace(/\D/g, ''))}
              onBlur={applyPrice}
              onKeyDown={(event) => event.key === 'Enter' && applyPrice()}
              placeholder="Min"
              inputMode="numeric"
              maxLength={15}
              className="field min-w-0 px-3 py-2.5 text-[13px]"
              aria-label="Minimum price"
            />
            <span className="text-muted">–</span>
            <input
              value={maxPrice}
              onChange={(event) => setMaxPrice(event.target.value.replace(/\D/g, ''))}
              onBlur={applyPrice}
              onKeyDown={(event) => event.key === 'Enter' && applyPrice()}
              placeholder="Max"
              inputMode="numeric"
              maxLength={15}
              className="field min-w-0 px-3 py-2.5 text-[13px]"
              aria-label="Maximum price"
            />
          </div>
          <div className="mt-2.5 grid grid-cols-2 gap-1.5">
            {budgetPresets.map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => {
                  setMaxPrice(String(value));
                  onChange({ maxPrice: value, minPrice: undefined, page: 1 });
                }}
                className={cn(
                  'px-2 py-2 text-[11px] font-bold transition',
                  Number(filters.maxPrice) === value
                    ? 'bg-forest text-white'
                    : 'bg-paper text-muted hover:bg-surface hover:text-ink',
                )}
              >
                Under {formatPKR(value, { compact: true }).replace('PKR ', '')}
              </button>
            ))}
          </div>
        </section>

        {!isCars && (
          <section className="border-t border-line/70 px-5 py-5">
            <p className="label">Bedrooms</p>
            <div className="grid grid-cols-6 gap-1.5">
              <button
                type="button"
                onClick={() => onChange({ beds: undefined, page: 1 })}
                className={cn(
                  'h-9 text-[11px] font-extrabold transition',
                  !filters.beds ? 'bg-forest text-white' : 'bg-paper text-ink/70 hover:bg-surface',
                )}
              >
                Any
              </button>
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => onChange({ beds: filters.beds === value ? undefined : value, page: 1 })}
                  className={cn(
                    'h-9 text-[11px] font-extrabold transition',
                    filters.beds === value ? 'bg-forest text-white' : 'bg-paper text-ink/70 hover:bg-surface',
                  )}
                >
                  {value}+
                </button>
              ))}
            </div>
          </section>
        )}

        <section className="border-t border-line/70 px-5 py-5">
          <p className="label">Trust level</p>
          <div className="space-y-1.5">
            {BAND_OPTIONS.map((option) => {
              const active = (filters.band || '') === option.value;
              return (
                <button
                  key={option.value || 'any'}
                  type="button"
                  onClick={() => onChange({ band: option.value || undefined, page: 1 })}
                  style={{ borderLeftColor: option.color }}
                  className={cn(
                    'flex w-full items-center justify-between border-l-4 px-3 py-2.5 text-left text-[12px] font-bold transition',
                    active ? 'bg-mint-soft text-forest' : 'bg-paper text-ink/70 hover:bg-surface',
                  )}
                >
                  {option.label}
                  {active && <Check size={13} className="shrink-0 text-forest" />}
                </button>
              );
            })}
          </div>
        </section>

        <section className="border-t border-line/70 px-5 py-5">
          <p className="label">Marketplace</p>
          <div className="space-y-1.5">
            <button
              type="button"
              onClick={() => onChange({ source: undefined, page: 1 })}
              className={cn(
                'flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left text-[12px] font-bold transition',
                !filters.source
                  ? 'bg-mint-soft text-forest'
                  : 'bg-paper text-ink/70 hover:bg-surface',
              )}
            >
              <span>All sources</span>
              {totalListings > 0 && (
                <span className="text-[11px] font-semibold tabular-nums text-muted">
                  {totalListings.toLocaleString('en-PK')}
                </span>
              )}
            </button>
            {sources.map((source) => {
              const metaInfo = sourceMeta(source.source);
              const active = filters.source === source.source;
              return (
                <button
                  key={source.source}
                  type="button"
                  onClick={() => onChange({ source: active ? undefined : source.source, page: 1 })}
                  className={cn(
                    'flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left text-[12px] font-bold transition',
                    active
                      ? 'bg-mint-soft text-forest'
                      : 'bg-paper text-ink/70 hover:bg-surface',
                  )}
                >
                  <span className="flex items-center gap-2">
                    {metaInfo.markLogo && (
                      <img src={metaInfo.markLogo} alt="" aria-hidden="true" className="h-4 w-4 object-contain" />
                    )}
                    {source.source_label}
                  </span>
                  {source.count > 0 && (
                    <span className="text-[11px] font-semibold tabular-nums text-muted">
                      {source.count.toLocaleString('en-PK')}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </section>

        <p className="border-t border-line/70 px-5 py-4 text-[11px] leading-5 text-muted">
          Prices are converted to PKR from Zameen, PakWheels and OLX. Trust filters show only listings we could check.
        </p>
      </div>
    </div>
  );
}
