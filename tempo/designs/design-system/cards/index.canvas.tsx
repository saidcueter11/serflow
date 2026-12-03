import { Canvas, Storyboard } from "tempo-sdk/canvas";
import { defineAsset } from "tempo-sdk/assets";
import { ServiceCard } from "../../../../src/components/ui/ServiceCard";
import { ProductCard } from "../../../../src/components/ui/ProductCard";
import { ColoresDisponibles } from "../../../../src/components/ui/ColoresDisponibles";
import { WorkCard } from "../../../../src/components/ui/WorkCard";
import { PromoCard } from "../../../../src/components/ui/PromoCard";
import { PromoAfiche } from "../../../../src/components/ui/PromoAfiche";
import { PromoGrid } from "../../../../src/components/ui/PromoGrid";
import { PromoPopup } from "../../../../src/components/ui/PromoPopup";
import { BoardIntro } from "./BoardIntro";
import { BoardServiceCard } from "./BoardServiceCard";
import { BoardProductCard } from "./BoardProductCard";
import { BoardWorkCard } from "./BoardWorkCard";
import { BoardPromoCard } from "./BoardPromoCard";
import { BoardPromoPopup } from "./BoardPromoPopup";
import { BoardDesignSystemDebt } from "./BoardDesignSystemDebt";

export default function CardsCanvas() {
  return (
    <Canvas name="Cards" backgroundColor="#232323">
      <Storyboard
        id="Intro"
        name="Intro"
        component={BoardIntro}
        layout={{ x: 0, y: 0, width: 1000, height: 1000, intrinsicSizing: "root-element" }}
      />
      <Storyboard
        id="ServiceCard"
        name="ServiceCard"
        component={BoardServiceCard}
        layout={{ x: 1050, y: 0, width: 1600, height: 2400, intrinsicSizing: "root-element" }}
      />
      <Storyboard
        id="ProductCard"
        name="ProductCard"
        component={BoardProductCard}
        layout={{ x: 2700, y: 0, width: 1500, height: 1600, intrinsicSizing: "root-element" }}
      />
      <Storyboard
        id="WorkCard"
        name="WorkCard"
        component={BoardWorkCard}
        layout={{ x: 4250, y: 0, width: 1300, height: 1600, intrinsicSizing: "root-element" }}
      />
      <Storyboard
        id="PromoCard"
        name="PromoCard, PromoAfiche y PromoGrid"
        component={BoardPromoCard}
        layout={{ x: 7050, y: 0, width: 1380, height: 2200, intrinsicSizing: "root-element" }}
      />
      <Storyboard
        id="PromoPopup"
        name="PromoPopup"
        component={BoardPromoPopup}
        layout={{ x: 8480, y: 0, width: 1380, height: 2200, intrinsicSizing: "root-element" }}
      />
      <Storyboard
        id="DesignSystemDebt"
        name="Design System Debt"
        component={BoardDesignSystemDebt}
        layout={{ x: 5600, y: 0, width: 1400, height: 2600, intrinsicSizing: "root-element" }}
      />
    </Canvas>
  );
}

// Fotos de ejemplo (siluetas SVG) como literales locales para que las variantes se resuelvan estáticamente.
const SAMPLE_SHIRT =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 300'><rect width='400' height='300' fill='%232a271c'/><g transform='translate(128 80) scale(1.2)'><path d='M30 10 L48 4 Q60 14 72 4 L90 10 L106 34 L89 43 L86 37 L86 112 L34 112 L34 37 L31 43 L14 34 Z' fill='%23F4F1E6' stroke='rgba(0,0,0,.35)' stroke-width='1.5'/></g></svg>";
const SAMPLE_CAP =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 300'><rect width='400' height='300' fill='%232a271c'/><g transform='translate(96 78) scale(1.6)'><path d='M18 66 Q18 22 62 18 Q104 22 106 66 Z' fill='%231f3a5f'/><path d='M62 66 Q104 62 126 74 Q96 84 60 76 Z' fill='%231f3a5f'/></g></svg>";
const SAMPLE_WORK =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 500'><rect width='400' height='500' fill='%232a271c'/><g transform='translate(96 178) scale(1.6)'><path d='M18 66 Q18 22 62 18 Q104 22 106 66 Z' fill='%231f3a5f'/><path d='M62 66 Q104 62 126 74 Q96 84 60 76 Z' fill='%231f3a5f'/><rect x='44' y='34' width='34' height='20' rx='3' fill='none' stroke='%23FFD700' stroke-width='1.5' stroke-dasharray='4 3'/></g></svg>";

defineAsset(ServiceCard, {
  libraries: ["Design System"],
  usageInstructions:
    "Una técnica o servicio del taller (Estampado, DTF, Bordado...) dentro de una lista de N items, sin caja (PRI-286): en el celular una fila con la foto 4:5 de 112 px y el texto al lado; desde @3xl la foto cuadrada arriba y el texto debajo (lista .pf-servicios de la portada). visual da la muestra CSS de las tres técnicas de hoy; sin visual sale una muestra neutra de tela (servicios nuevos no necesitan foto). image con una foto real del taller reemplaza la muestra. No es link ni lleva precio: para una prenda que se pide usa ProductCard, para un pedido entregado WorkCard; la acción de WhatsApp va en un Button debajo de la lista.",
  variants: {
    "Bordado": { props: { title: "Bordado", description: "Hilo con relieve. El clásico de las gorras.", visual: "bordado" } },
    "Estampado": { props: { title: "Estampado", description: "Mate, toma la textura de la tela. Ideal para camisetas.", visual: "estampado" } },
    "DTF": { props: { title: "DTF", description: "Colores vivos y con brillo. Fotos y degradados.", visual: "dtf" } },
    "Servicio nuevo (muestra neutra)": { props: { title: "Parches", description: "Bordados aparte para coser o pegar donde quieras." } },
  },
});

defineAsset(ProductCard, {
  libraries: ["Design System"],
  usageInstructions:
    "Una prenda de Disponible ahora (para el catálogo usa Masonry), sin caja (PRI-286): foto 4:5 con radio, nombre, meta opcional (sin meta, solo el nombre: 'Más de <categoría>' de la ficha, PRI-529), colores opcionales (ColoresDisponibles debajo de meta, PRI-455) y confirmedLabel opcional (texto dorado; omitir si no se sabe, nunca inventarlo). Toda la card es un link a la ficha del producto (PRI-529), hasta donde crece la foto. Es fluida: el ancho lo pone la lista (.pf-prendas: 2 x 2 en el celular, 4 en desktop). No le agregues tamaño fijo ni skeleton animado. Para una técnica usa ServiceCard; para un trabajo entregado, WorkCard.",
  variants: {
    "Camiseta confirmada": {
      props: {
        name: "Camiseta básica",
        meta: "Blanca · S a XL",
        image: { src: SAMPLE_SHIRT, alt: "Camiseta blanca lisa, vista de frente" },
        href: "/products/camisetas/camiseta-basica-blanca",
        confirmedLabel: "Confirmado hace 2 días",
      },
    },
    "Gorra sin confirmación": {
      props: {
        name: "Gorra trucker",
        meta: "Azul oscuro · talla única",
        image: { src: SAMPLE_CAP, alt: "Gorra azul oscuro de perfil" },
        href: "/products/gorras/gorra-trucker-azul",
      },
    },
    "Con colores": {
      props: {
        name: "Camiseta básica",
        meta: "Camisetas",
        image: { src: SAMPLE_SHIRT, alt: "Camiseta lisa, vista de frente" },
        href: "/catalogo/camisetas/camiseta-basica",
        colores: [
          { name: "Negro", hex: "#111111" },
          { name: "Blanco", hex: "#f4f1e6" },
          { name: "Azul rey", hex: "#1d3fa8" },
        ],
      },
    },
    "Solo nombre (Más de la ficha)": {
      props: {
        name: "Gorra plana turquesa con avispón",
        image: { src: SAMPLE_CAP, alt: "" },
        href: "/catalogo/basketball/gorra-plana-turquesa-avispon/",
      },
    },
  },
});

defineAsset(ColoresDisponibles, {
  libraries: ["Design System"],
  usageInstructions:
    "Colores en que viene un producto (PRI-455), como información: un círculo con la muestra y el nombre siempre visible al lado (nunca solo el color), en una lista con aria-label \"Colores disponibles\" que se parte en líneas. Va dentro de ProductCard (prop colores) y en PhotoModal (photo-modal.ts arma la misma lista con CLASES_COLORES), en la variante compacta. variante=\"pildoras\" (píldoras de 36 px con borde) es solo para la ficha de producto (PRI-529). Sin colores no pinta nada. No es un selector: para elegir un color usa Colores (personalizador); para tallas o técnicas, Chip.",
  variants: {
    "Tres colores": {
      props: {
        colores: [
          { name: "Negro", hex: "#111111" },
          { name: "Blanco", hex: "#f4f1e6" },
          { name: "Azul rey", hex: "#1d3fa8" },
        ],
      },
    },
    "Píldoras (ficha)": {
      props: {
        variante: "pildoras",
        colores: [
          { name: "Negra", hex: "#1d1c1a" },
          { name: "Blanca", hex: "#f2f0ea" },
          { name: "Amarillo pollo", hex: "#d0c98b" },
          { name: "Amarilla", hex: "#fdea01" },
        ],
      },
    },
  },
});

defineAsset(WorkCard, {
  libraries: ["Design System"],
  usageInstructions:
    "Un trabajo terminado por el taller: foto real 4:5, título del pedido y technique opcional (StatusPill muted). Es un figure, no un link. Va en grid de 2 columnas (móvil) a 4 (desktop); si no hay fotos, la sección Trabajos hechos completa no se renderiza (nada de Próximamente). No nombres clientes reales sin permiso y no uses fotos de stock: si el taller no lo hizo, no va aquí. Para prendas a la venta usa ProductCard.",
  variants: {
    "Gorras bordadas": {
      props: {
        image: { src: SAMPLE_WORK, alt: "Gorra azul con escudo bordado" },
        title: "Gorras bordadas para un equipo de fútbol",
        technique: "Bordado",
      },
    },
    "Sin técnica": {
      props: {
        image: { src: SAMPLE_WORK, alt: "Gorra azul con escudo bordado" },
        title: "Gorras para un equipo de fútbol",
      },
    },
  },
});

const SAMPLE_PROMO = {
  slug: "2x1-gorras-bordadas",
  title: "2x1 en gorras bordadas",
  description: "Llevas dos gorras con el mismo bordado y pagas una. Aplica para bordados de hasta 10 cm.",
  endsAt: "2026-10-11T23:59:00-05:00",
  dias: null,
  cover: { src: SAMPLE_CAP, alt: "Gorra azul oscuro bordada (foto de ejemplo)" },
  photos: [{ src: SAMPLE_SHIRT, alt: "Camiseta blanca (foto de ejemplo)" }],
};
const SAMPLE_PROMO_2 = {
  slug: "camisetas-equipos",
  title: "10% en camisetas para equipos de fútbol",
  description: null,
  endsAt: null,
  dias: null,
  cover: { src: SAMPLE_SHIRT, alt: "Camiseta blanca lisa (foto de ejemplo)" },
  photos: [],
};
// PRI-538: los días de la promo se muestran, no la ocultan.
const SAMPLE_PROMO_DIAS = { ...SAMPLE_PROMO, dias: "Disponible martes, miércoles y jueves" };

defineAsset(PromoCard, {
  libraries: ["Design System"],
  usageInstructions:
    "Una promo vigente como link a su detalle (/promos/<slug>): \"Otras promos\" del detalle y la 404 con promos. Tarjeta horizontal con caja (PRI-286): foto a todo el alto a la izquierda (112 px; 200 y la descripción desde 30rem de tarjeta), vigencia en oro, título, sus días si aplica solo algunos (StatusPill accent, PRI-538) y Ver promo con forma de botón al fondo. Recibe un PromoView de src/lib/promos.ts (toPromoViews en el build). headingLevel 3 dentro de una Section. Siempre dentro de PromoGrid, nunca con ancho fijo. Para /promos, donde cada promo se pide directo, usa PromoAfiche; para una prenda, ProductCard.",
  variants: {
    "Con fecha": { props: { promo: SAMPLE_PROMO } },
    "Sin fecha ni descripción": { props: { promo: SAMPLE_PROMO_2 } },
    "Con días": { props: { promo: SAMPLE_PROMO_DIAS } },
  },
});

defineAsset(PromoAfiche, {
  libraries: ["Design System"],
  usageInstructions:
    "Una promo en /promos (PRI-286): su propia sección de la rejilla, texto en 5 columnas y foto 16:9 en 6 desde la 7 (en el celular la foto primero), con sus días si aplica solo algunos (StatusPill accent, PRI-538), su propio botón de WhatsApp (mensaje prellenado con el nombre y el link de la promo, vía whatsappUrl) y \"Ver las N fotos\" al detalle. Excepción documentada a \"un WhatsApp por sección\": cada promo es su propia sección. Va directo en el main de una página .pf, una debajo de otra. Fuera de /promos usa PromoCard.",
  variants: {
    "Con fecha": { props: { promo: SAMPLE_PROMO } },
    "Sin fecha ni descripción": { props: { promo: SAMPLE_PROMO_2 } },
    "Con días": { props: { promo: SAMPLE_PROMO_DIAS } },
  },
});

defineAsset(PromoGrid, {
  libraries: ["Design System"],
  usageInstructions:
    "Lista de PromoCard (Otras promos y la 404): una debajo de otra en el celular y en desktop una fila llena (2 -> 6 columnas cada una, 3 -> 4). Va dentro de una página .pf. No la uses para productos (grid de ProductCard).",
  variants: {
    "Dos promos": {
      render: () => (
        <PromoGrid>
          <PromoCard promo={SAMPLE_PROMO} />
          <PromoCard promo={SAMPLE_PROMO_2} />
        </PromoGrid>
      ),
    },
  },
});

defineAsset(PromoPopup, {
  libraries: ["Design System"],
  usageInstructions:
    "Popup de la promo principal, solo en la portada (PRI-571): un <dialog> modal que abre src/scripts/promo-popup.ts (importarlo en la página) a 1 s de cargar, una vez por sesión. promo = la destacada si sigue vigente; si no, la primera vigente (promoDelPopup + toPromoViews); total = las promos vigentes: con más de una suma \"Ver las N promos →\". Escritorio: tarjeta de 840 px con la portada entera a la izquierda; celular: tarjeta centrada con 16 px a cada lado y foto 4:3 arriba. Fundido y escala 0.96 -> 1 en 280 ms (sin animación con movimiento reducido), fondo quieto mientras está abierto, foco atrapado, cierra con la X, Escape o tocando fuera. Sin WhatsApp: ya está el flotante. Uno por página. Para listar promos usa PromoGrid o PromoAfiche; para una foto, PhotoModal.",
  variants: {
    "Varias promos": { props: { promo: SAMPLE_PROMO, total: 3 } },
    "Una promo": { props: { promo: SAMPLE_PROMO_2, total: 1 } },
  },
});
