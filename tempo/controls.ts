// Controles de Tempo para los componentes del design system (src/components/ui).
// Viven aquí y no en cada componente para que el sitio (Astro) no dependa de tempo-sdk.
// Una declaración por componente. Tempo descubre este archivo solo; no importarlo en la app ni en canvases.
import { defineControls } from "tempo-sdk/assets";
import { Button } from "../src/components/ui/Button";
import { WhatsAppFab } from "../src/components/ui/WhatsAppFab";
import { Chip } from "../src/components/ui/Chip";
import { Eyebrow } from "../src/components/ui/Eyebrow";
import { StatusPill } from "../src/components/ui/StatusPill";
import { ServiceCard } from "../src/components/ui/ServiceCard";
import { ProductCard } from "../src/components/ui/ProductCard";
import { ColoresDisponibles } from "../src/components/ui/ColoresDisponibles";
import { WorkCard } from "../src/components/ui/WorkCard";
import { PromoCard } from "../src/components/ui/PromoCard";
import { PromoAfiche } from "../src/components/ui/PromoAfiche";
import { PromoGrid } from "../src/components/ui/PromoGrid";
import { PromoPopup } from "../src/components/ui/PromoPopup";
import { PhotoSlot } from "../src/components/ui/PhotoSlot";
import { MascotSlot } from "../src/components/ui/MascotSlot";
import { QuickFacts } from "../src/components/ui/QuickFacts";
import { MapCard } from "../src/components/ui/MapCard";
import { EmptyState } from "../src/components/ui/EmptyState";
import { ErrorState } from "../src/components/ui/ErrorState";
import { Header } from "../src/components/ui/Header";
import { Section } from "../src/components/ui/Section";
import { Footer } from "../src/components/ui/Footer";
import { HeroCarousel } from "../src/components/ui/HeroCarousel";
import { Ticker } from "../src/components/ui/Ticker";
import { PromoBar } from "../src/components/ui/PromoBar";
import { Thread } from "../src/components/ui/Thread";
import { Palabras } from "../src/components/ui/Palabras";
import { CategoryNav } from "../src/components/ui/CategoryNav";
import { Masonry } from "../src/components/ui/Masonry";
import { CategoryBanner } from "../src/components/ui/CategoryBanner";
import { VistaPrevia } from "../src/components/ui/VistaPrevia";
import { HojaEnvio } from "../src/components/ui/HojaEnvio";
import { Costura } from "../src/components/ui/Costura";
import { Monograma } from "../src/components/ui/Monograma";
import { GaleriaProducto } from "../src/components/ui/GaleriaProducto";
import { Lupa } from "../src/components/ui/Lupa";
import { VisorFotos } from "../src/components/ui/VisorFotos";
import { BarraPedir } from "../src/components/ui/BarraPedir";
import { Aviso, BarraEnvio, CampoDiseno, Colores, Grupo, Nota, Paso, Tecnicas } from "../src/components/ui/PersonalizaCampos";

defineControls(Button, {
  children: { type: "text" },
  variant: { type: "select" },
  href: { type: "text" },
  external: { type: "boolean" },
  fullWidth: { type: "boolean" },
  oro: { type: "boolean" },
  icon: false,
  onClick: false,
});

defineControls(WhatsAppFab, {
  text: { type: "text" },
  placement: { type: "inline-radio" },
});

defineControls(Chip, {
  label: { type: "text" },
  selected: { type: "boolean" },
  disabled: { type: "boolean" },
  name: false,
  value: false,
});

defineControls(Eyebrow, {
  children: { type: "text" },
});

defineControls(StatusPill, {
  tone: { type: "inline-radio" },
  children: { type: "text" },
  dot: { type: "boolean" },
});

defineControls(ServiceCard, {
  title: { type: "text" },
  description: { type: "text" },
  visual: { type: "select" },
  image: false,
});

defineControls(ProductCard, {
  name: { type: "text" },
  meta: { type: "text" },
  confirmedLabel: { type: "text" },
  href: { type: "text" },
  image: { type: "object" },
  colores: { type: "object" },
});

defineControls(ColoresDisponibles, {
  colores: { type: "object" },
  variante: { type: "select" },
});

defineControls(WorkCard, {
  title: { type: "text" },
  technique: { type: "text" },
  image: { type: "object" },
});

defineControls(PromoCard, {
  promo: { type: "object" },
  headingLevel: { type: "inline-radio" },
});

defineControls(PromoAfiche, {
  promo: { type: "object" },
  primera: { type: "boolean" },
});

defineControls(PromoGrid, {
  children: false,
});

defineControls(PromoPopup, {
  promo: { type: "object" },
  total: { type: "number" },
});

defineControls(PhotoSlot, {
  kind: { type: "select" },
  src: { type: "text" },
  alt: { type: "text" },
  caption: { type: "text" },
  priority: { type: "boolean" },
});

defineControls(MascotSlot, {
  size: { type: "inline-radio" },
  placement: { type: "inline-radio" },
  pose: false,
});

defineControls(QuickFacts, {
  openNow: { type: "boolean" },
});

defineControls(MapCard, {
  tall: { type: "boolean" },
  title: { type: "text" },
});

defineControls(EmptyState, {
  title: { type: "text" },
  description: { type: "text" },
  action: { type: "object" },
  mascot: { type: "boolean" },
});

defineControls(ErrorState, {
  kind: { type: "inline-radio" },
  title: { type: "text" },
  description: { type: "text" },
  retryHref: { type: "text" },
});

defineControls(Header, {
  logoSrc: { type: "text" },
  links: { type: "object" },
  current: { type: "text" },
});

defineControls(Section, {
  id: { type: "text" },
  title: { type: "text" },
  description: { type: "text" },
  action: { type: "object" },
  children: false,
});

defineControls(Footer, {
  logoSrc: { type: "text" },
});

defineControls(HeroCarousel, {
  slides: { type: "object" },
  className: { type: "text" },
  children: false,
});

defineControls(Ticker, {
  items: { type: "object" },
});

defineControls(PromoBar, {
  promos: { type: "object" },
});

defineControls(Thread, {
  width: { type: "number" },
  height: { type: "number" },
  viewport: { type: "number" },
});

// PRI-287: titular palabra por palabra.
defineControls(Palabras, {
  text: { type: "text" },
  desde: { type: "number" },
});

// PRI-130: catálogo como galería de fotos.
defineControls(CategoryNav, {
  categories: { type: "object" },
  current: { type: "text" },
});

defineControls(Masonry, {
  tiles: { type: "object" },
});

defineControls(CategoryBanner, {
  slides: { type: "object" },
  current: { type: "number" },
});

// Personalizador (PRI-122). Callbacks, foto y diseño del motor no se editan a mano.
defineControls(VistaPrevia, {
  etiqueta: { type: "text" },
  modo: { type: "select" },
  tecnica: { type: "select" },
  maxS: { type: "range", min: 0.1, max: 1, step: 0.01 },
  anchoCm: { type: "number" },
  cargando: { type: "text" },
  alto: { type: "number" },
  pista: { type: "boolean" },
  escritorio: { type: "boolean" },
  limpia: { type: "boolean" },
  seleccionado: { type: "boolean" },
  lugar: { type: "object" },
  archivo: { type: "object" },
  foto: false,
  fotoInicial: false,
  diseno: false,
  onLugar: false,
  onArchivo: false,
  onReintentar: false,
  onSeguirSinVista: false,
});

defineControls(HojaEnvio, {
  tipo: { type: "select" },
  mensaje: { type: "text" },
  vistaPrevia: { type: "text" },
  diseno: { type: "text" },
  archivo: { type: "object" },
  guardada: { type: "boolean" },
  preparando: { type: "boolean" },
  compartir: { type: "boolean" },
  sinSenal: { type: "boolean" },
  escritorio: { type: "boolean" },
  vuelta: { type: "boolean" },
  onCerrar: false,
  onGuardar: false,
  onCompartir: false,
  onAbrirChat: false,
  onOtra: false,
});

defineControls(CampoDiseno, {
  estado: { type: "select" },
  nombre: { type: "text" },
  detalle: { type: "text" },
  miniatura: { type: "text" },
  quitarFondo: { type: "boolean" },
  fondoFijo: { type: "boolean" },
  fondoIa: { type: "object" },
  rechazado: { type: "boolean" },
  escritorio: { type: "boolean" },
  onArchivo: false,
  onQuitar: false,
  onQuitarFondo: false,
  onFondoIa: false,
  onCancelarFondoIa: false,
});

defineControls(Colores, {
  colores: { type: "object" },
  elegido: { type: "text" },
  cargando: { type: "text" },
});

defineControls(Tecnicas, {
  opciones: { type: "multi-select" },
  elegida: { type: "select" },
});

defineControls(BarraEnvio, {
  resumen: { type: "text" },
  fija: { type: "boolean" },
  esperando: { type: "boolean" },
  conVista: { type: "boolean" },
  onEnviar: false,
});

defineControls(Paso, {
  n: { type: "number" },
  titulo: { type: "text" },
  children: false,
});

defineControls(Grupo, {
  legend: { type: "text" },
  valor: { type: "text" },
  nota: { type: "text" },
  children: false,
});

defineControls(Nota, {
  valor: { type: "text" },
  onCambio: false,
});

defineControls(Aviso, {
  titulo: { type: "text" },
  children: { type: "text" },
  icono: false,
  accion: false,
});

// PRI-529: piezas de la ficha de producto con zoom.
defineControls(Costura, {
  orientacion: { type: "select" },
  className: false,
});

defineControls(Monograma, {
  variante: { type: "select" },
  className: { type: "text" },
});

defineControls(GaleriaProducto, {
  fotos: { type: "object" },
  className: { type: "text" },
});

defineControls(Lupa, {
  className: { type: "text" },
});

defineControls(VisorFotos, {
  titulo: { type: "text" },
});

defineControls(BarraPedir, {
  href: { type: "text" },
  fija: { type: "boolean" },
});
