import { Info } from 'lucide-react';
import { isPreviewMode } from '../../lib/env';

export function PreviewBanner() {
  if (!isPreviewMode) return null;
  return (
    <div className="bg-berry-100 px-4 py-2 text-center text-xs font-semibold text-berry-700">
      <span className="inline-flex items-center gap-1.5">
        <Info className="h-3.5 w-3.5" />
        Preview Mode: showing sample creations. Connect your free Supabase project in <code>.env.local</code> to enable ordering, accounts and the owner dashboard.
      </span>
    </div>
  );
}
