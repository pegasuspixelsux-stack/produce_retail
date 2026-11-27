'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Heart, House, LayoutGrid, LogOut, ShoppingCart, UserRound } from 'lucide-react';
import { useCart } from '@/src/context/CartContext';
import { useClient } from '@/src/context/ClientContext';
import { OPEN_CLIENT_LOGIN } from '@/src/components/SignInNotice';

/**
 * Bottom navigation for phones: Inicio, Catálogo, Favoritos, Carrito and Cuenta, on every page (the CSS in globals.css
 * shows it below 768px only: `.app-bottom-nav`). It also covers the installed app (home-screen icon), which has no
 * browser toolbar. A floating rounded bar of icons; the current page is shown by a highlighted icon, with no filled background.
 * On the storefront pages, which are green on phones, the bar is dark glass with white icons.
 */
export default function BottomNav() {
  const pathname = usePathname();
  const { count, setOpen } = useCart();
  const { client, level, signOutClient } = useClient();
  const [accountOpen, setAccountOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);

  // Close the account menu on a tap outside the bar, and when the page changes.
  useEffect(() => {
    if (!accountOpen) return;
    const close = (e: PointerEvent) => {
      if (!navRef.current?.contains(e.target as Node)) setAccountOpen(false);
    };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, [accountOpen]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- close the menu when navigating to another page
    setAccountOpen(false);
  }, [pathname]);

  // The Open Graph flyer is a single full screen shared on WhatsApp: no app navigation on top of it.
  if (pathname.startsWith('/opengraph') || pathname.startsWith('/distribuidores')) return null;

  const onGreen = pathname === '/' || pathname.startsWith('/productos') || pathname.startsWith('/favoritos');
  const signedIn = Boolean(client && level);

  const tab = (active: boolean) =>
    `relative flex flex-1 items-center justify-center min-h-11 rounded-full transition-colors duration-200 active:scale-90 ${
      onGreen
        ? active ? 'text-white' : 'text-white/70 hover:text-white'
        : active ? 'text-[#2E7D32]' : 'text-[#6E6E73] hover:text-[#1D1D1F]'
    }`;
  const icon = (active: boolean) => `w-6 h-6 transition-transform duration-200 ${active ? 'scale-110 [stroke-width:2.4]' : ''}`;

  const home = pathname === '/';
  const catalog = pathname.startsWith('/productos');
  const favorites = pathname.startsWith('/favoritos');

  return (
    <nav
      ref={navRef}
      data-store-ui={onGreen ? true : undefined}
      aria-label="Navegación de la app"
      className={`app-bottom-nav fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 gap-1 rounded-full border backdrop-blur-3xl backdrop-saturate-150 p-1.5 shadow-xl shadow-black/15 ${
        onGreen ? 'border-white/15 bg-black/30' : 'border-[#000000]/10 bg-white/55'
      }`}
    >
      <Link href="/" aria-label="Inicio" title="Inicio" className={tab(home)} aria-current={home ? 'page' : undefined}>
        <House className={icon(home)} aria-hidden="true" />
      </Link>
      <Link href="/productos" aria-label="Catálogo" title="Catálogo" className={tab(catalog)} aria-current={catalog ? 'page' : undefined}>
        <LayoutGrid className={icon(catalog)} aria-hidden="true" />
      </Link>
      <Link href="/favoritos" aria-label="Favoritos" title="Favoritos" className={tab(favorites)} aria-current={favorites ? 'page' : undefined}>
        <Heart className={icon(favorites)} aria-hidden="true" />
      </Link>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`Abrir carrito, ${count} ${count === 1 ? 'producto' : 'productos'}`}
        title="Carrito"
        className={tab(false)}
      >
        <span className="relative">
          <ShoppingCart className={icon(false)} aria-hidden="true" />
          {count > 0 && (
            <span
              data-invert={onGreen ? true : undefined}
              className={`absolute -top-2 -right-2.5 min-w-4 h-4 px-1 rounded-full text-[10px] font-semibold flex items-center justify-center ${
                onGreen ? 'bg-white text-[#2E7D32]' : 'bg-[#2E7D32] text-white'
              }`}
            >
              {count}
            </span>
          )}
        </span>
      </button>
      {/* Cuenta: logged out it opens the wholesale login; logged in it shows the business and "Cerrar sesión". */}
      <button
        type="button"
        onClick={() => (signedIn ? setAccountOpen((o) => !o) : window.dispatchEvent(new Event(OPEN_CLIENT_LOGIN)))}
        aria-label={signedIn ? `Cuenta: ${client?.businessName}` : 'Ingresar (Acceso mayoristas)'}
        aria-expanded={signedIn ? accountOpen : undefined}
        title={signedIn ? 'Cuenta' : 'Ingresar'}
        className={tab(accountOpen)}
      >
        <span className="relative">
          <UserRound className={icon(accountOpen)} aria-hidden="true" />
          {signedIn && (
            <span
              aria-hidden="true"
              data-invert={onGreen ? true : undefined}
              className={`absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full ring-2 ${
                onGreen ? 'bg-white ring-black/30' : 'bg-[#2E7D32] ring-white'
              }`}
            />
          )}
        </span>
      </button>

      {signedIn && accountOpen && (
        <div className="absolute right-0 bottom-full mb-2 w-60 rounded-2xl bg-white text-[#1D1D1F] border border-[#000000]/5 shadow-lg p-2">
          <div className="px-3 py-2">
            <p className="text-sm font-semibold truncate">{client?.businessName}</p>
            {level?.name && <p className="text-xs text-[#515154] truncate">Lista: {level.name}</p>}
          </div>
          <hr className="my-1 mx-3 border-0 border-t border-[#000000]/10" />
          <button
            type="button"
            onClick={() => {
              signOutClient();
              setAccountOpen(false);
            }}
            className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium hover:bg-[#F5F5F7]"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            Cerrar sesión
          </button>
        </div>
      )}
    </nav>
  );
}
