import { Header } from "../../../../src/components/ui/Header";
import { Footer } from "../../../../src/components/ui/Footer";
import { PromoDetailPage } from "../../../../src/components/promos/PromoDetailPage";
import type { PromoView } from "../../../../src/lib/promos";
import { CON_ANCHA, LOGO, OTRAS, SIN_ANCHA } from "./datos";

/*
 * /promos/<slug>/ con la cabecera y el pie reales. La página es la de producción (PromoDetailPage); aquí solo van los
 * datos de ejemplo. alto = la pantalla (con scroll); sin alto, la página de largo completo.
 */
function PromoPagina({ promo, ancho, alto }: { promo: PromoView; ancho: number; alto?: number }) {
  return (
    <div className="overflow-y-auto bg-primary font-body text-ink [scrollbar-width:none]" style={{ width: ancho, height: alto }}>
      <Header logoSrc={LOGO} current="/promos" />
      <PromoDetailPage promo={promo} otras={OTRAS} />
      <Footer logoSrc={LOGO} />
    </div>
  );
}

// Con portada ancha: a sangre en cada ancho de computador.
export const ConAncha768 = () => <PromoPagina promo={CON_ANCHA} ancho={768} />;
export const ConAncha1024 =() => <PromoPagina promo={CON_ANCHA} ancho={1024} />;
export const ConAncha1440 = () => <PromoPagina promo={CON_ANCHA} ancho={1440} />;
export const ConAncha1920 = () => <PromoPagina promo={CON_ANCHA} ancho={1920} />;
// Sin portada ancha: como hoy (entera a la derecha sobre su copia borrosa).
export const SinAncha1024 = () => <PromoPagina promo={SIN_ANCHA} ancho={1024} />;
export const SinAncha1440 = () => <PromoPagina promo={SIN_ANCHA} ancho={1440} />;
// Celular: la misma promo con portada ancha sigue mostrando la 4:5 (la ancha no se descarga).
export const Celular390 = () => <PromoPagina promo={CON_ANCHA} ancho={390} alto={844} />;
