import type { PromoView } from "../../../../src/lib/promos";
import logo from "../../../../src/assets/LOGO SERFLOW.png";
import mtq2 from "../../../../src/assets/images/miTierraQuerida/miTierraQuerida2.webp";
import mtq5 from "../../../../src/assets/images/miTierraQuerida/miTierraQuerida5.webp";
import basket1 from "../../../../src/assets/images/basket/basket1.webp";
import moda1 from "../../../../src/assets/images/moda/moda1.webp";
// Recortes de la misma foto (src/assets/images/stock/gorras-estante.jpg, 3:2, la del inicio), como los haría el admin: la
// portada 4:5 de siempre y la portada ancha 2:1 con la gorra rosada a la derecha. Fondo claro a propósito: es el caso
// difícil para el contraste del texto (las fotos del cliente suelen ser de fondo claro).
import portada from "./fotos/portada-4x5.jpg";
import ancha from "./fotos/ancha-2x1.jpg";

export const LOGO: string = logo;
export const FOTO_ANCHA: string = ancha;

const base: PromoView = {
  slug: "gorras-bordadas-2x1",
  title: "2x1 en gorras bordadas",
  description: "Llévate dos gorras bordadas y paga una. Escríbenos y te mostramos los modelos que tenemos.",
  endsAt: "2026-12-31T23:59:59-05:00",
  dias: null,
  cover: { src: portada, alt: "2x1 en gorras bordadas", r: 0.8 },
  photos: [
    { src: mtq2, alt: "2x1 en gorras bordadas, foto 2", r: 0.75 },
    { src: mtq5, alt: "2x1 en gorras bordadas, foto 3", r: 0.75 },
  ],
};

/** Con portada ancha (PRI-13): desktop la usa a sangre. */
export const CON_ANCHA: PromoView = { ...base, coverAncha: { src: ancha, alt: "", r: 2 } };
/** Sin portada ancha (promo vieja, se omitió el paso o la foto no pasó la validación del build): como hoy, PRI-535. */
export const SIN_ANCHA: PromoView = base;

export const OTRAS: PromoView[] = [
  { slug: "basket-equipos", title: "Uniformes de basket para tu equipo", description: null, endsAt: null, dias: null, cover: { src: basket1, alt: "Uniformes de basket", r: 0.75 }, photos: [] },
  { slug: "gorras-logo", title: "Tu logo bordado en 12 gorras", description: null, endsAt: "2026-12-20T23:59:59-05:00", dias: "Disponible de lunes a viernes", cover: { src: moda1, alt: "Gorras con logo", r: 0.75 }, photos: [] },
];
