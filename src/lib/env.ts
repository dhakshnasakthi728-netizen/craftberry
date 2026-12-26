const url = import.meta.env.VITE_SUPABASE_URL?.trim() ?? '';
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ?? '';

export const supabaseConfig = {
  url,
  anonKey,
  isConfigured:
    url.startsWith('https://') &&
    anonKey.length > 20 &&
    !url.includes('YOUR_PROJECT_REF'),
};

export const ownerWhatsApp = (import.meta.env.VITE_OWNER_WHATSAPP || '919385701625').replace(
  /[^\d]/g,
  ''
);

export const businessEmail =
  import.meta.env.VITE_BUSINESS_EMAIL || 'owner-email-placeholder@example.com';

export const instagramUrl = 'https://www.instagram.com/_craftberry_._/';

export const isPreviewMode = !supabaseConfig.isConfigured;
