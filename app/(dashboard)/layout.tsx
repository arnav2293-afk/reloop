import Sidebar from '../components/Sidebar';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen" style={{ background: 'var(--canvas)' }}>
      <a href="#main" className="skip-link">Skip to content</a>
      <Sidebar />
      <main id="main" className="min-h-screen px-4 pb-10 pt-[76px] sm:px-6 lg:ml-60 lg:px-10 lg:pt-8">
        <div className="mx-auto w-full max-w-[1320px]">{children}</div>
      </main>
    </div>
  );
}
