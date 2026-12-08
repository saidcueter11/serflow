import type { CSSProperties } from 'react'
import { anchoCubre, validaHasta, type PromoView } from '../../lib/promos'
import { Button } from './Button'

/**
 * Popup de la promo principal en la portada (PRI-571): <dialog> modal que abre src/scripts/promo-popup.ts a 1 s, una vez
 * por sesión. Escritorio: tarjeta de 840 px con la portada de la promo entera a la izquierda (360 px, en su proporción) y
 * a la derecha la vigencia, el título con la costura, la descripción y "Ver la promo →". Celular: tarjeta centrada con
 * 16 px a cada lado, la foto arriba recortada a 4:3 y debajo el texto y los botones a todo el ancho; si no cabe en alto,
 * hace scroll la tarjeta. Con total > 1 suma "Ver las N promos →". Sin WhatsApp: ya está el flotante.
 * Estilos y entrada (fundido y escala 0.96 -> 1 en 280 ms) en tokens.css (.promo-pop). Markup estático, sin JS propio.
 *
 * The canvas for this component is at tempo/designs/design-system/cards/index.canvas.tsx.
 * If you adjust this component in any way, ensure the canvas and its asset declaration stay consistent.
 */
export function PromoPopup({ promo, total }: { promo: PromoView; total: number }) {
  const hasta = validaHasta(promo.endsAt)
  const foto = promo.cover
  return (
    <div className="pf font-body text-ink">
      <dialog className="promo-pop" aria-labelledby="promo-pop-titulo" data-promo-popup>
        <div className="promo-pop-caja">
          <button type="button" className="promo-pop-x" aria-label="Cerrar" autoFocus>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
          {foto && (
            <div className="promo-pop-foto" style={{ '--r': (foto.r ?? 0.8).toFixed(4) } as CSSProperties}>
              <img
                src={foto.src}
                srcSet={foto.srcSet}
                sizes={`(min-width: 768px) 360px, ${anchoCubre('100vw - 32px', foto.r, 4 / 3)}`}
                alt={foto.alt}
                decoding="async"
              />
            </div>
          )}
          <div className="promo-pop-texto">
            {hasta && <p className="pf-pie">{hasta}</p>}
            <h2 id="promo-pop-titulo" className="promo-pop-h stitch-title">
              {promo.title}
            </h2>
            {promo.description && <p className="pf-lead">{promo.description}</p>}
            <div className="promo-pop-botones">
              <Button variant="whatsapp" icon={null} href={`/promos/${promo.slug}/`}>
                Ver la promo →
              </Button>
              {total > 1 && (
                <Button variant="secondary" href="/promos/">
                  Ver las {total} promos →
                </Button>
              )}
            </div>
          </div>
        </div>
      </dialog>
    </div>
  )
}
