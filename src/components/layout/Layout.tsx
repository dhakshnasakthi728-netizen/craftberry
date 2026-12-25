import { Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { PreviewBanner } from '../craft/PreviewBanner';
import { WhatsAppFloat } from '../craft/WhatsAppFloat';
import { Navbar } from './Navbar';

export function Layout() {
  const location = useLocation();
  const reduceMotion = useReducedMotion();
  const showWhatsApp = location.pathname !== '/';

  return (
    <div className="flex min-h-screen flex-col">
      <PreviewBanner />
      <Navbar />
      <AnimatePresence mode="wait">
        <motion.main
          key={location.pathname}
          className="flex-1"
          initial={reduceMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduceMotion ? { opacity: 1 } : { opacity: 0, y: -6 }}
          transition={{ duration: reduceMotion ? 0 : 0.28, ease: 'easeOut' }}
        >
          <Outlet />
        </motion.main>
      </AnimatePresence>
      {showWhatsApp && <WhatsAppFloat />}
    </div>
  );
}
