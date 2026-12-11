export type Availability = 'in-stock' | 'low-stock' | 'out-of-stock' | 'on-request';

export interface Product {
  id: string; slug: string; name: string; brand: string;
  /** category slug */
  category: string; subcategory: string; sku: string | null; description: string; images: string[];
  price: number | null; offerPrice: number | null; availability: Availability;
  specifications: { label: string; value: string }[]; features: string[];
  featured: boolean; bestSeller: boolean; newArrival: boolean; popularity: number; addedAt: string;
  tags: string[];
  /** true = sample data, not real inventory */
  demo: boolean;
  /** false = hidden from the website */
  published?: boolean;
}
export interface Category { slug: string; name: string; image: string; summary: string; keywords: string[] }
export interface Brand {
  slug: string; name: string;
  /** official logo file supplied by the brand or distributor */
  logo?: string;
  /** true only when the collaboration is confirmed */
  partner?: boolean; hidden?: boolean;
}
export interface Review { id: string; author: string; rating: number; text: string; date: string }
export interface Site {
  /** false = business landing page: no products, search or inquiry list */
  ecommerce: boolean;
  name: string; tagline: string; description: string; siteUrl: string;
  whatsapp: string; phone: string; phoneDisplay: string; email: string;
  address: { street: string; city: string; country: string; countryCode: string };
  mapsUrl: string; whatsappChannel: string; facebook: string; instagram: string;
  hours: { days: string; time: string }[]; announcements: string[];
  heroLines: string[]; heroText: string; heroImages: string[];
  stats: { value: string; label: string }[];
  google: { reviewUrl: string; rating: number | null; count: number | null };
  promotion: { enabled: boolean; title: string; text: string; cta: string; message: string };
}
