import Hero from '../sections/Hero.tsx';
import { BestSellers, Brands, Categories, CtaBand, Featured, HowToOrder, Inspiration, Promo, Reviews, WhyElite } from '../sections/HomeSections.tsx';
import { site } from '../data/catalog.tsx';
import { staticMeta } from '../lib/meta.ts';
import { baseUrl, useSeo } from '../lib/useSeo.ts';

export default function Home() {
  useSeo(staticMeta(site, baseUrl())['/']);
  return <><Hero /><Promo /><Categories /><Featured /><BestSellers /><HowToOrder /><Inspiration /><WhyElite /><Brands /><Reviews /><CtaBand /></>;
}
