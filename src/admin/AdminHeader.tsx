import type { ReactNode } from 'react';

export function AdminHeader({
  eyebrow,
  title,
  subtitle,
  action,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-berry-500">{eyebrow}</p>}
        <h1 className="mt-1 font-display text-3xl font-semibold text-cocoa-800">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-cocoa-600">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
