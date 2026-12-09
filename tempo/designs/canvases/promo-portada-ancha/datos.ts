import type { PromoView } from "../../../../src/lib/promos";
import logo from "../../../../src/assets/LOGO SERFLOW.png";
import mtq2 from "../../../../src/assets/images/miTierraQuerida/miTierraQuerida2.webp";
import mtq5 from "../../../../src/assets/images/miTierraQuerida/miTierraQuerida5.webp";
import basket1 from "../../../../src/assets/images/basket/basket1.webp";
import moda1 from "../../../../src/assets/images/moda/moda1.webp";
// Recortes de la misma foto (src/assets/miTierraQuerida.jpg, 3:2), como los haría el admin: la portada 4:5 de siempre y
// la portada ancha 2:1 con el guacamayo en la mitad derecha.
import portada from "./fotos/portada-4x5.jpg";
import ancha from "./fotos/ancha-2x1.jpg";

export const LOGO: string = logo;
export const FOTO_ANCHA: string = ancha;

const base: PromoView = {
  slug: "mi-tierra-querida-2x1",
  title: "Mi Tierra Querida: 2x1 en gorras",
  description: "Llévate dos gorras bordadas de la colección y paga una. Escríbenos y te mostramos los modelos que hay.",
  endsAt: "2026-12-31T23:59:59-05:00",
  dias: null,
  cover: { src: portada, alt: "Mi Tierra Querida: 2x1 en gorras", r: 0.8 },
  photos: [
    { src: mtq2, alt: "Mi Tierra Querida: 2x1 en gorras, foto 2", r: 0.75 },
    { src: mtq5, alt: "Mi Tierra Querida: 2x1 en gorras, foto 3", r: 0.75 },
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
