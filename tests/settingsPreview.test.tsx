// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Settings from '../src/admin/Settings';
import { CartProvider } from '../src/context/CartContext';
import { DEFAULT_PRODUCT_CARD_SETTINGS } from '../src/services/productCardSettings';

const mocks = vi.hoisted(() => ({
  updateSettings: vi.fn(),
  save: vi.fn(),
  isOwner: true,
  success: vi.fn(),
  error: vi.fn(),
}));

vi.mock('../src/admin/AdminLayout', () => ({
  AdminLayout: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));
vi.mock('../src/admin/AdminHeader', () => ({
  AdminHeader: ({ action }: { action?: React.ReactNode }) => <div>{action}</div>,
}));
vi.mock('../src/context/AuthContext', () => ({ useAuth: () => ({ isOwner: mocks.isOwner }) }));
vi.mock('../src/context/ToastContext', () => ({
  useToast: () => ({ success: mocks.success, error: mocks.error, info: vi.fn() }),
}));
vi.mock('../src/context/ProductCardSettingsContext', () => ({
  useProductCardSettingsState: () => ({
    settings: DEFAULT_PRODUCT_CARD_SETTINGS,
    loading: false,
    updateSettings: mocks.updateSettings,
    reload: vi.fn(),
  }),
  useProductCardSettings: () => DEFAULT_PRODUCT_CARD_SETTINGS,
}));
vi.mock('../src/services/products', () => ({ getProducts: () => Promise.resolve([]) }));
vi.mock('../src/services/productCardSettings', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../src/services/productCardSettings')>();
  return { ...actual, saveProductCardSettings: mocks.save };
});

function renderSettings() {
  return render(
    <CartProvider>
      <MemoryRouter>
        <Settings />
      </MemoryRouter>
    </CartProvider>
  );
}

describe('Owner Settings - Product Card Customization', () => {
  beforeEach(() => {
    mocks.isOwner = true;
    mocks.save.mockResolvedValue(DEFAULT_PRODUCT_CARD_SETTINGS);
    mocks.updateSettings.mockClear();
    mocks.save.mockClear();
    mocks.error.mockClear();
  });

  afterEach(() => cleanup());

  it('updates the live preview immediately when settings change', () => {
    renderSettings();
    expect(screen.getByRole('heading', { name: /Product Card Customization/i })).toBeTruthy();
    expect(screen.getByRole('heading', { name: /Live Preview/i })).toBeTruthy();

    const previewCard = screen.getByLabelText('Live product card preview').querySelector('article') as HTMLElement;
    expect(previewCard.style.borderRadius).toBe('24px');

    // Numeric inputs order: cardWidth, cardHeight, borderRadius, cardPadding, cardGap, ...
    const radiusInput = screen.getAllByRole('spinbutton')[2];
    fireEvent.change(radiusInput, { target: { value: '12' } });
    expect(previewCard.style.borderRadius).toBe('12px');

    const descriptionToggle = screen.getByRole('checkbox');
    fireEvent.click(descriptionToggle);
    expect(screen.queryByText('A preview of how your product card will look to customers.')).toBeNull();
  });

  it('saves changes and resets to default', async () => {
    renderSettings();
    const radiusInput = screen.getAllByRole('spinbutton')[2];
    fireEvent.change(radiusInput, { target: { value: '10' } });

    fireEvent.click(screen.getByRole('button', { name: /Save Changes/i }));
    await waitFor(() => expect(mocks.save).toHaveBeenCalledTimes(1));
    expect(mocks.save.mock.calls[0][0].borderRadius).toBe(10);
    expect(mocks.updateSettings).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /Reset to Default/i }));
    await waitFor(() => expect(mocks.save).toHaveBeenCalledTimes(2));
    expect(mocks.save.mock.calls[1][0]).toEqual(DEFAULT_PRODUCT_CARD_SETTINGS);
    const previewCard = screen.getByLabelText('Live product card preview').querySelector('article') as HTMLElement;
    expect(previewCard.style.borderRadius).toBe('24px');
  });

  it('validates settings before saving and shows an error notification', () => {
    renderSettings();
    const spins = screen.getAllByRole('spinbutton');
    // Numeric inputs order ends with: desktopColumns (8), tabletColumns (9), mobileColumns (10).
    fireEvent.change(spins[10], { target: { value: '3' } });
    fireEvent.click(screen.getByRole('button', { name: /Save Changes/i }));
    expect(mocks.save).not.toHaveBeenCalled();
    expect(mocks.error).toHaveBeenCalledWith('Check your settings', expect.stringMatching(/Mobile cards per row/));
  });

  it('reflects tablet cards per row in the live grid summary', () => {
    renderSettings();
    const spins = screen.getAllByRole('spinbutton');
    fireEvent.change(spins[9], { target: { value: '3' } });
    expect(screen.getByText(/3 on tablet/)).toBeTruthy();
  });

  it('does not allow non-owners to save', () => {
    mocks.isOwner = false;
    renderSettings();
    expect((screen.getByRole('button', { name: /Save Changes/i }) as HTMLButtonElement).disabled).toBe(true);
    expect((screen.getByRole('button', { name: /Reset to Default/i }) as HTMLButtonElement).disabled).toBe(true);
  });
});
