'use client';
import { useState } from 'react';
import { HelpCircle, BookOpen, Bug, ChevronDown, Search, Mail, ExternalLink } from 'lucide-react';
import TopBar from '../../components/TopBar';

const faqs = [
  { q: 'How does the AI price suggestion work?',
    a: 'Today the suggestion is a transparent formula: a base price per litre for the oil type, adjusted for grade (A, B or C) and volume, shown as a range. A model trained on real bids replaces it once the pilot has enough transactions.' },
  { q: 'How do I get my FSSAI certificate?',
    a: 'Certificates are auto-generated after each completed pickup. Go to Compliance Docs → find your pickup → click Download to get a signed PDF certificate.' },
  { q: 'Who are the verified buyers?',
    a: 'ReLoop only connects you with FSSAI-licensed biodiesel producers, CPCB-authorized recyclers, and verified resellers. All buyers are vetted before onboarding and display a verified badge.' },
  { q: 'What is the commission on each transaction?',
    a: 'ReLoop charges 5–8% on completed Oil Exchange and E-Waste Marketplace transactions. There is no charge for rainwater tracking, scheduling, or compliance document downloads.' },
  { q: 'How does rainwater forecasting work?',
    a: 'We use the Prophet time-series model on IMD/OpenWeatherMap historical rainfall data, combined with your building catchment area × runoff coefficient formula to estimate harvestable water.' },
  { q: 'Can I cancel a scheduled pickup?',
    a: 'Yes — go to Schedule Pickup → Upcoming Pickups and click Cancel on any Requested pickup. Confirmed pickups need to be cancelled at least 12 hours in advance.' },
  { q: 'What file formats are reports exported in?',
    a: 'Monthly Impact Reports and CSR/ESG Reports are exported as PDFs generated client-side with jsPDF. Transaction Ledger and NAAC Green Campus data export as CSV files.' },
  { q: 'How do I add more users to my institution?',
    a: 'As an admin, go to Admin Panel → you can view all users. New users can sign up at the /signup page and select your institution. Role can be updated from the Admin Panel.' },
];

export default function HelpPage() {
  const [search, setSearch] = useState('');

  const filtered = faqs.filter(f =>
    f.q.toLowerCase().includes(search.toLowerCase()) ||
    f.a.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <TopBar title="Help & Support" date="June 2026" />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3 mb-8">
        {[
          { href: 'mailto:support@reloop.in', icon: Mail, title: 'Email support', body: 'support@reloop.in', cta: 'Send an email', ext: false },
          { href: 'https://github.com/arnav2293-afk/reloop/issues', icon: Bug, title: 'Report an issue', body: 'Bugs and feature requests', cta: 'Open an issue', ext: true },
          { href: 'https://github.com/arnav2293-afk/reloop#readme', icon: BookOpen, title: 'Documentation', body: 'Setup, roles and how estimates work', cta: 'Read the docs', ext: true },
        ].map(({ href, icon: Icon, title, body, cta, ext }) => (
          <a key={title} href={href} {...(ext ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
            className="group flex flex-col rounded-2xl border bg-white p-6 hover:-translate-y-0.5 hover:shadow-md"
            style={{ borderColor: 'var(--hairline)', transition: 'transform .15s ease, box-shadow .15s ease' }}>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl" style={{ background: 'var(--brand-wash)' }}>
              <Icon size={19} style={{ color: 'var(--brand)' }} aria-hidden />
            </span>
            <span className="mt-4 font-display text-[16px] font-semibold" style={{ color: 'var(--ink)' }}>{title}</span>
            <span className="mt-1 text-[14px]" style={{ color: 'var(--muted)' }}>{body}</span>
            <span className="mt-5 inline-flex items-center gap-1.5 text-[14px] font-medium underline-offset-4 group-hover:underline" style={{ color: 'var(--brand)' }}>
              {cta} {ext && <ExternalLink size={13} aria-hidden />}
            </span>
          </a>
        ))}
      </div>

      {/* System Status */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-6">
        <h3 className="font-display font-semibold text-[16px] mb-3" style={{ color: '#17211C' }}>System status</h3>
        <div className="flex flex-col gap-6 lg:flex-row">
          {[
            { label: 'API',             status: 'Operational' },
            { label: 'Database',        status: 'Operational' },
            { label: 'PDF Generation',  status: 'Operational' },
            { label: 'Auth Service',    status: 'Operational' },
          ].map(({ label, status }) => (
            <div key={label} className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full" style={{ background: '#0E6B4E' }} />
              <span className="text-xs font-medium" style={{ color: '#17211C' }}>{label}</span>
              <span className="text-xs" style={{ color: '#0E6B4E' }}>{status}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <HelpCircle size={18} style={{ color: '#0E6B4E' }} />
            <h3 className="font-display font-semibold text-[16px]" style={{ color: '#17211C' }}>Frequently asked questions</h3>
          </div>
          {/* Search */}
          <label className="flex h-10 items-center gap-2 rounded-lg border border-gray-200 px-3 focus-within:border-[var(--brand)]">
            <Search size={14} style={{ color: '#6B7570' }} aria-hidden />
            <span className="sr-only">Search frequently asked questions</span>
            <input type="search" name="faq-search" autoComplete="off" value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search FAQs…"
              className="w-full text-[13px] outline-none sm:w-44" style={{ color: '#17211C' }} />
          </label>
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-8 text-sm" style={{ color: '#6B7570' }}>No FAQs match your search</div>
        ) : (
          <div className="space-y-3">
            {filtered.map((faq, i) => (
              <details key={i} className="group border border-gray-100 rounded-xl overflow-hidden">
                <summary className="flex items-center justify-between px-5 py-4 cursor-pointer hover:bg-gray-50 list-none">
                  <span className="text-sm font-semibold pr-4" style={{ color: '#17211C' }}>
                    {search ? faq.q.replace(new RegExp(`(${search})`, 'gi'), '<mark>$1</mark>') : faq.q}
                  </span>
                  <ChevronDown size={16} style={{ color: '#5E6A65' }} className="flex-shrink-0 group-open:rotate-180 transition-transform" />
                </summary>
                <div className="px-5 pb-4 text-sm leading-relaxed" style={{ color: '#5E6A65', background: '#FAF9F6' }}>{faq.a}</div>
              </details>
            ))}
          </div>
        )}

        <div className="mt-6 pt-5 border-t border-gray-100 text-center">
          <p className="text-sm" style={{ color: '#5E6A65' }}>
            Still have questions? Email us at{' '}
            <a href="mailto:support@reloop.in" className="font-semibold" style={{ color: '#0E6B4E' }}>support@reloop.in</a>
          </p>
        </div>
      </div>
    </div>
  );
}
