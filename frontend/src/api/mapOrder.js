import { STORE } from '../data/store.js';
import { formatOrderId } from '../utils/cart.js';

export const STORE_ADDRESS = `${STORE.name} counter · ${STORE.addressLine1}`;
export const COURIER_WINDOW = 'Bike courier (25–35 mins)';

// The API sends UTC times without a "Z"; add it so the browser converts to local time.
const toDate = (value) => new Date(/(Z|[+-]\d\d:?\d\d)$/i.test(value) ? value : `${value}Z`);

/** Turns an API order into the shape the order screens use. */
export function toUiOrder(order) {
  const delivery = order.fulfillment === 'delivery';
  const placed = order.orderDate ? toDate(order.orderDate) : null;

  return {
    id: formatOrderId(order.id),
    orderId: order.id,
    status: order.status,
    createdAt: placed ? placed.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '',
    createdOn: placed ? placed.toLocaleDateString([], { month: 'short', day: 'numeric' }) : '',
    fulfillment: delivery ? 'delivery' : 'pickup',
    customerName: order.contactName || order.customerName,
    phone: order.phone ?? '',
    pickupWindow: delivery ? COURIER_WINDOW : order.pickupWindow || 'In 10–15 minutes',
    address: delivery ? (order.address ?? '') : STORE_ADDRESS,
    lines: (order.items ?? []).map((item, index) => ({
      key: `${order.id}-${index}`,
      itemId: item.productId,
      name: item.productName,
      quantity: item.quantity,
      unitPrice: item.price,
      summary: item.options ?? '',
      selection: item.selection ?? null,
    })),
    subtotal: order.subtotal ?? 0,
    deliveryFee: order.deliveryFee ?? 0,
    tax: order.tax ?? 0,
    tip: order.tip ?? 0,
    total: order.total,
  };
}
