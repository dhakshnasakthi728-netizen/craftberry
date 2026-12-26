import { useState, type FormEvent } from 'react';
import { Clock, Instagram, Mail, MapPin, MessageCircle, Send } from 'lucide-react';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { businessEmail, instagramUrl, isPreviewMode, ownerWhatsApp } from '../lib/env';
import { validateContact } from '../lib/validation';
import { submitContactMessage } from '../services/contact';
import { buildWhatsAppLink } from '../services/whatsapp';
import { useToast } from '../context/ToastContext';
import { SectionHeading } from '../components/ui/SectionHeading';
import { Button } from '../components/ui/Button';
import { Field, Input, Textarea } from '../components/ui/FormFields';
import { FlowerDecor } from '../components/craft/Decorations';

export default function Contact() {
  useDocumentTitle('Contact Us');
  const toast = useToast();
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const result = validateContact(form);
    if (!result.valid) {
      setErrors(result.errors);
      return;
    }
    setErrors({});
    if (isPreviewMode) {
      toast.info('Preview Mode', 'Connect Supabase to save and deliver contact messages to the owner.');
      return;
    }
    setSubmitting(true);
    try {
      await submitContactMessage(form);
      toast.success('Message received 💌', 'The Craftberry owner can read it in the dashboard.');
      setForm({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch (err) {
      toast.error('Could not send message', err instanceof Error ? err.message : 'Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappLink = buildWhatsAppLink(ownerWhatsApp, 'Hello CraftBerry! I have a question');
  const formattedWhatsApp = ownerWhatsApp.length === 12
    ? `+${ownerWhatsApp.slice(0, 2)} ${ownerWhatsApp.slice(2, 7)} ${ownerWhatsApp.slice(7)}`
    : `+${ownerWhatsApp}`;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <SectionHeading
        eyebrow="We'd Love To Hear From You"
        title="Contact Us"
        subtitle="Questions about an order, a custom colour or a special gift? Drop us a note or say hi on WhatsApp."
      />

      <div className="grid gap-8 lg:grid-cols-5">
        <div className="paper-card relative overflow-hidden p-6 sm:p-8 lg:col-span-2">
          <FlowerDecor size={40} className="absolute right-5 top-5 animate-sway" />
          <h2 className="font-display text-2xl font-semibold text-cocoa-800">Studio Details</h2>
          <p className="mt-2 text-sm text-cocoa-600">Real humans, happy to help with your handmade order.</p>

          <ul className="mt-7 space-y-5 text-sm">
            <li className="flex items-start gap-3">
              <div className="rounded-2xl bg-emerald-50 p-2.5 text-emerald-600"><MessageCircle className="h-5 w-5" aria-hidden="true" /></div>
              <div>
                <p className="font-bold text-cocoa-800">Business WhatsApp</p>
                <a href={whatsappLink} target="_blank" rel="noopener noreferrer" className="text-berry-600 hover:underline">{formattedWhatsApp}</a>
                <p className="mt-0.5 text-xs text-cocoa-500">Opens WhatsApp with a pre-filled message — press Send to chat.</p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <div className="rounded-2xl bg-berry-50 p-2.5 text-berry-500"><Mail className="h-5 w-5" aria-hidden="true" /></div>
              <div>
                <p className="font-bold text-cocoa-800">Email</p>
                <p className="text-cocoa-600">{businessEmail}</p>
                <p className="mt-0.5 text-xs text-cocoa-500">Placeholder — owner email will be added later.</p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <div className="rounded-2xl bg-lavender-100 p-2.5 text-lavender-700"><MapPin className="h-5 w-5" aria-hidden="true" /></div>
              <div>
                <p className="font-bold text-cocoa-800">Handmade In</p>
                <p className="text-cocoa-600">India · Delivery across India</p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <div className="rounded-2xl bg-peach-100 p-2.5 text-peach-500"><Clock className="h-5 w-5" aria-hidden="true" /></div>
              <div>
                <p className="font-bold text-cocoa-800">Replies</p>
                <p className="text-cocoa-600">Usually within a few hours, once the owner is online.</p>
              </div>
            </li>
          </ul>

          <div className="mt-7 rounded-2xl border border-cream-300 bg-white/80 p-4">
            <p className="text-xs font-bold text-cocoa-700">Social Media</p>
            <div className="mt-2 flex items-center gap-2">
              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="inline-flex items-center gap-1.5 rounded-full bg-berry-50 px-3 py-1.5 text-xs font-semibold text-berry-600 transition hover:bg-berry-100"
              >
                <Instagram className="h-4 w-4" aria-hidden="true" />
                Instagram
              </a>
            </div>
          </div>
        </div>

        <div className="paper-card p-6 sm:p-8 lg:col-span-3">
          <h2 className="font-display text-2xl font-semibold text-cocoa-800">Send Us A Note</h2>
          <p className="mt-1 text-sm text-cocoa-600">Saved securely in your Craftberry database for the owner.</p>

          <form onSubmit={submit} className="mt-6 grid gap-4 sm:grid-cols-2" noValidate>
            <Field label="Your Name" required error={errors.name}>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Priya Sharma" error={errors.name} />
            </Field>
            <Field label="Email" required error={errors.email}>
              <Input type="email" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="priya@example.com" error={errors.email} />
            </Field>
            <Field label="Mobile Number" error={errors.phone}>
              <Input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="9876543210" error={errors.phone} />
            </Field>
            <Field label="Subject">
              <Input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="Custom gift enquiry" />
            </Field>
            <div className="sm:col-span-2">
              <Field label="Message" required error={errors.message}>
                <Textarea value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Tell us what you're looking for…" error={errors.message} />
              </Field>
            </div>
            <div className="sm:col-span-2 flex flex-wrap items-center gap-3">
              <Button type="submit" loading={submitting} icon={<Send className="h-4 w-4" />}>Send Message</Button>
              <a href={whatsappLink} target="_blank" rel="noopener noreferrer">
                <Button type="button" variant="whatsapp" icon={<MessageCircle className="h-4 w-4" />}>Chat on WhatsApp</Button>
              </a>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
