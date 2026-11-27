'use client';
import { Bell, Calendar, X, CheckCircle2, Recycle, Package } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

function timeAgo(date: Date) {
  const diff = (Date.now() - new Date(date).getTime()) / 1000;
  if (diff < 60)   return 'just now';
  if (diff < 3600) return `${Math.floor(diff/60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff/3600)}h ago`;
  return `${Math.floor(diff/86400)}d ago`;
}

export default function TopBar({ title, date }: { title: string; date?: string }) {
  const router = useRouter();
  const [showNotifs, setShowNotifs]   = useState(false);
  const [notifs, setNotifs]           = useState<any[]>([]);
  const [dismissed, setDismissed]     = useState<Set<string>>(new Set());
  const dropRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch('/api/notifications').then(r => r.json()).then(d => {
      if (Array.isArray(d)) setNotifs(d);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (dropRef.current && !dropRef.current.contains(e.target as Node)) setShowNotifs(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const visible  = notifs.filter(n => !dismissed.has(n.id));
  const unread   = visible.filter(n => !n.read).length;
  const markRead = () => setNotifs(n => n.map(x => ({ ...x, read: true })));
  const dismiss  = (id: string) => setDismissed(prev => new Set([...prev, id]));

  return (
    <div className="mb-7 flex items-center justify-between gap-4">
      <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
        <h1 className="font-display text-[26px] font-semibold leading-tight tracking-tight sm:text-[30px]" style={{ color: 'var(--ink)' }}>{title}</h1>
        {date && (
          <span className="rounded-full border bg-white px-2.5 py-0.5 font-mono text-[11.5px] uppercase tracking-wider"
            style={{ color: 'var(--muted)', borderColor: 'var(--hairline)' }}>{date}</span>
        )}
      </div>

      <div className="flex flex-shrink-0 items-center gap-2">
        {/* Notifications */}
        <div className="relative" ref={dropRef}>
          <button type="button" onClick={() => setShowNotifs(v => !v)}
            aria-label={unread > 0 ? `Notifications, ${unread} unread` : 'Notifications'} aria-expanded={showNotifs}
            className="relative flex h-11 w-11 items-center justify-center rounded-xl border bg-white transition-colors hover:bg-gray-50"
            style={{ borderColor: 'var(--hairline)' }}>
            <Bell size={16} style={{ color: showNotifs ? '#0E6B4E' : '#5E6A65' }} />
            {unread > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full text-white text-[10px] font-bold flex items-center justify-center" style={{ background: '#C62828' }}>
                {unread}
              </span>
            )}
          </button>

          {showNotifs && (
            <div className="absolute right-0 top-[52px] z-50 w-[min(20rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xl">
              <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
                <span className="text-sm font-bold" style={{ color: '#17211C' }}>Notifications</span>
                {unread > 0 && (
                  <button onClick={markRead} className="text-xs font-medium" style={{ color: '#0E6B4E' }}>Mark all read</button>
                )}
              </div>
              <div className="max-h-80 overflow-y-auto">
                {visible.length === 0 ? (
                  <div className="py-8 text-center text-sm text-gray-400">No notifications</div>
                ) : visible.map(n => {
                  const Icon = n.title.includes('Listing') ? Package : n.title.includes('Completed') ? CheckCircle2 : Recycle;
                  const color = n.title.includes('Completed') ? '#0E6B4E' : n.title.includes('Listing') ? '#1863DC' : '#B45309';
                  const bg    = n.title.includes('Completed') ? '#EAF5EF'  : n.title.includes('Listing') ? '#EAF1FD' : '#FCF3E6';
                  return (
                    <div key={n.id}
                      className={`flex items-start gap-3 px-4 py-3 border-b border-gray-50 last:border-0 transition-colors hover:bg-gray-50 ${!n.read ? 'bg-gray-50/80' : ''}`}>
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5" style={{ background: bg }}>
                        <Icon size={14} style={{ color }} aria-hidden />
                      </div>
                      <Link href={n.href || '/schedule'} onClick={() => setShowNotifs(false)} className="flex-1 min-w-0 rounded-md">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold truncate" style={{ color: '#17211C' }}>{n.title}</span>
                          {!n.read && <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: '#0E6B4E' }} />}
                        </div>
                        <p className="text-xs mt-0.5 leading-relaxed" style={{ color: '#5E6A65' }}>{n.message}</p>
                        <span className="text-xs" style={{ color: '#6B7570' }}>{timeAgo(n.time)}</span>
                      </Link>
                      <button type="button" aria-label="Dismiss notification" onClick={e => { e.stopPropagation(); dismiss(n.id); }} className="-m-2 p-2 text-gray-400 hover:text-gray-600">
                        <X size={13} />
                      </button>
                    </div>
                  );
                })}
              </div>
              <div className="px-4 py-2.5 border-t border-gray-100">
                <button type="button" onClick={() => { setShowNotifs(false); router.push('/schedule'); }}
                  className="text-xs font-medium w-full text-center" style={{ color: '#0E6B4E' }}>
                  View all activity
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Calendar */}
        <button type="button" onClick={() => router.push('/schedule')} aria-label="Schedule a pickup" title="Schedule a pickup"
          className="flex h-11 w-11 items-center justify-center rounded-xl border bg-white transition-colors hover:bg-gray-50"
          style={{ borderColor: 'var(--hairline)' }}>
          <Calendar size={16} style={{ color: '#5E6A65' }} />
        </button>
      </div>
    </div>
  );
}
