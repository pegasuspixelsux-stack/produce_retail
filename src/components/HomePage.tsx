'use client';

import { useState, useMemo, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import type { HomeProperty } from '@/src/lib/homeData';
import { typeLabels } from '@/src/utils/format';
import SiteFooter from '@/src/components/SiteFooter';
import InfoSections from '@/src/components/InfoSections';
import SimilarItems from '@/src/components/SimilarItems';
import InstallButton from '@/src/components/InstallButton';
import SearchModal from '@/src/components/SearchModal';
import { toBestSellers } from '@/src/utils/bestSellers';
import CartButton from '@/src/components/CartButton';
import WholesaleAccess from '@/src/components/WholesaleAccess';
import CatalogPage from '@/src/components/CatalogPage';
import SiteNavLinks from '@/src/components/SiteNavLinks';
import MobileNavMenu from '@/src/components/MobileNavMenu';
import { OPEN_CLIENT_LOGIN } from '@/src/components/SignInNotice';
import { useClient } from '@/src/context/ClientContext';
import { applyBoxFirst, applyLevel } from '@/src/utils/pricing';
import {
  ImageIcon,
  KeyRound,
  Search,
} from 'lucide-react';
import { useBusiness } from '@/src/context/BusinessContext';
import { brandOf } from '@/src/lib/siteMeta';





/** Hero heading / subheading styles: on phones both are capped at max-w-sm. */
const HERO_HEADING_CLASS =
  'mt-4 max-md:mt-0 max-w-6xl max-md:text-center max-md:w-full max-md:max-w-sm max-md:text-[clamp(18px,calc((100vw-40px)/10.5),36px)] max-md:leading-[1.1] sm:text-4xl lg:text-5xl xl:text-6xl font-semibold tracking-tight leading-[1.1]';
const HERO_TEXT_CLASS =
  'mt-4 max-md:mt-1.5 md:mt-3 max-w-2xl max-md:w-full max-md:max-w-sm max-md:text-center text-[17px] max-md:text-[15px] max-md:leading-[1.35] max-md:tracking-[-0.022em] md:text-base text-white/95 font-normal leading-relaxed';

export default function HomePage({
  initialProperties = [],
}: {
  /** Active products loaded on the server from the database. */
  initialProperties?: HomeProperty[];
}) {
  const [baseProperties] = useState<HomeProperty[]>(initialProperties);
  // A customer who logged in with Acceso mayoristas sees their price level; everyone else sees list prices.
  const { client, level } = useClient();
  const business = useBusiness();
  const router = useRouter();
  // Phone top nav: transparent over the hero, blurred and tinted once the page scrolls.
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const closeSearch = useCallback(() => setSearchOpen(false), []);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  const allowLoose = client?.allowLoose ?? false;
  const properties = useMemo(() => applyBoxFirst(applyLevel(baseProperties, level), level, allowLoose), [baseProperties, level, allowLoose]);
  const [query, setQuery] = useState('');
  // Pills: one per category that has items, in the order they first appear.
  const categories = Array.from(
    new Map(
      properties
        .filter((p) => p.type)
        .map((p) => [p.type as string, p.typeLabel ?? typeLabels[p.type as string] ?? (p.type as string)]),
    ),
    ([id, label]) => ({ id, label }),
  );

  // "Más vendidos": the items marked destacado in the dashboard (or the first ones).
  const bestSellers = useMemo(() => toBestSellers(properties), [properties]);

  return (
    <div className="min-h-screen bg-[#FBFBFD] max-md:bg-white text-[#1D1D1F] selection:bg-[#000000] selection:text-[#FFFFFF] font-sans antialiased">

      {/* --- PHONE TOP NAV: burger on the left; search and "add to home screen" on the right --- */}
      <header
        className={`md:hidden fixed inset-x-0 top-0 z-50 backdrop-blur-md transition-[background-color] duration-300 ${
          scrolled ? 'bg-[color-mix(in_srgb,var(--brand-bg,#2E7D32)_72%,transparent)]' : 'bg-transparent'
        }`}
      >
        <div className="bg-[#2E7D32] text-white text-center text-[11px] font-medium tracking-wide py-1.5 px-4 leading-snug pt-[calc(0.375rem+env(safe-area-inset-top))]">
          <span>Entregas diarias en Maldonado y Punta del Este</span>
        </div>
        {/* Burger on the left, wholesale access in the centre, install and search on the right.
            Over the white page the icons are dark green; once scrolled the green header bar returns them to white. */}
        <div className={`h-14 px-3 grid grid-cols-[1fr_auto_1fr] items-center gap-2 ${scrolled ? '' : '[&_button:not([data-nav-cta])]:!text-[#14532D] [&_button:not([data-nav-cta])]:!drop-shadow-none'}`}>
          <div className="justify-self-start">
            <MobileNavMenu bare align="left" />
          </div>
          <div className="min-w-0 flex justify-center">
            {client && level ? (
              <WholesaleAccess noModal />
            ) : (
              <button
                type="button"
                data-nav-cta
                onClick={() => window.dispatchEvent(new CustomEvent(OPEN_CLIENT_LOGIN))}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#2E7D32] text-white px-4 h-9 text-sm font-semibold whitespace-nowrap shadow-sm active:scale-95 transition"
              >
                <KeyRound className="w-4 h-4" />
                Acceso Mayorista
              </button>
            )}
          </div>
          <div className="justify-self-end flex items-center gap-1">
            <InstallButton className="w-10 h-10 shrink-0 flex items-center justify-center text-white drop-shadow hover:opacity-80 active:scale-90 transition" />
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Búsqueda avanzada"
              title="Búsqueda avanzada"
              className="w-10 h-10 shrink-0 flex items-center justify-center text-white drop-shadow hover:opacity-80 active:scale-90 transition"
            >
              <Search className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <SearchModal open={searchOpen} onClose={closeSearch} categories={categories} initialQuery={query} />

      <div className="relative max-w-[1440px] mx-auto px-0 md:max-w-none md:px-0 pt-0">
      {/* --- NAVIGATION --- */}
      <header className="hidden md:block absolute inset-x-0 top-0 z-50 text-white [&_nav]:!text-white [&_nav_a:hover]:!text-white/80">
        <div className="bg-[#2E7D32] text-white text-center text-[11px] sm:text-xs font-medium tracking-wide py-1.5 px-4 sm:px-6 leading-snug">
          <span>Entregas diarias en Maldonado y Punta del Este</span>
        </div>
        <div className="max-w-[1440px] mx-auto px-6 h-16 flex items-center justify-between">
          <span className="min-w-0 truncate max-w-md font-semibold text-xl sm:text-2xl tracking-tight text-white">{brandOf(business)}</span>
          <SiteNavLinks />
          <div className="flex items-center gap-1">
          <WholesaleAccess />
          <CartButton />
          <MobileNavMenu />
          </div>
        </div>
      </header>
        <section data-home-hero className="relative w-full max-md:mx-3 max-md:mt-[calc(5.25rem+0.75rem+env(safe-area-inset-top))] max-md:w-auto max-md:aspect-square max-md:overflow-visible max-md:mb-3 max-md:flex max-md:flex-col max-md:justify-center max-md:rounded-3xl max-md:shadow-md max-md:shadow-black/15 overflow-hidden md:rounded-none border-0 border-[var(--brand-bg,#2E7D32)] bg-[var(--brand-bg,#2E7D32)] text-white md:flex md:items-center md:h-[80svh] md:min-h-[480px] md:pt-12 md:pb-24">
          {/* Wider screens: background photo with a dark radial overlay behind the text. Phones: flat brand green, no photo. */}
          {business.heroImage && (
            <>
              <div aria-hidden="true" className="absolute inset-0 bg-cover bg-[position:50%_75%] hidden md:block" style={{ backgroundImage: `url(${JSON.stringify(business.heroImage)})` }} />
            </>
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-transparent md:bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.65)_0%,rgba(0,0,0,0.4)_40%,transparent_75%)]"
          />
            <div className="relative w-full max-md:flex-1 px-5 md:px-[max(2.5rem,calc((100%-1440px)/2+4rem))] max-md:py-5 pt-[clamp(16px,4svh,32px)] pb-[max(clamp(16px,4svh,32px),env(safe-area-inset-bottom))] flex flex-col items-center text-center md:pt-9 md:pb-9 md:landscape:max-xl:pt-7 md:landscape:max-xl:pb-7 md:portrait:pt-7 md:portrait:pb-7">
            {business.heroEyebrow && (
              <span className="max-md:hidden block w-fit max-md:mt-0 md:inline-block rounded-full border border-white/30 bg-white/10 px-4 py-1.5 text-[11px] sm:text-xs font-semibold tracking-[0.18em] uppercase">
                {business.heroEyebrow}
              </span>
            )}
            {/* Phones: the logo from Ajustes (or a placeholder until one is set) instead of the text. */}
            <div className="md:hidden flex-1 self-stretch flex items-center justify-center">
              {business.logo ? (
                // eslint-disable-next-line @next/next/no-img-element -- logo URL comes from Ajustes (ImageKit), any size
                <img src={business.logo} alt={brandOf(business)} className="w-full h-full object-contain" />
              ) : (
                <div aria-hidden="true" className="w-full h-full rounded-2xl border-2 border-dashed border-white/50 bg-white/10 flex flex-col items-center justify-center gap-2 text-white/80">
                  <ImageIcon className="w-12 h-12" />
                  <span className="text-xs font-semibold tracking-[0.18em] uppercase">Logo</span>
                </div>
              )}
            </div>
            {/* The heading stays in the page for screen readers and search engines on phones, just not drawn. */}
            {business.heroHeading && (
              <h1 className={`${HERO_HEADING_CLASS} whitespace-pre-line max-md:sr-only`}>{business.heroHeading}</h1>
            )}
            {business.heroText && (
              <p className={`${HERO_TEXT_CLASS} whitespace-pre-line max-md:hidden`}>{business.heroText}</p>
            )}
          </div>
        </section>
      </div>

      {/* --- Catalog grid (same as /productos), right under the hero --- */}
      <CatalogPage
        items={baseProperties}
        embedded
        gridTitle="Nuestros Productos"
        afterGrid={<SimilarItems title="Más vendidos" items={bestSellers} embedded />}
        leading={(
        <form
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              const q = query.trim();
              router.push(q ? `/productos?q=${encodeURIComponent(q)}` : '/productos');
            }}
            className="w-full mb-0 bg-white rounded-2xl shadow-lg border border-[#000000]/5 p-3 flex flex-col gap-3"
          >
            <div className="flex items-center gap-2 pl-3">
              <Search className="hidden md:block w-5 h-5 text-[#515154] shrink-0" />
              <input
                id="home-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscá por nombre, categoría o precio…"
                aria-label="Buscar productos por nombre, categoría o precio"
                className="min-w-0 flex-1 bg-transparent px-2 md:px-4 py-3 text-base md:text-sm text-[#1D1D1F] placeholder:text-[#86868B] outline-none"
              />
              <button
                type="submit"
                aria-label="Buscar"
                className="shrink-0 bg-[#2E7D32] text-white text-xs font-medium w-11 h-11 md:w-auto md:h-auto md:px-6 md:py-3 rounded-full hover:bg-[#2E7D32]/85 transition-all flex items-center justify-center"
              >
                <Search className="w-4 h-4 md:hidden" />
                <span className="hidden md:inline">Buscar</span>
              </button>
            </div>
          </form>
        )}
      />

      {/* --- BODY: search, category pills and the "Más vendidos" slider. The full catalog (12 per page) lives at /productos --- */}

      <InfoSections onGreen={false} />

      <SiteFooter onGreen={false} />

    </div>
  );
}
