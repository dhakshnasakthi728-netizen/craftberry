import { useState, type ReactNode } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  RefreshCw,
  Settings,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { syncGoogleSheets } from '../services/googleSheets';
import { CraftberryLogo } from '../components/craft/CraftberryLogo';
import { SyncBadge } from '../components/ui/Feedback';
import { Button } from '../components/ui/Button';

const navItems = [
  { to: '/owner', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/owner/orders', label: 'Manage Orders', icon: ClipboardList, end: false },
  { to: '/owner/products', label: 'Manage Products', icon: Package, end: false },
  { to: '/owner/customers', label: 'Customers', icon: Users, end: false },
  { to: '/owner/reports', label: 'Reports', icon: BarChart3, end: false },
  { to: '/owner/settings', label: 'Settings', icon: Settings, end: false },
];

export function AdminLayout({ children, syncStatus = 'Not Configured' }: { children: ReactNode; syncStatus?: string }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const { profile, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const handleSync = async () => {
    setSyncing(true);
    try {
      const result = await syncGoogleSheets({ action: 'sync-all' });
      if (result.ok) toast.success('Google Sheets synchronized ✅', result.message);
      else if (!result.configured) toast.info('Sync not configured', result.message);
      else toast.error('Sync needs attention', result.message);
    } finally {
      setSyncing(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    toast.info('Signed out of owner dashboard');
    navigate('/owner/login');
  };

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-bold transition ${
      isActive ? 'bg-berry-500 text-white shadow-blush' : 'text-cocoa-700 hover:bg-cream-200/80 hover:text-berry-600'
    }`;

  return (
    <div className="min-h-screen bg-cream-50">
      <header className="sticky top-0 z-40 border-b border-cream-300 bg-cream-50/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button onClick={() => setMenuOpen((v) => !v)} aria-label="Toggle owner menu" className="rounded-full p-2 hover:bg-cream-200 lg:hidden">
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <CraftberryLogo compact />
            <span className="hidden rounded-full bg-lavender-100 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-lavender-700 sm:inline">
              Owner Dashboard
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <SyncBadge status={syncStatus} />
            <Button size="sm" variant="outline" loading={syncing} onClick={handleSync} icon={<RefreshCw className="h-3.5 w-3.5" />}>
              <span className="hidden sm:inline">Sync Now</span>
            </Button>
            <Button size="sm" variant="ghost" onClick={handleLogout} icon={<LogOut className="h-4 w-4" />}>
              <span className="hidden sm:inline">Logout</span>
            </Button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-7xl gap-6 px-4 py-6 sm:px-6">
        <aside className={`${menuOpen ? 'block' : 'hidden'} w-full shrink-0 lg:block lg:w-60`}>
          <div className="paper-card sticky top-24 p-3">
            <p className="px-4 pb-2 pt-2 text-[10px] font-extrabold uppercase tracking-[0.2em] text-cocoa-400">Owner Menu</p>
            <nav className="flex flex-col gap-1" aria-label="Owner dashboard navigation">
              {navItems.map(({ to, label, icon: Icon, end }) => (
                <NavLink key={to} to={to} end={end} onClick={() => setMenuOpen(false)} className={linkClass}>
                  <Icon className="h-4 w-4" /> {label}
                </NavLink>
              ))}
            </nav>
            <div className="mt-4 border-t border-cream-200 px-4 pt-4 text-xs text-cocoa-500">
              <p className="font-bold text-cocoa-700">{profile?.full_name || 'Shop Owner'}</p>
              <p className="mt-0.5 break-all">{profile?.email}</p>
              <Link to="/" className="mt-3 inline-block font-bold text-berry-600 hover:underline">← View Website</Link>
            </div>
          </div>
        </aside>

        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
