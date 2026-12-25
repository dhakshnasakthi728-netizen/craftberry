import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Mail } from 'lucide-react';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { isPreviewMode } from '../lib/env';
import { requestPasswordReset } from '../services/auth';
import { Button } from '../components/ui/Button';
import { Field, Input } from '../components/ui/FormFields';
import { FlowerDecor } from '../components/craft/Decorations';

export default function ForgotPassword() {
  useDocumentTitle('Reset Password');
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (isPreviewMode) {
      setError('Password reset requires Supabase setup. See README.md for instructions.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Enter a valid email address.');
      return;
    }

    setLoading(true);
    try {
      const redirectTo = `${window.location.origin}/reset-password`;
      await requestPasswordReset(email, redirectTo);
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send the reset email. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:px-6">
      <div className="paper-card relative overflow-hidden p-7 sm:p-9">
        <FlowerDecor size={40} className="absolute right-5 top-5 animate-sway" />
        <div className="text-center">
          <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-berry-500">Account Help</p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-cocoa-800">Forgot Password</h1>
          <p className="mt-2 text-sm text-cocoa-600">
            Enter your email and we will send a password reset link.
          </p>
        </div>

        {sent ? (
          <div className="mt-7 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
            <p className="font-bold">Reset link sent.</p>
            <p className="mt-1 text-xs leading-relaxed">
              If an account exists for <span className="font-semibold">{email.trim()}</span>, check your inbox for the reset link.
              If you do not see it, wait a moment and check spam.
            </p>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-7 space-y-4" noValidate>
            <Field label="Email" required>
              <Input
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </Field>
            {error && <p className="rounded-2xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-800">{error}</p>}
            <Button type="submit" fullWidth size="lg" loading={loading} icon={<Mail className="h-4 w-4" />}>
              Send Reset Link
            </Button>
          </form>
        )}

        <p className="mt-6 text-center text-sm text-cocoa-600">
          Remembered it? <Link to="/login" className="font-bold text-berry-600 hover:underline">Back to sign in</Link>
        </p>
      </div>
    </div>
  );
}
