import type { Product } from '../types.ts';
import { effectivePrice, formatPrice } from './format.ts';

export const waLink = (number: string, message: string) =>
  `https://wa.me/${number.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`;

export const clampQty = (n: number) => (Number.isFinite(n) ? Math.min(999, Math.max(1, Math.floor(n))) : 1);

const priceText = (p: Product, price: number) => `${formatPrice(price)}${p.demo ? ' (sample price)' : ''}`;

export const generalMessage = 'Hello Elite Colour World,\n\nI need help finding the right product for my project.\n\nThank you.';

export function productMessage(p: Product, qty: number, url?: string): string {
  const price = effectivePrice(p);
  const lines = [
    `Product: ${p.name}`,
    p.sku && `Product Code: ${p.sku}`,
    `Quantity: ${clampQty(qty)}`,
    price != null ? `Price: ${priceText(p, price)}` : 'Price: Please quote',
  ].filter(Boolean);
  if (url) lines.push('', `Product Link: ${url}`);
  return ['Hello Elite Colour World,', '', 'I would like to inquire about ordering the following product:', '', ...lines, '',
    'Please confirm availability and delivery details.', '', 'Thank you.'].join('\n');
}

export function inquiryMessage(items: { product: Product; qty: number }[], origin: string, name = '', note = ''): string {
  const blocks = items.map(({ product: p, qty }, i) => {
    const price = effectivePrice(p);
    return [`${i + 1}. ${p.name}`, p.sku && `   Code: ${p.sku}`, `   Quantity: ${clampQty(qty)}`,
      `   Price: ${price != null ? `${priceText(p, price)} each` : 'Please quote'}`, `   ${origin}/products/${p.slug}`]
      .filter(Boolean).join('\n');
  });
  const extra = [name.trim() && `Name: ${name.trim()}`, note.trim() && `Note: ${note.trim()}`].filter(Boolean);
  return ['Hello Elite Colour World,', '', 'I would like to inquire about ordering these products:', '', blocks.join('\n\n'), '',
    ...(extra.length ? [...extra, ''] : []), 'Please confirm prices, availability and delivery details.', '', 'Thank you.'].join('\n');
}
