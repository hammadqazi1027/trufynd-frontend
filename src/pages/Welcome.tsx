/**
 * FILE: web/src/pages/Welcome.tsx
 * WHAT: Post-registration onboarding preferences page.
 */
import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, Check, MapPin, Sparkles, Wallet } from 'lucide-react';
import { cn } from '../lib/format';
import { useAuth } from '../context/AuthContext';
import { readJson, removeKey, writeString } from '../lib/storage';
import { safeNextPath } from '../lib/url';

const CITIES = ['Islamabad', 'Rawalpindi', 'Lahore', 'Karachi', 'Faisalabad', 'Peshawar', 'Multan', 'Quetta'];
const CATEGORIES = [
  { value: '', label: 'Everything' },
  { value: 'houses', label: 'Houses' },
  { value: 'flats', label: 'Flats' },
  { value: 'plots', label: 'Plots' },
  { value: 'commercial', label: 'Commercial' },
  { value: 'cars', label: 'Cars' },
];
const BUDGETS = [
  { value: 10_000_000, label: 'Up to 1 crore' },
  { value: 25_000_000, label: 'Up to 2.5 crore' },
  { value: 50_000_000, label: 'Up to 5 crore' },
  { value: 100_000_000, label: 'Up to 10 crore' },
  { value: 0, label: 'No budget yet' },
];

export function WelcomePage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { user } = useAuth();
  const saved = readJson<Record<string, unknown>>('tf_preferences', {});
  const [city, setCity] = useState(typeof saved.city === 'string' && saved.city ? saved.city : 'Islamabad');
  const [purpose, setPurpose] = useState(saved.purpose === 'for-rent' ? 'for-rent' : 'for-sale');
  const [group, setGroup] = useState(typeof saved.group === 'string' ? saved.group : '');
  const [budget, setBudget] = useState<number>(typeof saved.maxPrice === 'number' ? saved.maxPrice : 0);

  const finish = () => {
    const preferences = { city, purpose, group: group || undefined, maxPrice: budget || undefined, savedAt: new Date().toISOString() };
    writeString('tf_preferences', JSON.stringify(preferences));
    removeKey('tf_onboarding_pending');
    const next = params.get('next');
    const query = new URLSearchParams({ purpose, city, sort: 'recommended' });
    if (group) query.set('group', group);
    if (budget) query.set('maxPrice', String(budget));
    navigate(safeNextPath(next, `/search?${query.toString()}`));
  };

  return (
    <div className="container-x py-10 sm:py-14">
      <div className="mx-auto max-w-2xl">
        <span className="eyebrow"><Sparkles size={12} className="text-gold-deep" /> One-time setup</span>
        <h1 className="display mt-3 text-4xl font-semibold leading-[1.02] sm:text-[50px]">
          Let&apos;s make Trufynd <span className="text-forest">yours.</span>
        </h1>
        <p className="mt-3 max-w-lg text-sm leading-6 text-muted">
          A few preferences help us show the most relevant city, category and budget on your first search.
          {user?.name ? ` Welcome, ${user.name.split(' ')[0]}.` : ''}
        </p>

        <div className="card mt-6 p-5 sm:p-7">
          <section>
            <p className="label flex items-center gap-1.5"><MapPin size={12} /> Which city?</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {CITIES.map((item) => (
                <button key={item} type="button" onClick={() => setCity(item)} className={cn('rounded-xl border px-3 py-2.5 text-[11px] font-extrabold transition', city === item ? 'border-forest/30 bg-mint-soft text-forest' : 'border-line bg-surface text-ink/60 hover:border-forest/20')}>
                  {item}
                </button>
              ))}
            </div>
          </section>

          <section className="mt-6">
            <p className="label">Buy or rent?</p>
            <div className="grid grid-cols-2 gap-1 rounded-full bg-paper p-1">
              {[['for-sale', 'Buy'], ['for-rent', 'Rent']].map(([value, label]) => (
                <button key={value} type="button" onClick={() => setPurpose(value)} className={cn('rounded-full py-2.5 text-[11px] font-extrabold transition', purpose === value ? 'bg-forest text-white shadow-soft' : 'text-ink/60 hover:text-ink')}>
                  {label}
                </button>
              ))}
            </div>
          </section>

          <section className="mt-6">
            <p className="label">What are you looking for?</p>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((item) => (
                <button key={item.value || 'all'} type="button" onClick={() => setGroup(item.value)} className={cn('rounded-full border px-3.5 py-2 text-[11px] font-extrabold transition', group === item.value ? 'border-forest bg-forest text-white' : 'border-line bg-surface text-ink/60 hover:border-forest/25')}>
                  {item.label}
                </button>
              ))}
            </div>
          </section>

          <section className="mt-6">
            <p className="label flex items-center gap-1.5"><Wallet size={12} /> Budget</p>
            <div className="flex flex-wrap gap-2">
              {BUDGETS.map((item) => (
                <button key={item.label} type="button" onClick={() => setBudget(item.value)} className={cn('rounded-full border px-3.5 py-2 text-[11px] font-extrabold transition', budget === item.value ? 'border-forest/30 bg-mint-soft text-forest' : 'border-line bg-surface text-ink/60 hover:border-forest/25')}>
                  {budget === item.value && <Check size={11} className="mr-1 inline" />}{item.label}
                </button>
              ))}
            </div>
          </section>

          <button type="button" onClick={finish} className="btn-primary mt-7 w-full py-3.5">
            Show my listings <ArrowRight size={16} />
          </button>
          <p className="mt-3 text-center text-[11px] text-muted">Stored on this device. You can change it anytime from the command palette.</p>
        </div>
      </div>
    </div>
  );
}
