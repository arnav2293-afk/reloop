'use client';
import { useEffect, useState } from 'react';
import { 
  Recycle, Cpu, Clock, CheckCircle2, XCircle, IndianRupee, AlertCircle, 
  ShieldCheck, ShieldAlert 
} from 'lucide-react';
import TopBar from '../../components/TopBar';
import StatCard from '../../components/StatCard';

const bidStatusStyle: Record<string, { tone: 'amber' | 'green' | 'red' | 'grey'; label: string }> = {
  pending:  { tone: 'amber', label: 'Pending' },
  accepted: { tone: 'green', label: 'Accepted' },
  rejected: { tone: 'red', label: 'Rejected' },
};

const card = 'rounded-2xl border bg-white p-5 sm:p-6';
const cardStyle = { borderColor: 'var(--hairline)' };

function Empty({ icon: Icon, title, body }: { icon: typeof Recycle; title: string; body?: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed px-6 py-14 text-center" style={{ borderColor: 'var(--hairline)' }}>
      <Icon size={28} style={{ color: 'var(--subtle)' }} aria-hidden />
      <p className="mt-3 font-display text-[15px] font-semibold" style={{ color: 'var(--ink)' }}>{title}</p>
      {body && <p className="mt-1 max-w-sm text-[13.5px]" style={{ color: 'var(--muted)' }}>{body}</p>}
    </div>
  );
}
function Loading() {
  return <div className="py-12 text-center text-[13.5px]" style={{ color: 'var(--muted)' }}>Loading…</div>;
}
function Pill({ children, tone }: { children: React.ReactNode; tone: 'green' | 'blue' | 'amber' | 'red' | 'grey' }) {
    const t = { green: ['var(--brand-wash)', 'var(--brand)'], blue: ['var(--info-wash)', 'var(--info)'], amber: ['var(--warn-wash)', 'var(--warn)'],
      red: ['var(--danger-wash)', 'var(--danger)'], grey: ['var(--stone)', 'var(--muted)'] }[tone];
    return <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[12px] font-medium capitalize" style={{ background: t[0], color: t[1] }}>{children}</span>;
  }

export default function SellerPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'bids' | 'oil' | 'ewaste'>('bids');
  const [actioning, setActioning] = useState<number | null>(null);

  const load = () => {
    setLoading(true);
    fetch('/api/seller').then(r => r.json()).then(d => { setData(d); setLoading(false); }).catch(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleTabChange = (newTab: 'bids' | 'oil' | 'ewaste') => {
    if (document.startViewTransition) {
      document.startViewTransition(() => setTab(newTab));
    } else {
      setTab(newTab);
    }
  };

  const handleBidAction = async (bidId: number, action: 'accept' | 'reject') => {
    setActioning(bidId);
    await fetch('/api/seller', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bid_id: bidId, action }),
    });
    setActioning(null);
    load();
  };

  const stats = data?.stats ?? {};
  const oilBids: any[] = data?.oilBids ?? [];
  const oilListings: any[] = data?.oilListings ?? [];
  const ewasteListings: any[] = data?.ewasteListings ?? [];

  return (
    <div className="pb-10">
      <TopBar title="Seller Portal" date="June 2026" />

      <div className="mb-6 grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 xl:grid-cols-4 lg:gap-4">
        <StatCard label="Active oil listings" value={loading ? '—' : String(stats.active_oil ?? 0)} icon={Recycle} color="green" />
        <StatCard label="Active e-waste listings" value={loading ? '—' : String(stats.active_ewaste ?? 0)} icon={Cpu} color="blue" />
        <StatCard label="Bids waiting for you" value={loading ? '—' : String(stats.pending_bids ?? 0)} icon={Clock} color="amber" />
        <StatCard label="Accepted deals" value={loading ? '—' : String(stats.accepted_bids ?? 0)} icon={CheckCircle2} color="green" />
      </div>

      <div role="tablist" aria-label="Seller views" className="mb-5 inline-flex max-w-full gap-1 overflow-x-auto rounded-xl border bg-white p-1" style={cardStyle}>
        {([
          { key: 'bids', label: 'Incoming bids', icon: IndianRupee },
          { key: 'oil', label: 'Oil listings', icon: Recycle },
          { key: 'ewaste', label: 'E-waste listings', icon: Cpu },
        ] as const).map(({ key, label, icon: Icon }) => (
          <button key={key} type="button" role="tab" aria-selected={tab === key} onClick={() => handleTabChange(key)}
            className="flex h-10 flex-shrink-0 items-center gap-2 rounded-lg px-4 text-[13.5px] font-medium"
            style={tab === key ? { background: 'var(--brand)', color: '#fff' } : { color: 'var(--muted)' }}>
            <Icon size={15} aria-hidden /> {label}
          </button>
        ))}
      </div>

      <div style={{ viewTransitionName: 'tab-content' }}>
        {tab === 'bids' && (
          <section className={card} style={cardStyle}>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-display text-[16px] font-semibold" style={{ color: 'var(--ink)' }}>Bids on your listings</h3>
              <Pill tone="green"><ShieldCheck size={13} aria-hidden /> Only verified buyers can be accepted</Pill>
            </div>
            {loading ? <Loading /> : oilBids.length === 0 ? (
              <Empty icon={AlertCircle} title="No bids yet" body="Verified buyers bid on your active oil listings from the Oil Exchange. New bids appear here." />
            ) : (
              <div className="-mx-5 overflow-x-auto px-5 sm:-mx-6 sm:px-6" data-scroll-x>
                <table className="w-full min-w-[720px] text-left text-[13.5px]">
                  <thead>
                    <tr className="border-b text-[12.5px]" style={{ borderColor: 'var(--hairline)', color: 'var(--muted)' }}>
                      {['Listing', 'Oil', 'Order value', 'Buyer', 'Received', 'Status', 'Action'].map(h => <th key={h} className="pb-3 pr-4 font-medium">{h}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {oilBids.map((b: any) => {
                      const st = bidStatusStyle[b.bid_status] ?? { tone: 'grey', label: b.bid_status };
                      const orderValue = Number(b.bid_price) * Number(b.quantity_liters);
                      const isPending = b.bid_status === 'pending';
                      return (
                        <tr key={b.bid_id} className="border-b last:border-0" style={{ borderColor: 'var(--stone)' }}>
                          <td className="py-4 pr-4 font-mono text-[12.5px] font-medium" style={{ color: 'var(--brand)' }}>{b.listing_code}</td>
                          <td className="py-4 pr-4">
                            <div className="font-medium" style={{ color: 'var(--ink)' }}>{b.oil_type}</div>
                            <div className="text-[12.5px]" style={{ color: 'var(--muted)' }}>{b.quantity_liters} L · Grade {b.grade}</div>
                          </td>
                          <td className="py-4 pr-4">
                            <div className="font-medium" style={{ color: 'var(--ink)' }}>₹{orderValue.toLocaleString('en-IN')}</div>
                            <div className="text-[12.5px]" style={{ color: 'var(--warn)' }}>₹{Number(b.bid_price).toFixed(2)}/L</div>
                          </td>
                          <td className="py-4 pr-4">
                            <div className="font-medium" style={{ color: 'var(--ink)' }}>{b.buyer_name}</div>
                            <div className="mt-1">{b.buyer_verified
                              ? <Pill tone="green"><ShieldCheck size={12} aria-hidden /> Verified</Pill>
                              : <Pill tone="grey"><ShieldAlert size={12} aria-hidden /> Unverified</Pill>}</div>
                          </td>
                          <td className="py-4 pr-4" style={{ color: 'var(--muted)' }}>{new Date(b.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</td>
                          <td className="py-4 pr-4"><Pill tone={st.tone}>{st.label}</Pill></td>
                          <td className="py-4">
                            {isPending ? (
                              <div className="flex gap-2">
                                <button type="button" onClick={() => handleBidAction(b.bid_id, 'accept')}
                                  disabled={actioning === b.bid_id || !b.buyer_verified}
                                  title={!b.buyer_verified ? 'Bids from unverified buyers cannot be accepted' : undefined}
                                  className="flex h-9 items-center gap-1.5 rounded-lg px-3 text-[13px] font-medium text-white hover:brightness-110 disabled:opacity-50"
                                  style={{ background: 'var(--brand)' }}>
                                  <CheckCircle2 size={14} aria-hidden /> Accept
                                </button>
                                <button type="button" onClick={() => handleBidAction(b.bid_id, 'reject')} disabled={actioning === b.bid_id}
                                  aria-label={`Reject bid on ${b.listing_code}`}
                                  className="flex h-9 items-center gap-1.5 rounded-lg border bg-white px-3 text-[13px] font-medium hover:bg-[var(--danger-wash)] disabled:opacity-50"
                                  style={{ borderColor: 'var(--hairline)', color: 'var(--danger)' }}>
                                  <XCircle size={14} aria-hidden /> Reject
                                </button>
                              </div>
                            ) : <span className="text-[12.5px]" style={{ color: 'var(--subtle)' }}>Done</span>}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {tab === 'oil' && (
          <section className={card} style={cardStyle}>
            <h3 className="mb-5 font-display text-[16px] font-semibold" style={{ color: 'var(--ink)' }}>My oil listings</h3>
            {loading ? <Loading /> : oilListings.length === 0 ? (
              <Empty icon={Recycle} title="No oil listings yet" body="List used oil from the Oil Exchange to get a suggested price and bids." />
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                {oilListings.map((l: any, i: number) => (
                  <article key={i} className="rounded-xl border p-5" style={cardStyle}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="truncate font-medium" style={{ color: 'var(--ink)' }}>{l.oil_type}</div>
                        <div className="font-mono text-[12px]" style={{ color: 'var(--brand)' }}>{l.listing_code}</div>
                      </div>
                      <Pill tone={l.status === 'active' ? 'green' : 'blue'}>{l.status}</Pill>
                    </div>
                    <dl className="mt-4 grid grid-cols-3 gap-3 border-t pt-4 text-[13px]" style={{ borderColor: 'var(--stone)' }}>
                      <div><dt style={{ color: 'var(--muted)' }}>Volume</dt><dd className="tabular font-medium" style={{ color: 'var(--ink)' }}>{l.quantity_liters} L</dd></div>
                      <div><dt style={{ color: 'var(--muted)' }}>Grade</dt><dd className="font-medium" style={{ color: 'var(--ink)' }}>{l.grade}</dd></div>
                      <div><dt style={{ color: 'var(--muted)' }}>Bids</dt><dd className="tabular font-medium" style={{ color: 'var(--ink)' }}>{l.bid_count}</dd></div>
                    </dl>
                    <div className="mt-3 text-[13px]" style={{ color: 'var(--muted)' }}>
                      Suggested <span className="tabular font-medium" style={{ color: 'var(--warn)' }}>₹{l.ai_price_min}–{l.ai_price_max}/L</span>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {tab === 'ewaste' && (
          <section className={card} style={cardStyle}>
            <h3 className="mb-5 font-display text-[16px] font-semibold" style={{ color: 'var(--ink)' }}>My e-waste listings</h3>
            {loading ? <Loading /> : ewasteListings.length === 0 ? (
              <Empty icon={Cpu} title="No e-waste listings yet" body="List devices from the E-Waste Market to get a triage route and value." />
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                {ewasteListings.map((l: any, i: number) => (
                  <article key={i} className="rounded-xl border p-5" style={cardStyle}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="truncate font-medium" style={{ color: 'var(--ink)' }}>{l.item_name}</div>
                        <div className="font-mono text-[12px]" style={{ color: 'var(--brand)' }}>{l.listing_code}</div>
                      </div>
                      <Pill tone={l.status === 'listed' ? 'green' : 'grey'}>{l.status}</Pill>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {[l.category, l.brand, l.condition].filter(Boolean).map((t: string) => (
                        <span key={t} className="rounded-md px-2 py-0.5 text-[12px] capitalize" style={{ background: 'var(--stone)', color: 'var(--muted)' }}>{t}</span>
                      ))}
                    </div>
                    <dl className="mt-4 grid grid-cols-2 gap-3 border-t pt-4 text-[13px]" style={{ borderColor: 'var(--stone)' }}>
                      <div><dt style={{ color: 'var(--muted)' }}>Route</dt><dd className="font-medium capitalize" style={{ color: 'var(--ink)' }}>{l.ai_triage}</dd></div>
                      <div><dt style={{ color: 'var(--muted)' }}>Value</dt><dd className="tabular font-medium" style={{ color: 'var(--warn)' }}>₹{l.ai_price_min}–{l.ai_price_max}</dd></div>
                    </dl>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
