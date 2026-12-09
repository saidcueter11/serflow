import type { CSSProperties, ReactNode } from 'react'

/**
 * ancha (PRI-13): otro recorte de la misma foto para desktop (desde 48rem). El navegador baja solo una de las dos: el
 * celular nunca pide la ancha y desktop nunca pide la de src. Va centrada (object-cover): la mitad izquierda del recorte
 * queda bajo el texto en todos los anchos.
 */
export type Slide = { src: string; srcSet?: string; sizes?: string; alt: string; position?: string; ancha?: { src: string; srcSet?: string; sizes?: string } }

/**
 * `sizes` de una foto del hero según su proporción (ancho / alto). Va a sangre con object-cover en .pf-hero (600 de
 * alto en celular, 720 desde 48rem; tokens.css): una foto más ancha que la pantalla a ese alto se pinta con el ancho
 * del recorte, no con el de la pantalla, y pedirla a 100vw la deja blanda (PRI-150).
 */
export function heroSizes(ratio: number) {
  const movil = Math.ceil(600 * ratio)
  const escritorio = Math.ceil(720 * ratio)
  return `(max-width: ${Math.min(movil, 767.98)}px) ${movil}px, (max-width: 767.98px) 100vw, (max-width: ${escritorio}px) ${escritorio}px, 100vw`
}

const SECONDS = 6
const FADE = 1

/**
 * Carrusel del hero: fotos que muestran el resultado (no decoración), a sangre, con fundido y zoom lento (PRI-286).
 * children va encima (el texto de bienvenida, con .pf-hero-texto). Las barras de avance (una por foto, la de la que se
 * ve se llena en sus 6 s) van en el margen de la rejilla: debajo del botón en el celular, abajo a la derecha en desktop.
 * Se pausa con el mouse o el foco del teclado; en táctil no, porque el :hover se queda pegado tras un toque (PRI-432). Con "reducir movimiento" las fotos
 * siguen cambiando con el fundido, sin zoom (tokens.css), y la barra de la que se ve está llena, sin irse llenando (PRI-563).
 * CSS puro: las keyframes se generan para la cantidad de fotos. Markup estático, sin JS.
 * La primera foto carga eager (es el LCP); las demás lazy.
 *
 * The canvas for this component is at tempo/designs/design-system/motion/index.canvas.tsx.
 * If you adjust this component in any way, ensure the canvas and its asset declaration stay consistent.
 */
export function HeroCarousel({ slides, children, className = '' }: { slides: Slide[]; children?: ReactNode; className?: string }) {
  const n = slides.length
  const cycle = n * SECONDS
  const show = 100 / n
  const fade = (FADE / cycle) * 100
  const css =
    n > 1
      ? `@keyframes sf-slide-${n} { 0%, ${show.toFixed(2)}% { opacity: 1 } ${(show + fade).toFixed(2)}%, ${(100 - fade).toFixed(2)}% { opacity: 0 } 100% { opacity: 1 } }
@keyframes sf-bar-${n} { 0% { transform: scaleX(0) } ${show.toFixed(2)}% { transform: scaleX(1) } ${(show + 0.01).toFixed(2)}%, 100% { transform: scaleX(0) } }
.anim-slide { animation: sf-slide-${n} ${cycle}s linear infinite both; animation-delay: var(--d); }
.anim-bar { transform-origin: left; animation: sf-bar-${n} ${cycle}s linear infinite both; animation-delay: var(--d); }
@media (hover: hover) and (pointer: fine) { .hero-carousel:hover :is(.anim-slide, .anim-slide *, .anim-bar) { animation-play-state: paused; } }
.hero-carousel:has(:focus-visible) :is(.anim-slide, .anim-slide *, .anim-bar) { animation-play-state: paused; }
@keyframes sf-bar-quieta-${n} { 0%, ${show.toFixed(2)}% { transform: none } ${(show + 0.01).toFixed(2)}%, 100% { transform: scaleX(0) } }
@media (prefers-reduced-motion: reduce) { .anim-bar { animation-name: sf-bar-quieta-${n}; } }`
      : ''
  // La foto i se muestra en el segundo i*6; con delay negativo arrancan todas a la vez. Todas un fundido adelante: al
  // cargar, la última ya se fue y no tapa a la primera mientras esta se asienta (sf-asienta, tokens.css).
  const delay = (i: number) => ({ '--d': `${(i === 0 ? 0 : i * SECONDS - cycle) - FADE}s`, '--zoom-duration': `${cycle}s` }) as CSSProperties

  return (
    <div className={`hero-carousel relative overflow-hidden bg-surface-2 ${className}`} aria-roledescription="carrusel" aria-label="Trabajos de Serflow">
      {css && <style>{css}</style>}
      {slides.map((s, i) => (
        <figure key={s.src} className={`${n > 1 ? 'anim-slide' : ''} absolute inset-0 m-0`} style={delay(i)} aria-hidden={i !== 0 || undefined}>
          {/* En <picture> React no emite su propio preload (PRI-555): la página ya precarga la primera en el <head>. */}
          <picture className="contents">
            {s.ancha && <source media="(min-width: 48rem)" srcSet={s.ancha.srcSet ?? s.ancha.src} sizes={s.ancha.sizes} />}
            <img
              src={s.src}
              srcSet={s.srcSet}
              sizes={s.sizes}
              alt={s.alt}
              loading={i === 0 ? 'eager' : 'lazy'}
              fetchPriority={i === 0 ? 'high' : undefined}
              decoding="async"
              className="anim-zoom h-full w-full object-cover"
              style={{ objectPosition: s.position }}
            />
          </picture>
        </figure>
      ))}
      <div className="hero-velo pointer-events-none absolute inset-0" />
      {children}
      {n > 1 && (
        <div className="hero-barras" aria-hidden="true">
          {slides.map((s, i) => (
            <span key={s.src} className="h-1 overflow-hidden rounded-full">
              <span className="anim-bar block h-full bg-ink" style={delay(i)} />
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
