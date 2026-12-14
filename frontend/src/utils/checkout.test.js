import test from 'node:test';
import assert from 'node:assert/strict';
import { MENU_ITEMS } from '../data/menu.js';
import {
  addOrMergeCartItem,
  calculateTotals,
  defaultSelection,
  formatOrderId,
  normalizeSelection,
} from './cart.js';

const cortado = MENU_ITEMS.find((i) => i.id === 'forest-cortado');
const line = (unitPrice, quantity = 1) => ({ unitPrice, quantity });

test('formatOrderId pads the order number', () => {
  assert.equal(formatOrderId(7), 'VV-0007');
  assert.equal(formatOrderId(12345), 'VV-12345');
});

test('calculateTotals rounds GST half-up on exact cents (matches the server)', () => {
  // ₹1.00 * 5% = 5 paise exactly
  assert.equal(calculateTotals([line(1)], 'pickup', 0).tax, 0.05);
  // ₹10.00 * 5% = 50 paise
  assert.equal(calculateTotals([line(10)], 'pickup', 0).tax, 0.5);
  // ₹4.75 * 5% = 23.75 paise -> 24 paise
  assert.equal(calculateTotals([line(4.75)], 'pickup', 0).tax, 0.24);
});

test('calculateTotals rounds tips half-up and adds everything up to the cent', () => {
  // ₹300 * 15% = ₹45
  const t = calculateTotals([line(300)], 'pickup', 15);
  assert.equal(t.tip, 45);
  assert.equal(t.tax, 15); // 5% of ₹300
  assert.equal(t.total, 360); // 300 + 15 + 45
});

test('calculateTotals charges delivery under ₹999 only', () => {
  assert.equal(calculateTotals([line(998)], 'delivery', 0).deliveryFee, 49);
  assert.equal(calculateTotals([line(999)], 'delivery', 0).deliveryFee, 0);
  assert.equal(calculateTotals([line(500)], 'pickup', 0).deliveryFee, 0);
  assert.equal(calculateTotals([], 'delivery', 0).deliveryFee, 0);
});

test('cart lines remember the selection so orders can be sent and reordered', () => {
  const sel = { ...defaultSelection(cortado), temp: 'Iced', extras: ['Extra Espresso Shot'], note: '  oat please ' };
  const cart = addOrMergeCartItem([], cortado, sel, 2);
  assert.deepEqual(cart[0].selection, {
    size: 'Classic (4.5oz)',
    milk: 'Oat Milk',
    temp: 'Iced',
    extras: ['Extra Espresso Shot'],
    note: 'oat please',
  });
});

test('normalizeSelection repairs choices that are no longer on the menu', () => {
  const saved = {
    size: 'Gigantic (99oz)',
    milk: 'Soy Milk',
    temp: 'Lukewarm',
    extras: ['Extra Espresso Shot', 'Gold Leaf'],
    note: 'extra hot',
  };
  const fixed = normalizeSelection(cortado, saved);
  assert.equal(fixed.size, 'Classic (4.5oz)');
  assert.equal(fixed.milk, 'Oat Milk');
  assert.equal(fixed.temp, 'Hot');
  assert.deepEqual(fixed.extras, ['Extra Espresso Shot']);
  assert.equal(fixed.note, 'extra hot');
  assert.deepEqual(normalizeSelection(cortado, null), defaultSelection(cortado));
});
