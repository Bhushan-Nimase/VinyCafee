export const ORDER_STATUSES = ['Pending', 'Preparing', 'Ready', 'Completed', 'Cancelled'];

export const NEXT_STATUS = {
  Pending: 'Preparing',
  Preparing: 'Ready',
  Ready: 'Completed',
};

export const STATUS_CLASSES = {
  Pending: 'border-accent/40 text-accent',
  Preparing: 'border-ink/30 text-ink',
  Ready: 'border-accent bg-accent text-canvas font-semibold',
  Completed: 'border-line text-muted',
  Cancelled: 'border-line text-muted line-through',
};

/** API dates without a timezone are UTC (DateTime.UtcNow on the server). */
export function parseApiDate(value) {
  if (!value) return null;
  const hasZone = /(Z|[+-]\d{2}:?\d{2})$/i.test(value);
  const date = new Date(hasZone ? value : `${value}Z`);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDateTime(value) {
  const date = parseApiDate(value);
  if (!date) return '—';
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function isToday(value) {
  const date = parseApiDate(value);
  return Boolean(date) && date.toDateString() === new Date().toDateString();
}

export function itemCount(order) {
  return (order.items ?? []).reduce((sum, item) => sum + item.quantity, 0);
}
