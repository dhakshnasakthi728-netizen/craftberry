import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, LogOut, Menu, Moon, PackageSearch, ShoppingBag, Sun, User, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useTheme } from '../../context/ThemeContext';
import { useToast } from '../../context/ToastContext';
import { CraftberryLogo } from '../craft/CraftberryLogo';
import { Button } from '../ui/Button';

const links = [
  { to: '/', label: 'Home' },
  { to: '/shop', label: 'Shop' },
  { to: '/categories', label: 'Categories' },
  { to: '/about', label: 'About Us' },
  { to: '/contact', label: 'Contact' },
  { to: '/track', label: 'Track Order' },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const { itemCount } = useCart();
  const { profile, isOwner, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const toast = useToast();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    toast.info('Signed out', 'Come back soon! 🌸');
    setOpen(false);
    navigate('/');
  };

  const linkClass = (isActive: boolean) =>
    `rounded-full px-3.5 py-2 text-sm font-bold transition ${isActive ? 'bg-berry-50 text-berry-600' : 'text-cocoa-700 hover:bg-cream-200/70 hover:text-berry-600'}`;

  return (
    <header className="sticky top-0 z-40 border-b border-cream-300/70 bg-cream-50/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <CraftberryLogo />

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.to === '/'} className={({ isActive }) => linkClass(isActive)}>
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {profile && (
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              className="rounded-full p-2.5 text-cocoa-700 transition hover:bg-berry-50 hover:text-berry-600"
              title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
            >
              {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
          )}
          <Link to="/cart" aria-label={`Shopping cart, ${itemCount} items`} className="relative rounded-full p-2.5 text-cocoa-700 transition hover:bg-berry-50 hover:text-berry-600">
            <ShoppingBag className="h-5 w-5" />
            {itemCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-berry-500 px-1 text-[10px] font-extrabold text-white">
                {itemCount}
              </span>
            )}
          </Link>

          {isOwner ? (
            <Link to="/owner" className="hidden sm:inline-flex">
              <Button size="sm" variant="secondary" icon={<LayoutDashboard className="h-4 w-4" />}>
                Dashboard
              </Button>
            </Link>
          ) : profile ? (
            <Link to="/profile" className="hidden items-center gap-1.5 rounded-full border border-cream-300 bg-white/80 px-3.5 py-2 text-sm font-bold text-cocoa-700 hover:border-berry-200 hover:text-berry-600 sm:inline-flex">
              <User className="h-4 w-4" />
              <span className="max-w-24 truncate">{profile.full_name.split(' ')[0]}</span>
            </Link>
          ) : (
            <Link to="/login" className="hidden sm:inline-flex">
              <Button size="sm" variant="outline">Login</Button>
            </Link>
          )}

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            className="rounded-full p-2.5 text-cocoa-700 hover:bg-cream-200 lg:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-cream-300/70 bg-cream-50 px-4 py-4 lg:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {links.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.to === '/'} onClick={() => setOpen(false)} className={({ isActive }) => linkClass(isActive)}>
                {link.label}
              </NavLink>
            ))}
            <div className="my-2 h-px bg-cream-300" />
            {isOwner && (
              <Link to="/owner" onClick={() => setOpen(false)} className={linkClass(false)}>
                <span className="inline-flex items-center gap-2"><LayoutDashboard className="h-4 w-4" /> Owner Dashboard</span>
              </Link>
            )}
            {profile ? (
              <>
                <Link to="/profile" onClick={() => setOpen(false)} className={linkClass(false)}>
                  <span className="inline-flex items-center gap-2"><User className="h-4 w-4" /> My Profile</span>
                </Link>
                <Link to="/orders" onClick={() => setOpen(false)} className={linkClass(false)}>
                  <span className="inline-flex items-center gap-2"><PackageSearch className="h-4 w-4" /> My Orders</span>
                </Link>
                <button onClick={handleLogout} className={linkClass(false)}>
                  <span className="inline-flex items-center gap-2"><LogOut className="h-4 w-4" /> Logout</span>
                </button>
              </>
            ) : (
              <div className="flex gap-2 pt-2">
                <Link to="/login" onClick={() => setOpen(false)} className="flex-1"><Button variant="outline" fullWidth>Login</Button></Link>
                <Link to="/register" onClick={() => setOpen(false)} className="flex-1"><Button fullWidth>Join Us</Button></Link>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
