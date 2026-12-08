import { quieto } from './quieto'

/*
 * Popup de la promo principal en la portada (PRI-571, PromoPopup): abre el <dialog> a 1 s de cargar, una vez por sesión
 * (sessionStorage; si el navegador no deja, mientras la pestaña siga abierta). Modal nativo: el resto queda inerte; el Tab
 * se atrapa a mano para que no salga a la barra del navegador. Cierra con la X, Escape o tocando fuera, con la animación
 * de salida (tokens.css), y el foco vuelve a donde estaba.
 * Mientras está abierto la página de atrás no se mueve ni con wheel ni con el dedo: overflow hidden y el body fijo en su
 * sitio (iOS ignora overflow con el dedo); al cerrar vuelve al mismo scrollY.
 * Con el ClientRouter este módulo corre una vez: cada portada nueva busca su <dialog> en astro:page-load.
 */

const CLAVE = 'serflow:promo-popup'
let vistoMem = false
const visto = () => {
  try {
    return sessionStorage.getItem(CLAVE) === '1'
  } catch {
    return vistoMem
  }
}
const marcarVisto = () => {
  vistoMem = true
  try {
    sessionStorage.setItem(CLAVE, '1')
  } catch {}
}

let timer = 0
let soltar: (() => void) | null = null

function montar(dlg: HTMLDialogElement) {
  const html = document.documentElement
  const body = document.body
  let antes: Element | null = null
  let y = 0

  const bloquear = () => {
    y = scrollY
    html.classList.add('promo-pop-bloqueo')
    Object.assign(body.style, { position: 'fixed', top: `${-y}px`, left: '0', right: '0', width: '100%' })
    soltar = () => {
      soltar = null
      html.classList.remove('promo-pop-bloqueo')
      Object.assign(body.style, { position: '', top: '', left: '', right: '', width: '' })
      scrollTo({ top: y, behavior: 'instant' })
    }
  }

  const caja = dlg.querySelector<HTMLElement>('.promo-pop-caja')!
  const cerrar = () => {
    if (!dlg.open || dlg.classList.contains('is-cierra')) return
    dlg.classList.add('is-cierra')
    if (quieto() || getComputedStyle(caja).animationName === 'none') return dlg.close()
    caja.addEventListener('animationend', () => dlg.close(), { once: true })
  }

  dlg.addEventListener('close', () => {
    dlg.classList.remove('is-cierra')
    soltar?.()
    if (antes instanceof HTMLElement && antes.isConnected) antes.focus({ preventScroll: true })
  })
  dlg.addEventListener('cancel', (e) => {
    e.preventDefault()
    cerrar()
  })
  dlg.querySelector('.promo-pop-x')!.addEventListener('click', cerrar)
  dlg.addEventListener('click', (e) => {
    if (e.target === dlg) cerrar()
  })
  dlg.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab') return
    const f = [...dlg.querySelectorAll<HTMLElement>('button, a[href]')]
    const i = f.indexOf(document.activeElement as HTMLElement)
    if (e.shiftKey && i <= 0) {
      e.preventDefault()
      f[f.length - 1].focus()
    } else if (!e.shiftKey && i === f.length - 1) {
      e.preventDefault()
      f[0].focus()
    }
  })

  timer = window.setTimeout(() => {
    if (!dlg.isConnected || visto()) return
    marcarVisto()
    antes = document.activeElement
    bloquear()
    dlg.showModal()
    dlg.querySelector<HTMLElement>('.promo-pop-x')!.focus()
  }, 1000)
}

document.addEventListener('astro:page-load', () => {
  const dlg = document.querySelector<HTMLDialogElement>('dialog[data-promo-popup]')
  if (dlg && !visto()) montar(dlg)
})
// Se va de la portada (p. ej. "Ver la promo" desde el popup): sin timer pendiente ni la página nueva bloqueada.
document.addEventListener('astro:before-swap', () => {
  clearTimeout(timer)
  soltar?.()
})
