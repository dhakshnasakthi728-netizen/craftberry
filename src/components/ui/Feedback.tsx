import type { ReactNode } from 'react';
import { Loader2, Sparkles, X } from 'lucide-react';
import type { OrderStatus } from '../../types';
import { statusColor } from '../../lib/orderStatus';
import { Button } from './Button';

export function Loader({ label = 'Loading handmade goodness…' }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-cocoa-600">
      <Loader2 className="h-9 w-9 animate-spin text-berry-400" />
      <p className="text-sm font-semibold">{label}</p>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
  icon,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <div className="paper-card flex flex-col items-center justify-center px-6 py-14 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-berry-50 text-berry-400">
        {icon ?? <Sparkles className="h-8 w-8" />}
      </div>
      <h3 className="text-2xl font-semibold text-cocoa-800">{title}</h3>
      {description && <p className="mt-2 max-w-md text-sm text-cocoa-600">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <EmptyState
      title="Oh no, a little hiccup!"
      description={message}
      action={onRetry ? <Button variant="outline" onClick={onRetry}>Try Again</Button> : undefined}
    />
  );
}

export function Modal({
  open,
  onClose,
  title,
  children,
  maxWidth = 'max-w-lg',
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  maxWidth?: string;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-cocoa-800/45 p-4 backdrop-blur-sm" role="dialog" aria-modal="true">
      <div className={`paper-card my-8 w-full ${maxWidth} animate-fade-up p-6 sm:p-8`}>
        <div className="mb-5 flex items-center justify-between gap-4">
          <h2 className="text-2xl font-semibold text-cocoa-800">{title}</h2>
          <button onClick={onClose} aria-label="Close modal" className="rounded-full p-2 text-cocoa-600 hover:bg-cream-200">
            <X className="h-5 w-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return <span className={`pill border ${statusColor(status)}`}>{status}</span>;
}

export function SyncBadge({ status }: { status: string }) {
  const tone =
    status === 'Synced'
      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
      : status === 'Failed'
        ? 'bg-rose-50 text-rose-700 border-rose-200'
        : status === 'Not Configured'
          ? 'bg-cocoa-50 text-cocoa-600 border-cocoa-200'
          : 'bg-amber-50 text-amber-800 border-amber-200';
  return <span className={`pill border ${tone}`}>Sheets: {status}</span>;
}
