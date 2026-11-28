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
}
export interface Category { slug: string; name: string; image: string; summary: string; keywords: string[] }
export interface Brand { slug: string; name: string }
export interface Site {
  name: string; tagline: string; description: string; siteUrl: string;
  whatsapp: string; phone: string; phoneDisplay: string; email: string;
  address: { street: string; city: string; country: string; countryCode: string };
  mapsUrl: string; facebook: string; instagram: string;
  hours: { days: string; time: string }[]; announcements: string[];
  promotion: { enabled: boolean; title: string; text: string; cta: string; message: string };
}
