import Link from 'next/link';
import Logo from './components/Logo';

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center px-6" style={{ background: 'var(--canvas)' }}>
      <div className="max-w-md text-center">
        <Logo className="mx-auto h-12 w-12" tone="light" />
        <p className="mt-8 font-mono text-[12px] uppercase tracking-[0.14em]" style={{ color: 'var(--subtle)' }}>Error 404</p>
        <h1 className="mt-2 font-display text-[36px] font-semibold leading-tight tracking-tight" style={{ color: 'var(--ink)' }}>
          This page isn’t here
        </h1>
        <p className="mt-3 text-[15px]" style={{ color: 'var(--muted)' }}>
          The link may be old or mistyped. Head back to your dashboard to keep going.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/dashboard" className="inline-flex h-11 items-center justify-center rounded-xl px-5 text-[14.5px] font-medium text-white hover:brightness-110"
            style={{ background: 'var(--brand)' }}>
            Go to dashboard
          </Link>
          <Link href="/login" className="inline-flex h-11 items-center justify-center rounded-xl border bg-white px-5 text-[14.5px] font-medium hover:bg-gray-50"
            style={{ borderColor: 'var(--hairline)', color: 'var(--ink)' }}>
            Sign in
          </Link>
        </div>
      </div>
    </main>
  );
}
