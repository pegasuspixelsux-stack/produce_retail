'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { KeyRound, Search } from 'lucide-react';
import InstallButton from '@/src/components/InstallButton';
import SearchModal from '@/src/components/SearchModal';
import CartButton from '@/src/components/CartButton';
import WholesaleAccess from '@/src/components/WholesaleAccess';
import SiteNavLinks from '@/src/components/SiteNavLinks';
import MobileNavMenu from '@/src/components/MobileNavMenu';
import { OPEN_CLIENT_LOGIN } from '@/src/components/SignInNotice';
import { useClient } from '@/src/context/ClientContext';
import { useBusiness } from '@/src/context/BusinessContext';
import { useCategories } from '@/src/hooks/useCategories';
import { brandOf } from '@/src/lib/siteMeta';

/** The storefront's dark green (brand green from Ajustes mixed with black); also set behind the page in globals.css. */
export const STORE_BG = 'bg-[color-mix(in_srgb,var(--brand-bg,#2E7D32)_65%,black)]';

const STRIPE = 'Entregas diarias en Maldonado y Punta del Este';
const ICON_BTN = 'w-10 h-10 shrink-0 flex items-center justify-center text-white drop-shadow hover:opacity-80 active:scale-90 transition';

/**
 * The storefront header, the same on every public page (it owns the wholesale login dialog).
 * Phones: a fixed bar with the burger on the left, "Acceso Mayorista" in the centre, install and search on the right;
 * see-through at the top of the page, dark green glass once scrolled. Desktop: business name, links, access and cart.
 *
 * `phoneOverlay`: the page starts with its own full-bleed top (hero / photo), so no space is kept under the phone bar.
 * `desktopOverlay`: on desktop the header sits over the page's hero instead of above it (homepage).
 */
export default function SiteHeader({
  phoneOverlay = false,
  desktopOverlay = false,
  categories,
  initialQuery = '',
}: {
  phoneOverlay?: boolean;
  desktopOverlay?: boolean;
  /** Categories for the search dialog; defaults to all of the shop's categories. */
  categories?: { id: string; label: string }[];
  initialQuery?: string;
}) {
  const business = useBusiness();
  const { client, level } = useClient();
  const { categories: allCategories } = useCategories();
  const searchCategories = useMemo(
    () => categories ?? allCategories.map((c) => ({ id: c.id, label: c.name })),
    [categories, allCategories],
  );

  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const closeSearch = useCallback(() => setSearchOpen(false), []);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      {/* --- PHONES --- */}
      <header
        data-store-ui
        className={`md:hidden fixed inset-x-0 top-0 z-50 backdrop-blur-md transition-[background-color] duration-300 ${
          scrolled ? 'bg-[color-mix(in_srgb,var(--brand-bg,#2E7D32)_55%,rgb(0_0_0/0.85))]' : 'bg-transparent'
        }`}
      >
        <div className="keep-colors bg-black text-white text-center text-[11px] font-medium tracking-wide py-1.5 px-4 leading-snug pt-[calc(0.375rem+env(safe-area-inset-top))]">
          <span>{STRIPE}</span>
        </div>
        <div className="h-14 px-3 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
          <div className="justify-self-start">
            <MobileNavMenu bare align="left" />
          </div>
          <div className="min-w-0 flex justify-center">
            {client && level ? (
              <WholesaleAccess noModal />
            ) : (
              <button
                type="button"
                onClick={() => window.dispatchEvent(new CustomEvent(OPEN_CLIENT_LOGIN))}
                data-invert
                className="inline-flex items-center gap-1.5 rounded-full bg-white text-[#2E7D32] px-4 h-9 text-sm font-semibold whitespace-nowrap shadow-sm active:scale-95 transition"
              >
                <KeyRound className="w-4 h-4" />
                Acceso Mayorista
              </button>
            )}
          </div>
          <div className="justify-self-end flex items-center gap-1">
            <InstallButton className={ICON_BTN} />
            <button type="button" onClick={() => setSearchOpen(true)} aria-label="Búsqueda avanzada" title="Búsqueda avanzada" className={ICON_BTN}>
              <Search className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>
      {/* Keeps the page's content clear of the fixed phone bar (stripe + 56px row). */}
      {!phoneOverlay && <div aria-hidden="true" className="md:hidden h-[calc(5.25rem+env(safe-area-inset-top))]" />}

      <SearchModal open={searchOpen} onClose={closeSearch} categories={searchCategories} initialQuery={initialQuery} />

      {/* --- DESKTOP --- */}
      <header
        data-store-ui
        className={`hidden md:block z-50 text-white [&_nav]:!text-white [&_nav_a:hover]:!text-white/80 ${
          desktopOverlay ? 'absolute inset-x-0 top-0' : `sticky top-0 ${STORE_BG}`
        }`}
      >
        <div className="keep-colors bg-black text-white text-center text-[11px] sm:text-xs font-medium tracking-wide py-1.5 px-4 sm:px-6 leading-snug">
          <span>{STRIPE}</span>
        </div>
        <div className="max-w-[1440px] mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="min-w-0 truncate max-w-md font-semibold text-xl sm:text-2xl tracking-tight text-white">
            {brandOf(business)}
          </Link>
          <SiteNavLinks />
          <div className="flex items-center gap-1">
            <WholesaleAccess />
            <CartButton />
            <MobileNavMenu />
          </div>
        </div>
      </header>
    </>
  );
}
