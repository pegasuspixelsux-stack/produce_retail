import type { Metadata } from 'next';
import { Minus, Plus, RotateCcw, Send } from 'lucide-react';

/** Production domain shown in the mock browser bar (and printed on the share image). */
const DOMAIN = 'produce-retail.vercel.app';

const TITLE = 'Recibí y gestioná los pedidos de tus clientes sin caos.';
const DESCRIPTION =
  'Tus clientes ven sus precios, repiten pedidos en segundos y vos recibís todo ordenado, sin errores por teléfono ni mensajes perdidos.';

/**
 * The share image is a 2x screenshot of this page's 1200 x 630 canvas (2400 x 1260 px, under WhatsApp's 600 KB limit).
 * WhatsApp caches previews hard: when the graphic changes, save it under a new file name (og-distribuidores-v2.jpg ...).
 */
const SHARE_IMAGE = '/og-distribuidores.jpg';

export const metadata: Metadata = {
  title: 'Sistema de pedidos B2B para distribuidoras',
  description: DESCRIPTION,
  alternates: { canonical: '/distribuidores' },
  openGraph: {
    type: 'website',
    url: '/distribuidores',
    title: TITLE,
    description: DESCRIPTION,
    images: [{ url: SHARE_IMAGE, width: 2400, height: 1260, alt: 'Sistema de pedidos B2B: el catálogo de un cliente con sus precios y su pedido', type: 'image/jpeg' }],
  },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION, images: [SHARE_IMAGE] },
};

const LIME = '#C6F432';

/** The sample order in the mock catalog (this shop's products; prices are the client's price, with the list price crossed out). */
const ROWS = [
  { name: 'Frutillas', unit: 'Caja 1 kg', price: 49, was: 55, qty: 3, img: 'https://images.unsplash.com/photo-1464965911861-746a04b4bca6?q=80&w=200&auto=format&fit=crop' },
  { name: 'Manzana Red', unit: 'Bolsón 5 kg', price: 100, was: 115, qty: 2, img: 'https://images.unsplash.com/photo-1567306226416-28f0efdc88ce?q=80&w=200&auto=format&fit=crop' },
  { name: 'Durazno', unit: 'Bolsón 2 kg', price: 90, was: 105, qty: 4, img: 'https://images.unsplash.com/photo-1629828874514-c1e5103f2150?q=80&w=200&auto=format&fit=crop' },
  { name: 'Tomate americano', unit: 'Bolsón 2 kg', price: 110, was: 125, qty: 1, img: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?q=80&w=200&auto=format&fit=crop' },
];
const money = (n: number) => `$ ${n.toLocaleString('es-UY')}`;
const TOTAL = ROWS.reduce((s, r) => s + r.price * r.qty, 0);

/**
 * /distribuidores: a promotional graphic for distributors (shared on WhatsApp), and the page that previews it.
 * One 1200 x 630 canvas (the Open Graph size); everything inside is sized in cqw (1cqw = 1% of its width),
 * so on a phone the same graphic simply scales down.
 */
export default function DistributorsPage() {
  return (
    <main className="min-h-[100svh] bg-[#07170C] flex items-center justify-center font-sans antialiased">
      <div
        data-og-canvas
        className="relative w-full max-w-[1200px] aspect-[1200/630] [container-type:inline-size] overflow-hidden text-white"
        style={{ background: 'radial-gradient(ellipse at 70% 55%, #1F5A2C 0%, #133A1C 45%, #0B2412 100%)' }}
      >
        <div className="absolute inset-0 grid grid-cols-[minmax(0,1fr)_38cqw] items-center gap-[4cqw] px-[5.3cqw]">
          {/* Left: eyebrow, heading, support text, access button */}
          <div>
            <p
              className="inline-block rounded-full px-[2cqw] py-[0.8cqw] text-[1.05cqw] font-bold uppercase tracking-[0.2em] text-[#0B2412]"
              style={{ background: LIME }}
            >
              Sistema de pedidos B2B para distribuidoras
            </p>
            <h1 className="mt-[2.6cqw] text-[5.4cqw] font-extrabold leading-[0.98] tracking-[-0.035em]">
              Recibí y gestioná
              <br />
              los pedidos de tus
              <br />
              clientes <span style={{ color: LIME }}>sin caos.</span>
            </h1>
            <p className="mt-[2.6cqw] max-w-[46cqw] text-[1.75cqw] leading-[1.45] text-white/80">{DESCRIPTION}</p>
            <div className="mt-[3.2cqw] flex items-center gap-[1.6cqw]">
              <span className="rounded-full border border-white/25 bg-white/10 px-[2cqw] py-[1cqw] text-[1.45cqw] font-semibold">
                Acceso directo para tus clientes
              </span>
              <span className="text-[1.35cqw] font-medium text-white/60">Pegasus Pixels</span>
            </div>
          </div>

          {/* Right: the client's catalog in a browser window on the production domain */}
          <div className="rounded-[2.2cqw] bg-white text-[#1D1D1F] shadow-[0_3cqw_6cqw_rgba(0,0,0,0.45)] overflow-hidden">
            <div className="h-[4.3cqw] px-[1.8cqw] bg-[#F2F2F4] border-b border-black/5 flex items-center justify-between">
              <div className="flex gap-[0.6cqw]">
                <span className="w-[1cqw] h-[1cqw] rounded-full bg-[#FF5F57]" />
                <span className="w-[1cqw] h-[1cqw] rounded-full bg-[#FEBC2E]" />
                <span className="w-[1cqw] h-[1cqw] rounded-full bg-[#28C840]" />
              </div>
              <span className="text-[1.15cqw] text-[#515154]">{DOMAIN}</span>
            </div>
            <div className="px-[2.2cqw] py-[1.8cqw]">
              <p className="text-[1.15cqw] text-[#515154]">Hola, Restaurante La Huerta</p>
              <div className="mt-[0.3cqw] flex items-center justify-between">
                <p className="text-[2.1cqw] font-bold tracking-tight">Tu catálogo</p>
                <span className="rounded-full bg-[#E3F4E1] px-[1.2cqw] py-[0.5cqw] text-[1cqw] font-semibold text-[#1E6B2A]">
                  Precio cliente · Gastronomía
                </span>
              </div>
              <ul className="mt-[1cqw] divide-y divide-black/5">
                {ROWS.map((r) => (
                  <li key={r.name} className="h-[5.2cqw] flex items-center gap-[1.3cqw]">
                    {/* eslint-disable-next-line @next/next/no-img-element -- static sample photo in a fixed-size graphic */}
                    <img src={r.img} alt="" className="w-[4.2cqw] h-[4.2cqw] rounded-[0.8cqw] object-cover" />
                    <div className="flex-1 min-w-0">
                      <p className="text-[1.45cqw] font-semibold leading-tight truncate">{r.name}</p>
                      <p className="text-[1.05cqw] text-[#86868B]">{r.unit}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[1.45cqw] font-bold leading-tight">{money(r.price)}</p>
                      <p className="text-[1cqw] text-[#86868B] line-through">{money(r.was)}</p>
                    </div>
                    <div className="flex items-center gap-[0.9cqw] rounded-full bg-[#F5F5F7] p-[0.35cqw]">
                      <span className="w-[2.6cqw] h-[2.6cqw] rounded-full bg-white border border-black/10 flex items-center justify-center">
                        <Minus className="w-[1.1cqw] h-[1.1cqw]" />
                      </span>
                      <span className="w-[1.4cqw] text-center text-[1.35cqw] font-semibold">{r.qty}</span>
                      <span className="w-[2.6cqw] h-[2.6cqw] rounded-full bg-[#2E7D32] text-white flex items-center justify-center">
                        <Plus className="w-[1.1cqw] h-[1.1cqw]" />
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
              <div className="mt-[1.2cqw] rounded-[1.6cqw] bg-[#F4F4F6] p-[1.6cqw]">
                <div className="flex items-end justify-between">
                  <p className="text-[1.2cqw] text-[#515154]">Total del pedido · entrega mañana 7:00</p>
                  <p className="text-[2.4cqw] font-bold leading-none tracking-tight">{money(TOTAL)}</p>
                </div>
                <div className="mt-[1.2cqw] grid grid-cols-2 gap-[1cqw]">
                  <span className="h-[4cqw] rounded-full bg-white border border-black/10 flex items-center justify-center gap-[0.6cqw] whitespace-nowrap text-[1.2cqw] font-semibold">
                    <RotateCcw className="w-[1.3cqw] h-[1.3cqw]" /> Repetir último pedido
                  </span>
                  <span className="h-[4cqw] rounded-full bg-[#2E7D32] text-white flex items-center justify-center gap-[0.6cqw] whitespace-nowrap text-[1.2cqw] font-semibold">
                    <Send className="w-[1.3cqw] h-[1.3cqw]" /> Enviar pedido
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
