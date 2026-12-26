import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  DEFAULT_PRODUCT_CARD_SETTINGS,
  getProductCardSettings,
  normalizeProductCardSettings,
  type ProductCardSettings,
} from '../services/productCardSettings';

interface ProductCardSettingsState {
  settings: ProductCardSettings;
  loading: boolean;
  reload: () => Promise<void>;
  updateSettings: (next: ProductCardSettings) => void;
}

const ProductCardSettingsContext = createContext<ProductCardSettingsState | undefined>(undefined);

export function ProductCardSettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<ProductCardSettings>(DEFAULT_PRODUCT_CARD_SETTINGS);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    try {
      setSettings(await getProductCardSettings());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  const updateSettings = useCallback((next: ProductCardSettings) => {
    setSettings(normalizeProductCardSettings(next));
  }, []);

  const value = useMemo(
    () => ({ settings, loading, reload, updateSettings }),
    [settings, loading, reload, updateSettings]
  );

  return <ProductCardSettingsContext.Provider value={value}>{children}</ProductCardSettingsContext.Provider>;
}

/** Returns the settings state (available inside the provider). */
export function useProductCardSettingsState(): ProductCardSettingsState {
  const ctx = useContext(ProductCardSettingsContext);
  if (!ctx) throw new Error('useProductCardSettingsState must be used inside ProductCardSettingsProvider');
  return ctx;
}

/** Safe for any component: falls back to the default design when no provider is mounted. */
export function useProductCardSettings(): ProductCardSettings {
  return useContext(ProductCardSettingsContext)?.settings ?? DEFAULT_PRODUCT_CARD_SETTINGS;
}
