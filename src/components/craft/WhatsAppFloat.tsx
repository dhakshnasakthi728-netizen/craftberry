import { MessageCircle } from 'lucide-react';
import { ownerWhatsApp } from '../../lib/env';
import { buildWhatsAppLink } from '../../services/whatsapp';

export function WhatsAppFloat() {
  const link = buildWhatsAppLink(ownerWhatsApp, 'Hello Craftberry! I have a question about your handmade creations 🌸');
  return (
    <a
      href={link}
      target="_blank"
      rel="noopener noreferrer"
      title="Chat with Craftberry on WhatsApp (opens WhatsApp with a pre-filled message)"
      className="fixed bottom-5 left-5 z-40 inline-flex items-center gap-2 rounded-full bg-emerald-500 px-4 py-3 text-sm font-bold text-white shadow-blush transition hover:scale-105 hover:bg-emerald-600"
    >
      <MessageCircle className="h-5 w-5" />
      <span className="hidden sm:inline">WhatsApp Us</span>
    </a>
  );
}
