import { apiFetch } from './client';
import { toUiOrder } from './mapOrder';

/** payload: { items, fulfillment, contactName, phone, pickupWindow, address, tipPercent } */
export async function placeOrder(payload) {
  return toUiOrder(await apiFetch('/storefront/orders', { method: 'POST', body: payload }));
}

export async function fetchMyOrders(signal) {
  const orders = await apiFetch('/storefront/orders/my', { signal });
  return orders.map(toUiOrder);
}

export async function cancelOrder(orderId) {
  return apiFetch(`/orders/${orderId}/cancel`, { method: 'POST' });
}
