'use client';
import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Eye, EyeOff, AlertCircle, Loader2, Check, X, FileText, ArrowLeft, ArrowRight, Upload } from 'lucide-react';
import AuthAside from '../components/AuthAside';
import Logo from '../components/Logo';

const roles = [
  { value: 'dept_head', label: 'Department head', desc: 'List oil and e-waste, book pickups' },
  { value: 'buyer',     label: 'Verified buyer',  desc: 'Bid on oil, buy e-waste' },
  { value: 'recycler',  label: 'Recycler partner', desc: 'Collect and process e-waste' },
];

const departments = ['Hostel Mess', 'Mechanical Dept.', 'Computer Lab', 'Admin Block', 'Sports Complex', 'Chemistry Lab', 'Canteen', 'Other'];

type StepId = 'details' | 'role' | 'docs' | 'password';
const STEP_TITLE: Record<StepId, string> = {
  details: 'Create your account',
  role: 'Your role and institution',
  docs: 'Verify your business',
  password: 'Set a password',
};

const inputCls = 'h-12 w-full rounded-xl border bg-white px-4 text-[15px] outline-none';
const inputStyle = { borderColor: 'var(--hairline)', backgroundColor: '#fff', color: 'var(--ink)' };

function Field({ id, label, hint, children }: { id: string; label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[13.5px] font-medium" style={{ color: 'var(--ink)' }}>
        {label} {hint && <span className="font-normal" style={{ color: 'var(--subtle)' }}>{hint}</span>}
      </label>
      {children}
    </div>
  );
}

function PasswordStrength({ password }: { password: string }) {
  const checks = [
    { label: '8 or more characters', ok: password.length >= 8 },
    { label: 'A number', ok: /\d/.test(password) },
    { label: 'An uppercase letter', ok: /[A-Z]/.test(password) },
    { label: 'A symbol', ok: /[^a-zA-Z0-9]/.test(password) },
  ];
  const score = checks.filter(c => c.ok).length;
  const tone = score >= 3 ? 'var(--brand)' : score >= 2 ? 'var(--warn)' : 'var(--danger)';
  if (!password) return null;
  return (
    <div className="mt-2.5">
      <div className="flex gap-1" aria-hidden>
        {[0, 1, 2, 3].map(i => (
          <div key={i} className="h-1 flex-1 rounded-full" style={{ background: i < score ? tone : 'var(--hairline)' }} />
        ))}
      </div>
      <ul className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1">
        {checks.map(({ label, ok }) => (
          <li key={label} className="flex items-center gap-1.5 text-[12.5px]" style={{ color: ok ? 'var(--brand)' : 'var(--subtle)' }}>
            {ok ? <Check size={12} aria-hidden /> : <X size={12} aria-hidden />}
            <span>{label}<span className="sr-only">{ok ? ' (met)' : ' (not met)'}</span></span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function SignupPage() {
  const router = useRouter();
  const [stepIdx, setStepIdx] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPwd, setShowPwd] = useState(false);

  const [form, setForm] = useState({
    name: '', email: '', phone: '',
    password: '', confirmPassword: '',
    role: '', institution: 'Symbiosis University of Applied Sciences',
    department: '', docType: 'fssai', docName: '',
  });
  const set = (k: keyof typeof form, v: string) => { setForm(f => ({ ...f, [k]: v })); setError(''); };

  const steps: StepId[] = useMemo(
    () => (form.role === 'buyer' ? ['details', 'role', 'docs', 'password'] : ['details', 'role', 'password']),
    [form.role],
  );
  const step = steps[Math.min(stepIdx, steps.length - 1)];
  const isLast = stepIdx >= steps.length - 1;

  const validate = (s: StepId): string => {
    if (s === 'details') {
      if (!form.name.trim()) return 'Enter your full name.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return 'Enter a valid email address.';
      if (form.phone && !/^\+?[\d\s-]{10,}$/.test(form.phone)) return 'Enter a valid phone number, or leave it empty.';
    }
    if (s === 'role') {
      if (!form.role) return 'Choose how you will use ReLoop.';
      if (!form.institution.trim()) return 'Enter your institution or company name.';
    }
    if (s === 'docs' && !form.docName) return 'Attach your FSSAI licence or CPCB registration.';
    if (s === 'password') {
      if (form.password.length < 8) return 'Use at least 8 characters for your password.';
      if (form.password !== form.confirmPassword) return 'The two passwords do not match.';
    }
    return '';
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const msg = validate(step);
    if (msg) { setError(msg); return; }
    if (!isLast) { setStepIdx(i => i + 1); setError(''); return; }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name, email: form.email, password: form.password, role: form.role,
          institution: form.institution, department: form.department, phone: form.phone,
          docType: form.role === 'buyer' ? form.docType : undefined,
          docName: form.role === 'buyer' ? form.docName : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error || 'Sign-up failed. Please try again.');
      else {
        try { localStorage.setItem('reloop_user', JSON.stringify(data.user)); } catch {}
        router.push('/dashboard');
      }
    } catch {
      setError('Network error. Check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen" style={{ background: 'var(--canvas)' }}>
      <AuthAside
        headline="Set up your campus in under five minutes."
        lede="No hardware and no setup fee. Department heads list, verified buyers bid, and every pickup leaves an audit trail." />

      <main className="flex flex-1 items-center justify-center px-5 py-10 sm:px-8">
        <div className="w-full max-w-[440px]">
          <Link href="/" className="mb-10 inline-flex items-center gap-2.5 rounded-md lg:hidden" aria-label="ReLoop home">
            <Logo className="h-8 w-8" tone="light" />
            <span className="font-display text-[19px] font-semibold" style={{ color: 'var(--ink)' }}>ReLoop</span>
          </Link>

          {/* progress */}
          <ol className="mb-8 flex items-center gap-2" aria-label="Sign-up progress">
            {steps.map((s, i) => (
              <li key={s} className="flex flex-1 flex-col gap-1.5">
                <span className="h-1 rounded-full" style={{ background: i <= stepIdx ? 'var(--brand)' : 'var(--hairline)' }} aria-hidden />
                <span className="font-mono text-[10.5px] uppercase tracking-[0.1em]" style={{ color: i === stepIdx ? 'var(--ink)' : 'var(--subtle)' }}
                  aria-current={i === stepIdx ? 'step' : undefined}>
                  {i + 1}. {s === 'details' ? 'You' : s === 'role' ? 'Role' : s === 'docs' ? 'Verify' : 'Password'}
                </span>
              </li>
            ))}
          </ol>

          <h1 className="font-display text-[30px] font-semibold leading-tight tracking-tight" style={{ color: 'var(--ink)' }}>{STEP_TITLE[step]}</h1>
          <p className="mt-2 text-[14.5px]" style={{ color: 'var(--muted)' }}>
            Already have an account?{' '}
            <Link href="/login" className="font-medium underline-offset-4 hover:underline" style={{ color: 'var(--brand)' }}>Sign in</Link>
          </p>

          <form onSubmit={onSubmit} className="mt-8 space-y-5" noValidate>
            {step === 'details' && (
              <>
                <Field id="name" label="Full name">
                  <input id="name" autoComplete="name" value={form.name} onChange={e => set('name', e.target.value)} className={inputCls} style={inputStyle} />
                </Field>
                <Field id="email" label="Work email">
                  <input id="email" type="email" autoComplete="email" inputMode="email" spellCheck={false}
                    value={form.email} onChange={e => set('email', e.target.value)} placeholder="you@institution.edu.in" className={inputCls} style={inputStyle} />
                </Field>
                <Field id="phone" label="Phone" hint="(optional)">
                  <input id="phone" type="tel" autoComplete="tel" inputMode="tel" value={form.phone} onChange={e => set('phone', e.target.value)} className={inputCls} style={inputStyle} />
                </Field>
              </>
            )}

            {step === 'role' && (
              <>
                <fieldset>
                  <legend className="mb-2 text-[13.5px] font-medium" style={{ color: 'var(--ink)' }}>How will you use ReLoop?</legend>
                  <div className="grid gap-2">
                    {roles.map(r => {
                      const on = form.role === r.value;
                      return (
                        <label key={r.value}
                          className="flex cursor-pointer items-center gap-3 rounded-xl border bg-white px-4 py-3 hover:bg-gray-50"
                          style={{ borderColor: on ? 'var(--brand)' : 'var(--hairline)', boxShadow: on ? '0 0 0 3px rgb(14 107 78 / 0.12)' : undefined }}>
                          <input type="radio" name="role" value={r.value} checked={on} onChange={() => set('role', r.value)} className="h-4 w-4 accent-[var(--brand)]" />
                          <span>
                            <span className="block text-[14.5px] font-medium" style={{ color: 'var(--ink)' }}>{r.label}</span>
                            <span className="block text-[13px]" style={{ color: 'var(--muted)' }}>{r.desc}</span>
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>
                <Field id="institution" label="Institution or company">
                  <input id="institution" autoComplete="organization" value={form.institution} onChange={e => set('institution', e.target.value)} className={inputCls} style={inputStyle} />
                </Field>
                {form.role === 'dept_head' && (
                  <Field id="department" label="Department" hint="(optional)">
                    <select id="department" value={form.department} onChange={e => set('department', e.target.value)} className={inputCls} style={inputStyle}>
                      <option value="">Choose a department</option>
                      {departments.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                  </Field>
                )}
              </>
            )}

            {step === 'docs' && (
              <>
                <fieldset>
                  <legend className="mb-2 text-[13.5px] font-medium" style={{ color: 'var(--ink)' }}>Document type</legend>
                  <div className="grid grid-cols-2 gap-2">
                    {[['fssai', 'FSSAI licence'], ['cpcb', 'CPCB registration']].map(([v, l]) => (
                      <label key={v} className="flex cursor-pointer items-center gap-2.5 rounded-xl border bg-white px-4 py-3"
                        style={{ borderColor: form.docType === v ? 'var(--brand)' : 'var(--hairline)' }}>
                        <input type="radio" name="docType" checked={form.docType === v} onChange={() => set('docType', v)} className="h-4 w-4 accent-[var(--brand)]" />
                        <span className="text-[14px] font-medium" style={{ color: 'var(--ink)' }}>{l}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
                <div>
                  <span className="mb-1.5 block text-[13.5px] font-medium" style={{ color: 'var(--ink)' }}>Certificate</span>
                  <label htmlFor="doc" className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed bg-white px-6 py-8 text-center hover:bg-gray-50"
                    style={{ borderColor: 'var(--hairline)' }}>
                    {form.docName ? (
                      <><FileText size={24} style={{ color: 'var(--brand)' }} aria-hidden />
                        <span className="mt-2 max-w-full truncate text-[14px] font-medium" style={{ color: 'var(--brand)' }}>{form.docName}</span>
                        <span className="mt-1 text-[12.5px]" style={{ color: 'var(--muted)' }}>Choose a different file</span></>
                    ) : (
                      <><Upload size={24} style={{ color: 'var(--subtle)' }} aria-hidden />
                        <span className="mt-2 text-[14px] font-medium" style={{ color: 'var(--ink)' }}>Choose a PDF, JPG or PNG</span>
                        <span className="mt-1 text-[12.5px]" style={{ color: 'var(--muted)' }}>We check it before your first trade</span></>
                    )}
                  </label>
                  <input id="doc" type="file" accept=".pdf,.jpg,.jpeg,.png" className="sr-only"
                    onChange={e => set('docName', e.target.files?.[0]?.name ?? '')} />
                </div>
              </>
            )}

            {step === 'password' && (
              <>
                <Field id="password" label="Password">
                  <div className="relative">
                    <input id="password" type={showPwd ? 'text' : 'password'} autoComplete="new-password"
                      value={form.password} onChange={e => set('password', e.target.value)} className={`${inputCls} pr-12`} style={inputStyle} />
                    <button type="button" onClick={() => setShowPwd(v => !v)} aria-label={showPwd ? 'Hide passwords' : 'Show passwords'} aria-pressed={showPwd}
                      className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg hover:bg-gray-50" style={{ color: 'var(--subtle)' }}>
                      {showPwd ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                  <PasswordStrength password={form.password} />
                </Field>
                <Field id="confirm" label="Confirm password">
                  <input id="confirm" type={showPwd ? 'text' : 'password'} autoComplete="new-password"
                    value={form.confirmPassword} onChange={e => set('confirmPassword', e.target.value)}
                    aria-invalid={!!form.confirmPassword && form.password !== form.confirmPassword} aria-describedby="confirm-msg"
                    className={inputCls} style={{ borderColor: form.confirmPassword && form.password !== form.confirmPassword ? 'var(--danger)' : 'var(--hairline)' }} />
                  <p id="confirm-msg" className="mt-1.5 min-h-[18px] text-[12.5px]"
                    style={{ color: form.password === form.confirmPassword ? 'var(--brand)' : 'var(--danger)' }}>
                    {form.confirmPassword ? (form.password === form.confirmPassword ? 'Passwords match' : 'Passwords do not match') : ''}
                  </p>
                </Field>
                <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 rounded-xl border bg-white p-4 text-[13.5px]" style={{ borderColor: 'var(--hairline)' }}>
                  {[['Name', form.name], ['Email', form.email], ['Role', roles.find(r => r.value === form.role)?.label ?? ''], ['Institution', form.institution],
                    ...(form.department ? [['Department', form.department]] : [])].map(([k, v]) => (
                    <div key={k} className="contents">
                      <dt style={{ color: 'var(--muted)' }}>{k}</dt>
                      <dd className="truncate" style={{ color: 'var(--ink)' }}>{v}</dd>
                    </div>
                  ))}
                </dl>
              </>
            )}

            <div aria-live="polite">
              {error && (
                <div role="alert" className="flex items-start gap-2 rounded-xl px-3.5 py-3 text-[14px]" style={{ background: 'var(--danger-wash)', color: 'var(--danger)' }}>
                  <AlertCircle size={16} className="mt-0.5 flex-shrink-0" aria-hidden /> {error}
                </div>
              )}
            </div>

            <div className="flex gap-3">
              {stepIdx > 0 && (
                <button type="button" onClick={() => { setStepIdx(i => i - 1); setError(''); }}
                  className="flex h-12 items-center justify-center gap-1.5 rounded-xl border bg-white px-5 text-[15px] font-medium hover:bg-gray-50"
                  style={{ borderColor: 'var(--hairline)', color: 'var(--ink)' }}>
                  <ArrowLeft size={16} aria-hidden /> Back
                </button>
              )}
              <button type="submit" disabled={loading}
                className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl text-[15px] font-medium text-white hover:brightness-110 disabled:opacity-70"
                style={{ background: 'var(--brand)' }}>
                {loading ? <><Loader2 size={16} className="animate-spin" aria-hidden /> Creating account…</>
                  : isLast ? 'Create account' : <>Continue <ArrowRight size={16} aria-hidden /></>}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
