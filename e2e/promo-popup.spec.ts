import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

// PRI-571: popup de la promo principal en la portada, contra los builds sembrados (e2e/promos/scenarios.mjs):
// 4234 tres vigentes y la principal (destacada) es la segunda por sort_order; 4233 una vigente y la principal vencida;
// 4232 ninguna vigente. Este spec usa @playwright/test directo: los demás lo dan por visto (e2e/fixtures/test.ts).
const TRES = 'http://localhost:4234/'
const UNA = 'http://localhost:4233/'
const CERO = 'http://localhost:4232/'

const popup = (page: Page) => page.locator('dialog.promo-pop')
const caja = (page: Page) => popup(page).locator('.promo-pop-caja')
const pasaron = (page: Page, ms: number) => page.waitForFunction((t) => performance.now() > t, ms)

async function desliza(page: Page, fuente: 'mouse' | 'touch') {
  const cdp = await page.context().newCDPSession(page)
  // Sobre la página de atrás, fuera de la tarjeta (arriba a la izquierda, en el velo).
  await cdp.send('Input.synthesizeScrollGesture', { x: 4, y: 4, yDistance: -500, gestureSourceType: fuente, speed: 3000 })
  await cdp.detach()
}

test('sale a 1 s con la principal, sin WhatsApp, y con varias promos lleva a todas', async ({ page }) => {
  await page.goto(TRES)
  await expect(popup(page)).toBeVisible()
  expect(await page.evaluate(() => performance.now())).toBeGreaterThanOrEqual(1000)
  await expect(popup(page)).toHaveAttribute('aria-labelledby', 'promo-pop-titulo')
  await expect(page.getByRole('dialog', { name: '10% en camisetas para equipos' })).toBeVisible()
  await expect(popup(page).getByRole('link', { name: 'Ver la promo →' })).toHaveAttribute('href', '/promos/e2e-camisetas-equipos/')
  await expect(popup(page).getByRole('link', { name: 'Ver las 3 promos →' })).toHaveAttribute('href', '/promos/')
  await expect(popup(page).locator('a[href*="wa.me"]')).toHaveCount(0)
  expect((await new AxeBuilder({ page }).include('dialog.promo-pop').analyze()).violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual([])
})

test('sin principal vigente sale la primera por sort_order, sin "Ver las N promos"', async ({ page }) => {
  await page.goto(UNA)
  await expect(page.getByRole('dialog', { name: '2x1 en gorras bordadas' })).toBeVisible()
  await expect(popup(page).getByRole('link', { name: /Ver las \d+ promos/ })).toHaveCount(0)
})

test('sin promos vigentes no hay popup', async ({ page }) => {
  await page.goto(CERO)
  await pasaron(page, 1600)
  await expect(popup(page)).toHaveCount(0)
})

test('una vez por sesión: cierra con Escape, la X o tocando fuera, y no vuelve a salir', async ({ page }) => {
  await page.goto(TRES)
  await expect(popup(page)).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(popup(page)).toBeHidden()
  await page.reload()
  await pasaron(page, 1600)
  await expect(popup(page)).toBeHidden()

  for (const cierra of [
    (p: Page) => p.getByRole('button', { name: 'Cerrar' }).click(),
    (p: Page) => p.mouse.click(4, 4),
  ]) {
    await page.evaluate(() => sessionStorage.clear())
    await page.reload()
    await expect(popup(page)).toBeVisible()
    await cierra(page)
    await expect(popup(page)).toBeHidden()
  }
})

test('el foco queda en el popup y vuelve a la página al cerrar', async ({ page }) => {
  await page.goto(TRES)
  await expect(popup(page)).toBeVisible()
  await expect(page.getByRole('button', { name: 'Cerrar' })).toBeFocused()
  for (let i = 0; i < 6; i++) {
    await page.keyboard.press('Tab')
    expect(await popup(page).evaluate((d) => d.contains(document.activeElement))).toBe(true)
  }
  for (let i = 0; i < 6; i++) {
    await page.keyboard.press('Shift+Tab')
    expect(await popup(page).evaluate((d) => d.contains(document.activeElement))).toBe(true)
  }
  await page.keyboard.press('Escape')
  await expect(popup(page)).toBeHidden()
  expect(await popup(page).evaluate((d) => d.contains(document.activeElement))).toBe(false)
})

test('la página de atrás no se mueve con wheel ni touch y al cerrar queda en el mismo scrollY', async ({ page }) => {
  // Con el ancla la página ya llega bajada cuando abre el popup (un scrollTo a mano competiría con el segundo).
  await page.goto(`${TRES}#visitanos`)
  await expect(popup(page)).toBeVisible()
  const arriba = () => page.evaluate(() => Math.round(document.body.getBoundingClientRect().top))
  const antes = await arriba()
  expect(antes).toBeLessThan(-300)
  await desliza(page, 'mouse')
  await desliza(page, 'touch')
  expect(await arriba()).toBe(antes)
  await page.getByRole('button', { name: 'Cerrar' }).click()
  await expect(popup(page)).toBeHidden()
  expect(Math.round(await page.evaluate(() => window.scrollY))).toBe(-antes)
})

test('escritorio: foto a la izquierda; celular: tarjeta centrada con 16 px a cada lado', async ({ page, isMobile }) => {
  await page.goto(TRES)
  await expect(popup(page)).toBeVisible()
  await expect(caja(page)).toHaveCSS('opacity', '1')
  const c = (await caja(page).boundingBox())!
  const foto = (await popup(page).locator('.promo-pop-foto').boundingBox())!
  const texto = (await popup(page).locator('.promo-pop-texto').boundingBox())!
  const ancho = page.viewportSize()!.width
  if (isMobile) {
    expect(Math.round(c.x)).toBe(16)
    expect(Math.round(ancho - c.x - c.width)).toBe(16)
    expect(texto.y).toBeGreaterThanOrEqual(foto.y + foto.height - 1)
  } else {
    expect(Math.round(c.width)).toBe(840)
    expect(Math.round(c.x + c.width / 2)).toBe(ancho / 2)
    expect(texto.x).toBeGreaterThanOrEqual(foto.x + foto.width - 1)
  }
})

test('entra con fundido y escala en 280 ms; con movimiento reducido, sin animación', async ({ page }) => {
  for (const reducedMotion of ['no-preference', 'reduce'] as const) {
    await page.emulateMedia({ reducedMotion })
    await page.goto(TRES)
    await page.evaluate(() => sessionStorage.clear())
    await page.reload()
    await expect(popup(page)).toBeVisible()
    const anim = await caja(page).evaluate((el) => {
      const s = getComputedStyle(el)
      return { nombre: s.animationName, dura: s.animationDuration }
    })
    if (reducedMotion === 'reduce') expect(anim.nombre).toBe('none')
    else expect(anim).toEqual({ nombre: 'promo-pop-asoma', dura: '0.28s' })
  }
})
