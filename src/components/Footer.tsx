import { Link } from 'react-router-dom';
import { ArrowUpRight, Mail, ShieldCheck } from 'lucide-react';
import { Logo } from './Logo';
import { SOURCE_META } from '../lib/format';

const COLUMNS = [
  {
    title: 'Product',
    links: [
      { label: 'Explore listings', to: '/search' },
      { label: 'How trust works', to: '/trust' },
      { label: 'Watchlist', to: '/watchlist' },
      { label: 'Alerts', to: '/alerts' },
      { label: 'Referral program', to: '/referral' },
      { label: 'Affiliate program', to: '/affiliate' },
    ],
  },
  {
    title: 'For sellers',
    links: [
      { label: 'Verify your phone', to: '/verify' },
      { label: 'Create an account', to: '/register' },
      { label: 'Sign in', to: '/login' },
    ],
  },
];

export function Footer() {
  return (
    <footer className="relative mt-20 overflow-hidden bg-forest-deep text-cream">
      <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-gold/10 blur-3xl" />
      <div className="container-x relative py-14">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr] lg:grid-cols-[1.6fr_1fr_1fr_1.1fr]">
          <div>
            <Logo light />
            <p className="mt-4 max-w-xs text-sm leading-6 text-cream/60">
              Pakistan&apos;s listing trust layer. One search across Zameen, PakWheels and OLX — with an
              explainable fraud check on every ad.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {Object.entries(SOURCE_META).map(([key, meta]) => (
                <span key={key} className="inline-flex items-center gap-1.5 rounded-full border border-cream/15 px-2.5 py-1.5 text-[10px] font-extrabold text-cream/70">
                  <span className="grid h-4 w-4 place-items-center rounded-full text-[8px] font-black text-white" style={{ background: meta.color }}>
                    {meta.mark}
                  </span>
                  {meta.label}
                </span>
              ))}
            </div>
          </div>

          {COLUMNS.map((col) => (
            <div key={col.title}>
              <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-cream/40">{col.title}</p>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((link) => (
                  <li key={link.to + link.label}>
                    <Link to={link.to} className="text-sm font-semibold text-cream/70 transition hover:text-cream">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-cream/40">Safety first</p>
            <div className="mt-4 rounded-2xl border border-cream/10 bg-cream/5 p-4">
              <ShieldCheck size={20} className="text-gold" />
              <p className="mt-2 text-xs leading-5 text-cream/65">
                Trufynd never handles payments and never asks for bank details. Always finish the deal on the
                original marketplace.
              </p>
            </div>
            <a
              href="mailto:hello@trufynd.pk"
              className="mt-4 inline-flex items-center gap-2 text-xs font-extrabold text-gold transition hover:text-[#FDBA74]"
            >
              <Mail size={14} /> hello@trufynd.pk <ArrowUpRight size={12} />
            </a>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-cream/10 pt-6 text-[11px] text-cream/40 md:flex-row md:items-center md:justify-between">
          <p>© 2026 Trufynd. Scores are automatic checks, not a guarantee or an accusation.</p>
          <p>FYP by Asar Safdar &amp; Qazi Hammad Ur Rehman · COMSATS University Islamabad, Wah Campus</p>
        </div>
      </div>
      <div className="pointer-events-none select-none overflow-hidden">
        <p className="display -mb-8 translate-y-4 whitespace-nowrap text-center text-[19vw] font-semibold leading-none text-cream/[0.035]">
          trufynd.
        </p>
      </div>
    </footer>
  );
}
