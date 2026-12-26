import type { CSSProperties, ReactNode } from 'react';
import { useProductCardSettings } from '../../context/ProductCardSettingsContext';
import type { ProductCardSettings } from '../../services/productCardSettings';

/** Responsive product grid driven by the owner's saved Product Card Customization settings. */
export function ProductGrid({
  children,
  settings: settingsOverride,
  className = '',
}: {
  children: ReactNode;
  settings?: ProductCardSettings;
  className?: string;
}) {
  const settings = settingsOverride ?? useProductCardSettings();
  const style = {
    '--cb-mobile-cols': settings.mobileColumns,
    '--cb-tablet-cols': settings.tabletColumns,
    '--cb-desktop-cols': settings.desktopColumns,
    '--cb-gap': `${settings.cardGap}px`,
  } as CSSProperties;

  return (
    <div className={`product-grid grid ${className}`} style={style}>
      {children}
    </div>
  );
}
