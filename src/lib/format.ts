import type { Availability, Product } from '../types.ts';

export const formatPrice = (n: number) => `Rs. ${n.toLocaleString('en-US')}`;
export const hasOffer = (p: Product) => p.price != null && p.offerPrice != null && p.offerPrice < p.price;
export const effectivePrice = (p: Product): number | null => (hasOffer(p) ? p.offerPrice : p.price);

export const availabilityLabel: Record<Availability, string> = {
  'in-stock': 'In stock', 'low-stock': 'Limited stock', 'out-of-stock': 'Out of stock', 'on-request': 'Check availability',
};

/** Badges appear only when the product data qualifies for them. */
export function badges(p: Product): string[] {
  const out: string[] = [];
  if (hasOffer(p)) out.push('Special offer');
  if (p.bestSeller) out.push('Best seller');
  else if (p.tags.includes('popular')) out.push('Popular');
  if (p.newArrival) out.push('New arrival');
  return out;
}
