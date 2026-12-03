import { PromoPopup } from "../../../../src/components/ui/PromoPopup";
import type { PromoView } from "../../../../src/lib/promos";
import { Code, PageFrame, PageTitle, Row } from "../Chrome";
import { CAP_NAVY, SHIRT_WHITE } from "./samples";

const GORRAS: PromoView = {
  slug: "2x1-gorras-bordadas",
  title: "2x1 en gorras bordadas",
  description: "Llevas dos gorras con el mismo bordado y pagas una. Aplica para bordados de hasta 10 cm.",
  endsAt: "2026-10-11T23:59:00-05:00",
  dias: null,
  cover: { src: CAP_NAVY, alt: "Gorra azul oscuro bordada (foto de ejemplo)", r: 1.333 },
  photos: [],
};
const EQUIPOS: PromoView = {
  slug: "camisetas-equipos",
  title: "10% en camisetas para equipos",
  description: null,
  endsAt: null,
  dias: null,
  cover: { src: SHIRT_WHITE, alt: "Camiseta blanca estampada (foto de ejemplo)", r: 1.333 },
  photos: [],
};

// En el sitio lo abre src/scripts/promo-popup.ts con showModal(); aquí se abre sin modal dentro de su pantalla, con el velo pintado.
const abrir = (el: HTMLDivElement | null) => el?.querySelector("dialog")?.setAttribute("open", "");

function Pantalla({ ancho, alto, promo, total }: { ancho: number; alto: number; promo: PromoView; total: number }) {
  return (
    <div className="flex flex-col gap-2">
      <div className="font-mono text-[12px] text-muted">
        {ancho} x {alto} · {total > 1 ? `${total} promos` : "una promo"}
      </div>
      <div ref={abrir} className="relative overflow-hidden bg-primary/80" style={{ width: ancho, height: alto }}>
        <PromoPopup promo={promo} total={total} />
      </div>
    </div>
  );
}

export function BoardPromoPopup() {
  return (
    <PageFrame family="cards" width={1380}>
      <PageTitle
        title="PromoPopup"
        description={
          <>
            Popup de la promo principal en la portada (PRI-571). Recibe un <Code>PromoView</Code> (la destacada si sigue vigente; si no,
            la primera, <Code>promoDelPopup</Code>) y <Code>total</Code>, las promos vigentes. Sale a 1 s, una vez por sesión, sin
            WhatsApp. Entra con fundido y escala de 0.96 a 1 en 280 ms. Las imágenes son siluetas marcadas como foto de ejemplo.
          </>
        }
      />
      <Row name="Escritorio" description="Tarjeta de 840 px: la portada entera a la izquierda (360 px) y el texto a la derecha.">
        <Pantalla ancho={1280} alto={720} promo={GORRAS} total={3} />
      </Row>
      <Row name="Celular" description='Tarjeta centrada con 16 px a cada lado, foto 4:3 arriba y los botones a todo el ancho. Con una promo no sale "Ver las N promos".'>
        <div className="flex gap-8">
          <Pantalla ancho={390} alto={844} promo={GORRAS} total={3} />
          <Pantalla ancho={390} alto={844} promo={EQUIPOS} total={1} />
        </div>
      </Row>
    </PageFrame>
  );
}
