import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Heart, LogIn } from 'lucide-react';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { isPreviewMode } from '../lib/env';
import { signIn } from '../services/auth';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Button } from '../components/ui/Button';
import { Field, Input } from '../components/ui/FormFields';
import { PasswordInput } from '../components/ui/PasswordInput';
import { FlowerDecor } from '../components/craft/Decorations';

export default function Login() {
  useDocumentTitle('Customer Login');
  const navigate = useNavigate();
  const location = useLocation();
  const { refreshProfile } = useAuth();
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (isPreviewMode) {
      setError('Customer accounts require Supabase setup. See README.md for step-by-step instructions.');
      return;
    }
    setLoading(true);
    try {
      const profile = await signIn(email, password);
      await refreshProfile();
      toast.success(`Welcome back, ${profile.full_name.split(' ')[0]}! 🌸`);
      const from = (location.state as { from?: string } | null)?.from;
      navigate(profile.role === 'owner' ? '/owner' : (from ?? '/profile'), { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:px-6">
      <div className="paper-card relative overflow-hidden p-7 sm:p-9">
        <FlowerDecor size={40} className="absolute right-5 top-5 animate-sway" />
        <div className="text-center">
          <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-berry-500">Welcome Back</p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-cocoa-800">Customer Login</h1>
          <p className="mt-2 text-sm text-cocoa-600">Sign in to view your profile and order history.</p>
        </div>

        <form onSubmit={submit} className="mt-7 space-y-4" noValidate>
          <Field label="Email" required>
            <Input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
          </Field>
          <Field label="Password" required>
            <PasswordInput autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Your password" />
          </Field>
          <div className="text-right">
            <Link to="/forgot-password" className="text-xs font-bold text-berry-600 hover:underline">Forgot password?</Link>
          </div>
          {error && <p className="rounded-2xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-800">{error}</p>}
          <Button type="submit" fullWidth size="lg" loading={loading} icon={<LogIn className="h-4 w-4" />}>Sign In</Button>
        </form>

        <div className="mt-6 space-y-2 text-center text-sm text-cocoa-600">
          <p>
            New to Craftberry?{' '}
            <Link
              to="/register"
              state={(location.state as { from?: string } | null)?.from ? { from: (location.state as { from?: string }).from } : undefined}
              className="font-bold text-berry-600 hover:underline"
            >
              Create an account
            </Link>
          </p>
          <p className="text-xs">Are you the shop owner? <Link to="/owner/login" className="font-bold text-lavender-700 hover:underline">Owner Login</Link></p>
        </div>
      </div>
      <p className="mt-5 text-center text-xs text-cocoa-500">Made with <Heart className="inline h-3 w-3 fill-current text-berry-400" /> for handmade lovers</p>
    </div>
  );
}
