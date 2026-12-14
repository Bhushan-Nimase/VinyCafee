import test from 'node:test';
import assert from 'node:assert/strict';
import { toMenuItem } from './mapProduct.js';
import { toUiOrder } from './mapOrder.js';

const apiProduct = (overrides = {}) => ({
  id: 4,
  name: 'Forest Cortado',
  description: 'Double ristretto.',
  price: 240,
  imageUrl: '',
  categoryId: 1,
  categoryName: 'Espresso',
  originNote: 'House Blend',
  tag: 'Signature',
  dairyFreeDefault: false,
  options: {
    sizes: [{ label: 'Classic (4.5oz)', delta: 0 }],
    milks: [{ label: 'Oat Milk', delta: 0 }],
    temps: ['Hot', 'Iced'],
    extras: [{ label: 'Extra Espresso Shot', delta: 90 }],
  },
  ...overrides,
});

test('toMenuItem maps an API product and attaches the bundled photo by name', () => {
  const item = toMenuItem(apiProduct());
  assert.equal(item.id, 4);
  assert.equal(item.category, 'Espresso');
  assert.equal(item.price, 240);
  assert.match(item.image, /drink_cortado_ceramic/);
  assert.equal(item.svgKind, undefined);
  assert.deepEqual(item.temps, ['Hot', 'Iced']);
});

test('toMenuItem uses the bundled illustration for items without a photo', () => {
  const item = toMenuItem(apiProduct({ name: 'Kyoto Slow-Drip Bottle' }));
  assert.equal(item.image, undefined);
  assert.equal(item.svgKind, 'coldbrew');
});

test('a photo uploaded through the admin panel wins over the bundled one', () => {
  const item = toMenuItem(apiProduct({ imageUrl: '/images/abc.jpg' }), 'https://api.example.com');
  assert.equal(item.image, 'https://api.example.com/images/abc.jpg');
  assert.equal(item.svgKind, undefined);
});

test('products created in the admin panel work without options or extra details', () => {
  const item = toMenuItem({
    id: 90, name: 'Daily Special', description: null, price: 3, imageUrl: null, categoryId: 2, categoryName: 'Specials',
  });
  assert.deepEqual(item.sizes, []);
  assert.deepEqual(item.extras, []);
  assert.equal(item.milks, undefined);
  assert.equal(item.temps, undefined);
  assert.equal(item.originNote, '');
  assert.equal(item.description, '');
});

test('toUiOrder maps pickup and delivery orders', () => {
  const base = {
    id: 12,
    orderDate: '2026-12-09T10:15:00',
    status: 'Pending',
    customerName: 'Account Name',
    contactName: 'Aarav Deshpande',
    phone: '9820012345',
    subtotal: 480, deliveryFee: 0, tax: 24, tip: 72, total: 576,
    items: [{ productId: 4, productName: 'Forest Cortado', quantity: 2, price: 240, options: 'Classic (4.5oz) · Hot', selection: { size: 'Classic (4.5oz)' } }],
  };
  const pickup = toUiOrder({ ...base, fulfillment: 'pickup', pickupWindow: 'In 30 minutes', address: null });
  assert.equal(pickup.id, 'VV-0012');
  assert.equal(pickup.customerName, 'Aarav Deshpande');
  assert.equal(pickup.pickupWindow, 'In 30 minutes');
  assert.equal(pickup.address, 'Velvet Vinyl counter · Shop 7, Rustomjee Urbania, Majiwada');
  assert.equal(pickup.lines[0].summary, 'Classic (4.5oz) · Hot');
  assert.equal(pickup.lines[0].itemId, 4);
  assert.equal(pickup.total, 576);

  const delivery = toUiOrder({ ...base, fulfillment: 'delivery', pickupWindow: null, address: 'Flat 402, Rustomjee Urbania, Majiwada, Thane West 400601' });
  assert.equal(delivery.fulfillment, 'delivery');
  assert.equal(delivery.pickupWindow, 'Bike courier (25–35 mins)');
  assert.equal(delivery.address, 'Flat 402, Rustomjee Urbania, Majiwada, Thane West 400601');
});

test('toUiOrder copes with orders placed before checkout details existed', () => {
  const order = toUiOrder({
    id: 3, orderDate: '2026-12-01T08:00:00', status: 'Completed', customerName: 'Old Customer', total: 600,
    items: [{ productId: 1, productName: 'Latte', quantity: 1, price: 300 }],
  });
  assert.equal(order.customerName, 'Old Customer');
  assert.equal(order.fulfillment, 'pickup');
  assert.equal(order.lines[0].summary, '');
  assert.equal(order.lines[0].selection, null);
});
