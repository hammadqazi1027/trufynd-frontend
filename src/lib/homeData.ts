/**
 * FILE: web/src/lib/homeData.ts
 * WHAT: Fallback home page data, quick searches, trust check copy and source copy.
 */
import { useEffect, useState } from 'react';
import type { Factor, HomeData } from './types';
import { api } from './api';

export const FALLBACK_FACTORS: Factor[] = [
  {
    key: 'photos',
    label: 'Photo check',
    points: 27,
    max: 30,
    status: 'good',
    reason: 'A complete gallery with several angles reduces copy-paste risk.',
    evidence: ['9 photos on the source listing', 'Full gallery available'],
  },
  {
    key: 'price',
    label: 'Price check',
    points: 24,
    max: 25,
    status: 'good',
    reason: 'Price sits inside the normal range for comparable listings.',
    evidence: ['PKR 2.55 crore', 'Median: PKR 2.4 crore', '1,390 comparables'],
  },
  {
    key: 'text',
    label: 'Text check',
    points: 18,
    max: 20,
    status: 'good',
    reason: 'No known scam phrases were found in the title or description.',
    evidence: ['No flagged phrases', 'Roman Urdu detected: plot'],
  },
  {
    key: 'seller',
    label: 'Seller check',
    points: 11,
    max: 15,
    status: 'warn',
    reason: 'Ad is posted through a named agency, which makes the seller easier to trace.',
    evidence: ['Agency: Property Links', 'Contact: Muhammad Ali'],
  },
  {
    key: 'reports',
    label: 'Buyer reports',
    points: 10,
    max: 10,
    status: 'good',
    reason: 'No open buyer reports on this listing.',
    evidence: ['Clean report history'],
  },
];

export const QUICK_SEARCHES = [
  { label: '3 bed house in F-8 under 5 crore', q: '3 bed house in F-8 under 5 crore' },
  { label: 'Cars under 40 lakh', q: 'cars under 40 lakh' },
  { label: 'Flats for rent in Islamabad', q: 'flats for rent in Islamabad' },
];

export const CHECKS = [
  ['Photos', 30],
  ['Price', 25],
  ['Text', 20],
  ['Seller', 15],
  ['Reports', 10],
] as const;

export const STEPS = [
  {
    step: '01',
    title: 'Describe what you need',
    copy: 'Type a sentence, use filters or speak. “3 bed house in F-8 under 5 crore” becomes a real search across all three sites.',
  },
  {
    step: '02',
    title: 'Read the trust report',
    copy: 'Photos, price against the market, Roman-Urdu scam phrases, seller history and buyer reports — with the evidence.',
  },
  {
    step: '03',
    title: 'Save it and stay ahead',
    copy: 'Add it to your watchlist. If the price moves or a new report lands, Trufynd tells you before you travel or pay.',
  },
];

export const SAFETY_ITEMS = [
  'Price compared with the same category, city and size',
  'Roman Urdu scam phrases and payment requests',
  'Reused photos and repeat phone numbers',
  'Open reports from other buyers',
];

export const SOURCE_COPY: Record<string, { domain: string; blurb: string; color: string; mark: string; logo: string; markLogo: string }> = {
  zameen: { domain: 'zameen.com', blurb: 'Property for sale and rent', color: '#059669', mark: 'Z', logo: '/img/sources/zameen.svg', markLogo: '/img/sources/zameen-mark.svg' },
  pakwheels: { domain: 'pakwheels.com', blurb: 'Used cars across Pakistan', color: '#EA580C', mark: 'P', logo: '/img/sources/pakwheels.svg', markLogo: '/img/sources/pakwheels-mark.svg' },
  olx: { domain: 'olx.com.pk', blurb: 'Cars and property listings', color: '#0D9488', mark: 'O', logo: '/img/sources/olx.svg', markLogo: '/img/sources/olx-mark.svg' },
};

const FALLBACK_SOURCES = [
  { source: 'zameen', source_label: 'Zameen', count: 56507 },
  { source: 'pakwheels', source_label: 'PakWheels', count: 1120 },
  { source: 'olx', source_label: 'OLX', count: 79 },
];

export function useHomeData() {
  const [data, setData] = useState<HomeData | null>(null);

  useEffect(() => {
    let alive = true;
    api
      .get<HomeData>('/home')
      .then((res) => {
        if (alive) setData(res);
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, []);

  const picks = data?.picks?.slice(0, 6) || [];
  const factors = picks[0]?.factors?.length === 5 ? picks[0].factors : FALLBACK_FACTORS;
  const score = picks[0]?.score ?? 92;
  const risky = data?.risky?.[0];

  const stats = [
    { value: data?.stats.listings || 69949, label: 'listings indexed' },
    { value: data?.stats.high_risk || 77, label: 'high-risk flags' },
    { value: data?.stats.sellers || 3415, label: 'seller profiles' },
    { value: data?.stats.cities || 74, label: 'cities and sectors' },
  ];

  return {
    data,
    picks,
    factors,
    score,
    risky,
    stats,
    sources: data?.sources?.length ? data.sources : FALLBACK_SOURCES,
  };
}
