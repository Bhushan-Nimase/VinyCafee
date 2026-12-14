import { API_ORIGIN, apiFetch } from './client';
import { toMenuItem } from './mapProduct';

/** The whole menu, already in display order (category, then the order items were added). */
export async function fetchMenu(signal) {
  const products = await apiFetch('/storefront/menu', { signal });
  return products.map((product) => toMenuItem(product, API_ORIGIN));
}
