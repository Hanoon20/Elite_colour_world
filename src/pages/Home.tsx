import Hero from '../sections/Hero.tsx';
import { AboutBlock, BestSellers, Brands, Categories, ChannelBand, CtaBand, Featured, HowToOrder, Inspiration, Promo, Reviews, WhyElite } from '../sections/HomeSections.tsx';
import ContactBlock from '../sections/ContactBlock.tsx';
import { shopOn, site } from '../data/catalog.tsx';
import { staticMeta } from '../lib/meta.ts';
import { baseUrl, useSeo } from '../lib/useSeo.ts';

export default function Home() {
  useSeo(staticMeta(site, baseUrl())['/']);
  if (!shopOn()) return <><Hero /><Categories /><Promo link={false} /><AboutBlock /><Brands /><WhyElite /><Reviews /><ContactBlock heading /><CtaBand /><ChannelBand /></>;
  return <><Hero /><Promo /><Categories /><Featured /><BestSellers /><HowToOrder /><Inspiration /><WhyElite /><Brands /><Reviews /><CtaBand /><ChannelBand /></>;
}
