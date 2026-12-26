import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { UserPlus } from 'lucide-react';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { isPreviewMode } from '../lib/env';
import { validateRegistration } from '../lib/validation';
import { signUp } from '../services/auth';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Button } from '../components/ui/Button';
import { Field, Input } from '../components/ui/FormFields';
import { PasswordInput } from '../components/ui/PasswordInput';
import { FlowerDecor } from '../components/craft/Decorations';

export default function Register() {
  useDocumentTitle('Create Account');
  const navigate = useNavigate();
  const location = useLocation();
  const { refreshProfile } = useAuth();
  const toast = useToast();
  const from = (location.state as { from?: string } | null)?.from;
  const [form, setForm] = useState({ full_name: '', email: '', phone: '', password: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setServerError(null);
    const result = validateRegistration(form);
    if (!result.valid) {
      setErrors(result.errors);
      return;
    }
    setErrors({});
    if (isPreviewMode) {
      setServerError('Registration requires Supabase setup. See README.md for instructions.');
      return;
    }
    setLoading(true);
    try {
      const result = await signUp(form);
      if (result.needsEmailConfirmation) {
        toast.info(
          'Confirm your email',
          'We sent a confirmation link. Please verify your email, then sign in to continue your order.'
        );
        navigate('/login', { replace: true, state: { from: from ?? '/checkout' } });
        return;
      }
      await refreshProfile();
      toast.success('Welcome to Craftberry! 🌸', 'Your account is ready. You can now place and track orders.');
      navigate(from ?? '/profile', { replace: true });
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Could not create your account.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:px-6">
      <div className="paper-card relative overflow-hidden p-7 sm:p-9">
        <FlowerDecor size={40} petal="#DDD0F0" className="absolute right-5 top-5 animate-sway" />
        <div className="text-center">
          <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-berry-500">Join Our Handmade Family</p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-cocoa-800">Create Account</h1>
          <p className="mt-2 text-sm text-cocoa-600">Save your details and keep all your handmade orders in one place.</p>
        </div>

        <form onSubmit={submit} className="mt-7 space-y-4" noValidate>
          <Field label="Full Name" required error={errors.full_name}>
            <Input value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} placeholder="Priya Sharma" error={errors.full_name} />
          </Field>
          <Field label="Email" required error={errors.email}>
            <Input type="email" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" error={errors.email} />
          </Field>
          <Field label="Mobile Number" required error={errors.phone} hint="Used for order tracking and WhatsApp status messages">
            <Input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="9876543210" error={errors.phone} />
          </Field>
          <Field label="Password" required error={errors.password} hint="At least 6 characters">
            <PasswordInput autoComplete="new-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Create a password" error={errors.password} />
          </Field>
          {serverError && <p className="rounded-2xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-800">{serverError}</p>}
          <Button type="submit" fullWidth size="lg" loading={loading} icon={<UserPlus className="h-4 w-4" />}>Create My Account</Button>
        </form>

        <p className="mt-6 text-center text-sm text-cocoa-600">
          Already have an account?{' '}
          <Link to="/login" state={from ? { from } : undefined} className="font-bold text-berry-600 hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
