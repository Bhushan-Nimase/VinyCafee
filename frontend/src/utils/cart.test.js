import test from 'node:test';
import assert from 'node:assert/strict';
import { MENU_ITEMS } from '../data/menu.js';
import {
  addOrMergeCartItem,
  calculateTotals,
  calculateUnitPrice,
  defaultSelection,
  filterMenu,
  updateCartQuantity,
  validateCheckout,
} from './cart.js';

const cortado = MENU_ITEMS.find((i) => i.id === 'forest-cortado');
const croissant = MENU_ITEMS.find((i) => i.id === 'bronte-pistachio-croissant');

test('calculateUnitPrice sums base, size, milk, and extras accurately', () => {
  const sel = {
    size: 'Double (8oz)',
    milk: 'Macadamia Milk',
    temp: 'Iced',
    extras: ['Extra Espresso Shot', 'Raw Wildflower Honey'],
    note: '',
  };
  assert.equal(calculateUnitPrice(cortado, sel), 500);
});

test('addOrMergeCartItem merges identical selections and separates distinct ones', () => {
  const selA = defaultSelection(cortado);
  const selB = { ...selA, temp: 'Iced' };
  let cart = addOrMergeCartItem([], cortado, selA, 1);
  cart = addOrMergeCartItem(cart, cortado, selA, 2);
  cart = addOrMergeCartItem(cart, cortado, selB, 1);
  assert.equal(cart.length, 2);
  assert.equal(cart[0].quantity, 3);
  assert.equal(cart[1].quantity, 1);
});

test('updateCartQuantity increments, decrements, and removes zero-qty lines', () => {
  const sel = defaultSelection(croissant);
  let cart = addOrMergeCartItem([], croissant, sel, 1);
  cart = updateCartQuantity(cart, cart[0].key, 1);
  assert.equal(cart[0].quantity, 2);
  cart = updateCartQuantity(cart, cart[0].key, -2);
  assert.equal(cart.length, 0);
});

test('calculateTotals applies delivery fee under ₹999 and waives it at ₹999+', () => {
  const sel = defaultSelection(cortado);
  const smallCart = addOrMergeCartItem([], cortado, sel, 2);
  const smallTotals = calculateTotals(smallCart, 'delivery', 10);
  assert.equal(smallTotals.deliveryFee, 49);
  assert.equal(smallTotals.freeDeliveryRemaining, 519);

  const largeCart = addOrMergeCartItem([], cortado, sel, 6);
  const largeTotals = calculateTotals(largeCart, 'delivery', 10);
  assert.equal(largeTotals.deliveryFee, 0);
  assert.equal(largeTotals.freeDeliveryRemaining, 0);
});

test('validateCheckout enforces required fields without silent bypass', () => {
  const bad = validateCheckout({ name: '', phone: '123', pickupWindow: 'ASAP', address: '' }, 'delivery');
  assert.ok(bad.name);
  assert.ok(bad.phone);
  assert.ok(bad.address);

  const ok = validateCheckout(
    { name: 'Aarav Deshpande', phone: '9820012345', pickupWindow: 'ASAP', address: '' },
    'pickup',
  );
  assert.deepEqual(ok, {});

  const countryCode = validateCheckout(
    { name: 'Aarav Deshpande', phone: '+91 98200 12345', pickupWindow: 'ASAP', address: '' },
    'pickup',
  );
  assert.deepEqual(countryCode, {});
});

test('filterMenu filters by category, search query, and dairy-free availability', () => {
  const matcha = filterMenu(MENU_ITEMS, 'Matcha & Tea', '', false);
  assert.equal(matcha.length, 2);
  const cardamom = filterMenu(MENU_ITEMS, 'All', 'cardamom', false);
  assert.equal(cardamom.length, 1);
  assert.equal(cardamom[0].id, 'nordic-cardamom-knot');
  const dairyFreePastries = filterMenu(MENU_ITEMS, 'Pastries', '', true);
  assert.equal(dairyFreePastries.length, 0);
});
