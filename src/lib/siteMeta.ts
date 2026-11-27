/** Shared site texts (used by the layout metadata and the Open Graph page). */
/** Brand shown when no business name is set in Ajustes. */
export const SITE_TITLE = 'Catálogo Mayorista';
/** The business name from Ajustes, or the neutral default. */
export const brandOf = (b: { businessName?: string } | null | undefined) => b?.businessName?.trim() || SITE_TITLE;
export const SITE_DESCRIPTION =
  'Distribuidor hortifrutícola para la gastronomía de Punta del Este: frutas, verduras y hojas verdes frescas para restaurantes, hoteles y comercios. Catálogo mayorista y entregas diarias.';

/** Link preview (WhatsApp, Facebook, X) for the whole site: the /distribuidores graphic. */
export const SHARE_TITLE = 'Recibí y gestioná los pedidos de tus clientes sin caos.';
export const SHARE_DESCRIPTION =
  'Tus clientes ven sus precios, repiten pedidos en segundos y vos recibís todo ordenado, sin errores por teléfono ni mensajes perdidos.';
/**
 * A 2400 x 1260 px (1200 x 630 at 2x) screenshot of the /distribuidores canvas. WhatsApp caches previews hard:
 * a changed image needs a new file name (opengraph-v8.jpg ...).
 */
export const SHARE_IMAGE = '/opengraph-v7.jpg';
export const SHARE_IMAGE_WIDTH = 2400;
export const SHARE_IMAGE_HEIGHT = 1260;
export const SHARE_IMAGE_ALT = 'Sistema de pedidos B2B: el catálogo de un cliente con sus precios y su pedido';
