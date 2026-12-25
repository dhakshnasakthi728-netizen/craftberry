import { Outlet } from 'react-router-dom';
import { PreviewBanner } from '../craft/PreviewBanner';
import { WhatsAppFloat } from '../craft/WhatsAppFloat';
import { Footer } from './Footer';
import { Navbar } from './Navbar';

export function Layout() {
  return (
    <div className="flex min-h-screen flex-col">
      <PreviewBanner />
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <WhatsAppFloat />
    </div>
  );
}
