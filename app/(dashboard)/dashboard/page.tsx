'use client';
import { useEffect, useState } from 'react';
import {
  Droplets, IndianRupee, Wind, ShieldCheck, Truck, FileDown,
  History, Search, Recycle, Cpu, ArrowRight, Package, Clock, CheckCircle,
  CheckCircle2, XCircle, AlertCircle, Users, TrendingUp, Leaf, Zap, FlaskConical
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import TopBar from '../../components/TopBar';
import StatCard from '../../components/StatCard';
import AlertBanner from '../../components/AlertBanner';
import { useUser } from '@/lib/useUser';
import Link from 'next/link';

const statusColors: Record<string, { color: string; bg: string }> = {
  collected: { color: '#0E6B4E', bg: '#EAF5EF' },
  scheduled:  { color: '#B45309', bg: '#FCF3E6' },
  requested:  { color: '#1863DC', bg: '#EAF1FD' },
  confirmed:  { color: '#0E6B4E', bg: '#EAF5EF' },
};

// ── Admin / Dept Head Dashboard ──────────────────────────────────────────────
function AdminDashboard() {
  const [data, setData]           = useState<any>(null);
  const [loading, setLoading]     = useState(true);
  const [cancelling, setCancelling] = useState<number | null>(null);

  const load = () =>
    fetch('/api/dashboard').then(r => r.json()).then(d => { setData(d); setLoading(false); }).catch(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const cancelPickup = async (id: number) => {
    setCancelling(id);
    await fetch('/api/pickups', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status: 'cancelled' }),
    });
    setCancelling(null);
    load();
  };

  const s = data?.stats || {};
  const pickups = data?.pickups || [];
  const chart = data?.chart || [];
  const profit = data?.profit || {};

  const quickActions = [
    { icon: Truck,    label: 'Schedule a Pickup',    sub: "We'll collect your used oil",  href: '/schedule' },
    { icon: FileDown, label: 'Download Certificate',  sub: 'For FSSAI records',            href: '/compliance' },
    { icon: History,  label: 'Collection History',    sub: 'All past pickups',             href: '/collections' },
    { icon: Users,    label: 'Admin Panel',           sub: 'Manage users & pickups',       href: '/admin' },
  ];

  return (
    <div>
      <TopBar title="Dashboard" date="June 2026" />
      <AlertBanner message="Pickup routes in Indore may be delayed Monday due to heavy rainfall" action="Check Schedule" />

      <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 xl:grid-cols-4 lg:gap-4 mb-6">
        <StatCard label="Oil Collected This Month" value={loading ? '—' : `${Number(s.oil_kg||0).toFixed(0)}`} unit="L" change="+12%" changeType="up" icon={Droplets} color="green" />
        <StatCard label="Earnings from Oil" value={loading ? '—' : `₹${Number(s.earnings||0).toLocaleString('en-IN')}`} change="+8%" changeType="up" icon={IndianRupee} color="amber" />
        <StatCard label="CO2 Saved" value={loading ? '—' : `${Number(s.co2||0).toFixed(1)}`} unit="T" change="Stable" changeType="stable" icon={Wind} color="blue" />
        <StatCard label="Compliance Docs Ready" value={loading ? '—' : String(s.docs||0)} change="Updated" changeType="info" icon={ShieldCheck} color="green" />
      </div>

      <div className="flex flex-col gap-5 lg:flex-row mb-6">
        <div className="flex-1 bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display font-semibold text-[16px]" style={{ color: '#17211C' }}>My pickups</h3>
            <Link href="/schedule" className="text-sm font-medium" style={{ color: '#0E6B4E' }}>View All</Link>
          </div>
          {loading ? (
            <div className="text-sm text-gray-500 py-4 text-center">Loading…</div>
          ) : pickups.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-200 px-6 py-14 text-center">
              <div className="font-display text-[15px] font-semibold" style={{ color: 'var(--ink)' }}>No pickups yet</div>
              <p className="mt-1 max-w-xs text-[13.5px]" style={{ color: 'var(--muted)' }}>Book a collection for used oil or e-waste and it will show up here.</p>
              <Link href="/schedule" className="mt-4 inline-flex h-10 items-center rounded-lg px-4 text-[13.5px] font-medium text-white hover:opacity-95" style={{ background: 'var(--brand)' }}>
                Schedule a pickup
              </Link>
            </div>
          ) : (
            <div className="-mx-5 overflow-x-auto px-5" data-scroll-x><table className="min-w-[560px] w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  {['Date','Quantity','Status','Action'].map(h => (
                    <th key={h} className="text-left pb-3 font-medium" style={{ color: '#5E6A65' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {pickups.slice(0,3).map((p: any, i: number) => {
                  const sc = statusColors[p.status] || { color: '#5E6A65', bg: '#F3F2EE' };
                  const dateStr = new Date(p.scheduled_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
                  return (
                    <tr key={i} className="border-b border-gray-50">
                      <td className="py-3.5" style={{ color: '#17211C' }}>{dateStr}</td>
                      <td className="py-3.5" style={{ color: '#17211C' }}>{p.quantity || '—'}</td>
                      <td className="py-3.5">
                        <span className="text-xs font-semibold px-2.5 py-1 rounded-full capitalize" style={{ color: sc.color, background: sc.bg }}>{p.status}</span>
                      </td>
                      <td className="py-3.5">
                        {p.status === 'collected' && (
                          <Link href="/compliance" className="text-xs font-semibold" style={{ color: '#0E6B4E' }}>
                            Certificate →
                          </Link>
                        )}
                        {(p.status === 'scheduled' || p.status === 'confirmed') && (
                          <Link href="/schedule" className="text-xs font-semibold" style={{ color: '#1863DC' }}>
                            Details →
                          </Link>
                        )}
                        {p.status === 'requested' && (
                          <button
                            onClick={() => cancelPickup(p.id)}
                            disabled={cancelling === p.id}
                            className="text-xs font-semibold disabled:opacity-50"
                            style={{ color: '#C62828' }}>
                            {cancelling === p.id ? 'Cancelling…' : 'Cancel'}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table></div>
          )}
        </div>

        <div className="w-full lg:w-72 lg:flex-shrink-0 bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
          <h3 className="font-display font-semibold text-[16px] mb-4" style={{ color: '#17211C' }}>What do you want to do?</h3>
          <div className="space-y-3">
            {quickActions.map(({ icon: Icon, label, sub, href }, i) => (
              <Link key={i} href={href} className="w-full flex items-center gap-3 p-3.5 rounded-xl border border-gray-100 hover:bg-gray-50 text-left transition-colors">
                <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: '#EAF5EF' }}>
                  <Icon size={16} style={{ color: '#0E6B4E' }} />
                </div>
                <div>
                  <div className="text-sm font-semibold" style={{ color: '#17211C' }}>{label}</div>
                  <div className="text-xs" style={{ color: '#5E6A65' }}>{sub}</div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* ── Financial P&L Section ── */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: '#EAF5EF' }}>
            <TrendingUp size={18} style={{ color: '#0E6B4E' }} />
          </div>
          <div>
            <h3 className="font-display font-semibold text-[16px]" style={{ color: '#17211C' }}>Financial impact — YTD 2026</h3>
            <p className="text-xs" style={{ color: '#5E6A65' }}>Direct revenue + cost savings from circular resource management</p>
          </div>
          {!loading && (
            <div className="ml-auto text-right">
              <div className="text-xs font-medium mb-0.5" style={{ color: '#5E6A65' }}>Total Benefit to Institution</div>
              <div className="text-2xl font-black" style={{ color: '#0E6B4E', fontFamily: 'var(--font-display)' }}>
                ₹{Number(profit.total_profit || 0).toLocaleString('en-IN')}
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 mb-6">
          {/* Revenue column */}
          <div className="rounded-2xl p-4 border border-green-100" style={{ background: '#EAF5EF' }}>
            <div className="flex items-center gap-2 mb-3">
              <IndianRupee size={14} style={{ color: '#0E6B4E' }} />
              <span className="text-xs font-bold uppercase tracking-wide" style={{ color: '#0E6B4E' }}>Direct Revenue</span>
            </div>
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs" style={{ color: '#5E6A65' }}>
                  <FlaskConical size={11} /> Oil Exchange Sales
                </div>
                <span className="text-sm font-bold" style={{ color: '#17211C' }}>₹{Number(profit.revenue_oil || 0).toLocaleString('en-IN')}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs" style={{ color: '#5E6A65' }}>
                  <Cpu size={11} /> E-Waste Market Sales
                </div>
                <span className="text-sm font-bold" style={{ color: '#17211C' }}>₹{Number(profit.revenue_ewaste || 0).toLocaleString('en-IN')}</span>
              </div>
              <div className="pt-2 mt-1 border-t border-green-200 flex items-center justify-between">
                <span className="text-xs font-bold" style={{ color: '#0E6B4E' }}>Total Revenue</span>
                <span className="text-base font-black" style={{ color: '#0E6B4E' }}>₹{Number(profit.total_revenue || 0).toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>

          {/* Cost savings column */}
          <div className="rounded-2xl p-4 border border-blue-100" style={{ background: '#EAF1FD' }}>
            <div className="flex items-center gap-2 mb-3">
              <Zap size={14} style={{ color: '#1863DC' }} />
              <span className="text-xs font-bold uppercase tracking-wide" style={{ color: '#1863DC' }}>Cost Savings</span>
            </div>
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs" style={{ color: '#5E6A65' }}>
                  <Droplets size={11} /> Water (₹5/L avoided)
                </div>
                <span className="text-sm font-bold" style={{ color: '#17211C' }}>₹{Number(profit.water_savings || 0).toLocaleString('en-IN')}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs" style={{ color: '#5E6A65' }}>
                  <Recycle size={11} /> Oil disposal (₹8/L avoided)
                </div>
                <span className="text-sm font-bold" style={{ color: '#17211C' }}>₹{Number(profit.oil_disposal || 0).toLocaleString('en-IN')}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs" style={{ color: '#5E6A65' }}>
                  <Cpu size={11} /> E-waste disposal (₹500/item)
                </div>
                <span className="text-sm font-bold" style={{ color: '#17211C' }}>₹{Number(profit.ewaste_disposal || 0).toLocaleString('en-IN')}</span>
              </div>
              <div className="pt-2 mt-1 border-t border-blue-200 flex items-center justify-between">
                <span className="text-xs font-bold" style={{ color: '#1863DC' }}>Total Savings</span>
                <span className="text-base font-black" style={{ color: '#1863DC' }}>₹{Number(profit.total_cost_savings || 0).toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>

          {/* Carbon credits column */}
          <div className="rounded-2xl p-4 border border-amber-100" style={{ background: '#FCF3E6' }}>
            <div className="flex items-center gap-2 mb-3">
              <Leaf size={14} style={{ color: '#B45309' }} />
              <span className="text-xs font-bold uppercase tracking-wide" style={{ color: '#B45309' }}>Carbon Credits</span>
            </div>
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs" style={{ color: '#5E6A65' }}>CO₂ Offset</span>
                <span className="text-sm font-bold" style={{ color: '#17211C' }}>{Number(profit.co2_tons || 0).toFixed(1)} T</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs" style={{ color: '#5E6A65' }}>Credit Rate</span>
                <span className="text-sm font-bold" style={{ color: '#17211C' }}>₹2,000/T</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs" style={{ color: '#5E6A65' }}>Water Conserved</span>
                <span className="text-sm font-bold" style={{ color: '#17211C' }}>{(Number(profit.water_liters || 0)/1000).toFixed(1)} KL</span>
              </div>
              <div className="pt-2 mt-1 border-t border-amber-200 flex items-center justify-between">
                <span className="text-xs font-bold" style={{ color: '#B45309' }}>Carbon Value</span>
                <span className="text-base font-black" style={{ color: '#B45309' }}>₹{Number(profit.co2_credits || 0).toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Total profit bar */}
        {!loading && (
          <div className="rounded-2xl p-4 flex items-center justify-between" style={{ background: '#0E6B4E' }}>
            <div>
              <div className="text-white/70 text-xs font-medium mb-0.5">NET INSTITUTIONAL BENEFIT (Revenue + Cost Savings + Carbon Credits)</div>
              <div className="text-3xl font-black text-white" style={{ fontFamily: 'var(--font-display)' }}>
                ₹{Number(profit.total_profit || 0).toLocaleString('en-IN')}
              </div>
            </div>
            <div className="text-right">
              <div className="text-white/70 text-xs mb-1">Breakdown</div>
              <div className="text-xs text-white/90 space-y-0.5">
                <div>Revenue: ₹{Number(profit.total_revenue || 0).toLocaleString('en-IN')}</div>
                <div>Savings: ₹{Number(profit.total_cost_savings || 0).toLocaleString('en-IN')}</div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display font-semibold text-[16px]" style={{ color: '#17211C' }}>Oil collected (litres) — 2026</h3>
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full" style={{ background: '#0E6B4E' }} />
            <span className="text-xs" style={{ color: '#5E6A65' }}>Monthly Collection</span>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={chart} barCategoryGap="30%">
            <CartesianGrid strokeDasharray="3 3" stroke="#ECEAE4" vertical={false} />
            <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#5E6A65', fontSize: 12 }} />
            <YAxis axisLine={false} tickLine={false} tick={{ fill: '#5E6A65', fontSize: 12 }} tickFormatter={(v: number) => `${v}L`} />
            <Tooltip formatter={(v: any) => [`${v} L`, 'Collected']} contentStyle={{ borderRadius: 8, border: '1px solid #E2DFD7' }} />
            <Bar dataKey="val" fill="#0E6B4E" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

// ── Buyer Dashboard ──────────────────────────────────────────────────────────
function BuyerDashboard() {
  const [oilData, setOilData]       = useState<any>(null);
  const [ewasteData, setEwasteData] = useState<any>(null);
  const user = useUser();

  useEffect(() => {
    fetch('/api/oil').then(r => r.json()).then(setOilData).catch(() => {});
    fetch('/api/ewaste').then(r => r.json()).then(setEwasteData).catch(() => {});
  }, []);

  const oilListings    = oilData?.listings    || [];
  const ewasteListings = ewasteData?.listings || [];
  const totalOil       = oilListings.length;
  const totalEwaste    = ewasteListings.length;

  return (
    <div>
      <TopBar title="Marketplace" date="June 2026" />

      {/* Hero header */}
      <div className="mb-6 rounded-2xl overflow-hidden" style={{ background: 'var(--brand-deep)' }}>
        <div className="p-6 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold tracking-widest text-white/60 uppercase mb-1">Circular Exchange Portal</p>
            <h2 className="text-2xl font-bold text-white mb-1" style={{ fontFamily: 'var(--font-display)' }}>
              Welcome back, {user?.name?.split(' ')[0] ?? 'Buyer'}
            </h2>
            <p className="text-sm text-white/70">Browse verified campus resources and place your bids below.</p>
          </div>
          <div className="hidden md:flex flex-col items-end gap-2">
            <div className="text-right">
              <div className="text-3xl font-bold text-white">{totalOil + totalEwaste}</div>
              <div className="text-xs text-white/60">Total listings</div>
            </div>
          </div>
        </div>
        <div className="h-1" style={{ background: 'linear-gradient(90deg, #B45309, #F2D9A6, #B45309)' }} />
      </div>

      {/* Stat row */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3 mb-6">
        {[
          { label: 'Oil Listings',    value: totalOil,    sub: 'Available to bid',  color: '#0E6B4E', border: '#BFE3D0' },
          { label: 'E-Waste Items',   value: totalEwaste, sub: 'Graded & ready',    color: '#1863DC', border: '#C4D8F7' },
          { label: 'Active Markets',  value: 2,           sub: 'Oil + E-Waste',     color: '#B45309', border: '#F2D9A6' },
        ].map(({ label, value, sub, color, border }) => (
          <div key={label} className="bg-white rounded-2xl border p-5" style={{ borderColor: border }}>
            <div className="text-3xl font-bold mb-1" style={{ color, fontFamily: 'var(--font-display)' }}>
              {oilData && ewasteData ? value : '—'}
            </div>
            <div className="text-sm font-semibold mb-0.5" style={{ color: '#17211C' }}>{label}</div>
            <div className="text-xs" style={{ color: '#6B7570' }}>{sub}</div>
          </div>
        ))}
      </div>

      {/* Market cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 mb-6">
        {[
          {
            icon: Recycle, label: 'Oil Exchange', href: '/oil-exchange',
            accent: '#0E6B4E', light: '#EAF5EF',
            count: totalOil, unit: 'batches available',
            desc: 'Used cooking oil from campus kitchens — AI-priced, FSSAI-ready',
            cta: 'Browse Oil',
          },
          {
            icon: Cpu, label: 'E-Waste Market', href: '/ewaste',
            accent: '#1863DC', light: '#EAF1FD',
            count: totalEwaste, unit: 'items listed',
            desc: 'Laptops, phones, lab equipment — graded by AI triage system',
            cta: 'Browse E-Waste',
          },
        ].map(({ icon: Icon, label, href, accent, light, count, unit, desc, cta }) => (
          <Link key={label} href={href}
            className="bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-lg transition-all group">
            <div className="h-1.5" style={{ background: accent }} />
            <div className="p-5">
              <div className="flex items-start justify-between mb-4">
                <div className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ background: light }}>
                  <Icon size={22} style={{ color: accent }} />
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold" style={{ color: accent, fontFamily: 'var(--font-display)' }}>
                    {oilData && ewasteData ? count : '—'}
                  </div>
                  <div className="text-xs" style={{ color: '#6B7570' }}>{unit}</div>
                </div>
              </div>
              <div className="text-base font-bold mb-1" style={{ color: '#17211C' }}>{label}</div>
              <div className="text-xs mb-4 leading-relaxed" style={{ color: '#5E6A65' }}>{desc}</div>
              <div className="flex items-center gap-1.5 text-sm font-semibold group-hover:gap-2.5 transition-all" style={{ color: accent }}>
                {cta} <ArrowRight size={14} />
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Quick actions for buyer */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5 mb-6">
        <h3 className="font-display text-[16px] font-semibold mb-4" style={{ color: '#6B7570' }}>Quick actions</h3>
        <div className="grid grid-cols-3 gap-3">
          {[
            { icon: Search,  label: 'Browse Oil',     href: '/oil-exchange', color: '#0E6B4E', bg: '#EAF5EF' },
            { icon: Package, label: 'Browse E-Waste', href: '/ewaste',       color: '#1863DC', bg: '#EAF1FD' },
            { icon: Clock,   label: 'My Orders',      href: '/orders',       color: '#B45309', bg: '#FCF3E6' },
          ].map(({ icon: Icon, label, href, color, bg }) => (
            <Link key={label} href={href}
              className="flex flex-col items-center gap-2 p-4 rounded-xl border border-gray-100 hover:bg-gray-50 text-center transition-colors">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: bg }}>
                <Icon size={18} style={{ color }} />
              </div>
              <span className="text-xs font-semibold" style={{ color: '#17211C' }}>{label}</span>
            </Link>
          ))}
        </div>
      </div>

      {/* How to use */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5">
        <h3 className="font-display text-[16px] font-semibold mb-5" style={{ color: '#6B7570' }}>How it works</h3>
        <div className="flex gap-4">
          {[
            { n: 1, icon: Search,      label: 'Browse Listings', desc: 'Find oil or e-waste from verified campus institutions' },
            { n: 2, icon: IndianRupee, label: 'Place a Bid',     desc: 'Submit your price — seller gets notified instantly' },
            { n: 3, icon: CheckCircle, label: 'Get Verified',    desc: 'Approved bids generate a pickup & compliance certificate' },
          ].map(({ n, icon: Icon, label, desc }, i, arr) => (
            <div key={n} className="flex-1 flex gap-3 items-start">
              <div className="flex flex-col items-center gap-1">
                <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0" style={{ background: '#0E6B4E' }}>{n}</div>
                {i < arr.length - 1 && <div className="w-px flex-1 mt-1" style={{ background: '#E2DFD7', minHeight: 20 }} />}
              </div>
              <div className="pb-4">
                <div className="text-sm font-semibold mb-0.5" style={{ color: '#17211C' }}>{label}</div>
                <div className="text-xs leading-relaxed" style={{ color: '#5E6A65' }}>{desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Recycler Dashboard ──────────────────────────────────────────────────────
function RecyclerDashboard() {
  const [pickups, setPickups]   = useState<any[]>([]);
  const [updating, setUpdating] = useState<number | null>(null);
  const user = useUser();

  const load = () =>
    fetch('/api/pickups').then(r => r.json()).then(d => setPickups(d.pickups || [])).catch(() => {});

  useEffect(() => { load(); }, []);

  const updateStatus = async (id: number, status: string) => {
    setUpdating(id);
    await fetch('/api/pickups', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    });
    setUpdating(null);
    load();
  };

  const pending   = pickups.filter(p => ['requested','scheduled'].includes(p.status)).length;
  const confirmed = pickups.filter(p => p.status === 'confirmed').length;
  const completed = pickups.filter(p => p.status === 'collected').length;

  return (
    <div>
      <TopBar title="Recycler Hub" date="June 2026" />

      <div className="mb-6 p-5 rounded-2xl text-white" style={{ background: '#0E7490' }}>
        <div className="text-lg font-bold mb-1" style={{ fontFamily: 'var(--font-display)' }}>
          Welcome, {user?.name?.split(' ')[0] ?? 'Partner'}
        </div>
        <p className="text-sm text-white/80">Manage e-waste collection assignments and track your completed pickups.</p>
      </div>

      <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 xl:grid-cols-4 lg:gap-4 mb-6">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
          <div className="text-2xl font-bold mb-1" style={{ color: '#B45309' }}>{pending}</div>
          <div className="text-sm" style={{ color: '#5E6A65' }}>Awaiting Acceptance</div>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
          <div className="text-2xl font-bold mb-1" style={{ color: '#1863DC' }}>{confirmed}</div>
          <div className="text-sm" style={{ color: '#5E6A65' }}>In Progress</div>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
          <div className="text-2xl font-bold mb-1" style={{ color: '#0E6B4E' }}>{completed}</div>
          <div className="text-sm" style={{ color: '#5E6A65' }}>Completed</div>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
          <div className="text-2xl font-bold mb-1" style={{ color: '#0E7490' }}>{pickups.length}</div>
          <div className="text-sm" style={{ color: '#5E6A65' }}>Total Assigned</div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
        <h3 className="font-display font-semibold text-[16px] mb-4" style={{ color: '#17211C' }}>Assigned pickups</h3>
        {pickups.length === 0 ? (
          <div className="text-center py-10 text-sm text-gray-400">No pickups assigned yet</div>
        ) : (
          <div className="-mx-5 overflow-x-auto px-5" data-scroll-x><table className="min-w-[560px] w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                {['Date', 'Type', 'Quantity', 'Buyer', 'Status', 'Action'].map(h => (
                  <th key={h} className="text-left pb-3 font-medium text-xs" style={{ color: '#5E6A65' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {pickups.map((p: any, i: number) => {
                const sc = statusColors[p.status] || { color: '#5E6A65', bg: '#F3F2EE' };
                const isUpdating = updating === p.id;
                return (
                  <tr key={i} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                    <td className="py-3.5 text-xs font-semibold" style={{ color: '#17211C' }}>
                      {new Date(p.scheduled_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                      {p.time_slot && <div className="text-gray-400 font-normal">{p.time_slot}</div>}
                    </td>
                    <td className="py-3.5 text-xs capitalize" style={{ color: '#17211C' }}>{p.pickup_type || 'oil'}</td>
                    <td className="py-3.5 text-xs" style={{ color: '#17211C' }}>{p.quantity || '—'}</td>
                    <td className="py-3.5 text-xs" style={{ color: '#5E6A65' }}>{p.buyer_name || '—'}</td>
                    <td className="py-3.5">
                      <span className="text-xs font-semibold px-2.5 py-1 rounded-full capitalize" style={{ color: sc.color, background: sc.bg }}>
                        {p.status}
                      </span>
                    </td>
                    <td className="py-3.5">
                      {(p.status === 'requested' || p.status === 'scheduled') && (
                        <button
                          onClick={() => updateStatus(p.id, 'confirmed')}
                          disabled={isUpdating}
                          className="text-xs font-semibold px-3 py-1.5 rounded-lg text-white disabled:opacity-50 flex items-center gap-1"
                          style={{ background: '#1863DC' }}>
                          {isUpdating ? <span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <CheckCircle size={11} />}
                          Accept
                        </button>
                      )}
                      {p.status === 'confirmed' && (
                        <button
                          onClick={() => updateStatus(p.id, 'collected')}
                          disabled={isUpdating}
                          className="text-xs font-semibold px-3 py-1.5 rounded-lg text-white disabled:opacity-50 flex items-center gap-1"
                          style={{ background: '#0E6B4E' }}>
                          {isUpdating ? <span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <CheckCircle size={11} />}
                          Mark Collected
                        </button>
                      )}
                      {p.status === 'collected' && (
                        <span className="text-xs font-semibold flex items-center gap-1" style={{ color: '#0E6B4E' }}>
                          <CheckCircle size={11} /> Done
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table></div>
        )}
        <Link href="/schedule" className="mt-4 text-sm font-medium flex items-center gap-1" style={{ color: '#0E7490' }}>
          View all pickups <ArrowRight size={14} />
        </Link>
      </div>
    </div>
  );
}

// ── Dept Head Dashboard ──────────────────────────────────────────────────────
function DeptHeadDashboard() {
  const [pickups, setPickups] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<number | null>(null);

  const load = () =>
    fetch('/api/pickups').then(r => r.json())
      .then(d => { setPickups(Array.isArray(d?.pickups) ? d.pickups : []); setLoading(false); })
      .catch(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const approve = async (id: number) => {
    setUpdating(id);
    await fetch('/api/pickups', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, status: 'confirmed' }) });
    setUpdating(null); load();
  };

  const reject = async (id: number) => {
    setUpdating(id);
    await fetch('/api/pickups', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, status: 'cancelled' }) });
    setUpdating(null); load();
  };

  const pending   = pickups.filter(p => p.status === 'requested');
  const active    = pickups.filter(p => ['scheduled', 'confirmed'].includes(p.status));
  const completed = pickups.filter(p => ['collected', 'cancelled'].includes(p.status));

  const statusBadge: Record<string, { color: string; bg: string; label: string }> = {
    requested: { color: '#B45309', bg: '#FCF3E6', label: 'Awaiting Approval' },
    scheduled:  { color: '#1863DC', bg: '#EAF1FD', label: 'Scheduled' },
    confirmed:  { color: '#0E6B4E', bg: '#EAF5EF', label: 'Confirmed' },
    collected:  { color: '#5E6A65', bg: '#F3F2EE', label: 'Collected' },
    cancelled:  { color: '#C62828', bg: '#FEF2F2', label: 'Cancelled' },
  };

  const PickupRow = ({ p, showActions }: { p: any; showActions?: boolean }) => {
    const sb = statusBadge[p.status] || { color: '#5E6A65', bg: '#F3F2EE', label: p.status };
    const dateStr = new Date(p.scheduled_date).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
    return (
      <div className="flex flex-col gap-3 px-4 py-3.5 rounded-xl border border-gray-100 hover:bg-gray-50 transition-colors sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <div className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: '#EAF5EF' }}>
            {p.pickup_type === 'ewaste' ? <Package size={15} style={{ color: '#0E6B4E' }} /> : <Truck size={15} style={{ color: '#0E6B4E' }} />}
          </div>
          <div>
            <div className="text-sm font-semibold" style={{ color: '#17211C' }}>
              {dateStr} · {p.time_slot}
            </div>
            <div className="text-xs mt-0.5 capitalize" style={{ color: '#5E6A65' }}>
              {p.pickup_type} · {p.quantity || '—'} · <span className="font-medium">{p.requester_name || 'Unknown'}</span>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 sm:flex-shrink-0">
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full" style={{ color: sb.color, background: sb.bg }}>{sb.label}</span>
          {showActions && (
            <>
              <button onClick={() => approve(p.id)} disabled={updating === p.id}
                className="flex h-9 items-center gap-1 text-xs font-semibold px-3 rounded-lg text-white disabled:opacity-50"
                style={{ background: '#0E6B4E' }}>
                {updating === p.id ? <span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <CheckCircle2 size={11} />}
                Approve
              </button>
              <button onClick={() => reject(p.id)} disabled={updating === p.id}
                className="flex h-9 items-center gap-1 text-xs font-semibold px-3 rounded-lg border border-red-200 disabled:opacity-50"
                style={{ color: '#C62828', background: '#FEF2F2' }}>
                <XCircle size={11} /> Reject
              </button>
            </>
          )}
        </div>
      </div>
    );
  };

  return (
    <div>
      <TopBar title="Dept Head — Pickup Verification" date="June 2026" />

      {/* Summary */}
      <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 xl:grid-cols-4 lg:gap-4 mb-6">
        {[
          { label: 'Awaiting Approval', value: pending.length,   color: '#B45309', bg: '#FCF3E6', icon: AlertCircle },
          { label: 'Active Pickups',    value: active.length,    color: '#1863DC', bg: '#EAF1FD', icon: Truck },
          { label: 'Completed',         value: completed.filter(p => p.status === 'collected').length, color: '#0E6B4E', bg: '#EAF5EF', icon: CheckCircle2 },
          { label: 'Total Requests',    value: pickups.length,   color: '#5E6A65', bg: '#F3F2EE', icon: Users },
        ].map(({ label, value, color, bg, icon: Icon }) => (
          <div key={label} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: bg }}>
              <Icon size={20} style={{ color }} />
            </div>
            <div>
              <div className="text-2xl font-bold" style={{ color: '#17211C' }}>{loading ? '—' : value}</div>
              <div className="text-xs" style={{ color: '#5E6A65' }}>{label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Pending Approval */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-5">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: '#FCF3E6' }}>
            <AlertCircle size={16} style={{ color: '#B45309' }} />
          </div>
          <h3 className="font-display font-semibold text-[16px]" style={{ color: '#17211C' }}>Pending approval</h3>
          {pending.length > 0 && (
            <span className="text-xs font-bold px-2 py-0.5 rounded-full" style={{ color: '#B45309', background: '#FCF3E6' }}>
              {pending.length} new
            </span>
          )}
        </div>
        {loading ? (
          <div className="text-sm text-gray-400 text-center py-6">Loading…</div>
        ) : pending.length === 0 ? (
          <div className="flex items-center gap-3 p-4 rounded-xl text-sm" style={{ background: '#EAF5EF' }}>
            <CheckCircle2 size={16} style={{ color: '#0E6B4E' }} />
            <span style={{ color: '#0E6B4E' }} className="font-medium">All caught up — no pickups awaiting approval</span>
          </div>
        ) : (
          <div className="space-y-2">
            {pending.map(p => <PickupRow key={p.id} p={p} showActions />)}
          </div>
        )}
      </div>

      {/* Active & Scheduled */}
      {active.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-5">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: '#EAF1FD' }}>
              <Truck size={16} style={{ color: '#1863DC' }} />
            </div>
            <h3 className="font-display font-semibold text-[16px]" style={{ color: '#17211C' }}>Active pickups</h3>
          </div>
          <div className="space-y-2">
            {active.map(p => <PickupRow key={p.id} p={p} />)}
          </div>
        </div>
      )}

      {/* Completed History */}
      {completed.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: '#F3F2EE' }}>
              <History size={16} style={{ color: '#5E6A65' }} />
            </div>
            <h3 className="font-display font-semibold text-[16px]" style={{ color: '#17211C' }}>History</h3>
          </div>
          <div className="space-y-2">
            {completed.slice(0, 10).map(p => <PickupRow key={p.id} p={p} />)}
          </div>
        </div>
      )}
    </div>
  );
}

// ── Entry point — picks the right view ──────────────────────────────────────
export default function DashboardPage() {
  const user = useUser();
  if (!user) return <div className="p-8 text-gray-400 text-sm">Loading…</div>;
  if (user.role === 'buyer')     return <BuyerDashboard />;
  if (user.role === 'recycler')  return <RecyclerDashboard />;
  if (user.role === 'dept_head') return <DeptHeadDashboard />;
  return <AdminDashboard />;
}
