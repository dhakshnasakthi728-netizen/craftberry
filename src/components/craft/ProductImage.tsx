import type { CSSProperties } from 'react';
import { Flower2 } from 'lucide-react';
import type { ImageFit } from '../../services/productCardSettings';

export function ProductImage({
  src,
  alt,
  className = '',
  fit = 'cover',
  style,
}: {
  src: string | null | undefined;
  alt: string;
  className?: string;
  fit?: ImageFit;
  style?: CSSProperties;
}) {
  return (
    <div className={`relative overflow-hidden bg-cream-100 ${className}`} style={style}>
      {src ? (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          className="h-full w-full transition-transform duration-500 group-hover:scale-105"
          style={{ objectFit: fit }}
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-berry-50 via-cream-100 to-lavender-50 text-berry-300">
          <Flower2 className="h-12 w-12" />
          <span className="font-script text-lg text-cocoa-500">handmade</span>
        </div>
      )}
    </div>
  );
}
