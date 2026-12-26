// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Contact from '../src/pages/Contact';
import About from '../src/pages/About';
import { Footer } from '../src/components/layout/Footer';
import { businessEmail, instagramUrl, ownerWhatsApp } from '../src/lib/env';

vi.mock('../src/context/ToastContext', () => ({
  useToast: () => ({ success: vi.fn(), error: vi.fn(), info: vi.fn() }),
}));

const INSTAGRAM_PROFILE = 'https://www.instagram.com/_craftberry_._/';
const WHATSAPP_ENQUIRY =
  'https://wa.me/919385701625?text=Hello%20CraftBerry!%20I%20have%20a%20question';

afterEach(() => cleanup());

describe('Studio Details and social media', () => {
  it('displays clean UTF-8 content without mojibake', () => {
    const { container } = render(
      <MemoryRouter>
        <Contact />
      </MemoryRouter>
    );

    const text = container.textContent ?? '';
    expect(text).toContain('Real humans, happy to help with your handmade order.');
    expect(text).toContain('Business WhatsApp');
    expect(text).toContain('+91 93857 01625');
    expect(text).toContain('Opens WhatsApp with a pre-filled message — press Send to chat.');
    expect(text).toContain('Email');
    expect(text).toContain(businessEmail);
    expect(text).toContain('Placeholder — owner email will be added later.');
    expect(text).toContain('India · Delivery across India');
    expect(text).toContain('Usually within a few hours, once the owner is online.');
    expect(text).not.toMatch(/â€|Â·|ðŸ|coming soon.*Instagram|Instagram.*coming soon/i);
  });

  it('links the Studio WhatsApp number with the exact pre-filled enquiry', () => {
    render(
      <MemoryRouter>
        <Contact />
      </MemoryRouter>
    );

    const link = screen.getByRole('link', { name: '+91 93857 01625' });
    expect(link.getAttribute('href')).toBe(WHATSAPP_ENQUIRY);
    expect(ownerWhatsApp).toBe('919385701625');
  });

  it('renders one clickable Instagram icon and text link to the official profile', () => {
    const { container } = render(
      <MemoryRouter>
        <Contact />
      </MemoryRouter>
    );

    const links = container.querySelectorAll(`a[href="${INSTAGRAM_PROFILE}"]`);
    expect(links).toHaveLength(1);
    const link = links[0];
    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toBe('noopener noreferrer');
    expect(link.getAttribute('aria-label')).toBe('Instagram');
    expect(link.querySelector('svg')).not.toBeNull();
    expect(within(link as HTMLElement).getByText('Instagram')).toBeTruthy();
    expect(instagramUrl).toBe(INSTAGRAM_PROFILE);
  });

  it('uses the same official Instagram link in Footer without duplicate icons', () => {
    const { container } = render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    );

    const links = container.querySelectorAll(`a[href="${INSTAGRAM_PROFILE}"]`);
    expect(links).toHaveLength(1);
    expect(links[0].getAttribute('target')).toBe('_blank');
    expect(links[0].getAttribute('rel')).toBe('noopener noreferrer');
    expect(links[0].querySelectorAll('svg')).toHaveLength(1);
  });

  it('renders clean UTF-8 text on the About page', () => {
    const { container } = render(
      <MemoryRouter>
        <About />
      </MemoryRouter>
    );

    const text = container.textContent ?? '';
    expect(text).toContain('Nothing here is mass produced — every loop');
    expect(text).toContain('colours and little notes — we love');
    expect(text).toContain("Let's make it together 🌸");
    expect(text).not.toMatch(/â€|Â·|ðŸ/);
  });
});
