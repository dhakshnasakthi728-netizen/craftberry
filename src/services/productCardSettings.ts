import { isPreviewMode } from '../lib/env';
import { errorMessage, supabase } from './supabase';

export type ImageAspectRatio = '1 / 1' | '4 / 3' | '3 / 4' | '16 / 9';
export type ImageFit = 'cover' | 'contain';

export interface ProductCardSettings {
  /** 0 = automatic (fills grid column). */
  cardWidth: number;
  /** 0 = automatic (natural content height). */
  cardHeight: number;
  /** 0 = follow the selected image aspect ratio. */
  imageHeight: number;
  imageAspectRatio: ImageAspectRatio;
  imageFit: ImageFit;
  titleFontSize: number;
  showDescription: boolean;
  priceFontSize: number;
  borderRadius: number;
  /** Space between cards in the product grid. */
  cardGap: number;
  /** Inner card padding. */
  cardPadding: number;
  desktopColumns: number;
  tabletColumns: number;
  mobileColumns: number;
}

/** Preserves the original CraftBerry product card appearance. */
export const DEFAULT_PRODUCT_CARD_SETTINGS: ProductCardSettings = {
  cardWidth: 0,
  cardHeight: 0,
  imageHeight: 0,
  imageAspectRatio: '1 / 1',
  imageFit: 'cover',
  titleFontSize: 18,
  showDescription: true,
  priceFontSize: 20,
  borderRadius: 24,
  cardGap: 24,
  cardPadding: 20,
  desktopColumns: 4,
  tabletColumns: 2,
  mobileColumns: 1,
};

export const SETTINGS_LIMITS = {
  cardWidth: { min: 0, max: 480, step: 10 },
  cardHeight: { min: 0, max: 800, step: 10 },
  imageHeight: { min: 0, max: 600, step: 10 },
  titleFontSize: { min: 14, max: 32, step: 1 },
  priceFontSize: { min: 14, max: 36, step: 1 },
  borderRadius: { min: 0, max: 48, step: 2 },
  cardGap: { min: 8, max: 48, step: 2 },
  cardPadding: { min: 8, max: 40, step: 2 },
  desktopColumns: { min: 1, max: 6, step: 1 },
  tabletColumns: { min: 1, max: 3, step: 1 },
  mobileColumns: { min: 1, max: 2, step: 1 },
} as const;

export const IMAGE_ASPECT_RATIOS: ImageAspectRatio[] = ['1 / 1', '4 / 3', '3 / 4', '16 / 9'];
export const IMAGE_FITS: ImageFit[] = ['cover', 'contain'];

type LimitsKey = keyof typeof SETTINGS_LIMITS;

function clampInt(value: unknown, key: LimitsKey, fallback: number): number {
  const { min, max } = SETTINGS_LIMITS[key];
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, Math.round(num)));
}

/** Defensive normalization so malformed DB values or form input can never break the layout. */
export function normalizeProductCardSettings(input: unknown): ProductCardSettings {
  const raw = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>;
  const d = DEFAULT_PRODUCT_CARD_SETTINGS;
  return {
    cardWidth: clampInt(raw.cardWidth, 'cardWidth', d.cardWidth),
    cardHeight: clampInt(raw.cardHeight, 'cardHeight', d.cardHeight),
    imageHeight: clampInt(raw.imageHeight, 'imageHeight', d.imageHeight),
    imageAspectRatio: IMAGE_ASPECT_RATIOS.includes(raw.imageAspectRatio as ImageAspectRatio)
      ? (raw.imageAspectRatio as ImageAspectRatio)
      : d.imageAspectRatio,
    imageFit: IMAGE_FITS.includes(raw.imageFit as ImageFit) ? (raw.imageFit as ImageFit) : d.imageFit,
    titleFontSize: clampInt(raw.titleFontSize, 'titleFontSize', d.titleFontSize),
    showDescription: typeof raw.showDescription === 'boolean' ? raw.showDescription : d.showDescription,
    priceFontSize: clampInt(raw.priceFontSize, 'priceFontSize', d.priceFontSize),
    borderRadius: clampInt(raw.borderRadius, 'borderRadius', d.borderRadius),
    cardGap: clampInt(raw.cardGap, 'cardGap', d.cardGap),
    cardPadding: clampInt(raw.cardPadding, 'cardPadding', d.cardPadding),
    desktopColumns: clampInt(raw.desktopColumns, 'desktopColumns', d.desktopColumns),
    tabletColumns: clampInt(raw.tabletColumns, 'tabletColumns', d.tabletColumns),
    mobileColumns: clampInt(raw.mobileColumns, 'mobileColumns', d.mobileColumns),
  };
}

const FIELD_LABELS: Record<LimitsKey, string> = {
  cardWidth: 'Card width',
  cardHeight: 'Card height',
  imageHeight: 'Image height',
  titleFontSize: 'Product title font size',
  priceFontSize: 'Product price font size',
  borderRadius: 'Card border radius',
  cardGap: 'Card spacing / gap',
  cardPadding: 'Card inner padding',
  desktopColumns: 'Desktop cards per row',
  tabletColumns: 'Tablet cards per row',
  mobileColumns: 'Mobile cards per row',
};

/** Returns a human-readable validation error, or null when all values are valid. */
export function validateProductCardSettings(input: unknown): string | null {
  if (!input || typeof input !== 'object') return 'Settings are missing or invalid.';
  const raw = input as Record<string, unknown>;
  for (const key of Object.keys(SETTINGS_LIMITS) as LimitsKey[]) {
    const limits = SETTINGS_LIMITS[key];
    const value = raw[key];
    const num = typeof value === 'number' ? value : Number(value);
    if (!Number.isFinite(num) || num < limits.min || num > limits.max) {
      return `${FIELD_LABELS[key]} must be a whole number between ${limits.min} and ${limits.max}.`;
    }
    if (!Number.isInteger(num)) {
      return `${FIELD_LABELS[key]} must be a whole number.`;
    }
  }
  if (!IMAGE_ASPECT_RATIOS.includes(raw.imageAspectRatio as ImageAspectRatio)) {
    return 'Select a valid product image aspect ratio.';
  }
  if (!IMAGE_FITS.includes(raw.imageFit as ImageFit)) {
    return 'Select a valid product image fit (cover or contain).';
  }
  if (typeof raw.showDescription !== 'boolean') {
    return 'Product description visibility must be enabled or disabled.';
  }
  return null;
}

function toCamelCase(row: Record<string, unknown>): Partial<ProductCardSettings> {
  return {
    cardWidth: row.card_width as number,
    cardHeight: row.card_height as number,
    imageHeight: row.image_height as number,
    imageAspectRatio: row.image_aspect_ratio as ImageAspectRatio,
    imageFit: row.image_fit as ImageFit,
    titleFontSize: row.title_font_size as number,
    showDescription: row.show_description as boolean,
    priceFontSize: row.price_font_size as number,
    borderRadius: row.border_radius as number,
    cardGap: row.card_gap as number,
    cardPadding: row.card_padding as number,
    desktopColumns: row.desktop_columns as number,
    tabletColumns: row.tablet_columns as number,
    mobileColumns: row.mobile_columns as number,
  };
}

/** Publicly readable by visitors; falls back to defaults if Supabase or migration 007 is unavailable. */
export async function getProductCardSettings(): Promise<ProductCardSettings> {
  if (isPreviewMode || !supabase) return DEFAULT_PRODUCT_CARD_SETTINGS;
  try {
    const { data, error } = await supabase
      .from('product_card_settings')
      .select('*')
      .eq('id', true)
      .maybeSingle();
    if (error) return DEFAULT_PRODUCT_CARD_SETTINGS;
    return normalizeProductCardSettings(data ? toCamelCase(data as Record<string, unknown>) : null);
  } catch {
    return DEFAULT_PRODUCT_CARD_SETTINGS;
  }
}

/** Owner-only write: enforced by RLS policy `product_card_settings_owner_update`. */
export async function saveProductCardSettings(input: ProductCardSettings): Promise<ProductCardSettings> {
  if (isPreviewMode) {
    throw new Error('Settings cannot be saved in Preview Mode. Connect Supabase to persist changes.');
  }
  if (!supabase) {
    throw new Error('Supabase is not configured yet.');
  }
  const validationError = validateProductCardSettings(input);
  if (validationError) throw new Error(validationError);
  const values = normalizeProductCardSettings(input);
  const { data, error } = await supabase
    .from('product_card_settings')
    .upsert(
      {
        id: true,
        card_width: values.cardWidth,
        card_height: values.cardHeight,
        image_height: values.imageHeight,
        image_aspect_ratio: values.imageAspectRatio,
        image_fit: values.imageFit,
        title_font_size: values.titleFontSize,
        show_description: values.showDescription,
        price_font_size: values.priceFontSize,
        border_radius: values.borderRadius,
        card_gap: values.cardGap,
        card_padding: values.cardPadding,
        desktop_columns: values.desktopColumns,
        tablet_columns: values.tabletColumns,
        mobile_columns: values.mobileColumns,
      },
      { onConflict: 'id' }
    )
    .select('*')
    .single();
  if (error) throw new Error(errorMessage(error));
  return normalizeProductCardSettings(toCamelCase((data ?? {}) as Record<string, unknown>));
}
