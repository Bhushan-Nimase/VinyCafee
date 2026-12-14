import { useState } from 'react';
import { ArrowRight, Loader2, ReceiptText } from 'lucide-react';
import { updateOrderStatus } from '../../api/admin';
import { formatCurrency } from '../../utils/cart';
import {
  NEXT_STATUS,
  ORDER_STATUSES,
  STATUS_CLASSES,
  formatDateTime,
  itemCount,
} from './adminUtils';

export function AdminOrdersPanel({ orders, onOrdersChange, onReload, notify }) {
  const [statusFilter, setStatusFilter] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  const visible = statusFilter ? orders.filter((order) => order.status === statusFilter) : orders;

  const setStatus = async (order, status) => {
    if (!status || status === order.status) return;
    setUpdatingId(order.id);
    try {
      await updateOrderStatus(order.id, status);
      onOrdersChange((prev) => prev.map((o) => (o.id === order.id ? { ...o, status } : o)));
      notify(`Order #${order.id} is now ${status}`);
      onReload();
    } catch (err) {
      notify(err.message || 'Could not update that order.');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <section>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <label htmlFor="admin-order-filter" className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
            Status
          </label>
          <select
            id="admin-order-filter"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="h-9 rounded-full border border-line bg-canvas/60 px-3 text-xs text-ink focus:border-accent/70 focus:outline-none"
          >
            <option value="">All statuses</option>
            {ORDER_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>
        <p className="flex items-center gap-2 font-mono text-[10px] tracking-[0.16em] text-muted uppercase">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-rind" />
          Live queue · refreshes every 20s
        </p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-line/80 bg-surface/60">
        {visible.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-6 py-16 text-center">
            <span className="grid h-12 w-12 place-items-center rounded-full border border-line bg-canvas/50">
              <ReceiptText className="h-5 w-5 text-accent" strokeWidth={1.5} />
            </span>
            <p className="mt-1 font-display text-xl text-ink">No orders in this view</p>
            <p className="text-sm text-muted">
              {orders.length === 0
                ? 'New orders from the storefront will appear here automatically.'
                : 'Try a different status filter.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-line font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                  <th className="px-4 py-3 font-medium">Ticket</th>
                  <th className="px-4 py-3 font-medium">Placed</th>
                  <th className="px-4 py-3 font-medium">Guest</th>
                  <th className="px-4 py-3 font-medium">Items</th>
                  <th className="px-4 py-3 font-medium">Total</th>
                  <th className="px-4 py-3 font-medium">Status &amp; advance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {visible.map((order) => {
                  const locked = order.status === 'Completed' || order.status === 'Cancelled';
                  const next = NEXT_STATUS[order.status];
                  const updating = updatingId === order.id;
                  return (
                    <tr
                      key={order.id}
                      className={`transition-colors hover:bg-elevated/25 ${
                        order.status === 'Cancelled' ? 'text-muted' : 'text-ink'
                      }`}
                    >
                      <td className="px-4 py-3 align-top font-mono text-xs font-semibold text-accent">
                        #{order.id}
                      </td>
                      <td className="px-4 py-3 align-top text-xs text-muted whitespace-nowrap">
                        {formatDateTime(order.orderDate)}
                      </td>
                      <td className="px-4 py-3 align-top">
                        <p className="font-medium">{order.customerName || 'Guest'}</p>
                        <div className="mt-1 space-y-0.5 text-[11px] text-muted">
                          <p>
                            {order.fulfillment === 'delivery' ? 'Delivery' : 'Pickup'}
                            {order.contactName && order.contactName !== order.customerName
                              ? ` · ${order.contactName}`
                              : ''}
                          </p>
                          {order.phone && <p>{order.phone}</p>}
                          {order.address && <p className="max-w-[220px]">{order.address}</p>}
                          {order.pickupWindow && <p>{order.pickupWindow}</p>}
                        </div>
                      </td>
                      <td className="px-4 py-3 align-top">
                        <ul className="space-y-1 text-xs">
                          {(order.items ?? []).map((item, index) => (
                            <li key={`${order.id}-${item.productId}-${index}`}>
                              <span className="font-mono text-muted">{item.quantity}×</span>{' '}
                              <span>{item.productName}</span>
                              {item.options && (
                                <span className="block pl-5 text-[11px] text-muted">{item.options}</span>
                              )}
                            </li>
                          ))}
                        </ul>
                        <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-muted">
                          {itemCount(order)} item{itemCount(order) === 1 ? '' : 's'}
                        </p>
                      </td>
                      <td className="px-4 py-3 align-top font-mono text-xs tabular-nums">
                        {formatCurrency(Number(order.total || 0))}
                      </td>
                      <td className="px-4 py-3 align-top">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`inline-flex items-center rounded-full border px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider ${
                              STATUS_CLASSES[order.status] ?? 'border-line text-muted'
                            }`}
                          >
                            {order.status}
                          </span>
                          <select
                            value={order.status}
                            onChange={(event) => setStatus(order, event.target.value)}
                            disabled={locked || updating}
                            aria-label={`Change status for order #${order.id}`}
                            className="h-8 rounded-full border border-line bg-canvas/70 px-2 text-xs text-ink focus:border-accent/70 focus:outline-none disabled:opacity-50"
                          >
                            {ORDER_STATUSES.includes(order.status) ? null : (
                              <option value={order.status}>{order.status}</option>
                            )}
                            {ORDER_STATUSES.map((status) => (
                              <option key={status} value={status}>
                                {status}
                              </option>
                            ))}
                          </select>
                          {next && (
                            <button
                              type="button"
                              onClick={() => setStatus(order, next)}
                              disabled={updating}
                              className="inline-flex h-8 items-center gap-1 rounded-full border border-accent/40 px-2.5 text-[11px] font-medium text-accent transition-colors hover:bg-accent hover:text-canvas-deep disabled:opacity-50 cursor-pointer"
                            >
                              {updating ? (
                                <Loader2 className="h-3 w-3 animate-spin" />
                              ) : (
                                <ArrowRight className="h-3 w-3" />
                              )}
                              {next}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
