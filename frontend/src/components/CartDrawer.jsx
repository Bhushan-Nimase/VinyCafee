import { useEffect, useState } from 'react';
import { CheckCircle2, Loader2, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { motion } from 'motion/react';
import {
  calculateTotals,
  DELIVERY_FEE,
  FREE_DELIVERY_THRESHOLD,
  formatCurrency,
  TIP_OPTIONS,
  validateCheckout,
} from '../utils/cart';

const FIELD =
  'h-11 w-full rounded-xl border border-line bg-canvas/60 px-3.5 text-sm text-ink placeholder:text-muted/70 transition-colors focus:border-accent/70 focus:bg-canvas focus:outline-none';

export function CartDrawer({
  open,
  cart,
  orderCount,
  user,
  onClose,
  onUpdateQty,
  onPlaceOrder,
  onRequestSignIn,
  onOpenOrders,
}) {
  const [fulfillment, setFulfillment] = useState('pickup');
  const [tipPercent, setTipPercent] = useState(15);
  const [form, setForm] = useState({
    name: '',
    phone: '',
    pickupWindow: 'In 10–15 minutes',
    address: '',
  });
  const [errors, setErrors] = useState({});
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  // Pre-fill the name from the signed-in account.
  useEffect(() => {
    if (user?.fullName) {
      setForm((prev) => (prev.name ? prev : { ...prev, name: user.fullName }));
    }
  }, [user]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const totals = calculateTotals(cart, fulfillment, tipPercent);

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    const fieldErrors = validateCheckout(form, fulfillment);
    setErrors(fieldErrors);
    setSubmitError('');
    if (Object.keys(fieldErrors).length > 0) return;

    if (!user) {
      setSubmitError('Please sign in to place your order.');
      onRequestSignIn();
      return;
    }

    setSubmitting(true);
    try {
      // The server works out the final prices, tax and total from this selection.
      const order = await onPlaceOrder({
        fulfillment,
        contactName: form.name.trim(),
        phone: form.phone.trim(),
        pickupWindow: fulfillment === 'pickup' ? form.pickupWindow : null,
        address: fulfillment === 'delivery' ? form.address.trim() : null,
        tipPercent,
        items: cart.map((line) => ({
          productId: line.itemId,
          quantity: line.quantity,
          size: line.selection.size,
          milk: line.selection.milk ?? null,
          temp: line.selection.temp ?? null,
          extras: line.selection.extras,
          note: line.selection.note,
        })),
      });
      setConfirmedOrder(order);
      setErrors({});
    } catch (err) {
      setSubmitError(err.message || 'We could not place your order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const resetAndClose = () => {
    setConfirmedOrder(null);
    onClose();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-50 flex justify-end bg-canvas-deep/75 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Order bag and checkout"
      onClick={(e) => {
        if (e.target === e.currentTarget) resetAndClose();
      }}
    >
      <motion.div
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', stiffness: 320, damping: 34 }}
        className="flex h-full w-full max-w-lg flex-col border-l border-ink/10 bg-surface shadow-[-40px_0_120px_-40px_rgba(0,0,0,0.9)] sm:rounded-l-[1.75rem]"
      >
        <div className="relative flex items-center justify-between border-b border-line/80 px-5 py-4 sm:px-6">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-[radial-gradient(70%_100%_at_30%_0%,rgba(255, 93, 126,0.16),transparent_75%)]"
          />
          <div className="relative flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-full border border-accent/30 bg-accent/10 text-accent">
              <ShoppingBag className="h-4 w-4" strokeWidth={1.9} />
            </span>
            <div>
              <p className="font-mono text-[9px] tracking-[0.24em] text-accent uppercase">
                {confirmedOrder ? 'Order received' : 'Checkout'}
              </p>
              <h2 className="font-display text-2xl leading-tight font-medium text-ink">
                {confirmedOrder ? 'Confirmed' : 'Your order bag'}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            aria-label="Close order bag"
            className="relative grid h-9 w-9 place-items-center rounded-full border border-line bg-canvas/60 text-ink transition-colors hover:bg-elevated cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
          {confirmedOrder ? (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-6"
            >
              <div className="relative overflow-hidden rounded-2xl border border-accent/35 bg-canvas/50 p-5">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(90%_80%_at_20%_0%,rgba(255, 93, 126,0.2),transparent_70%)]"
                />
                <div className="relative space-y-2">
                  <div className="flex items-center gap-2 text-accent">
                    <CheckCircle2 className="h-5 w-5" strokeWidth={1.8} />
                    <span className="font-mono text-[10px] tracking-[0.18em] uppercase">
                      Order #{confirmedOrder.id} confirmed
                    </span>
                  </div>
                  <p className="font-display text-3xl font-medium text-ink">
                    Preparing for {confirmedOrder.customerName}
                  </p>
                  <p className="text-sm text-muted">
                    {confirmedOrder.fulfillment === 'pickup' ? 'Counter pickup' : 'Bike courier'} ·{' '}
                    {confirmedOrder.pickupWindow}
                  </p>
                  <p className="text-xs text-muted">{confirmedOrder.address}</p>
                </div>
              </div>

              <div className="space-y-3">
                <p className="font-mono text-[10px] tracking-[0.18em] text-muted uppercase">Receipt summary</p>
                {confirmedOrder.lines.map((line) => (
                  <div key={line.key} className="flex items-start justify-between gap-4 text-sm">
                    <div>
                      <p className="font-medium text-ink">
                        {line.quantity}× {line.name}
                      </p>
                      <p className="text-xs text-muted">{line.summary}</p>
                    </div>
                    <span className="font-mono text-xs font-medium tabular-nums text-ink">
                      {formatCurrency(line.unitPrice * line.quantity)}
                    </span>
                  </div>
                ))}
                <div className="flex items-center justify-between border-t border-line/80 pt-3 text-base font-semibold text-ink">
                  <span>Order total</span>
                  <span className="font-mono tabular-nums text-accent">{formatCurrency(confirmedOrder.total)}</span>
                </div>
              </div>

              <p className="rounded-xl border border-line/70 bg-canvas/40 px-3.5 py-2.5 text-xs leading-relaxed text-muted">
                Payment is collected at the counter or on delivery. Track this order any time under Orders.
              </p>

              <button
                type="button"
                onClick={resetAndClose}
                className="shadow-glow w-full rounded-full bg-accent px-4 py-3.5 text-sm font-semibold text-canvas-deep transition-colors hover:bg-accent-hover cursor-pointer"
              >
                Back to storefront
              </button>
            </motion.div>
          ) : cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <span className="grid h-16 w-16 place-items-center rounded-full border border-accent/30 bg-accent/10">
                <ShoppingBag className="h-7 w-7 text-accent" strokeWidth={1.5} />
              </span>
              <p className="mt-5 font-display text-3xl text-ink">Your bag is empty</p>
              <p className="mt-2 max-w-xs text-sm text-muted">
                Choose a coffee, matcha, or warm pastry from the menu to start your order.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="shadow-glow mt-6 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-canvas-deep transition-colors hover:bg-accent-hover cursor-pointer"
              >
                Browse menu
              </button>
              {orderCount > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenOrders();
                  }}
                  className="mt-3 text-xs font-medium text-accent underline underline-offset-4 transition-colors hover:text-accent-hover cursor-pointer"
                >
                  View past orders ({orderCount})
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-1 rounded-full border border-line bg-canvas/60 p-1">
                {['pickup', 'delivery'].map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setFulfillment(mode)}
                    className={`relative rounded-full px-3 py-2 text-xs transition-colors cursor-pointer ${
                      fulfillment === mode
                        ? 'bg-accent font-semibold text-canvas-deep'
                        : 'font-medium text-muted hover:text-ink'
                    }`}
                  >
                    {mode === 'pickup' ? 'Counter pickup' : 'Home delivery'}
                  </button>
                ))}
              </div>

              {fulfillment === 'delivery' && (
                <div className="rounded-xl border border-line bg-elevated/60 px-3.5 py-2.5 text-xs leading-relaxed text-ink">
                  {totals.freeDeliveryRemaining > 0 ? (
                    <span>
                      Add{' '}
                      <strong className="tabular-nums text-accent">
                        {formatCurrency(totals.freeDeliveryRemaining)}
                      </strong>{' '}
                      more for complimentary delivery (under {formatCurrency(FREE_DELIVERY_THRESHOLD)} is{' '}
                      {formatCurrency(DELIVERY_FEE)}).
                    </span>
                  ) : (
                    <span className="text-accent">Complimentary bike courier delivery unlocked.</span>
                  )}
                </div>
              )}

              <ul className="space-y-2.5">
                {cart.map((line) => (
                  <li
                    key={line.key}
                    className="flex items-start justify-between gap-3 rounded-2xl border border-line/80 bg-canvas/40 p-3.5"
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <p className="text-sm font-medium text-ink">{line.name}</p>
                      <p className="text-xs leading-relaxed text-muted">{line.summary}</p>
                      <div className="flex items-center gap-3 pt-1">
                        <div className="inline-flex h-8 items-center rounded-full border border-line bg-canvas/70">
                          <button
                            type="button"
                            aria-label={`Decrease quantity of ${line.name}`}
                            onClick={() => onUpdateQty(line.key, -1)}
                            className="grid h-full w-7 place-items-center rounded-full text-ink transition-colors hover:bg-elevated cursor-pointer"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-7 text-center font-mono text-xs font-semibold tabular-nums">
                            {line.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label={`Increase quantity of ${line.name}`}
                            onClick={() => onUpdateQty(line.key, 1)}
                            className="grid h-full w-7 place-items-center rounded-full text-ink transition-colors hover:bg-elevated cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <button
                          type="button"
                          aria-label={`Remove ${line.name}`}
                          onClick={() => onUpdateQty(line.key, -line.quantity)}
                          className="text-muted transition-colors hover:text-accent cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" strokeWidth={1.8} />
                        </button>
                      </div>
                    </div>
                    <span className="shrink-0 font-mono text-xs font-semibold tabular-nums text-accent">
                      {formatCurrency(line.unitPrice * line.quantity)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="space-y-2">
                <p className="font-mono text-[10px] tracking-[0.18em] text-muted uppercase">Barista tip</p>
                <div className="grid grid-cols-4 gap-2">
                  {TIP_OPTIONS.map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => setTipPercent(pct)}
                      className={`rounded-full border py-2 font-mono text-xs font-medium tabular-nums transition-colors cursor-pointer ${
                        tipPercent === pct
                          ? 'border-accent bg-accent font-semibold text-canvas-deep'
                          : 'border-line bg-canvas/50 text-ink hover:bg-elevated'
                      }`}
                    >
                      {pct}%
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5 rounded-2xl border border-line/80 bg-canvas/40 p-4 text-sm">
                <div className="flex justify-between text-muted">
                  <span>Subtotal</span>
                  <span className="font-mono tabular-nums">{formatCurrency(totals.subtotal)}</span>
                </div>
                {fulfillment === 'delivery' && (
                  <div className="flex justify-between text-muted">
                    <span>Bike courier</span>
                    <span className="font-mono tabular-nums">
                      {totals.deliveryFee === 0 ? 'Free' : formatCurrency(totals.deliveryFee)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-muted">
                  <span>GST (5%)</span>
                  <span className="font-mono tabular-nums">{formatCurrency(totals.tax)}</span>
                </div>
                <div className="flex justify-between text-muted">
                  <span>Barista tip ({tipPercent}%)</span>
                  <span className="font-mono tabular-nums">{formatCurrency(totals.tip)}</span>
                </div>
                <div className="mt-1 flex justify-between border-t border-line/70 pt-2 text-base font-semibold text-ink">
                  <span>Total</span>
                  <span className="font-mono tabular-nums text-accent">{formatCurrency(totals.total)}</span>
                </div>
              </div>

              <form id="checkout-form" onSubmit={handlePlaceOrder} noValidate className="space-y-3.5 border-t border-line/80 pt-4">
                <div className="space-y-1.5">
                  <label htmlFor="customer-name" className="block font-mono text-[10px] tracking-[0.16em] text-muted uppercase">
                    Full name
                  </label>
                  <input
                    id="customer-name"
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Aarav Deshpande"
                    className={FIELD}
                  />
                  {errors.name && <p className="text-xs text-accent">{errors.name}</p>}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="customer-phone" className="block font-mono text-[10px] tracking-[0.16em] text-muted uppercase">
                    Mobile number
                  </label>
                  <input
                    id="customer-phone"
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+91 98200 12345"
                    className={FIELD}
                  />
                  {errors.phone && <p className="text-xs text-accent">{errors.phone}</p>}
                </div>

                {fulfillment === 'pickup' ? (
                  <div className="space-y-1.5">
                    <label htmlFor="pickup-window" className="block font-mono text-[10px] tracking-[0.16em] text-muted uppercase">
                      Pickup window
                    </label>
                    <select
                      id="pickup-window"
                      value={form.pickupWindow}
                      onChange={(e) => setForm({ ...form, pickupWindow: e.target.value })}
                      className={FIELD}
                    >
                      <option value="In 10–15 minutes">In 10–15 minutes</option>
                      <option value="In 30 minutes">In 30 minutes</option>
                      <option value="In 1 hour">In 1 hour</option>
                    </select>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <label htmlFor="delivery-address" className="block font-mono text-[10px] tracking-[0.16em] text-muted uppercase">
                      Delivery address
                    </label>
                    <input
                      id="delivery-address"
                      type="text"
                      value={form.address}
                      onChange={(e) => setForm({ ...form, address: e.target.value })}
                      placeholder="Flat 402, Rustomjee Urbania, Majiwada, Thane West 400601"
                      className={FIELD}
                    />
                    {errors.address && <p className="text-xs text-accent">{errors.address}</p>}
                  </div>
                )}

                {!user && (
                  <p className="text-xs text-muted">
                    You&apos;ll need to{' '}
                    <button
                      type="button"
                      onClick={onRequestSignIn}
                      className="font-medium text-accent underline underline-offset-4 transition-colors hover:text-accent-hover cursor-pointer"
                    >
                      sign in
                    </button>{' '}
                    to place this order.
                  </p>
                )}

                {submitError && (
                  <p role="alert" className="rounded-xl border border-accent/40 bg-elevated px-3.5 py-2.5 text-xs text-accent">
                    {submitError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="shadow-glow mt-1 inline-flex w-full items-center justify-center gap-2 rounded-full bg-accent px-4 py-3.5 text-sm font-semibold text-canvas-deep tabular-nums transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-70 cursor-pointer"
                >
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>Place order — {formatCurrency(totals.total)}</span>
                </button>
              </form>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
