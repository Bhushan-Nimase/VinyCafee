import { apiFetch } from './client';

/* ---------- orders ---------- */

export function fetchAllOrders(status = '') {
  const query = status ? `?status=${encodeURIComponent(status)}` : '';
  return apiFetch(`/orders${query}`);
}

export function updateOrderStatus(orderId, status) {
  return apiFetch(`/orders/${orderId}/status`, {
    method: 'PATCH',
    body: { status },
  });
}

/* ---------- menu items ---------- */

export function fetchProducts() {
  return apiFetch('/products');
}

/** formData: Name, Description, Price, CategoryId, and an optional Image file. */
export function saveProduct(id, formData) {
  return apiFetch(id ? `/products/${id}` : '/products', {
    method: id ? 'PUT' : 'POST',
    body: formData,
  });
}

export function deleteProduct(id) {
  return apiFetch(`/products/${id}`, { method: 'DELETE' });
}

/** Adds the storefront's starter menu, skipping items that already exist. */
export function addStarterMenu() {
  return apiFetch('/storefront/seed-menu', { method: 'POST' });
}

/* ---------- categories ---------- */

export function fetchCategories() {
  return apiFetch('/categories');
}

export function addCategory(name) {
  return apiFetch('/categories', { method: 'POST', body: { name } });
}

export function renameCategory(id, name) {
  return apiFetch(`/categories/${id}`, { method: 'PUT', body: { name } });
}

export function deleteCategory(id) {
  return apiFetch(`/categories/${id}`, { method: 'DELETE' });
}
