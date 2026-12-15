/**
 * FILE: web/src/pages/Reports.tsx
 * WHAT: My reports table showing reason, status and attached private proof counts/names.
 */
import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowUpRight, Flag } from 'lucide-react';
import { api } from '../lib/api';
import type { ReportProof } from '../lib/types';
import { useAuth } from '../context/AuthContext';
import { DataTable } from '../components/DataTable';
import { EmptyState } from '../components/EmptyState';
import { formatDate, formatPKR } from '../lib/format';

interface ReportRow {
  id: number;
  listing_uid: string;
  reason: string;
  comment: string | null;
  status: string;
  created_at: string;
  title: string | null;
  price: number | null;
  city: string | null;
  proof_count?: number;
  proofs?: ReportProof[];
}

const REASON_LABEL: Record<string, string> = {
  stolen_photos: 'Copied photos',
  fake_price: 'Fake / bait price',
  fake_seller: 'Fake seller',
  already_sold: 'Already sold',
  scam_message: 'Advance payment',
  other: 'Other',
};

export function ReportsPage() {
  const { user, loading } = useAuth();
  const location = useLocation();
  const [rows, setRows] = useState<ReportRow[]>([]);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (!user) { setFetching(false); return; }
    api.get<{ items: ReportRow[] }>('/reports')
      .then((res) => setRows(res.items))
      .catch(() => setRows([]))
      .finally(() => setFetching(false));
  }, [user]);

  if (loading) return <div className="container-x py-16"><div className="skeleton h-72" /></div>;

  if (!user) {
    return (
      <div className="container-x py-16">
        <EmptyState icon="trust" title="Sign in to see your reports" description="Reports are private to your account." action={<Link to={`/login?next=${encodeURIComponent(location.pathname)}`} className="btn-primary">Sign in</Link>} />
      </div>
    );
  }

  return (
    <div className="container-x py-10">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="eyebrow"><Flag size={12} /> Buyer reports</span>
          <h1 className="display mt-2 text-4xl font-semibold">My reports</h1>
          <p className="mt-2 max-w-lg text-sm text-muted">Every report is tied to your account and counts in the listing trust score while it is open.</p>
        </div>
        <Link to="/watchlist" className="btn-outline w-fit">Back to watchlist</Link>
      </div>

      <div className="mt-6">
        <DataTable<ReportRow>
          columns={[
            {
              key: 'listing',
              label: 'Listing',
              render: (row) => (
                <Link to={`/listing/${row.listing_uid}`} className="group inline-flex max-w-[300px] flex-col">
                  <span className="truncate font-extrabold text-ink group-hover:text-forest">{row.title || row.listing_uid}</span>
                  <span className="mt-0.5 text-[11px] text-muted">{row.city || '—'} · {row.price ? formatPKR(row.price) : '—'}</span>
                </Link>
              ),
            },
            { key: 'reason', label: 'Reason', render: (row) => <span className="font-bold">{REASON_LABEL[row.reason] || row.reason}</span> },
            { key: 'comment', label: 'Comment', render: (row) => <span className="line-clamp-2 max-w-[280px] text-muted">{row.comment || '—'}</span> },
            {
              key: 'proof',
              label: 'Proof',
              render: (row) => row.proof_count ? (
                <span className="inline-flex flex-col gap-0.5">
                  <span className="w-fit border border-safe/25 bg-safe-soft px-2 py-0.5 text-[10.5px] font-bold text-safe-deep">
                    {row.proof_count} file{row.proof_count === 1 ? '' : 's'}
                  </span>
                  {row.proofs && row.proofs.length > 0 && (
                    <span className="max-w-[180px] truncate text-[10.5px] text-muted" title={row.proofs.map((p) => p.name).join(', ')}>
                      {row.proofs.map((p) => p.name).join(', ')}
                    </span>
                  )}
                </span>
              ) : <span className="text-muted">—</span>,
            },
            {
              key: 'status',
              label: 'Status',
              render: (row) => (
                <span className={`rounded-full px-2 py-1 text-[11px] font-extrabold uppercase tracking-[0.1em] ${row.status === 'open' ? 'bg-caution-soft text-caution-deep' : 'bg-safe-soft text-safe-deep'}`}>
                  {row.status}
                </span>
              ),
            },
            { key: 'date', label: 'Submitted', render: (row) => <span className="text-muted">{formatDate(row.created_at)}</span> },
            { key: 'open', label: '', render: (row) => <Link to={`/listing/${row.listing_uid}`} className="inline-flex items-center gap-1 text-[11px] font-extrabold text-forest">Open <ArrowUpRight size={11} /></Link> },
          ]}
          rows={rows}
          rowKey={(row) => row.id}
          empty={fetching ? 'Loading your reports…' : 'You have not reported a listing yet.'}
          footer={<p className="text-[11px] text-muted">Reports are opinions, not proof. A seller can respond or verify their email to raise the score.</p>}
        />
      </div>
    </div>
  );
}
