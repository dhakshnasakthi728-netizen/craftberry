import { Link } from 'react-router-dom';
import { Heart, Instagram, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { businessEmail, instagramUrl, ownerWhatsApp } from '../../lib/env';
import { buildWhatsAppLink } from '../../services/whatsapp';
import { CraftberryLogo } from '../craft/CraftberryLogo';
import { FlowerDecor } from '../craft/Decorations';

export function Footer() {
  return (
    <footer className="mt-auto border-t border-cream-300 bg-cream-100/90">
      <div className="crochet-border h-3 w-full" aria-hidden="true" />
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <CraftberryLogo />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-cocoa-600">
            Little handmade treasures, stitched, painted and poured with patience and love. Every piece is one of a kind — just like you.
          </p>
          <p className="mt-4 inline-flex items-center gap-1.5 font-script text-lg text-berry-500">
            Made by hand, gifted from the heart <Heart className="h-4 w-4 fill-current" />
          </p>
        </div>

        <div>
          <h3 className="font-display text-lg font-semibold text-cocoa-800">Explore</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-cocoa-600">
            <li><Link to="/shop" className="hover:text-berry-600">Shop All Creations</Link></li>
            <li><Link to="/categories" className="hover:text-berry-600">Categories</Link></li>
            <li><Link to="/about" className="hover:text-berry-600">Our Story</Link></li>
            <li><Link to="/track" className="hover:text-berry-600">Track My Order</Link></li>
            <li><Link to="/contact" className="hover:text-berry-600">Contact Us</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-display text-lg font-semibold text-cocoa-800">My Account</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-cocoa-600">
            <li><Link to="/login" className="hover:text-berry-600">Customer Login</Link></li>
            <li><Link to="/register" className="hover:text-berry-600">Create Account</Link></li>
            <li><Link to="/profile" className="hover:text-berry-600">My Profile</Link></li>
            <li><Link to="/orders" className="hover:text-berry-600">Order History</Link></li>
            <li><Link to="/cart" className="hover:text-berry-600">Shopping Cart</Link></li>
            <li><Link to="/owner/login" className="hover:text-berry-600">Owner Login</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-display text-lg font-semibold text-cocoa-800">Say Hello</h3>
          <ul className="mt-4 space-y-3 text-sm text-cocoa-600">
            <li className="flex items-start gap-2.5">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-berry-400" />
              <a href={buildWhatsAppLink(ownerWhatsApp, 'Hello Craftberry! 🌸')} target="_blank" rel="noopener noreferrer" className="hover:text-berry-600">
                +91 9385701625 (WhatsApp)
              </a>
            </li>
            <li className="flex items-start gap-2.5">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-berry-400" />
              <span>{businessEmail} <em className="block text-xs text-cocoa-400">(placeholder — owner email coming soon)</em></span>
            </li>
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-berry-400" />
              <span>Handmade in India · Delivery across India</span>
            </li>
            <li className="flex items-center gap-3 pt-1">
              <a href={buildWhatsAppLink(ownerWhatsApp, 'Hello Craftberry!')} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="rounded-full bg-emerald-50 p-2 text-emerald-700 hover:bg-emerald-100">
                <MessageCircle className="h-4 w-4" />
              </a>
              <a href={instagramUrl} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="rounded-full bg-berry-50 p-2 text-berry-500 hover:bg-berry-100">
                <Instagram className="h-4 w-4" aria-hidden="true" />
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-cream-300/70 px-4 py-5">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 text-xs text-cocoa-500 sm:flex-row">
          <p>© {new Date().getFullYear()} CRAFTBERRY. All rights reserved. Handmade with love.</p>
          <p className="inline-flex items-center gap-1.5">
            Cash on Delivery · Manual Payment Confirmation <FlowerDecor size={16} />
          </p>
        </div>
      </div>
    </footer>
  );
}
