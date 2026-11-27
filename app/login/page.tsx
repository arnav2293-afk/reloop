'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Eye, EyeOff, AlertCircle, CheckCircle2, Loader2, ArrowRight } from 'lucide-react';
import AuthAside from '../components/AuthAside';
import Logo from '../components/Logo';

const demoAccounts = [
  { label: 'Admin',     email: 'admin@symbiosis.edu.in' },
  { label: 'Dept head', email: 'suraj@symbiosis.edu.in' },
  { label: 'Buyer',     email: 'buyer@greenfuel.in' },
  { label: 'Recycler',  email: 'recycler@techrecycle.in' },
];

// Demo password for the seeded accounts in db/seed.sql. Remove before production.
const DEMO_PASSWORD = 'password123';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd]   = useState(false);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState('');
  const [success, setSuccess]   = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setSuccess('');
    if (!email) { setError('Enter your email address.'); return; }
    if (!password) { setError('Enter your password.'); return; }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Sign-in failed. Please try again.');
      } else {
        setSuccess(`Welcome back, ${data.user.name}.`);
        try { localStorage.setItem('reloop_user', JSON.stringify(data.user)); } catch {}
        setTimeout(() => router.push('/dashboard'), 500);
      }
    } catch {
      setError('Network error. Check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (acc: typeof demoAccounts[0]) => {
    setEmail(acc.email);
    setPassword(DEMO_PASSWORD);
    setError('');
  };

  return (
    <div className="flex min-h-screen" style={{ background: 'var(--canvas)' }}>
      <AuthAside
        headline="Turn campus waste into revenue you can audit."
        lede="Sell used oil to verified buyers, route e-waste to the right place, and measure every litre of rain your roofs collect." />

      <main className="flex flex-1 items-center justify-center px-5 py-10 sm:px-8">
        <div className="w-full max-w-[400px]">
          <Link href="/" className="mb-10 inline-flex items-center gap-2.5 rounded-md lg:hidden" aria-label="ReLoop home">
            <Logo className="h-8 w-8" tone="light" />
            <span className="font-display text-[19px] font-semibold" style={{ color: 'var(--ink)' }}>ReLoop</span>
          </Link>

          <h1 className="font-display text-[30px] font-semibold leading-tight tracking-tight" style={{ color: 'var(--ink)' }}>Sign in</h1>
          <p className="mt-2 text-[14.5px]" style={{ color: 'var(--muted)' }}>
            New to ReLoop?{' '}
            <Link href="/signup" className="font-medium underline-offset-4 hover:underline" style={{ color: 'var(--brand)' }}>Create an account</Link>
          </p>

          <form onSubmit={handleLogin} className="mt-8 space-y-5" noValidate>
            <div>
              <label htmlFor="email" className="mb-1.5 block text-[13.5px] font-medium" style={{ color: 'var(--ink)' }}>Email</label>
              <input id="email" name="email" type="email" autoComplete="email" inputMode="email" spellCheck={false}
                value={email} onChange={e => setEmail(e.target.value)} placeholder="you@institution.edu.in"
                aria-invalid={!!error && !email}
                className="h-12 w-full rounded-xl border bg-white px-4 text-[15px] outline-none"
                style={{ borderColor: 'var(--hairline)' }} />
            </div>

            <div>
              <label htmlFor="password" className="mb-1.5 block text-[13.5px] font-medium" style={{ color: 'var(--ink)' }}>Password</label>
              <div className="relative">
                <input id="password" name="password" type={showPwd ? 'text' : 'password'} autoComplete="current-password"
                  value={password} onChange={e => setPassword(e.target.value)}
                  aria-invalid={!!error && !password}
                  className="h-12 w-full rounded-xl border bg-white pl-4 pr-12 text-[15px] outline-none"
                  style={{ borderColor: 'var(--hairline)' }} />
                <button type="button" onClick={() => setShowPwd(v => !v)}
                  aria-label={showPwd ? 'Hide password' : 'Show password'} aria-pressed={showPwd}
                  className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg hover:bg-gray-50"
                  style={{ color: 'var(--subtle)' }}>
                  {showPwd ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <div aria-live="polite">
              {error && (
                <div role="alert" className="flex items-start gap-2 rounded-xl px-3.5 py-3 text-[14px]" style={{ background: 'var(--danger-wash)', color: 'var(--danger)' }}>
                  <AlertCircle size={16} className="mt-0.5 flex-shrink-0" aria-hidden /> {error}
                </div>
              )}
              {success && (
                <div className="flex items-start gap-2 rounded-xl px-3.5 py-3 text-[14px]" style={{ background: 'var(--brand-wash)', color: 'var(--brand)' }}>
                  <CheckCircle2 size={16} className="mt-0.5 flex-shrink-0" aria-hidden /> {success}
                </div>
              )}
            </div>

            <button type="submit" disabled={loading}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl text-[15px] font-medium text-white hover:brightness-110 disabled:opacity-70"
              style={{ background: 'var(--brand)' }}>
              {loading ? <><Loader2 size={16} className="animate-spin" aria-hidden /> Signing in…</> : <>Sign in <ArrowRight size={16} aria-hidden /></>}
            </button>
          </form>

          <section aria-labelledby="demo-heading" className="mt-10 border-t pt-6" style={{ borderColor: 'var(--hairline)' }}>
            <h2 id="demo-heading" className="font-mono text-[11px] font-medium uppercase tracking-[0.12em]" style={{ color: 'var(--subtle)' }}>
              Try a demo account
            </h2>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {demoAccounts.map(acc => (
                <button key={acc.email} type="button" onClick={() => fillDemo(acc)}
                  className="min-h-[52px] rounded-xl border bg-white px-3 py-2 text-left hover:-translate-y-px hover:border-[var(--brand-line)] hover:bg-[var(--brand-wash)]"
                  style={{ borderColor: 'var(--hairline)' }}>
                  <span className="block text-[13.5px] font-medium" style={{ color: 'var(--ink)' }}>{acc.label}</span>
                  <span className="block truncate text-[12px]" style={{ color: 'var(--muted)' }}>{acc.email}</span>
                </button>
              ))}
            </div>
            <p className="mt-3 text-[12.5px]" style={{ color: 'var(--muted)' }}>Fills the form with the seeded account and its password.</p>
          </section>
        </div>
      </main>
    </div>
  );
}
