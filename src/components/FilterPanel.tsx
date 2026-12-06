import { useEffect, useState } from 'react';
import { Banknote, Building2, CarFront, Home, MapPin, RotateCcw, SlidersHorizontal, Store, Trees, X } from 'lucide-react';
import type { Meta, SearchFilters } from '../lib/types';
import { cn, formatPKR } from '../lib/format';

const GROUP_OPTIONS = [
  { value: '', label: 'All', icon: SlidersHorizontal },
  { value: 'houses', label: 'Houses', icon: Home },
  { value: 'flats', label: 'Flats', icon: Building2 },
  { value: 'plots', label: 'Plots', icon: Trees },
  { value: 'commercial', label: 'Commercial', icon: Store },
  { value: 'cars', label: 'Cars', icon: CarFront },
];

const BAND_OPTIONS = [
  { value: '', label: 'Any trust level' },
  { value: 'safe', label: 'Safe · 70–100' },
  { value: 'caution', label: 'Caution · 40–69' },
  { value: 'high', label: 'High risk · below 40' },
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
          <SlidersHorizontal size={16} className="text-forest" />
          <p className="text-sm font-extrabold">Filters</p>
          {activeCount > 0 && (
            <span className="rounded-full bg-forest px-2 py-0.5 text-[10px] font-black text-cream">{activeCount}</span>
          )}
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-extrabold text-muted hover:bg-paper hover:text-ink"
          >
            <RotateCcw size={12} /> Reset
          </button>
          {onClose && (
            <button type="button" onClick={onClose} className="grid h-8 w-8 place-items-center rounded-full hover:bg-paper lg:hidden" aria-label="Close filters">
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-5">
        <section>
          <p className="label">I want to</p>
          <div className="grid grid-cols-2 gap-1 rounded-full bg-paper p-1">
            {[
              { value: 'for-sale', label: 'Buy' },
              { value: 'for-rent', label: 'Rent' },
            ].map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => onChange({ purpose: option.value, page: 1 })}
                className={cn(
                  'rounded-full py-2 text-[12px] font-extrabold transition',
                  (filters.purpose || 'for-sale') === option.value ? 'bg-forest text-cream shadow-soft' : 'text-ink/60 hover:text-ink',
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
        </section>

        <section className="mt-6">
          <p className="label">Property type</p>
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
                    'flex items-center gap-2 rounded-xl border px-3 py-2.5 text-[11.5px] font-bold transition',
                    active
                      ? 'border-forest/25 bg-mint-soft text-forest ring-1 ring-forest/10'
                      : 'border-line bg-surface text-ink/65 hover:border-forest/20',
                  )}
                >
                  <Icon size={14} className={active ? 'text-forest' : 'text-muted'} />
                  {option.label}
                </button>
              );
            })}
          </div>
        </section>

        <section className="mt-6">
          <p className="label">City</p>
          <div className="relative">
            <MapPin size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-forest/50" />
            <select
              value={filters.city || ''}
              onChange={(event) => onChange({ city: event.target.value || undefined, page: 1 })}
              className="field appearance-none py-2.5 pl-9"
            >
              <option value="">All cities</option>
              {cities.map((city) => (
                <option key={city.city} value={city.city}>
                  {city.city} ({city.count.toLocaleString('en-PK')})
                </option>
              ))}
            </select>
          </div>
        </section>

        <section className="mt-6">
          <p className="label">Budget (PKR)</p>
          <div className="flex items-center gap-2">
            <input
              value={minPrice}
              onChange={(event) => setMinPrice(event.target.value.replace(/\D/g, ''))}
              onBlur={applyPrice}
              onKeyDown={(event) => event.key === 'Enter' && applyPrice()}
              placeholder="Min"
              inputMode="numeric"
              className="field px-3 py-2.5 text-xs"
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
              className="field px-3 py-2.5 text-xs"
              aria-label="Maximum price"
            />
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {(filters.purpose === 'for-rent'
              ? [25_000, 50_000, 100_000, 200_000]
              : [10_000_000, 25_000_000, 50_000_000, 100_000_000]
            ).map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => {
                  setMaxPrice(String(value));
                  onChange({ maxPrice: value, minPrice: undefined, page: 1 });
                }}
                className={cn(
                  'rounded-full border px-2.5 py-1 text-[10px] font-bold transition',
                  Number(filters.maxPrice) === value
                    ? 'border-forest/25 bg-mint-soft text-forest'
                    : 'border-line bg-surface text-muted hover:border-forest/20',
                )}
              >
                Under {formatPKR(value, { compact: true })}
              </button>
            ))}
          </div>
        </section>

        <section className="mt-6">
          <p className="label">Bedrooms</p>
          <div className="flex flex-wrap gap-1.5">
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => onChange({ beds: filters.beds === value ? undefined : value, page: 1 })}
                className={cn(
                  'h-9 min-w-9 rounded-full border px-3 text-[11px] font-extrabold transition',
                  filters.beds === value
                    ? 'border-forest bg-forest text-cream'
                    : 'border-line bg-surface text-ink/65 hover:border-forest/25',
                )}
              >
                {value}+
              </button>
            ))}
          </div>
        </section>

        <section className="mt-6">
          <p className="label">Trust level</p>
          <div className="space-y-1.5">
            {BAND_OPTIONS.map((option) => (
              <label
                key={option.value}
                className={cn(
                  'flex cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2.5 text-[11.5px] font-bold transition',
                  (filters.band || '') === option.value
                    ? 'border-forest/25 bg-mint-soft text-forest'
                    : 'border-line bg-surface text-ink/65 hover:border-forest/20',
                )}
              >
                <input
                  type="radio"
                  name="trust"
                  checked={(filters.band || '') === option.value}
                  onChange={() => onChange({ band: option.value || undefined, page: 1 })}
                  className="h-3.5 w-3.5 accent-forest"
                />
                {option.label}
              </label>
            ))}
          </div>
        </section>

        <section className="mt-6">
          <p className="label">Marketplace</p>
          <div className="grid grid-cols-2 gap-1.5">
            {[
              { value: '', label: 'All sources' },
              { value: 'zameen', label: 'Zameen' },
              { value: 'pakwheels', label: 'PakWheels' },
              { value: 'olx', label: 'OLX' },
            ].map((source) => (
              <button
                key={source.value || 'all'}
                type="button"
                onClick={() => onChange({ source: source.value || undefined, page: 1 })}
                className={cn(
                  'rounded-xl border px-2 py-2 text-[10.5px] font-extrabold transition',
                  (filters.source || '') === source.value
                    ? 'border-forest/25 bg-mint-soft text-forest'
                    : 'border-line bg-surface text-ink/60 hover:border-forest/20',
                )}
              >
                {source.label}
              </button>
            ))}
          </div>
        </section>

        <div className="mt-7 rounded-2xl border border-line bg-paper/70 p-3.5">
          <p className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-forest">
            <Banknote size={12} /> Price guide
          </p>
          <p className="mt-1.5 text-[10.5px] leading-4 text-muted">
            Prices are converted to a common PKR format from Zameen, PakWheels and OLX. Use the trust filter to see
            only listings we could check.
          </p>
        </div>
      </div>
    </div>
  );
}
