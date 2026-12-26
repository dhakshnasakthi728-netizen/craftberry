import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Lock } from 'lucide-react';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { isPreviewMode } from '../lib/env';
import { signIn } from '../services/auth';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Button } from '../components/ui/Button';
import { Field, Input } from '../components/ui/FormFields';
import { PasswordInput } from '../components/ui/PasswordInput';
import { FlowerDecor } from '../components/craft/Decorations';

export default function OwnerLogin() {
  useDocumentTitle('Owner Login');
  const navigate = useNavigate();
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
      setError('Owner login requires Supabase setup. Follow README.md to create your owner account.');
      return;
    }
    setLoading(true);
    try {
      const profile = await signIn(email, password);
      await refreshProfile();
      if (profile.role !== 'owner') {
        setError('This account does not have owner permissions. See README.md to assign the owner role.');
        return;
      }
      toast.success('Welcome to your Craftberry dashboard!');
      navigate('/owner', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Owner login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:px-6">
      <div className="paper-card relative overflow-hidden p-7 sm:p-9">
        <FlowerDecor size={40} petal="#DDD0F0" className="absolute right-5 top-5 animate-sway" />
        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-lavender-100 text-lavender-700">
            <LayoutDashboard className="h-7 w-7" />
          </div>
          <p className="mt-4 text-xs font-extrabold uppercase tracking-[0.22em] text-lavender-700">Protected Area</p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-cocoa-800">Owner Login</h1>
          <p className="mt-2 text-sm text-cocoa-600">Manage orders, products, customers and your spreadsheet.</p>
        </div>

        <form onSubmit={submit} className="mt-7 space-y-4" noValidate>
          <Field label="Owner Email" required>
            <Input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="owner@example.com" />
          </Field>
          <Field label="Password" required>
            <PasswordInput autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Your password" />
          </Field>
          {error && <p className="rounded-2xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-800">{error}</p>}
          <Button type="submit" fullWidth size="lg" loading={loading} icon={<Lock className="h-4 w-4" />}>Enter Dashboard</Button>
        </form>

        <p className="mt-6 text-center text-xs text-cocoa-500">
          Not the owner? <Link to="/login" className="font-bold text-berry-600 hover:underline">Customer login</Link>
        </p>
      </div>
    </div>
  );
}
