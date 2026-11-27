// ReLoop mark: two arcs closing into a loop, with a leaf-green node where the loop restarts.
export default function Logo({ className = 'h-8 w-8', tone = 'dark' }: { className?: string; tone?: 'dark' | 'light' }) {
  const ground = tone === 'dark' ? 'rgba(255,255,255,0.10)' : 'var(--brand-deep)';
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden focusable="false">
      <rect width="32" height="32" rx="9" fill={ground} />
      <path d="M10.5 19.5a6 6 0 0 1 9.6-7.2" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M21.5 12.5a6 6 0 0 1-9.6 7.2" fill="none" stroke="#B9E769" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="21.6" cy="12.4" r="1.9" fill="#B9E769" />
    </svg>
  );
}
