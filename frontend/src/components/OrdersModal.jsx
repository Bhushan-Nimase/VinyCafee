import { useEffect } from 'react';
import { Loader2, RotateCcw, X } from 'lucide-react';
import { motion } from 'motion/react';
import { formatCurrency } from '../utils/cart';

const STATUS_STYLES = {
  Pending: 'border-accent/40 bg-accent/10 text-accent',
  Preparing: 'border-ink/20 bg-ink/5 text-ink',
  Ready: 'border-accent bg-accent text-canvas-deep',
  Completed: 'border-line bg-surface text-muted',
  Cancelled: 'border-line bg-surface text-muted line-through',
};

export function OrdersModal({
  open,
  user,
  orders,
  loading,
  error,
  onClose,
  onReorder,
  onCancel,
  onRefresh,
  onSignIn,
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-canvas-deep/80 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="orders-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 16, scale: 0.97 }}
        transition={{ type: 'spring', stiffness: 320, damping: 30 }}
        className="relative max-h-[88vh] w-full max-w-xl overflow-y-auto rounded-[1.75rem] border border-ink/10 bg-surface shadow-[0_50px_120px_-40px_rgba(0,0,0,0.95)]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-[radial-gradient(70%_100%_at_50%_0%,rgba(255, 93, 126,0.14),transparent_75%)]"
        />

        <div className="relative p-6">
          <div className="flex items-start justify-between gap-4 border-b border-line/80 pb-4">
            <div>
              <p className="font-mono text-[9px] tracking-[0.24em] text-accent uppercase">Your history</p>
              <h2 id="orders-modal-title" className="mt-1.5 font-display text-3xl font-medium text-ink">
                Recent orders
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close recent orders"
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line bg-canvas/60 text-ink transition-colors hover:bg-elevated cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {!user ? (
            <div className="py-12 text-center">
              <p className="font-display text-2xl text-ink">Sign in to see your orders</p>
              <p className="mx-auto mt-2 max-w-xs text-sm text-muted">
                Your order history and live order status appear here once you&apos;re signed in.
              </p>
              <button
                type="button"
                onClick={onSignIn}
                className="shadow-glow mt-6 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-canvas-deep transition-colors hover:bg-accent-hover cursor-pointer"
              >
                Sign in
              </button>
            </div>
          ) : loading && orders.length === 0 ? (
            <div className="flex items-center justify-center gap-2 py-14 text-sm text-muted">
              <Loader2 className="h-4 w-4 animate-spin text-accent" />
              <span>Loading your orders…</span>
            </div>
          ) : error && orders.length === 0 ? (
            <div className="py-12 text-center">
              <p className="font-display text-2xl text-ink">Couldn&apos;t load your orders</p>
              <p className="mt-2 text-sm text-muted">{error}</p>
              <button
                type="button"
                onClick={onRefresh}
                className="mt-6 rounded-full border border-line bg-elevated px-5 py-2.5 text-xs font-medium text-ink transition-colors hover:border-accent/50 cursor-pointer"
              >
                Try again
              </button>
            </div>
          ) : orders.length === 0 ? (
            <div className="py-12 text-center">
              <p className="font-display text-2xl text-ink">No saved orders yet</p>
              <p className="mx-auto mt-2 max-w-xs text-sm text-muted">
                Orders placed from your bag will appear here for quick reordering.
              </p>
            </div>
          ) : (
            <ul className="mt-4 space-y-3">
              {orders.map((order, index) => (
                <motion.li
                  key={order.orderId}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: Math.min(index * 0.05, 0.25), ease: [0.16, 1, 0.3, 1] }}
                  className="rounded-2xl border border-line/80 bg-canvas/40 p-4"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[11px] font-semibold tracking-wider text-accent">
                        #{order.id}
                      </span>
                      <span
                        className={`rounded-full border px-2 py-0.5 font-mono text-[9px] tracking-[0.14em] uppercase ${
                          STATUS_STYLES[order.status] ?? STATUS_STYLES.Completed
                        }`}
                      >
                        {order.status}
                      </span>
                    </div>
                    <span className="font-mono text-sm font-semibold tabular-nums text-ink">
                      {formatCurrency(order.total)}
                    </span>
                  </div>

                  <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2">
                    <p className="text-sm font-medium text-ink">
                      {order.customerName} · {order.fulfillment === 'pickup' ? 'Pickup' : 'Delivery'}
                    </p>
                    <p className="font-mono text-[10px] text-muted">
                      {order.createdOn} {order.createdAt}
                    </p>
                  </div>

                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted">
                    {order.lines.map((l) => `${l.quantity}× ${l.name}`).join(', ')}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-line/60 pt-3">
                    <button
                      type="button"
                      onClick={() => {
                        onReorder(order);
                        onClose();
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full border border-line bg-elevated px-3.5 py-1.5 text-[11px] font-medium text-ink transition-colors hover:border-accent/50 hover:bg-canvas cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5 text-accent" strokeWidth={1.9} />
                      <span>Reorder</span>
                    </button>
                    {order.status === 'Pending' && (
                      <button
                        type="button"
                        onClick={() => onCancel(order)}
                        className="rounded-full border border-line px-3.5 py-1.5 text-[11px] font-medium text-muted transition-colors hover:border-accent/50 hover:text-ink cursor-pointer"
                      >
                        Cancel order
                      </button>
                    )}
                    <span className="ml-auto font-mono text-[9px] tracking-[0.16em] text-muted/60 uppercase">
                      {order.lines.length} {order.lines.length === 1 ? 'line' : 'lines'}
                    </span>
                  </div>
                </motion.li>
              ))}
            </ul>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
