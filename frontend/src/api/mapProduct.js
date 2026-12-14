import { MENU_ITEMS } from '../data/menu.js';

const slug = (value) =>
  String(value ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

// Photos and illustrations that ship with the storefront, found by product name.
const MEDIA = new Map(MENU_ITEMS.map((item) => [slug(item.name), { image: item.image, svgKind: item.svgKind }]));

export function resolveImageUrl(url, origin = '') {
  if (!url) return undefined;
  return /^https?:\/\//i.test(url) ? url : `${origin}${url}`;
}

/** Turns an API product into the item shape the storefront components expect. */
export function toMenuItem(product, origin = '') {
  const media = MEDIA.get(slug(product.name));
  const options = product.options ?? {};
  // A photo uploaded through the admin panel wins over the bundled one.
  const image = resolveImageUrl(product.imageUrl, origin) ?? media?.image;

  return {
    id: product.id,
    name: product.name,
    category: product.categoryName ?? '',
    price: Number(product.price),
    originNote: product.originNote ?? '',
    description: product.description ?? '',
    tag: product.tag || undefined,
    dairyFreeDefault: Boolean(product.dairyFreeDefault),
    image,
    svgKind: image ? undefined : media?.svgKind,
    sizes: options.sizes ?? [],
    milks: options.milks?.length ? options.milks : undefined,
    temps: options.temps?.length ? options.temps : undefined,
    extras: options.extras ?? [],
  };
}
