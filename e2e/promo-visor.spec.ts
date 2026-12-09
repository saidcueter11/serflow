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

test('Más fotos shows each photo whole, in its own proportion', async ({ page }) => {
  const fotos = page.locator('#mas-fotos img')
  await expect(fotos).toHaveCount(4)
  for (const img of await fotos.all()) {
    await img.scrollIntoViewIfNeeded()
    await expect(img).toHaveJSProperty('complete', true)
    const m = await img.evaluate((i: HTMLImageElement) => {
      const { r } = JSON.parse(i.closest('a')!.dataset.foto!).fotos[Number(i.closest('a')!.dataset.fotoJ)]
      return { caja: i.clientWidth / i.clientHeight, foto: i.naturalWidth / i.naturalHeight, r }
    })
    // La caja tiene la proporción de la foto que bajó, y esa es la de la foto original (r, medida en el build): ±2 %.
    expect(Math.abs(m.caja / m.foto - 1)).toBeLessThan(0.02)
    expect(Math.abs(m.foto / m.r - 1)).toBeLessThan(0.02)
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

test('Más fotos: every photo has the same height, whole and in its own proportion', async ({ page }) => {
  // Said, 08-dic ("ok mismo alto"): con "Especial Navidad" salían de 586, 431, 427 y 417 px. Las sembradas son 3:4; se les
  // pone la proporción de esas cuatro como la dejaría el build: --r en cada una y, en la lista, la suma de la fila más
  // ancha (2 por fila en el celular, 4 en desktop).
  const rs = [0.563, 0.766, 0.773, 0.791]
  await page.locator('#mas-fotos ul').evaluate((ul, rs) => {
    ul.querySelectorAll('li').forEach((li, k) => li.style.setProperty('--r', String(rs[k])))
    ul.style.setProperty('--rfila', String(Math.max(rs[0] + rs[1], rs[2] + rs[3])))
    ul.style.setProperty('--rfila-d', String(rs.reduce((s, r) => s + r, 0)))
  }, rs)
  const lista = await page.locator('#mas-fotos .pf-mas-fotos-caja').evaluate((ul) => ul.getBoundingClientRect().toJSON())
  const fotos = await page.locator('#mas-fotos img').evaluateAll((imgs) => imgs.map((i) => i.getBoundingClientRect().toJSON()))
  expect(fotos).toHaveLength(4)
  fotos.forEach((f, k) => {
    expect(f.height, `foto ${k + 1}`).toBeCloseTo(fotos[0].height, 0)
    expect(Math.abs(f.width / f.height / rs[k] - 1), `foto ${k + 1}`).toBeLessThan(0.02)
    expect(f.left, `foto ${k + 1}`).toBeGreaterThanOrEqual(lista.left - 0.5)
    expect(f.right, `foto ${k + 1}`).toBeLessThanOrEqual(lista.right + 0.5)
  })
  expect(fotos[0].height).toBeLessThanOrEqual(page.viewportSize()!.height * 0.8 + 0.5)
})
