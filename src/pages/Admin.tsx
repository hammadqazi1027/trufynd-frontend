/**
 * FILE: web/src/pages/Admin.tsx
 * WHAT: Admin review panel: token gate, CNIC image review/approve/reject and buyer report proofs.
 */
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BadgeCheck,
  CreditCard,
  ExternalLink,
  FileText,
  Flag,
  KeyRound,
  Loader2,
  RefreshCw,
  ShieldAlert,
  X,
} from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { readString, writeString } from '../lib/storage';
import { cn, formatDate, formatPKR } from '../lib/format';

interface AdminVerification {
  id: number;
  user_id: number;
  user_name: string;
  user_email: string;
  phone: string | null;
  phone_verified: boolean;
  cnic_name: string;
  maskedCnic: string;
  status: string;
  review_note: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
  updated_at: string;
  front_upload_id: number;
  back_upload_id: number;
}

interface AdminReport {
  id: number;
  listing_uid: string;
  reason: string;
  comment: string | null;
  status: string;
  created_at: string;
  title: string | null;
  city: string | null;
  price: number | null;
  user_name: string | null;
  user_email: string | null;
  proofs: Array<{ id: number; name: string; mime: string; size?: number }>;
}

async function adminFetch<T>(path: string, token: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = { 'X-Admin-Token': token, ...(options.headers as Record<string, string> | undefined) };
  if (options.body) headers['Content-Type'] = 'application/json';
  const res = await fetch(`/api${path}`, { ...options, headers, credentials: 'same-origin' });
  const text = await res.text();
  let data: unknown = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = null; }
  if (!res.ok) {
    const message = data && typeof data === 'object' && 'error' in data ? String((data as { error: unknown }).error) : `Request failed (${res.status})`;
    throw new Error(message);
  }
  return data as T;
}

function PrivateImage({ id, token, alt }: { id: number; token: string; alt: string }) {
  const [src, setSrc] = useState('');
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let alive = true;
    let url = '';
    fetch(`/api/admin/uploads/${id}`, { headers: { 'X-Admin-Token': token }, credentials: 'same-origin' })
      .then((res) => {
        if (!res.ok) throw new Error('failed');
        return res.blob();
      })
      .then((blob) => {
        if (!alive) return;
        url = URL.createObjectURL(blob);
        setSrc(url);
      })
      .catch(() => { if (alive) setFailed(true); });
    return () => {
      alive = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [id, token]);

  if (failed) return <div className="grid h-32 place-items-center border border-line bg-paper text-[11px] text-muted">Could not load image</div>;
  if (!src) return <div className="grid h-32 place-items-center border border-line bg-paper text-[11px] text-muted"><Loader2 size={16} className="animate-spin" /></div>;
  return <img src={src} alt={alt} className="h-32 w-full border border-line object-cover" />;
}

export function AdminPage() {
  const { toast } = useToast();
  const [tokenInput, setTokenInput] = useState(readString('tf_admin_token') || '');
  const [token, setToken] = useState(readString('tf_admin_token') || '');
  const [tab, setTab] = useState<'verifications' | 'reports'>('verifications');
  const [statusFilter, setStatusFilter] = useState('pending');
  const [verifications, setVerifications] = useState<AdminVerification[]>([]);
  const [reports, setReports] = useState<AdminReport[]>([]);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState(0);
  const [notes, setNotes] = useState<Record<number, string>>({});
  const [expanded, setExpanded] = useState<Record<number, boolean>>({});

  const load = useCallback(async (activeToken = token, status = statusFilter) => {
    if (!activeToken) return;
    setLoading(true);
    try {
      if (tab === 'verifications') {
        const res = await adminFetch<{ items: AdminVerification[] }>(`/admin/verifications?status=${encodeURIComponent(status)}`, activeToken);
        setVerifications(res.items);
      } else {
        const res = await adminFetch<{ items: AdminReport[] }>('/admin/reports', activeToken);
        setReports(res.items);
      }
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Admin request failed.', 'error');
      if (err instanceof Error && err.message.includes('Admin token')) {
        setToken('');
      }
    } finally {
      setLoading(false);
    }
  }, [token, statusFilter, tab, toast]);

  useEffect(() => {
    if (token) load();
  }, [token, tab, statusFilter, load]);

  const saveToken = () => {
    const value = tokenInput.trim();
    if (!value) return toast('Enter the admin token.', 'error');
    writeString('tf_admin_token', value);
    setToken(value);
    toast('Admin token saved for this browser session.', 'success');
  };

  const decide = async (id: number, action: 'approve' | 'reject') => {
    setBusyId(id);
    try {
      await adminFetch(`/admin/verifications/${id}/${action}`, token, {
        method: 'POST',
        body: JSON.stringify({ note: notes[id] || '' }),
      });
      toast(action === 'approve' ? 'CNIC approved. The advertiser can now activate ads.' : 'CNIC submission rejected.', 'success');
      await load(token, statusFilter);
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Could not update verification.', 'error');
    } finally {
      setBusyId(0);
    }
  };

  const openPrivateFile = async (uploadId: number) => {
    try {
      const res = await fetch(`/api/admin/uploads/${uploadId}`, { headers: { 'X-Admin-Token': token }, credentials: 'same-origin' });
      if (!res.ok) throw new Error('File not found');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      window.open(url, '_blank', 'noopener,noreferrer');
      window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Could not open the proof file.', 'error');
    }
  };

  if (!token) {
    return (
      <div className="mx-auto w-full max-w-lg px-5 py-16 sm:px-8">
        <div className="border border-line bg-cream p-6 sm:p-8">
          <span className="eyebrow"><ShieldAlert size={12} /> Admin review</span>
          <h1 className="display mt-2 text-[32px] font-semibold leading-none">Review CNIC and reports</h1>
          <p className="mt-3 text-[12.5px] leading-6 text-muted">
            Enter the backend admin token (set as <code className="font-semibold">TRUEFYND_ADMIN_TOKEN</code>). It is kept
            in this browser only and sent with each admin request.
          </p>
          <label className="mt-5 block">
            <span className="label">Admin token</span>
            <input
              type="password"
              value={tokenInput}
              onChange={(event) => setTokenInput(event.target.value)}
              placeholder="Enter admin token"
              className="field"
              onKeyDown={(event) => event.key === 'Enter' && saveToken()}
            />
          </label>
          <button type="button" onClick={saveToken} className="btn-primary mt-4 w-full">
            <KeyRound size={15} /> Unlock admin review
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[1180px] px-5 py-8 sm:px-8 sm:py-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="eyebrow"><ShieldAlert size={12} /> Admin review</span>
          <h1 className="display mt-2 text-[34px] font-semibold leading-none sm:text-[42px]">Verification &amp; reports</h1>
          <p className="mt-2 text-[12px] text-muted">Approve CNIC submissions and inspect buyer report proofs.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => load()} disabled={loading} className="btn-outline btn-sm">
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh
          </button>
          <button
            type="button"
            onClick={() => { writeString('tf_admin_token', ''); setToken(''); setTokenInput(''); }}
            className="btn-ghost btn-sm text-risk-deep"
          >
            <X size={14} /> Lock
          </button>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
        <div className="flex gap-1 bg-paper p-1">
          <button
            type="button"
            onClick={() => setTab('verifications')}
            className={cn('inline-flex items-center gap-1.5 px-3.5 py-2 text-[12px] font-bold transition', tab === 'verifications' ? 'bg-forest text-white' : 'text-muted hover:text-ink')}
          >
            <CreditCard size={14} /> CNIC reviews
          </button>
          <button
            type="button"
            onClick={() => setTab('reports')}
            className={cn('inline-flex items-center gap-1.5 px-3.5 py-2 text-[12px] font-bold transition', tab === 'reports' ? 'bg-forest text-white' : 'text-muted hover:text-ink')}
          >
            <Flag size={14} /> Buyer reports
          </button>
        </div>
        {tab === 'verifications' && (
          <div className="flex flex-wrap gap-1">
            {['pending', 'approved', 'rejected', 'all'].map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={cn('border px-3 py-1.5 text-[11px] font-bold capitalize transition', statusFilter === status ? 'border-forest bg-mint-soft text-forest' : 'border-line bg-cream text-muted hover:text-ink')}
              >
                {status}
              </button>
            ))}
          </div>
        )}
      </div>

      {loading && verifications.length === 0 && reports.length === 0 && (
        <div className="mt-6 skeleton h-40" />
      )}

      {tab === 'verifications' ? (
        verifications.length === 0 && !loading ? (
          <div className="mt-8 border border-line bg-cream p-8 text-center text-[13px] font-semibold text-muted">No CNIC submissions in this view.</div>
        ) : (
          <div className="mt-5 space-y-4">
            {verifications.map((item) => {
              const isOpen = Boolean(expanded[item.id]);
              return (
                <article key={item.id} className="border border-line bg-cream p-4 sm:p-5">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex items-start gap-3">
                      <span className="grid h-10 w-10 shrink-0 place-items-center border border-line bg-paper text-forest"><CreditCard size={17} /></span>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="text-[14px] font-bold">{item.cnic_name}</h2>
                          <span className={cn('border px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-[0.08em]',
                            item.status === 'approved' ? 'border-safe/25 bg-safe-soft text-safe-deep'
                              : item.status === 'rejected' ? 'border-risk/25 bg-risk-soft text-risk-deep'
                                : 'border-caution/25 bg-caution-soft text-caution-deep')}>
                            {item.status}
                          </span>
                        </div>
                        <p className="mt-1 text-[12px] text-muted">{item.user_name} · {item.user_email}</p>
                        <p className="mt-1 text-[12px] font-semibold">{item.maskedCnic} · {item.phone || 'No phone'} · Phone {item.phone_verified ? 'verified' : 'not verified'}</p>
                        <p className="mt-1 text-[11px] text-muted">Submitted {formatDate(item.created_at)}{item.reviewed_at ? ` · Reviewed ${formatDate(item.reviewed_at)} by ${item.reviewed_by || 'admin'}` : ''}</p>
                        {item.review_note && <p className="mt-1 text-[11px] text-muted">Note: {item.review_note}</p>}
                      </div>
                    </div>
                    <div className="flex shrink-0 flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setExpanded((prev) => ({ ...prev, [item.id]: !isOpen }))}
                        className="btn-outline btn-sm"
                      >
                        {isOpen ? 'Hide CNIC images' : 'View CNIC images'}
                      </button>
                      {item.status === 'pending' && (
                        <>
                          <button type="button" onClick={() => decide(item.id, 'approve')} disabled={busyId === item.id} className="btn-primary btn-sm">
                            {busyId === item.id ? <Loader2 size={13} className="animate-spin" /> : <BadgeCheck size={13} />} Approve
                          </button>
                          <button type="button" onClick={() => decide(item.id, 'reject')} disabled={busyId === item.id} className="btn-outline btn-sm text-risk-deep">
                            Reject
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                  {isOpen && (
                    <div className="mt-4 grid gap-3 border-t border-line pt-4 sm:grid-cols-2">
                      <div>
                        <p className="mb-1.5 text-[11px] font-bold uppercase tracking-[0.1em] text-muted">Front side</p>
                        <PrivateImage id={item.front_upload_id} token={token} alt="CNIC front" />
                      </div>
                      <div>
                        <p className="mb-1.5 text-[11px] font-bold uppercase tracking-[0.1em] text-muted">Back side</p>
                        <PrivateImage id={item.back_upload_id} token={token} alt="CNIC back" />
                      </div>
                    </div>
                  )}
                  {item.status === 'pending' && (
                    <div className="mt-4 flex flex-col gap-2 border-t border-line pt-3 sm:flex-row sm:items-center">
                      <input
                        value={notes[item.id] || ''}
                        onChange={(event) => setNotes((prev) => ({ ...prev, [item.id]: event.target.value.slice(0, 500) }))}
                        placeholder="Optional review note (shown to the user on rejection)"
                        className="field flex-1 py-2.5 text-[12px]"
                      />
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )
      ) : reports.length === 0 && !loading ? (
        <div className="mt-8 border border-line bg-cream p-8 text-center text-[13px] font-semibold text-muted">No buyer reports yet.</div>
      ) : (
        <div className="mt-5 space-y-4">
          {reports.map((report) => (
            <article key={report.id} className="border border-line bg-cream p-4 sm:p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="border border-caution/25 bg-caution-soft px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-[0.08em] text-caution-deep">{report.reason.replace(/_/g, ' ')}</span>
                    <span className="text-[11px] font-semibold text-muted">{formatDate(report.created_at)}</span>
                    <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">{report.status}</span>
                  </div>
                  <h2 className="display mt-2 text-[18px] font-semibold leading-tight">{report.title || report.listing_uid}</h2>
                  <p className="mt-1 text-[11.5px] text-muted">{report.city || '—'} · {report.price ? formatPKR(report.price) : '—'} · reported by {report.user_name || 'Buyer'} ({report.user_email || '—'})</p>
                  {report.comment && <p className="mt-2 border-l-2 border-line pl-3 text-[12px] leading-5 text-ink/75">{report.comment}</p>}
                  <div className="mt-3">
                    <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-muted">Proof attachments ({report.proofs?.length || 0})</p>
                    {report.proofs?.length ? (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {report.proofs.map((proof) => (
                          <button
                            key={proof.id}
                            type="button"
                            onClick={() => openPrivateFile(proof.id)}
                            className="inline-flex items-center gap-1.5 border border-line bg-paper px-2.5 py-1.5 text-[11px] font-bold text-forest hover:border-forest/30"
                          >
                            <FileText size={12} /> {proof.name}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <p className="mt-1 text-[11px] text-muted">No proof files attached.</p>
                    )}
                  </div>
                </div>
                <Link to={`/listing/${report.listing_uid}`} className="btn-outline btn-sm w-fit shrink-0">
                  Open listing <ExternalLink size={12} />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
