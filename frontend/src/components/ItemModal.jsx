import { useEffect, useState } from 'react';
import { Minus, Plus, X } from 'lucide-react';
import { motion } from 'motion/react';
import {
  calculateUnitPrice,
  defaultSelection,
  formatCurrency,
} from '../utils/cart';
import { ProductMedia } from './menu/ProductMedia';

export function ItemModal({ item, onClose, onAdd }) {
  const [selection, setSelection] = useState(null);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (item) {
      setSelection(defaultSelection(item));
      setQuantity(1);
    }
  }, [item]);

  useEffect(() => {
    if (!item) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [item, onClose]);

  if (!item || !selection) return null;

  const unitPrice = calculateUnitPrice(item, selection);
  const lineTotal = unitPrice * quantity;

  const toggleExtra = (label) => {
    setSelection((prev) =>
      prev
        ? {
            ...prev,
            extras: prev.extras.includes(label)
              ? prev.extras.filter((x) => x !== label)
              : [...prev.extras, label],
          }
        : prev,
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-canvas-deep/80 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="item-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 18, scale: 0.97 }}
        transition={{ type: 'spring', stiffness: 320, damping: 30 }}
        className="relative grid max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-[1.75rem] border border-ink/10 bg-surface shadow-[0_50px_120px_-40px_rgba(0,0,0,0.95)] md:grid-cols-12"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close customization modal"
          className="absolute top-4 right-4 z-20 grid h-9 w-9 place-items-center rounded-full border border-ink/15 bg-canvas-deep/70 text-ink backdrop-blur-md transition-colors hover:bg-elevated cursor-pointer"
        >
          <X className="h-4 w-4" strokeWidth={2} />
        </button>

        <div className="relative border-b border-line/80 bg-canvas-deep/50 p-5 sm:p-6 md:col-span-5 md:border-r md:border-b-0">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(80%_60%_at_30%_0%,rgba(255, 93, 126,0.14),transparent_70%)]"
          />
          <div className="relative">
            <p className="mb-3 font-mono text-[9px] tracking-[0.24em] text-accent uppercase">
              Customize your pour
            </p>
            <ProductMedia
              item={item}
              showTag={false}
              priority
              className="rounded-2xl border border-ink/10"
            />
            <div className="mt-5 space-y-2">
              <p className="font-mono text-[9px] tracking-[0.2em] text-muted uppercase">
                {item.originNote ? `${item.category} · ${item.originNote}` : item.category}
              </p>
              <h2 id="item-modal-title" className="font-display text-3xl leading-tight font-semibold text-ink">
                {item.name}
              </h2>
              <p className="text-sm leading-relaxed text-muted">{item.description}</p>
              <p className="pt-2 font-display text-2xl font-medium text-ink">
                {formatCurrency(item.price)}
                <span className="ml-2 font-mono text-[10px] tracking-wider text-muted uppercase">base</span>
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-6 p-5 sm:p-6 md:col-span-7">
          <div className="space-y-5">
            {item.sizes.length > 0 && (
              <fieldset className="space-y-2">
                <legend className="font-mono text-[10px] tracking-[0.2em] text-muted uppercase">Size</legend>
                <div className="grid grid-cols-2 gap-2">
                  {item.sizes.map((opt) => {
                    const active = selection.size === opt.label;
                    return (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={() => setSelection({ ...selection, size: opt.label })}
                        className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-sm transition-all duration-200 cursor-pointer ${
                          active
                            ? 'border-accent bg-accent font-semibold text-canvas-deep'
                            : 'border-line bg-canvas/60 text-ink hover:border-accent/40 hover:bg-elevated'
                        }`}
                      >
                        <span className="truncate">{opt.label}</span>
                        {opt.delta > 0 && (
                          <span className="text-xs tabular-nums opacity-80">
                            +{formatCurrency(opt.delta)}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            )}

            {item.temps && item.temps.length > 0 && (
              <fieldset className="space-y-2">
                <legend className="font-mono text-[10px] tracking-[0.2em] text-muted uppercase">
                  Temperature
                </legend>
                <div className="grid grid-cols-2 gap-2">
                  {item.temps.map((t) => {
                    const active = selection.temp === t;
                    return (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setSelection({ ...selection, temp: t })}
                        className={`rounded-xl border px-3.5 py-2.5 text-sm transition-all duration-200 cursor-pointer ${
                          active
                            ? 'border-accent bg-accent font-semibold text-canvas-deep'
                            : 'border-line bg-canvas/60 text-ink hover:border-accent/40 hover:bg-elevated'
                        }`}
                      >
                        {t}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            )}

            {item.milks && item.milks.length > 0 && (
              <fieldset className="space-y-2">
                <legend className="font-mono text-[10px] tracking-[0.2em] text-muted uppercase">Milk</legend>
                <div className="grid grid-cols-2 gap-2">
                  {item.milks.map((m) => {
                    const active = selection.milk === m.label;
                    return (
                      <button
                        key={m.label}
                        type="button"
                        onClick={() => setSelection({ ...selection, milk: m.label })}
                        className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-sm transition-all duration-200 cursor-pointer ${
                          active
                            ? 'border-accent bg-accent font-semibold text-canvas-deep'
                            : 'border-line bg-canvas/60 text-ink hover:border-accent/40 hover:bg-elevated'
                        }`}
                      >
                        <span className="truncate">{m.label}</span>
                        {m.delta > 0 && (
                          <span className="text-xs tabular-nums opacity-80">
                            +{formatCurrency(m.delta)}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            )}

            {item.extras.length > 0 && (
              <fieldset className="space-y-2">
                <legend className="font-mono text-[10px] tracking-[0.2em] text-muted uppercase">
                  Additions &amp; prep
                </legend>
                <div className="space-y-2">
                  {item.extras.map((extra) => {
                    const checked = selection.extras.includes(extra.label);
                    return (
                      <label
                        key={extra.label}
                        className={`flex cursor-pointer items-center justify-between rounded-xl border px-3.5 py-2.5 text-sm transition-colors duration-200 ${
                          checked
                            ? 'border-accent/60 bg-elevated'
                            : 'border-line bg-canvas/50 hover:bg-elevated/70'
                        }`}
                      >
                        <span className="flex items-center gap-2.5 text-ink">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleExtra(extra.label)}
                            className="h-4 w-4 accent-accent"
                          />
                          <span>{extra.label}</span>
                        </span>
                        <span className="text-xs tabular-nums text-muted">
                          {extra.delta > 0 ? `+${formatCurrency(extra.delta)}` : 'Free'}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            )}

            <div className="space-y-1.5">
              <label
                htmlFor="barista-note"
                className="block font-mono text-[10px] tracking-[0.2em] text-muted uppercase"
              >
                Barista note
              </label>
              <input
                id="barista-note"
                type="text"
                maxLength={80}
                value={selection.note}
                onChange={(e) => setSelection({ ...selection, note: e.target.value })}
                placeholder="Light ice, extra dry foam, allergies…"
                className="h-11 w-full rounded-xl border border-line bg-canvas/60 px-3.5 text-sm text-ink placeholder:text-muted/70 focus:border-accent/70 focus:outline-none"
              />
            </div>
          </div>

          <div className="sticky bottom-0 z-10 -mx-5 flex flex-wrap items-center gap-3 border-t border-line/80 bg-surface/95 px-5 pt-4 pb-1 backdrop-blur-md sm:-mx-6 sm:px-6">
            <div className="inline-flex h-12 items-center rounded-full border border-line bg-canvas/70">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="grid h-full w-10 place-items-center rounded-full text-ink transition-colors hover:bg-elevated cursor-pointer"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-8 text-center text-sm font-semibold tabular-nums">{quantity}</span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQuantity((q) => q + 1)}
                className="grid h-full w-10 place-items-center rounded-full text-ink transition-colors hover:bg-elevated cursor-pointer"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <motion.button
              type="button"
              whileTap={{ scale: 0.985 }}
              onClick={() => {
                onAdd(item, selection, quantity);
                onClose();
              }}
              className="shadow-glow flex-1 rounded-full bg-accent px-5 py-3.5 text-sm font-semibold text-canvas-deep tabular-nums transition-colors hover:bg-accent-hover cursor-pointer"
            >
              Add to bag — {formatCurrency(lineTotal)}
            </motion.button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
