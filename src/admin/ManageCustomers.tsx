import { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Crown, Mail, MessageSquare, Phone, Search, Shield, UserPlus } from 'lucide-react';
import { AdminLayout } from './AdminLayout';
import { AdminHeader } from './AdminHeader';
import { useOwnerData } from './useOwnerData';
import { summarizeCustomers } from './adminData';
import { formatDate, formatINR } from '../lib/format';
import { setProfileRole } from '../services/auth';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ErrorState, Loader, OrderStatusBadge } from '../components/ui/Feedback';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/FormFields';
import type { Profile } from '../types';

export default function ManageCustomers() {
  const { data, loading, error, reload } = useOwnerData();
  const { profile: currentProfile } = useAuth();
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [expanded, setExpanded] = useState<string | null>(null);
  const [busyUserId, setBusyUserId] = useState<string | null>(null);

  const profiles = data?.profiles ?? [];
  const customers = summarizeCustomers(data?.orders ?? [], profiles);

  const ownerAccounts = useMemo(
    () => profiles.filter((p) => p.role === 'owner').sort((a, b) => (a.full_name || a.email || '').localeCompare(b.full_name || b.email || '')),
    [profiles]
  );

  const profileRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...profiles]
      .sort((a, b) => {
        if (a.role !== b.role) return a.role === 'owner' ? -1 : 1;
        return (a.full_name || a.email || '').localeCompare(b.full_name || b.email || '');
      })
      .filter((p) => {
        if (!q) return true;
        return (
          (p.full_name ?? '').toLowerCase().includes(q) ||
          (p.email ?? '').toLowerCase().includes(q) ||
          (p.phone ?? '').includes(q)
        );
      });
  }, [profiles, search]);

  const filteredCustomers = customers.filter((c) => {
    const q = search.trim().toLowerCase();
    return !q || c.name.toLowerCase().includes(q) || c.mobile.includes(q) || c.email.toLowerCase().includes(q);
  });

  const handleRoleChange = async (target: Profile, nextRole: 'customer' | 'owner') => {
    if (target.id === currentProfile?.id) {
      toast.info('Action not allowed', 'You cannot change your own owner access here.');
      return;
    }
    if (nextRole === 'owner') {
      const ok = window.confirm(`Promote ${target.full_name || target.email || 'this account'} to owner? Owners can manage orders, products, and roles.`);
      if (!ok) return;
    }

    setBusyUserId(target.id);
    try {
      await setProfileRole(target.id, nextRole);
      toast.success(nextRole === 'owner' ? 'Owner access granted' : 'Owner access removed', target.email ?? target.full_name ?? 'Account updated.');
      await reload();
    } catch (err) {
      toast.error('Could not update role', err instanceof Error ? err.message : 'Please try again.');
    } finally {
      setBusyUserId(null);
    }
  };

  return (
    <AdminLayout>
      <AdminHeader
        eyebrow="Your Craftberry Community"
        title="Customers & Owners"
        subtitle="See registered accounts, promote trusted customers to owner, and review customer orders/messages."
      />

      {loading && <Loader label="Loading accounts..." />}
      {error && <ErrorState message={error} onRetry={reload} />}

      {!loading && !error && data && (
        <div className="space-y-6">
          <div className="paper-card p-4">
            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-cocoa-400" />
              <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name, mobile or email" className="pl-11" />
            </div>
          </div>

          <div className="paper-card p-5 sm:p-7">
            <div className="flex items-center gap-2">
              <Crown className="h-5 w-5 text-amber-500" />
              <h2 className="font-display text-2xl font-semibold text-cocoa-800">Owner Accounts</h2>
            </div>
            <p className="mt-1 text-sm text-cocoa-600">Only existing owners can promote/manage owners. Role changes are protected by Supabase RLS and the role-protection trigger.</p>
            {ownerAccounts.length === 0 ? (
              <p className="mt-4 text-sm text-cocoa-500">No owner accounts found.</p>
            ) : (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {ownerAccounts.map((owner) => (
                  <div key={owner.id} className="rounded-2xl border border-amber-200 bg-amber-50/60 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-bold text-cocoa-800">{owner.full_name || 'Owner account'}</p>
                        <p className="mt-1 text-xs text-cocoa-600">{owner.email ?? 'No email'}</p>
                        {owner.phone && <p className="text-xs text-cocoa-600">{owner.phone}</p>}
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-bold text-amber-800">
                        <Shield className="h-3 w-3" /> Owner
                      </span>
                    </div>
                    {owner.id !== currentProfile?.id && (
                      <div className="mt-3">
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={busyUserId === owner.id}
                          onClick={() => handleRoleChange(owner, 'customer')}
                        >
                          Remove owner access
                        </Button>
                      </div>
                    )}
                    {owner.id === currentProfile?.id && (
                      <p className="mt-3 text-xs font-semibold text-amber-800">This is your account.</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="paper-card p-5 sm:p-7">
            <div className="flex items-center gap-2">
              <UserPlus className="h-5 w-5 text-berry-500" />
              <h2 className="font-display text-2xl font-semibold text-cocoa-800">Registered Accounts</h2>
            </div>
            <p className="mt-1 text-sm text-cocoa-600">Promote a registered customer to owner when you trust them to manage the store.</p>
            {profileRows.length === 0 ? (
              <p className="mt-4 text-sm text-cocoa-500">No registered accounts found.</p>
            ) : (
              <div className="mt-4 space-y-3">
                {profileRows.map((p) => (
                  <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-cream-200 bg-white/80 p-4">
                    <div>
                      <p className="font-bold text-cocoa-800">{p.full_name || 'Registered user'}</p>
                      <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-cocoa-600">
                        <span>{p.email ?? 'No email'}</span>
                        {p.phone && <span>{p.phone}</span>}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${p.role === 'owner' ? 'bg-amber-100 text-amber-800' : 'bg-cream-100 text-cocoa-700'}`}>
                        {p.role === 'owner' ? 'Owner' : 'Customer'}
                      </span>
                      {p.role !== 'owner' && (
                        <Button
                          size="sm"
                          disabled={busyUserId === p.id}
                          onClick={() => handleRoleChange(p, 'owner')}
                        >
                          Promote to Owner
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="paper-card p-5 sm:p-7">
            <h2 className="font-display text-2xl font-semibold text-cocoa-800">Customer Order History</h2>
            <p className="mt-1 text-sm text-cocoa-600">Customer details and previous orders from checkout activity.</p>
            {filteredCustomers.length === 0 ? (
              <div className="py-8 text-center text-sm text-cocoa-600">No customers yet. Customer details appear here when orders are placed.</div>
            ) : (
              <div className="mt-4 space-y-3">
                {filteredCustomers.map((customer) => {
                  const orders = (data.orders ?? []).filter(
                    (o) => (o.user_id || o.customer_mobile.replace(/[^\d]/g, '').slice(-10)) === customer.key
                  );
                  const isOpen = expanded === customer.key;
                  return (
                    <div key={customer.key} className="rounded-2xl border border-cream-200 p-5">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <h3 className="font-display text-xl font-semibold text-cocoa-800">{customer.name}</h3>
                          <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-cocoa-600">
                            <span className="inline-flex items-center gap-1"><Phone className="h-3.5 w-3.5 text-berry-400" /> {customer.mobile}</span>
                            {customer.email && <span className="inline-flex items-center gap-1"><Mail className="h-3.5 w-3.5 text-lavender-500" /> {customer.email}</span>}
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="text-right">
                            <p className="text-sm font-bold text-cocoa-800">{customer.orderCount} {customer.orderCount === 1 ? 'order' : 'orders'}</p>
                            <p className="text-xs text-berry-600">{formatINR(customer.totalSpent)} total</p>
                          </div>
                          <button
                            onClick={() => setExpanded(isOpen ? null : customer.key)}
                            aria-label="Toggle previous orders"
                            className="rounded-full bg-cream-100 p-2 text-cocoa-600 hover:bg-cream-200"
                          >
                            {isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                          </button>
                        </div>
                      </div>

                      {isOpen && (
                        <div className="mt-4 space-y-2 border-t border-cream-200 pt-4">
                          <p className="text-xs font-extrabold uppercase tracking-wider text-cocoa-400">Previous Orders</p>
                          {orders.map((order) => (
                            <div key={order.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-white/80 p-3 text-xs">
                              <div>
                                <p className="font-bold text-cocoa-800">#{order.order_id} - {formatDate(order.ordered_at)}</p>
                                <p className="text-cocoa-600">{(order.items ?? []).map((i) => `${i.quantity} x ${i.product_name}`).join(', ')}</p>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-berry-600">{formatINR(order.total_amount)}</span>
                                <OrderStatusBadge status={order.order_status} />
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="paper-card p-5 sm:p-7">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5 text-berry-500" />
              <h2 className="font-display text-2xl font-semibold text-cocoa-800">Contact Form Messages</h2>
            </div>
            {data.messages.length === 0 ? (
              <p className="py-8 text-center text-sm text-cocoa-500">No contact messages yet.</p>
            ) : (
              <div className="mt-4 space-y-3">
                {data.messages.map((msg) => (
                  <div key={msg.id} className="rounded-2xl border border-cream-200 bg-white/80 p-4 text-sm">
                    <div className="flex flex-wrap justify-between gap-2">
                      <p className="font-bold text-cocoa-800">{msg.name} <span className="font-normal text-cocoa-500">- {msg.email}{msg.phone ? ` - ${msg.phone}` : ''}</span></p>
                      <p className="text-xs text-cocoa-400">{formatDate(msg.created_at)}</p>
                    </div>
                    {msg.subject && <p className="mt-1 text-xs font-bold text-lavender-700">{msg.subject}</p>}
                    <p className="mt-2 whitespace-pre-line text-cocoa-700">{msg.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
