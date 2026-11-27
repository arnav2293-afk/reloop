import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string;
  unit?: string;
  change?: string;
  changeType?: 'up' | 'stable' | 'info';
  icon: LucideIcon;
  color?: 'green' | 'amber' | 'blue';
}

const tone = {
  green: { bg: 'var(--brand-wash)', fg: 'var(--brand)' },
  amber: { bg: 'var(--warn-wash)', fg: 'var(--warn)' },
  blue:  { bg: 'var(--info-wash)', fg: 'var(--info)' },
};

const changeTone = {
  up:     { bg: 'var(--brand-wash)', fg: 'var(--brand)' },
  stable: { bg: 'var(--stone)', fg: 'var(--muted)' },
  info:   { bg: 'var(--info-wash)', fg: 'var(--info)' },
};

export default function StatCard({ label, value, unit, change, changeType = 'up', icon: Icon, color = 'green' }: StatCardProps) {
  const c = tone[color];
  const ch = changeTone[changeType];
  return (
    <div className="min-w-0 flex-1 rounded-2xl border bg-white p-5" style={{ borderColor: 'var(--hairline)' }}>
      <div className="flex items-start gap-2.5">
        <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg" style={{ background: c.bg }}>
          <Icon size={16} strokeWidth={1.9} style={{ color: c.fg }} aria-hidden />
        </span>
        <span className="pt-1.5 text-[13px] font-medium leading-snug" style={{ color: 'var(--muted)' }}>{label}</span>
      </div>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-x-2 gap-y-1">
        <div className="flex items-baseline gap-1.5">
          <span className="tabular font-display text-[30px] font-semibold leading-none tracking-tight" style={{ color: 'var(--ink)' }}>{value}</span>
          {unit && <span className="text-[14px] font-medium" style={{ color: 'var(--muted)' }}>{unit}</span>}
        </div>
        {change && (
          <span className="rounded-full px-2 py-0.5 text-[11.5px] font-medium" style={{ background: ch.bg, color: ch.fg }}>
            {change}
          </span>
        )}
      </div>
    </div>
  );
}
