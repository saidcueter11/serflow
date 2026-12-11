import { expect, test, type Page } from './fixtures/test'

// PRI-566: el detalle de una promo contra el build sembrado de 3 promos (e2e/promos/scenarios.mjs): "2x1 en gorras
// bordadas" tiene banner y 4 fotos de producto. Medidas del reporte: escritorio 1440 x 900 y celular 390 x 844.
test.use({ baseURL: 'http://localhost:4234' })

const dialog = (page: Page) => page.getByRole('dialog')
const marco = (page: Page) => dialog(page).locator('.mx-marco')

test.beforeEach(async ({ page, isMobile }) => {
  await page.setViewportSize(isMobile ? { width: 390, height: 844 } : { width: 1440, height: 900 })
  await page.goto('/promos/e2e-2x1-gorras')
})

/** La foto del visor ya bajó y ya terminó de crecer o deslizarse. */
async function quieta(page: Page) {
  await expect(marco(page)).not.toHaveAttribute('data-cargando')
  await dialog(page).evaluate((d) => Promise.all(d.getAnimations({ subtree: true }).map((a) => a.finished)))
}

const caja = (page: Page, sel: string) =>
  dialog(page)
    .locator(sel)
    .evaluate((el) => {
      const r = el.getBoundingClientRect()
      // height: el de la maqueta, sin la escala de la animación al crecer.
      return { top: r.top, bottom: r.bottom, height: (el as HTMLElement).offsetHeight }
    })

test('the cover is not a link or a button: touching it opens nothing', async ({ page }) => {
  const hero = page.locator('.pf-promo-hero')
  await expect(hero.getByRole('link')).toHaveCount(1)
  await expect(hero.getByRole('link', { name: 'Pedir esta promo por WhatsApp' })).toBeVisible()
  await expect(hero.getByRole('button')).toHaveCount(0)

  // Arriba de la foto, lejos del texto y del botón.
  const foto = (await hero.locator('figure img').boundingBox())!
  const x = foto.x + foto.width / 2
  const y = Math.max(foto.y, 0) + 24
  expect(await page.evaluate(([x, y]) => !!document.elementFromPoint(x, y)?.closest('a, button, [role="button"]'), [x, y])).toBe(false)
  await page.mouse.click(x, y)
  await expect(dialog(page)).toBeHidden()
})

/** Las proporciones de las 4 fotos de "Especial Navidad" (subidas antes del recorte del admin, PRI-537): las sembradas son
 * 3:4, así que se declaran estas en el visor, como las dejaría el build. */
const NAVIDAD = [0.563, 0.766, 0.773, 0.791]

test('Más fotos: equal 4:5 cards, like the catalog grid, centered crop', async ({ page }) => {
  // PRI-22 (Said, 09-dic): el detalle de la promo sigue el lineamiento del catálogo, no la proporción de cada foto.
  const fotos = page.locator('#mas-fotos img')
  await expect(fotos).toHaveCount(4)
  const cajas = await fotos.evaluateAll((imgs) =>
    imgs.map((i) => ({ ...i.getBoundingClientRect().toJSON(), fit: getComputedStyle(i).objectFit, pos: getComputedStyle(i).objectPosition })),
  )
  for (const [k, c] of cajas.entries()) {
    expect(Math.abs(c.width / c.height / 0.8 - 1), `foto ${k + 1}`).toBeLessThan(0.01)
    expect(c.width, `foto ${k + 1}`).toBeCloseTo(cajas[0].width, 0)
    expect(c.fit).toBe('cover')
    expect(c.pos).toBe('50% 50%')
  }
})

test('the viewer frame is 4:5 and the same size photo after photo, whatever the photo proportion', async ({ page }) => {
  await page.locator('#mas-fotos a').evaluateAll((as, rs) =>
    as.forEach((a) => {
      const f = JSON.parse(a.dataset.foto!)
      f.fotos.forEach((x: { r?: number }, k: number) => (x.r = rs[k % rs.length]))
      a.dataset.foto = JSON.stringify(f)
    }),
  NAVIDAD)
  await page.locator('#mas-fotos a').first().click()
  const n = await page.locator('#mas-fotos a').first().evaluate((a) => JSON.parse((a as HTMLElement).dataset.foto!).fotos.length)
  const medidas: { w: number; h: number }[] = []
  for (let k = 0; k < n; k++) {
    await quieta(page)
    const m = await marco(page).evaluate((el) => {
      const img = el.querySelector<HTMLImageElement>('.mx-foto')!
      return { w: (el as HTMLElement).offsetWidth, h: (el as HTMLElement).offsetHeight, iw: img.offsetWidth, ih: img.offsetHeight, fit: getComputedStyle(img).objectFit }
    })
    expect(Math.abs(m.w / m.h / 0.8 - 1), `foto ${k + 1}`).toBeLessThan(0.01)
    // La foto llena el marco (encuadre centrado), como en el catálogo: sin franjas a los lados.
    expect(m.fit).toBe('cover')
    expect(m.iw).toBeCloseTo(m.w, 0)
    expect(m.ih).toBeCloseTo(m.h, 0)
    medidas.push(m)
    if (k < n - 1) await page.keyboard.press('ArrowRight')
  }
  for (const [k, m] of medidas.entries()) {
    expect(m.w, `foto ${k + 1}`).toBeCloseTo(medidas[0].w, 0)
    expect(m.h, `foto ${k + 1}`).toBeCloseTo(medidas[0].h, 0)
  }
})

test('the viewer fits the screen, with "Promo" and the WhatsApp button in view, photo after photo', async ({ page }) => {
  await page.locator('#mas-fotos a').first().click()
  await expect(dialog(page)).toBeVisible()
  const alto = page.viewportSize()!.height
  for (let k = 0; k < 4; k++) {
    await quieta(page)
    for (const sel of ['.mx-marco', '.mx-foto', '.mx-cat', '.mx-pedir a']) {
      const c = await caja(page, sel)
      expect(c.top, `${sel}, foto ${k + 1}`).toBeGreaterThanOrEqual(0)
      expect(c.bottom, `${sel}, foto ${k + 1}`).toBeLessThanOrEqual(alto)
    }
    await expect(dialog(page).locator('.mx-cat')).toHaveText('Promo')
    if (k < 3) await page.keyboard.press('ArrowRight')
  }
})

test('mobile: the viewer keeps its height from the thumbnail to the big photo and from photo to photo', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'mobile only')
  await page.locator('#mas-fotos a').first().click()
  await expect(dialog(page)).toBeVisible()
  // Mientras crece, la miniatura (mx-mini) va debajo de la grande: el marco ya tiene su alto final.
  const altos = [(await caja(page, '.mx-marco')).height]
  for (let k = 0; k < 4; k++) {
    await quieta(page)
    altos.push((await caja(page, '.mx-marco')).height, (await caja(page, '.mx-foto')).height)
    if (k < 3) await page.keyboard.press('ArrowRight')
  }
  for (const h of altos) expect(h).toBeCloseTo(altos[0], 0)
})

test('mobile: photos of different proportions keep the same viewer height', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'mobile only')
  // Las fotos sembradas son todas 3:4; las de una promo real no (en "Especial Navidad" van de 0,56 a 0,79). Se cambia
  // la proporción declarada de la segunda, como la de una foto más angosta.
  await page.locator('#mas-fotos a').evaluateAll((as) =>
    as.forEach((a) => {
      const f = JSON.parse(a.dataset.foto!)
      f.fotos[1].r = 0.563
      a.dataset.foto = JSON.stringify(f)
    }),
  )
  await page.locator('#mas-fotos a').first().click()
  await quieta(page)
  const antes = (await caja(page, '.mx-marco')).height
  await page.keyboard.press('ArrowRight')
  await quieta(page)
  expect((await caja(page, '.mx-marco')).height).toBeCloseTo(antes, 0)
})

test('the viewer fits the screen while the photo is still loading', async ({ page }) => {
  await expect(page.locator('#mas-fotos img').first()).toHaveJSProperty('complete', true)
  // Prueba manual del 03-dic: el visor se salía de la pantalla mientras bajaba la foto. Las fotos no bajan hasta el final.
  let soltar!: () => void
  const espera = new Promise<void>((ok) => (soltar = ok))
  await page.route(/\.(webp|jpe?g|png)(\?|$)/, async (r) => {
    await espera
    await r.continue().catch(() => {})
  })
  await page.locator('#mas-fotos a').first().click()
  const { width: ancho, height: alto } = page.viewportSize()!
  for (let k = 0; k < 3; k++) {
    await expect(marco(page)).toHaveAttribute('data-cargando', '')
    // Sin el brillo, que se repite sin fin.
    await dialog(page).evaluate((d) =>
      Promise.all(d.getAnimations({ subtree: true }).filter((a) => a.effect?.getComputedTiming().iterations !== Infinity).map((a) => a.finished)),
    )
    for (const sel of ['.mx-marco', '.mx-cat', '.mx-pedir a']) {
      const r = await dialog(page).locator(sel).evaluate((el) => el.getBoundingClientRect().toJSON())
      expect(r.top, `${sel}, foto ${k + 1}`).toBeGreaterThanOrEqual(0)
      expect(r.left, `${sel}, foto ${k + 1}`).toBeGreaterThanOrEqual(0)
      expect(r.bottom, `${sel}, foto ${k + 1}`).toBeLessThanOrEqual(alto)
      expect(r.right, `${sel}, foto ${k + 1}`).toBeLessThanOrEqual(ancho)
    }
    if (k < 2) await page.keyboard.press('ArrowRight')
  }
  soltar()
})

test('mobile: the next photo at the edge is as tall as the big one', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'mobile only')
  // Prueba manual del 03-dic con "Especial Navidad": la orilla de la siguiente medía 435 y la grande 412. Pasa con una foto
  // más ancha que 3:4 (allá 0,79); las sembradas son 3:4, así que se declara una así.
  await page.locator('#mas-fotos a').evaluateAll((as) =>
    as.forEach((a) => {
      const f = JSON.parse(a.dataset.foto!)
      f.fotos[2].r = 0.79
      a.dataset.foto = JSON.stringify(f)
    }),
  )
  await page.locator('#mas-fotos a').first().click()
  for (let k = 0; k < 3; k++) {
    await quieta(page)
    const grande = (await caja(page, '.mx-marco')).height
    expect((await caja(page, '.mx-vecina-sig img')).height, `foto ${k + 1}`).toBeCloseTo(grande, 0)
    await page.keyboard.press('ArrowRight')
  }
})
