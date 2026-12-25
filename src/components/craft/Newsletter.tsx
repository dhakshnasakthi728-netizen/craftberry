import { useState, type FormEvent } from 'react';
import { Heart, Mail } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { Button } from '../ui/Button';
import { FlowerDecor } from './Decorations';

/** Visual newsletter signup. Email delivery is intentionally a placeholder — no paid email service. */
export function Newsletter() {
  const [email, setEmail] = useState('');
  const toast = useToast();

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      toast.error('Please enter a valid email address.');
      return;
    }
    toast.info(
      'Newsletter coming soon 💌',
      'Email delivery is not connected yet. Follow us or message us on WhatsApp for new launch updates!'
    );
    setEmail('');
  };

  return (
    <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <div className="paper-card relative overflow-hidden px-6 py-10 text-center sm:px-12 sm:py-14">
        <FlowerDecor size={48} className="absolute left-6 top-6 hidden animate-sway sm:block" />
        <FlowerDecor size={40} petal="#DDD0F0" className="absolute bottom-6 right-8 hidden animate-float sm:block" />
        <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-berry-500">Little Letters From Our Studio</p>
        <h2 className="mt-2 font-display text-3xl font-semibold text-cocoa-800 sm:text-4xl">
          Notes, new blooms &amp; handmade stories
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm text-cocoa-600">
          Get cozy updates whenever we add new handmade creations. Email delivery is a free placeholder for now — we will connect it once an owner email and free email provider are chosen.
        </p>
        <form onSubmit={submit} className="mx-auto mt-6 flex max-w-md flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-cocoa-400" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your email address"
              aria-label="Email address"
              className="field-input pl-11"
            />
          </div>
          <Button type="submit" icon={<Heart className="h-4 w-4" />}>Join the List</Button>
        </form>
        <p className="mt-3 text-[11px] text-cocoa-400">No emails are sent or stored yet · placeholder design</p>
      </div>
    </section>
  );
}
