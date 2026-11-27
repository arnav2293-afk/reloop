'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  LayoutDashboard, CalendarClock, Archive, FileText, HelpCircle, Settings, Recycle, Cpu,
  CloudRain, BarChart2, LogOut, ShoppingBag, ShieldCheck, Trophy, Store, Menu, X,
} from 'lucide-react';
import { useUser, ROLE_LABELS } from '@/lib/useUser';
import Logo from './Logo';

type Item = { label: string; href: string; icon: typeof LayoutDashboard; roles: string[] };
const ALL = ['admin', 'dept_head', 'buyer', 'recycler'];

const groups: { title: string; items: Item[] }[] = [
  { title: 'Overview', items: [
    { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, roles: ALL },
  ] },
  { title: 'Exchange', items: [
    { label: 'Oil Exchange', href: '/oil-exchange', icon: Recycle, roles: ['admin', 'dept_head', 'buyer'] },
    { label: 'E-Waste Market', href: '/ewaste', icon: Cpu, roles: ALL },
    { label: 'Seller Portal', href: '/seller', icon: Store, roles: ['admin', 'dept_head'] },
    { label: 'My Orders', href: '/orders', icon: ShoppingBag, roles: ['buyer'] },
  ] },
  { title: 'Operations', items: [
    { label: 'Rainwater', href: '/rainwater', icon: CloudRain, roles: ['admin', 'dept_head'] },
    { label: 'Pickups', href: '/schedule', icon: CalendarClock, roles: ['admin', 'dept_head', 'recycler'] },
    { label: 'Collections', href: '/collections', icon: Archive, roles: ['admin', 'dept_head'] },
    { label: 'Compliance', href: '/compliance', icon: FileText, roles: ['admin', 'dept_head', 'buyer'] },
  ] },
  { title: 'Insights', items: [
    { label: 'Reports', href: '/reports', icon: BarChart2, roles: ['admin'] },
    { label: 'Leaderboard', href: '/leaderboard', icon: Trophy, roles: ALL },
  ] },
  { title: 'Admin', items: [
    { label: 'Admin Panel', href: '/admin', icon: ShieldCheck, roles: ['admin'] },
  ] },
];

export default function Sidebar() {
  const path = usePathname();
  const router = useRouter();
  const user = useUser();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const role = user?.role ?? 'buyer';
  const initials = user?.name
    ? user.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
    : '·';

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    try { localStorage.removeItem('reloop_user'); } catch {}
    router.push('/login');
  };

  const isActive = (href: string) => path === href || path.startsWith(href + '/');

  const panel = (
    <div className="flex h-full flex-col text-white" style={{ background: 'var(--brand-deep)' }}>
      <div className="flex h-16 items-center justify-between px-5">
        <Link href="/dashboard" className="flex items-center gap-2.5 rounded-md" aria-label="ReLoop dashboard">
          <Logo className="h-8 w-8" />
          <span className="font-display text-[19px] font-semibold tracking-tight">ReLoop</span>
        </Link>
        <button type="button" onClick={() => setOpen(false)} aria-label="Close menu"
          className="lg:hidden -mr-2 flex h-11 w-11 items-center justify-center rounded-lg text-white/70 hover:bg-white/10 hover:text-white">
          <X size={20} />
        </button>
      </div>

      {user && (
        <div className="px-5 pb-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.08] px-2.5 py-1 text-[11px] font-medium text-white/85">
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: 'var(--lime)' }} aria-hidden />
            {ROLE_LABELS[role] ?? role}
          </span>
        </div>
      )}

      <nav aria-label="Main" className="flex-1 overflow-y-auto px-3 pb-4">
        {groups.map(g => {
          const items = g.items.filter(i => i.roles.includes(role));
          if (!items.length) return null;
          return (
            <div key={g.title} className="mt-4 first:mt-1">
              <div className="px-3 pb-1.5 font-mono text-[10.5px] uppercase tracking-[0.12em] text-white/50">{g.title}</div>
              <ul className="space-y-0.5">
                {items.map(({ label, href, icon: Icon }) => {
                  const active = isActive(href);
                  return (
                    <li key={href}>
                      <Link href={href} onClick={() => setOpen(false)} aria-current={active ? 'page' : undefined}
                        className={`group relative flex items-center gap-3 rounded-lg px-3 py-2 text-[14px] transition-colors ${
                          active ? 'bg-white/[0.10] font-medium text-white' : 'text-white/75 hover:bg-white/[0.05] hover:text-white'}`}>
                        {active && <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full" style={{ background: 'var(--lime)' }} aria-hidden />}
                        <Icon size={17} strokeWidth={1.75} className={active ? 'text-white' : 'text-white/60 group-hover:text-white'} />
                        {label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
        <div className="mt-4 border-t border-white/10 pt-3">
          <Link href="/help" onClick={() => setOpen(false)} aria-current={isActive('/help') ? 'page' : undefined}
            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-[14px] ${isActive('/help') ? 'bg-white/[0.10] text-white' : 'text-white/75 hover:bg-white/[0.05] hover:text-white'}`}>
            <HelpCircle size={17} strokeWidth={1.75} /> Help
          </Link>
        </div>
      </nav>

      <div className="border-t border-white/10 p-3">
        <div className="flex items-center gap-3 rounded-lg px-2 py-2">
          <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full text-[12px] font-semibold"
            style={{ background: 'var(--lime)', color: 'var(--brand-deep)' }} aria-hidden>
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-[13.5px] font-medium">{user?.name ?? 'Signed out'}</div>
            <div className="truncate text-[12px] text-white/60">{user?.institution ?? user?.email ?? 'ReLoop'}</div>
          </div>
        </div>
        <div className="mt-1 grid grid-cols-2 gap-1">
          <Link href="/settings" onClick={() => setOpen(false)} className="flex h-10 items-center justify-center gap-1.5 rounded-lg text-[13px] text-white/75 hover:bg-white/[0.06] hover:text-white">
            <Settings size={14} /> Settings
          </Link>
          <button type="button" onClick={handleLogout} className="flex h-10 items-center justify-center gap-1.5 rounded-lg text-[13px] text-white/75 hover:bg-white/[0.06] hover:text-white">
            <LogOut size={14} /> Log out
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* phone and tablet header */}
      <header className="fixed inset-x-0 top-0 z-30 flex h-14 items-center justify-between px-3 text-white lg:hidden"
        style={{ background: 'var(--brand-deep)' }}>
        <Link href="/dashboard" className="flex items-center gap-2 rounded-md px-1" aria-label="ReLoop dashboard">
          <Logo className="h-7 w-7" />
          <span className="font-display text-[17px] font-semibold">ReLoop</span>
        </Link>
        <button type="button" onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open} aria-controls="app-nav"
          className="flex h-11 w-11 items-center justify-center rounded-lg hover:bg-white/10">
          <Menu size={22} />
        </button>
      </header>

      {/* desktop rail */}
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-60 lg:block">{panel}</aside>

      {/* drawer */}
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu" id="app-nav">
          <button type="button" aria-label="Close menu" className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-[280px] max-w-[85vw] overscroll-contain shadow-2xl">{panel}</div>
        </div>
      )}
    </>
  );
}
