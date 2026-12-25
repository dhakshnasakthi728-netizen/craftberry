import { useState } from 'react';
import { ChevronDown, ChevronUp, Mail, MessageSquare, Phone, Search } from 'lucide-react';
import { AdminLayout } from './AdminLayout';
import { AdminHeader } from './AdminHeader';
import { useOwnerData } from './useOwnerData';
import { summarizeCustomers } from './adminData';
import { formatDate, formatINR } from '../lib/format';
import { ErrorState, Loader, OrderStatusBadge } from '../components/ui/Feedback';
import { Input } from '../components/ui/FormFields';

export default function ManageCustomers() {
  const { data, loading, error, reload } = useOwnerData();
  const [search, setSearch] = useState('');
  const [expanded, setExpanded] = useState<string | null>(null);

  const customers = summarizeCustomers(data?.orders ?? [], data?.profiles ?? []);
  const filtered = customers.filter((c) => {
    const q = search.trim().toLowerCase();
    return !q || c.name.toLowerCase().includes(q) || c.mobile.includes(q) || c.email.toLowerCase().includes(q);
  });

  return (
    <AdminLayout>
      <AdminHeader
        eyebrow="Your Craftberry Community"
        title="Customers"
        subtitle="See customer details, previous orders and messages sent through the contact form."
      />

      {loading && <Loader label="Loading your customers…" />}
      {error && <ErrorState message={error} onRetry={reload} />}

      {!loading && !error && data && (
        <div className="space-y-6">
          <div className="paper-card p-4">
            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-cocoa-400" />
              <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name, mobile or email" className="pl-11" />
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="paper-card py-12 text-center text-sm text-cocoa-600">No customers yet. Customer details appear here when orders are placed.</div>
          ) : (
            <div className="space-y-3">
              {filtered.map((customer) => {
                const orders = (data.orders ?? []).filter(
                  (o) => (o.user_id || o.customer_mobile.replace(/[^\d]/g, '').slice(-10)) === customer.key
                );
                const isOpen = expanded === customer.key;
                return (
                  <div key={customer.key} className="paper-card p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h2 className="font-display text-xl font-semibold text-cocoa-800">{customer.name}</h2>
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
                              <p className="font-bold text-cocoa-800">#{order.order_id} · {formatDate(order.ordered_at)}</p>
                              <p className="text-cocoa-600">{(order.items ?? []).map((i) => `${i.quantity} × ${i.product_name}`).join(', ')}</p>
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
                      <p className="font-bold text-cocoa-800">{msg.name} <span className="font-normal text-cocoa-500">· {msg.email}{msg.phone ? ` · ${msg.phone}` : ''}</span></p>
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
