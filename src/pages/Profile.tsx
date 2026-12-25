import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, LogOut, PackageSearch, Save, User } from 'lucide-react';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { formatDate } from '../lib/format';
import { updateProfile } from '../services/auth';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { Button } from '../components/ui/Button';
import { Field, Input } from '../components/ui/FormFields';
import { FlowerDecor } from '../components/craft/Decorations';

export default function Profile() {
  useDocumentTitle('My Profile');
  const { user, profile, refreshProfile, logout } = useAuth();
  const { preference, setPreference } = useTheme();
  const toast = useToast();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState(profile?.full_name ?? '');
  const [phone, setPhone] = useState(profile?.phone ?? '');
  const [saving, setSaving] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(
    typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted'
  );

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (fullName.trim().length < 2) {
      toast.error('Please enter your full name.');
      return;
    }
    setSaving(true);
    try {
      await updateProfile(user.id, { full_name: fullName.trim(), phone: phone.replace(/[^\d]/g, '').slice(-10) || null });
      await refreshProfile();
      toast.success('Profile updated 🌸');
    } catch (err) {
      toast.error('Could not save profile', err instanceof Error ? err.message : undefined);
    } finally {
      setSaving(false);
    }
  };

  const enableBrowserNotifications = async () => {
    if (!('Notification' in window)) {
      toast.info('Not supported', 'This browser does not support notifications.');
      return;
    }
    const permission = await Notification.requestPermission();
    setNotificationsEnabled(permission === 'granted');
    toast.info(permission === 'granted' ? 'Notifications enabled' : 'Notifications not enabled', permission === 'granted' ? 'You will see in-browser updates.' : 'You can still track orders on the website.');
  };

  const handleLogout = async () => {
    await logout();
    toast.info('Signed out');
    navigate('/');
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="mb-8 text-center">
        <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-berry-500">Your Craftberry Corner</p>
        <h1 className="mt-2 font-display text-4xl font-semibold text-cocoa-800">My Profile</h1>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="paper-card flex flex-col items-center p-6 text-center md:col-span-1">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-berry-100 text-berry-600">
            <User className="h-10 w-10" />
          </div>
          <h2 className="mt-4 font-display text-xl font-semibold text-cocoa-800">{profile?.full_name || 'Craftberry Friend'}</h2>
          <p className="mt-1 break-all text-xs text-cocoa-500">{user?.email}</p>
          <p className="mt-2 text-xs text-cocoa-500">Member since {formatDate(profile?.created_at)}</p>

          <div className="mt-6 w-full space-y-2">
            <Link to="/orders"><Button fullWidth variant="outline" icon={<PackageSearch className="h-4 w-4" />}>My Order History</Button></Link>
            <Button
              fullWidth
              variant={notificationsEnabled ? 'secondary' : 'ghost'}
              icon={<Bell className="h-4 w-4" />}
              onClick={enableBrowserNotifications}
            >
              {notificationsEnabled ? 'Browser Alerts On' : 'Enable Browser Alerts'}
            </Button>
            <Button fullWidth variant="ghost" icon={<LogOut className="h-4 w-4" />} onClick={handleLogout}>Logout</Button>
          </div>
        </div>

        <div className="paper-card p-6 sm:p-8 md:col-span-2">
          <div className="flex items-center gap-2">
            <FlowerDecor size={28} />
            <h2 className="font-display text-2xl font-semibold text-cocoa-800">Personal Information</h2>
          </div>
          <p className="mt-1 text-xs text-cocoa-500">Your details help us prepare and track your handmade orders.</p>

          <form onSubmit={save} className="mt-6 space-y-4">
            <Field label="Full Name" required>
              <Input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Your full name" />
            </Field>
            <Field label="Email">
              <Input value={user?.email ?? ''} disabled className="opacity-70" />
            </Field>
            <Field label="Mobile Number" hint="10-digit Indian mobile number used for tracking">
              <Input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="9876543210" />
            </Field>
            <Button type="submit" loading={saving} icon={<Save className="h-4 w-4" />}>Save Changes</Button>
          </form>

          <div className="mt-8 border-t border-cream-300 pt-6">
            <h3 className="font-display text-xl font-semibold text-cocoa-800">Appearance</h3>
            <p className="mt-1 text-xs text-cocoa-500">Choose how CraftBerry looks on this device. Your choice is saved for next time.</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {([
                { value: 'light', label: 'Light', note: 'Bright and warm' },
                { value: 'dark', label: 'Dark', note: 'Easy on the eyes' },
                { value: 'system', label: 'System', note: 'Match your device' },
              ] as const).map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setPreference(option.value)}
                  className={`rounded-2xl border px-4 py-3 text-left transition ${preference === option.value ? 'border-berry-300 bg-berry-50' : 'border-cream-300 bg-white/70 hover:border-lavender-200'}`}
                >
                  <p className="text-sm font-bold text-cocoa-800">{option.label}</p>
                  <p className="mt-1 text-xs text-cocoa-500">{option.note}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
