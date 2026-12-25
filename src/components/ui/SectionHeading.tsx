import { Flower2 } from 'lucide-react';

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  center = true,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  center?: boolean;
}) {
  return (
    <div className={`mb-10 ${center ? 'text-center' : 'text-left'}`}>
      {eyebrow && (
        <p className={`mb-2 inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.22em] text-berry-500 ${center ? 'justify-center' : ''}`}>
          <Flower2 className="h-4 w-4" /> {eyebrow}
        </p>
      )}
      <h2 className="font-display text-3xl font-semibold text-cocoa-800 sm:text-4xl">
        <span className="handmade-underline">{title}</span>
      </h2>
      {subtitle && <p className={`mt-3 max-w-2xl text-sm leading-relaxed text-cocoa-600 sm:text-base ${center ? 'mx-auto' : ''}`}>{subtitle}</p>}
    </div>
  );
}
