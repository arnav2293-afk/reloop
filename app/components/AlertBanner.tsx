import { CloudRain } from 'lucide-react';

export default function AlertBanner({ message, action, onAction }: { message: string; action?: string; onAction?: () => void }) {
  return (
    <div role="status" className="mb-6 flex flex-col gap-3 rounded-xl border px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5"
      style={{ background: 'var(--warn-wash)', borderColor: '#F2D9A6' }}>
      <div className="flex items-center gap-3">
        <CloudRain size={18} style={{ color: 'var(--warn)' }} aria-hidden />
        <span className="text-[14px]" style={{ color: 'var(--ink)' }}>{message}</span>
      </div>
      {action && (
        <button type="button" onClick={onAction}
          className="h-9 self-start rounded-lg border bg-white px-4 text-[13px] font-medium hover:bg-gray-50 sm:self-auto"
          style={{ color: 'var(--ink)', borderColor: 'var(--hairline)' }}>
          {action}
        </button>
      )}
    </div>
  );
}
