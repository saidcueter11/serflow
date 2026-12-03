import { expect, test, type Locator, type Page } from '@playwright/test'
import { SITE_URL } from '../src/lib/site.mjs'

// PRI-131: promos sembradas por e2e/promos/server.mjs (ver scenarios.mjs). Cada escenario es un build aparte.
const SITE = { 0: 'http://localhost:4232', 1: 'http://localhost:4233', 3: 'http://localhost:4234' }

const waText = async (link: Locator) => new URL((await link.getAttribute('href'))!).searchParams.get('text')

// "Sin huecos": en desktop la última foto de "Más fotos" llega al borde derecho de la rejilla.
async function expectPhotosFillRow(page: Page) {
  const photos = page.locator('#mas-fotos img')
  const grid = await page.locator('#mas-fotos ul').boundingBox()
  const last = await photos.last().boundingBox()
  expect(Math.abs(last!.x + last!.width - (grid!.x + grid!.width))).toBeLessThan(2)
}

test.describe('3 promos vigentes y 1 vencida', () => {
  test.use({ baseURL: SITE[3] })

  test('home: the bar rotates the 3 and the whole bar goes to /promos', async ({ page }) => {
    await page.goto('/')
    const bar = page.getByRole('link', { name: 'Ver las 3 promos de hoy' })
    await expect(bar).toHaveAttribute('href', '/promos/')
    await bar.click()
    await expect(page).toHaveURL(/\/promos\/?$/)
    await expect(page.getByRole('heading', { level: 1, name: 'Promos de hoy' })).toBeVisible()
  })

  test('home: the bar pauses under the mouse and on keyboard focus', async ({ page, isMobile }) => {
    test.skip(isMobile, 'mouse and keyboard')
    await page.goto('/')
    const bar = page.locator('.promo-bar a')
    const titulo = bar.locator('.anim-promo').first()
    await expect(titulo).toHaveCSS('animation-play-state', 'running')
    for (let i = 0; i < 20 && !(await bar.evaluate((a) => a === document.activeElement)); i++) await page.keyboard.press('Tab')
    await expect(titulo).toHaveCSS('animation-play-state', 'paused')
    await bar.evaluate((a) => a.blur())
    await expect(titulo).toHaveCSS('animation-play-state', 'running')
    await bar.hover()
    await expect(titulo).toHaveCSS('animation-play-state', 'paused')
  })

  // PRI-440: en el celular el :hover (y el foco) se quedan pegados después de un toque, como en el hero (PRI-432).
  test('home: a tap on the bar does not stop it', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'touch')
    await page.goto('/')
    const bar = page.locator('.promo-bar a')
    const titulo = bar.locator('.anim-promo').first()
    await expect(titulo).toHaveCSS('animation-play-state', 'running')
    // El toque lleva a /promos: se cancela para ver cómo queda la barra, como al volver atrás.
    await bar.evaluate((a) => a.addEventListener('click', (e) => (e.preventDefault(), a.setAttribute('data-tocada', ''))))
    const box = (await bar.boundingBox())!
    await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2)
    await expect(bar).toHaveAttribute('data-tocada')
    await expect(titulo).toHaveCSS('animation-play-state', 'running')
  })

  // PRI-563: con reducir movimiento los títulos siguen cambiando, con un fundido y sin subir; antes se quedaba el primero.
  test('home with reduced motion: the bar still rotates the 3, with a fade and no sliding', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    const titulos = page.locator('.promo-bar .anim-promo')
    await expect(titulos).toHaveCount(3)
    // El reloj de la barra, quieto en un instante (ms desde que arrancó).
    const en = (ms: number) => page.evaluate((ms) => document.querySelectorAll('.anim-promo').forEach((t) => t.getAnimations().forEach((a) => (a.pause(), (a.currentTime = ms)))), ms)
    await en(500)
    await expect(titulos.first()).toHaveCSS('opacity', '1')
    await expect(titulos.nth(1)).toHaveCSS('opacity', '0')
    const props = await titulos.nth(1).evaluate((t) =>
      t.getAnimations().flatMap((a) => (a.effect as KeyframeEffect).getKeyframes().flatMap((k) => Object.keys(k).filter((p) => !['offset', 'computedOffset', 'easing', 'composite'].includes(p)))),
    )
    expect(new Set(props)).toEqual(new Set(['opacity']))
    // A los 5 s le toca a la segunda.
    await en(5500)
    await expect(titulos.nth(1)).toHaveCSS('opacity', '1')
    await expect(titulos.first()).toHaveCSS('opacity', '0')
  })

  test('/promos: 3 promos by sort_order, each with its own prefilled WhatsApp; the expired one is gone', async ({ page, isMobile }) => {
    await page.goto('/promos')
    await expect(page.getByText('3 promos activas')).toBeVisible()
    await expect(page.locator('main section h2')).toHaveText([
      '2x1 en gorras bordadas',
      '10% en camisetas para equipos',
      'Gorras para niños con su nombre',
    ])
    await expect(page.getByText('Promo vencida de prueba')).toHaveCount(0)

    const first = page.locator('main section').first()
    // PRI-286: texto en 5 columnas y la foto a la derecha en desktop; en el celular la foto va primero.
    const foto = (await first.locator('img').boundingBox())!
    const titulo = (await first.locator('h2').boundingBox())!
    if (isMobile) expect(foto.y).toBeLessThan(titulo.y)
    else expect(foto.x).toBeGreaterThan(titulo.x + titulo.width)
    expect(await waText(first.getByRole('link', { name: /Pedir por WhatsApp/ }))).toBe(
      `¡Hola! Me interesa la promo "2x1 en gorras bordadas". ${SITE_URL}/promos/e2e-2x1-gorras`,
    )
    await expect(first.getByText(/^Válida hasta el /)).toBeVisible()
    await first.getByRole('link', { name: /Ver las 4 fotos/ }).click()
    await expect(page).toHaveURL(/\/promos\/e2e-2x1-gorras\/?$/)
  })

  test('detail: title, end date, WhatsApp, photos without gaps and the other promos', async ({ page, isMobile }) => {
    await page.goto('/promos/e2e-2x1-gorras')
    await expect(page.getByRole('heading', { level: 1, name: '2x1 en gorras bordadas' })).toBeVisible()
    await expect(page.getByText(/^Válida hasta el /)).toBeVisible()
    expect(await waText(page.getByRole('link', { name: 'Pedir esta promo por WhatsApp' }))).toContain('"2x1 en gorras bordadas"')
    // El botón flotante también lleva el mensaje de esta promo.
    expect(await waText(page.getByRole('link', { name: 'Escríbenos por WhatsApp' }))).toContain('"2x1 en gorras bordadas"')
    await expect(page.locator('#mas-fotos img')).toHaveCount(4)
    if (!isMobile) await expectPhotosFillRow(page)

    await expect(page.getByRole('heading', { level: 2, name: 'Otras promos' })).toBeVisible()
    await expect(page.locator('main h3')).toHaveText(['10% en camisetas para equipos', 'Gorras para niños con su nombre'])
    // Otras promos: tarjetas con caja y "Ver promo" con forma de botón (PRI-286).
    const tarjeta = page.locator('#otras-promos a').first()
    await expect(tarjeta).toHaveAttribute('href', '/promos/e2e-camisetas-equipos/')
    await expect(tarjeta).toHaveCSS('border-top-style', 'solid')
    await expect(tarjeta.getByText('Ver promo →')).toHaveCSS('border-top-style', 'solid')
    await page.getByRole('link', { name: 'Volver a las promos' }).click()
    await expect(page).toHaveURL(/\/promos\/?$/)
  })

  test('detail with 2 extra photos fills the row too', async ({ page, isMobile }) => {
    await page.goto('/promos/e2e-camisetas-equipos')
    await expect(page.locator('#mas-fotos img')).toHaveCount(2)
    if (!isMobile) await expectPhotosFillRow(page)
  })

  test('the expired promo has no page', async ({ page }) => {
    const res = await page.goto('/promos/e2e-vencida')
    expect(res?.status()).toBe(404)
  })

  // PRI-538: los días no ocultan la promo, se muestran. Equipos aplica martes a jueves (sale igual cualquier día del
  // build) y niños solo un día que nunca es el del build; 2x1 aplica todos los días y no lleva etiqueta.
  test('promos with weekdays show every day, labeled with their days', async ({ page }) => {
    const dias = 'Disponible martes, miércoles y jueves'
    const unDia = /^Disponible los (lunes|martes|miércoles|jueves|viernes|sábados|domingos)$/
    await page.goto('/')
    await expect(page.locator('.promo-bar')).toContainText(dias)

    await page.goto('/promos')
    const afiche = (name: string) => page.locator('main section').filter({ has: page.getByRole('heading', { level: 2, name }) })
    await expect(afiche('10% en camisetas para equipos').getByText(dias, { exact: true })).toBeVisible()
    await expect(afiche('Gorras para niños con su nombre').getByText(unDia)).toBeVisible()
    await expect(afiche('2x1 en gorras bordadas').getByText(/^Disponible/)).toHaveCount(0)

    await page.goto('/promos/e2e-camisetas-equipos')
    await expect(page.locator('.pf-hero-texto').getByText(dias, { exact: true })).toBeVisible()
    await page.goto('/promos/e2e-2x1-gorras')
    await expect(page.locator('.pf-hero-texto').getByText(/^Disponible/)).toHaveCount(0)
    await expect(page.locator('#otras-promos a').first().getByText(dias, { exact: true })).toBeVisible()
    expect((await page.goto('/promos/e2e-gorras-ninos'))?.status()).toBe(200)
  })

  test('404 offers today\'s promos', async ({ page }) => {
    const res = await page.goto('/no-existe')
    expect(res?.status()).toBe(404)
    await expect(page.getByRole('heading', { level: 1, name: 'Esta página no existe' })).toBeVisible()
    const section = page.getByRole('region', { name: 'Promos de hoy' })
    await expect(section.getByRole('link')).toHaveCount(3)
    await expect(page.getByRole('heading', { name: 'Lo que sí está' })).toHaveCount(0)
  })
})

test.describe('1 promo vigente', () => {
  test.use({ baseURL: SITE[1] })

  test('home: the bar goes straight to the promo', async ({ page }) => {
    await page.goto('/')
    const bar = page.locator('.promo-bar a')
    await expect(bar).toHaveAttribute('href', '/promos/e2e-2x1-gorras/')
    await expect(bar).toContainText('2x1 en gorras bordadas')
  })

  // PRI-526: la promo va en la barra, no en el hero (canvas portada-final, "con 2 promos activas"): su portada no
  // reemplaza ninguna foto del carrusel.
  test('home: the promo cover stays out of the hero', async ({ page }) => {
    await page.goto('/')
    const fotos = page.locator('.hero-carousel figure img')
    await expect(fotos).toHaveCount(4)
    await expect(page.locator('.hero-carousel img[alt="2x1 en gorras bordadas"]')).toHaveCount(0)
    await expect(fotos.last()).toHaveAttribute('alt', 'Dos amigos con gorras personalizadas riéndose')
  })

  test('/promos shows one poster and its detail goes back home', async ({ page }) => {
    await page.goto('/promos')
    await expect(page.getByText('1 promo activa')).toBeVisible()
    await expect(page.locator('main section')).toHaveCount(1)
    await page.locator('main section').getByRole('link', { name: /Ver las 4 fotos/ }).click()
    await expect(page.getByRole('heading', { level: 1, name: '2x1 en gorras bordadas' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Otras promos' })).toHaveCount(0)
    await expect(page.getByRole('link', { name: 'Volver al inicio' })).toHaveAttribute('href', '/')
  })
})

test.describe('0 promos vigentes (solo una vencida)', () => {
  test.use({ baseURL: SITE[0] })

  test('home has no promo bar', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1, name: 'Bienvenido a Serflow' })).toBeVisible()
    await expect(page.locator('.promo-bar')).toHaveCount(0)
  })

  test('/promos shows the empty state with a way out to WhatsApp', async ({ page }) => {
    await page.goto('/promos')
    await expect(page.getByText('Hoy no hay promos')).toBeVisible()
    await expect(page.getByRole('link', { name: 'Pregunta por WhatsApp' })).toHaveAttribute('href', /^https:\/\/wa\.me\//)
    await expect(page.getByText('Promo vencida de prueba')).toHaveCount(0)
    expect((await page.goto('/promos/e2e-vencida'))?.status()).toBe(404)
  })

  test('404 without promos offers the site sections', async ({ page }) => {
    await page.goto('/no-existe')
    await expect(page.getByRole('heading', { name: 'Lo que sí está' })).toBeVisible()
    await expect(page.getByRole('region', { name: 'Promos de hoy' })).toHaveCount(0)
    await expect(page.getByRole('link', { name: 'Ir al inicio' })).toHaveAttribute('href', '/')
  })
})
