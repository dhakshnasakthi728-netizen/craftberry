import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { KeyRound } from 'lucide-react';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { isPreviewMode } from '../lib/env';
import { updatePassword } from '../services/auth';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Button } from '../components/ui/Button';
import { Field, Input } from '../components/ui/FormFields';
import { FlowerDecor } from '../components/craft/Decorations';

export default function ResetPassword() {
  useDocumentTitle('Set New Password');
  const navigate = useNavigate();
  const toast = useToast();
  const { user, loading } = useAuth();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (isPreviewMode) {
      setError('Password reset requires Supabase setup. See README.md for instructions.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }

    setSaving(true);
    try {
      await updatePassword(password);
      toast.success('Password updated', 'You can now sign in with your new password.');
      navigate('/profile', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update your password. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:px-6">
      <div className="paper-card relative overflow-hidden p-7 sm:p-9">
        <FlowerDecor size={40} className="absolute right-5 top-5 animate-sway" />
        <div className="text-center">
          <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-berry-500">Account Security</p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-cocoa-800">Set a New Password</h1>
          <p className="mt-2 text-sm text-cocoa-600">
            Choose a new password for your Craftberry account.
          </p>
        </div>

        {!loading && !user ? (
          <div className="mt-7 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            <p className="font-bold">Reset link required</p>
            <p className="mt-1 text-xs leading-relaxed">
              Open the password reset link from your email on this device, then set a new password.
            </p>
            <Link to="/forgot-password" className="mt-3 inline-block text-xs font-bold text-berry-600 hover:underline">
              Request a new reset link
            </Link>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-7 space-y-4" noValidate>
            <Field label="New Password" required hint="At least 6 characters">
              <Input
                type="password"
                autoComplete="new-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="New password"
              />
            </Field>
            <Field label="Confirm Password" required>
              <Input
                type="password"
                autoComplete="new-password"
                required
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder="Confirm new password"
              />
            </Field>
            {error && <p className="rounded-2xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-800">{error}</p>}
            <Button type="submit" fullWidth size="lg" loading={saving || loading} icon={<KeyRound className="h-4 w-4" />}>
              Update Password
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
