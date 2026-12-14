export const FREE_DELIVERY_THRESHOLD = 999;
export const DELIVERY_FEE = 49;
export const TAX_RATE = 0.05;
export const TIP_OPTIONS = [0, 10, 15, 20];

const inrWhole = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const inrPaise = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** ₹240 for whole rupees, ₹12.50 when paise are involved (GST, tips). */
export const formatCurrency = (amount) => {
  const value = Number(amount) || 0;
  return Number.isInteger(value) ? inrWhole.format(value) : inrPaise.format(value);
};

/** "VV-0012": how an order number is shown to customers. */
export const formatOrderId = (id) => `VV-${String(id).padStart(4, '0')}`;

export function defaultSelection(item) {
  return {
    size: item.sizes[0]?.label ?? 'Standard',
    milk: item.milks?.[0]?.label,
    temp: item.temps?.[0],
    extras: [],
    note: '',
  };
}

/**
 * Makes a saved selection (for example from a past order) valid for the item as it is on the menu today.
 * Anything that no longer exists falls back to the default.
 */
export function normalizeSelection(item, saved) {
  const base = defaultSelection(item);
  if (!saved) return base;
  return {
    size: item.sizes.some((s) => s.label === saved.size) ? saved.size : base.size,
    milk: item.milks?.some((m) => m.label === saved.milk) ? saved.milk : base.milk,
    temp: item.temps?.includes(saved.temp) ? saved.temp : base.temp,
    extras: (saved.extras ?? []).filter((label) => (item.extras ?? []).some((e) => e.label === label)),
    note: typeof saved.note === 'string' ? saved.note : '',
  };
}

export function calculateUnitPrice(item, sel) {
  const sizeDelta = item.sizes.find((s) => s.label === sel.size)?.delta ?? 0;
  const milkDelta = sel.milk ? (item.milks?.find((m) => m.label === sel.milk)?.delta ?? 0) : 0;
  const extrasDelta = sel.extras.reduce(
    (sum, label) => sum + ((item.extras ?? []).find((e) => e.label === label)?.delta ?? 0),
    0,
  );
  return Math.round((item.price + sizeDelta + milkDelta + extrasDelta) * 100) / 100;
}

export function buildSelectionSummary(sel) {
  const parts = [sel.size, sel.temp, sel.milk, ...sel.extras].filter(Boolean);
  if (sel.note.trim()) parts.push(`"${sel.note.trim()}"`);
  return parts.join(' · ');
}

export function selectionKey(itemId, sel) {
  const sortedExtras = [...sel.extras].sort().join(',');
  return [itemId, sel.size, sel.temp ?? '', sel.milk ?? '', sortedExtras, sel.note.trim()].join('|');
}

export function addOrMergeCartItem(cart, item, sel, qty = 1) {
  const quantity = Math.max(1, Math.floor(qty));
  const key = selectionKey(item.id, sel);
  const unitPrice = calculateUnitPrice(item, sel);
  const existing = cart.find((line) => line.key === key);
  if (existing) {
    return cart.map((line) =>
      line.key === key ? { ...line, quantity: line.quantity + quantity } : line,
    );
  }
  return [
    ...cart,
    {
      key,
      itemId: item.id,
      name: item.name,
      category: item.category,
      unitPrice,
      quantity,
      summary: buildSelectionSummary(sel),
      // What the customer picked, so the order can be sent to the API and re-ordered later.
      selection: {
        size: sel.size,
        milk: sel.milk,
        temp: sel.temp,
        extras: [...sel.extras],
        note: sel.note.trim(),
      },
      image: item.image,
    },
  ];
}

export function updateCartQuantity(cart, key, delta) {
  return cart
    .map((line) => (line.key === key ? { ...line, quantity: line.quantity + delta } : line))
    .filter((line) => line.quantity > 0);
}

const toCents = (amount) => Math.round(amount * 100);

/**
 * Whole-cent integer math, rounding half up. The server uses the same rules, so the total shown
 * here always matches the total the API confirms.
 */
export function calculateTotals(cart, fulfillment, tipPercent) {
  const subtotalCents = cart.reduce((sum, line) => sum + toCents(line.unitPrice) * line.quantity, 0);
  const thresholdCents = toCents(FREE_DELIVERY_THRESHOLD);

  const freeDeliveryRemainingCents = Math.max(0, thresholdCents - subtotalCents);
  const deliveryFeeCents =
    fulfillment === 'delivery' && subtotalCents > 0 && subtotalCents < thresholdCents
      ? toCents(DELIVERY_FEE)
      : 0;
  const taxPerMille = Math.round(TAX_RATE * 1000); // 5% GST = 50 per 1000
  const taxCents = Math.floor((subtotalCents * taxPerMille + 500) / 1000);
  const tipCents = Math.floor((subtotalCents * Math.max(0, tipPercent) + 50) / 100);
  const totalCents = subtotalCents + deliveryFeeCents + taxCents + tipCents;

  return {
    subtotal: subtotalCents / 100,
    deliveryFee: deliveryFeeCents / 100,
    freeDeliveryRemaining: freeDeliveryRemainingCents / 100,
    tax: taxCents / 100,
    tip: tipCents / 100,
    total: totalCents / 100,
  };
}

export function validateCheckout(form, fulfillment) {
  const errors = {};
  if (form.name.trim().length < 2) errors.name = 'Please enter your name.';
  const digits = form.phone.replace(/\D/g, '');
  const local = digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits;
  if (local.length !== 10) errors.phone = 'Enter a valid 10-digit Indian phone number.';
  if (fulfillment === 'delivery' && form.address.trim().length < 6) {
    errors.address = 'Enter a flat or street address for bike courier delivery.';
  }
  return errors;
}

export function filterMenu(items, category, query, dairyFreeOnly) {
  const q = query.trim().toLowerCase();
  return items.filter((item) => {
    if (category !== 'All' && item.category !== category) return false;
    if (dairyFreeOnly && !item.dairyFreeDefault && !item.milks?.some((m) => /oat|almond|macadamia/i.test(m.label))) {
      return false;
    }
    if (!q) return true;
    return (
      item.name.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      (item.originNote ?? '').toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q)
    );
  });
}
