import Link from 'next/link';
import Logo from './Logo';

// Left panel on sign-in and sign-up: the brand, one claim, and a real slice of the product
// (the impact panel a campus admin sees), using the seeded figures for SUAS Indore.
const rows = [
  { k: 'Oil revenue', v: '₹67,750', s: 'Jan–Jun 2026' },
  { k: 'Oil diverted', v: '2,125 L', s: 'from drains' },
  { k: 'E-waste routed', v: '115 items', s: 'resell · repair · recycle' },
  { k: 'Water saved', v: '37.6 kL', s: 'rooftop harvest' },
];
const bars = [20, 24, 23, 34, 57, 45]; // monthly revenue, ₹ thousand

export default function AuthAside({ headline, lede }: { headline: string; lede: string }) {
  const max = Math.max(...bars);
  return (
    <aside className="relative hidden w-[46%] max-w-[640px] flex-col justify-between overflow-hidden p-12 text-white lg:flex"
      style={{ background: 'var(--brand-deep)' }}>
      <Link href="/" className="inline-flex w-fit items-center gap-2.5 rounded-md" aria-label="ReLoop home">
        <Logo className="h-9 w-9" />
        <span className="font-display text-[21px] font-semibold tracking-tight">ReLoop</span>
      </Link>

      <div>
        <p className="font-display text-[40px] font-medium leading-[1.08] tracking-[-0.02em] xl:text-[46px]">{headline}</p>
        <p className="mt-5 max-w-[30rem] text-[16px] leading-relaxed text-white/70">{lede}</p>

        <div className="mt-10 max-w-[30rem] rounded-2xl border border-white/10 bg-white/[0.04] p-5" aria-hidden>
          <div className="flex items-center justify-between">
            <span className="text-[13px] text-white/70">Symbiosis University, Indore</span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.08] px-2 py-0.5 font-mono text-[10.5px] uppercase tracking-wider text-white/80">
              <span className="h-1.5 w-1.5 rounded-full" style={{ background: 'var(--lime)' }} /> YTD
            </span>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-4">
            {rows.map(r => (
              <div key={r.k}>
                <div className="text-[12px] text-white/55">{r.k}</div>
                <div className="tabular font-display text-[22px] font-semibold tracking-tight">{r.v}</div>
                <div className="text-[11.5px] text-white/45">{r.s}</div>
              </div>
            ))}
          </div>
          <div className="mt-5 flex h-16 items-end gap-2 border-t border-white/10 pt-4">
            {bars.map((b, i) => (
              <div key={i} className="flex flex-1 flex-col items-center gap-1">
                <div className="w-full rounded-t-[3px]" style={{ height: `${(b / max) * 44}px`, background: i === 4 ? 'var(--lime)' : 'rgba(255,255,255,0.22)' }} />
                <span className="font-mono text-[9.5px] text-white/45">{['J','F','M','A','M','J'][i]}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="text-[12.5px] text-white/50">Team EcoNova · Symbiosis University of Applied Sciences, Indore</div>
    </aside>
  );
}
