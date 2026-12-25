import { Link } from 'react-router-dom';

export function CraftberryMark({ size = 44 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className="shrink-0">
      <circle cx="32" cy="32" r="30" fill="#FBE0E8" stroke="#F5C3D1" strokeWidth="2" />
      {[0, 60, 120, 180, 240, 300].map((angle) => (
        <ellipse key={angle} cx="32" cy="18" rx="7.5" ry="11.5" fill="#E99BB2" transform={`rotate(${angle} 32 32)`} />
      ))}
      <circle cx="32" cy="32" r="8" fill="#E8B66B" />
      <circle cx="30" cy="30" r="2.5" fill="#FFFDF8" opacity="0.85" />
    </svg>
  );
}

export function CraftberryLogo({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" className="group inline-flex items-center gap-2.5" aria-label="CRAFTBERRY home">
      <CraftberryMark size={compact ? 36 : 44} />
      <span className="flex flex-col leading-none">
        <span className="font-display text-xl font-bold tracking-wide text-berry-600 sm:text-2xl">CRAFTBERRY</span>
        {!compact && <span className="mt-1 font-script text-sm text-cocoa-500">handmade with love</span>}
      </span>
    </Link>
  );
}
