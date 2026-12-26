// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import App from '../src/App';
import { AppThemeProvider } from '../src/context/AppThemeProvider';
import { AuthProvider } from '../src/context/AuthContext';
import { CartProvider } from '../src/context/CartContext';
import { ProductCardSettingsProvider } from '../src/context/ProductCardSettingsContext';
import { ToastProvider } from '../src/context/ToastContext';

window.scrollTo = vi.fn();

class MockIntersectionObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() { return []; }
}

Object.defineProperty(window, 'IntersectionObserver', {
  value: MockIntersectionObserver,
  configurable: true,
  writable: true,
});
Object.defineProperty(globalThis, 'IntersectionObserver', {
  value: MockIntersectionObserver,
  configurable: true,
  writable: true,
});

Object.defineProperty(window, 'matchMedia', {
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  }),
  configurable: true,
  writable: true,
});

const storageData = new Map<string, string>();
const memoryStorage = {
  getItem: (key: string) => storageData.get(key) ?? null,
  setItem: (key: string, value: string) => void storageData.set(key, String(value)),
  removeItem: (key: string) => void storageData.delete(key),
  clear: () => storageData.clear(),
  key: (index: number) => Array.from(storageData.keys())[index] ?? null,
  get length() {
    return storageData.size;
  },
};
vi.stubGlobal('localStorage', memoryStorage);
Object.defineProperty(window, 'localStorage', { value: memoryStorage, configurable: true });

function renderApp() {
  return render(
    <ToastProvider>
      <AuthProvider>
        <AppThemeProvider>
          <ProductCardSettingsProvider>
            <CartProvider>
              <App />
            </CartProvider>
          </ProductCardSettingsProvider>
        </AppThemeProvider>
      </AuthProvider>
    </ToastProvider>
  );
}

const publicRoutes = [
  { path: '/', heading: /Little handmade treasures/i },
  { path: '/shop', heading: /Shop All Handmade Creations/i },
  { path: '/product/blush-rose-crochet-bouquet', heading: /Blush Rose Crochet Bouquet/i },
  { path: '/categories', heading: /Explore Categories/i },
  { path: '/about', heading: /A little studio full of/i },
  { path: '/contact', heading: /Contact Us/i },
  { path: '/cart', heading: /Shopping Cart/i },
  { path: '/order-confirmation/CB1001', heading: /Your order is in our hands/i },
  { path: '/track', heading: /Track My Order/i },
  { path: '/login', heading: /Customer Login/i },
  { path: '/register', heading: /Create Account/i },
  { path: '/forgot-password', heading: /Forgot Password/i },
  { path: '/reset-password', heading: /Set a New Password|Reset link required/i },
  { path: '/owner/login', heading: /Owner Login/i },
  { path: '/does-not-exist', heading: /Page Not Found/i },
];

describe('Every public route renders its own page', () => {
  afterEach(() => {
    cleanup();
    localStorage.clear();
  });

  for (const route of publicRoutes) {
    it(`renders ${route.path}`, async () => {
      window.history.pushState({}, '', route.path);
      renderApp();
      await waitFor(() => {
        expect(screen.getAllByRole('heading').some((h) => route.heading.test(h.textContent ?? ''))).toBe(true);
      }, { timeout: 4000 });
    });
  }
});

describe('Protected routes redirect unauthenticated visitors', () => {
  afterEach(() => {
    cleanup();
    localStorage.clear();
  });

  for (const path of ['/checkout', '/profile', '/orders', '/owner', '/owner/orders', '/owner/products', '/owner/customers', '/owner/reports', '/owner/settings']) {
    it(`guards ${path}`, async () => {
      window.history.pushState({}, '', path);
      renderApp();
      await waitFor(() => {
        expect(window.location.pathname).toBe(path.startsWith('/owner') ? '/owner/login' : '/login');
      }, { timeout: 4000 });
    });
  }
});
