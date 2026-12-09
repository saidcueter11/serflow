import type { ReactNode } from "react";
import { FOTO_ANCHA } from "./datos";

// Narración del canvas (intro, guía del encuadre y textos del admin): explica la propuesta, no se usa en el sitio.

const Hoja = ({ eyebrow, titulo, ancho = 720, children }: { eyebrow: string; titulo: string; ancho?: number; children: ReactNode }) => (
  <div className="rounded-card border border-line bg-primary p-12 font-body text-ink antialiased" style={{ width: ancho }}>
    <p className="text-[12px] font-semibold uppercase tracking-[.14em] text-accent">{eyebrow}</p>
    <h1 className="mt-3 font-display text-[32px] font-semibold leading-tight tracking-tight">{titulo}</h1>
    <div className="mt-6 flex flex-col gap-6 text-[15px] leading-relaxed text-muted">{children}</div>
  </div>
);

const Lista = ({ items }: { items: ReactNode[] }) => (
  <ul className="flex list-disc flex-col gap-2 pl-5 marker:text-accent">
    {items.map((it, i) => (
      <li key={i}>{it}</li>
    ))}
  </ul>
);

const B = ({ children }: { children: ReactNode }) => <b className="font-semibold text-ink">{children}</b>;

export function Intro() {
  return (
    <Hoja eyebrow="PRI-13 · Diseño" titulo="Portada ancha de la promo en computador">
      <p>
        En computador, el detalle de una promo vuelve a tener la foto <B>a todo lo ancho</B>, como el hero de la portada del
        sitio. La foto es un <B>segundo recorte 2:1</B> de la misma portada, que el cliente hace en el admin. Sin ese
        recorte, la promo se ve como hoy.
      </p>
      <Lista
        items={[
          <><B>Fila 1:</B> promo con portada ancha en 1024, 1440 y 1920. Página real (PromoDetailPage) con la cabecera y el pie.</>,
          <><B>Fila 2:</B> la misma promo sin portada ancha (como hoy, PRI-535) en 1024 y 1440, y el celular de 390, que no cambia.</>,
          <><B>Abajo:</B> la guía del recortador 2:1 (qué se ve en cada ancho) y los textos del paso del admin, para Serflow Admin · Diseño.</>,
        ]}
      />
      <p className="text-[13px] font-semibold uppercase tracking-[.12em] text-accent">Decisiones de diseño</p>
      <Lista
        items={[
          <><B>Desde 48rem</B> (el mismo corte de todo el sitio). En 768-1023 se ve el 53-71 % del ancho del recorte, centrado; se acepta antes que tener un tercer diseño para tablet horizontal.</>,
          <><B>Centrada</B> (object-cover, sin object-position): la mitad izquierda del recorte siempre cae bajo el texto y la mitad derecha siempre a la derecha de la pantalla, en cualquier ancho. Por eso la guía del admin es "lo importante, a la derecha".</>,
          <><B>Mismo velo y mismo texto</B> que el hero de hoy: no se toca tipografía, botón ni velo. Solo cambia la foto.</>,
          <><B>Sin portada ancha</B> (promo vieja, se omitió el paso o la foto no pasó la validación del build): entera a la derecha sobre su copia borrosa, como hoy. Una portada que ya es de 16:9 o más ancha sigue a sangre como hoy.</>,
          <><B>Celular sin cambios:</B> la portada 4:5 a sangre. El navegador elige una sola foto (&lt;source media="(min-width: 48rem)"&gt; en HeroCarousel): el celular nunca baja la ancha y el computador nunca baja la 4:5.</>,
          <><B>Movimiento:</B> el de hoy. Zoom lento de la foto y el texto entra palabra por palabra; con reducir movimiento, sin zoom.</>,
          <><B>Tocar la foto</B> hace lo mismo que la portada de siempre (hoy abre el modal; con PRI-566, que está por entrar, no abre nada). La ancha no entra al modal ni a "Más fotos".</>,
        ]}
      />
      <p className="text-[13px] font-semibold uppercase tracking-[.12em] text-accent">Para el Feature Builder</p>
      <Lista
        items={[
          <>Ya está en la rama: <B>Slide.ancha</B> en HeroCarousel, <B>PromoView.coverAncha</B> y PromoDetailPage usándola.</>,
          <>Falta: la columna en promos (migración), leerla y validarla como banner_url (fotoPropia + fotoRemota) en promo-view, y el preload de [slug].astro partido en dos con media: la 4:5 con (max-width: 47.99rem) y la ancha con (min-width: 48rem).</>,
        ]}
      />
    </Hoja>
  );
}

/** Rectángulo de lo que se ve del recorte 2:1 en un ancho de pantalla (alto del hero fijo en 720). */
const Zona = ({ x, y, w, h, label, punteada }: { x: number; y: number; w: number; h: number; label: string; punteada?: boolean }) => (
  <div
    className={`absolute border-2 ${punteada ? "border-dashed border-ink" : "border-accent"}`}
    style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%` }}
  >
    <span className={`absolute left-2 top-2 rounded-full px-2 py-0.5 text-[12px] font-semibold ${punteada ? "bg-ink text-primary" : "bg-accent text-primary"}`}>{label}</span>
  </div>
);

export function Guia() {
  return (
    <Hoja eyebrow="PRI-13 · Para Serflow Admin · Diseño" titulo="Guía del encuadre 2:1" ancho={1100}>
      <p>
        El hero de computador mide 720 px de alto y el ancho de la pantalla. El recorte 2:1 va centrado, así que según el
        ancho se pierde un poco a los lados (pantallas angostas) o arriba y abajo (pantallas anchas). Lo que está dentro
        del recuadro punteado <B>se ve siempre, de 1024 a 1920</B>.
      </p>
      <div className="relative w-full overflow-hidden rounded-tile" style={{ aspectRatio: "2 / 1" }}>
        <img src={FOTO_ANCHA} alt="Recorte 2:1 de ejemplo" className="absolute inset-0 h-full w-full object-cover" />
        {/* La mitad izquierda queda bajo el título y el botón. */}
        <div className="absolute inset-y-0 left-0 w-1/2 bg-primary/55" />
        <span className="absolute bottom-4 left-4 rounded-full bg-primary px-3 py-1 text-[13px] font-semibold text-ink">Aquí va el texto</span>
        <Zona x={14.4} y={0} w={71.2} h={100} label="1024 px" />
        <Zona x={0} y={12.5} w={100} h={75} label="1920 px" />
        <Zona x={14.4} y={12.5} w={71.2} h={75} label="Siempre se ve" punteada />
      </div>
      <table className="w-full text-left text-[14px]">
        <thead className="text-ink">
          <tr>
            <th className="py-1 font-semibold">Pantalla</th>
            <th className="py-1 font-semibold">Qué se ve del recorte</th>
          </tr>
        </thead>
        <tbody>
          <tr><td className="py-1">768</td><td>53 % del ancho, centrado (tablet horizontal)</td></tr>
          <tr><td className="py-1">1024</td><td>71 % del ancho, centrado</td></tr>
          <tr><td className="py-1">1280</td><td>89 % del ancho</td></tr>
          <tr><td className="py-1">1440</td><td>Todo</td></tr>
          <tr><td className="py-1">1920</td><td>75 % del alto, centrado</td></tr>
        </tbody>
      </table>
      <p className="text-[13px] font-semibold uppercase tracking-[.12em] text-accent">En el recortador (image-crop, PRI-537)</p>
      <Lista
        items={[
          <>Proporción fija <B>2:1</B>, desde la misma foto original de la portada.</>,
          <>Encima del recorte, dos guías: la <B>mitad izquierda sombreada</B> con la etiqueta "Aquí va el texto" y el <B>recuadro punteado</B> "Siempre se ve" (14 % a 86 % del ancho, 12,5 % a 87,5 % del alto). Ninguna se guarda en la foto.</>,
        ]}
      />
    </Hoja>
  );
}

const Texto = ({ donde, children }: { donde: string; children: ReactNode }) => (
  <div className="grid grid-cols-[200px_1fr] gap-4 border-t border-line pt-3">
    <span className="text-[13px] text-muted">{donde}</span>
    <span className="text-ink">{children}</span>
  </div>
);

export function TextosAdmin() {
  return (
    <Hoja eyebrow="PRI-13 · Para Serflow Admin · Diseño" titulo="Textos del paso del admin">
      <p>
        El paso se abre solo justo después de encuadrar la portada (Said, 08-dic: "ok se abre solo"), con la misma foto.
        Se puede omitir y volver a abrir desde el form. Estos son los textos; el diseño del paso lo hace Serflow Admin ·
        Diseño sobre image-crop.
      </p>
      <div className="flex flex-col gap-3 text-[15px]">
        <Texto donde="Título del paso">Encuadre para computador</Texto>
        <Texto donde="Ayuda debajo del título">En computador la foto va a todo lo ancho. Deja lo importante en la mitad derecha y dentro del recuadro: la izquierda queda debajo del título.</Texto>
        <Texto donde="Guía sobre la foto">Aquí va el texto · Siempre se ve</Texto>
        <Texto donde="Botón principal">Guardar encuadre</Texto>
        <Texto donde="Botón secundario">Omitir</Texto>
        <Texto donde="Form, sin portada ancha">En computador se verá la foto entera. · Botón: Encuadrar para computador</Texto>
        <Texto donde="Form, con portada ancha">Miniatura 2:1 · Botón: Cambiar encuadre</Texto>
        <Texto donde="Al cambiar la foto">La portada ancha anterior se borra; al encuadrar la nueva portada el paso se abre otra vez.</Texto>
        <Texto donde="Al borrar la portada">Se borra también la portada ancha, sin mensaje extra.</Texto>
      </div>
    </Hoja>
  );
}
