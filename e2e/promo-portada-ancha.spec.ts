import { expect, test, type Page } from './fixtures/test'

// PRI-13: portada ancha de la promo (recorte 2:1 de la misma foto) contra el build sembrado de 3 promos
// (e2e/promos/scenarios.mjs): "Gorras para niños" tiene portada ancha; "10% en camisetas para equipos" tiene una de otro
// host, que el sitio descarta (se ve como sin ella). "2x1 en gorras bordadas" no tiene: la cubre promo-detalle.spec.ts.
test.use({ baseURL: 'http://localhost:4234' })

const CON_ANCHA = '/promos/e2e-gorras-ninos'
const hero = (page: Page) => page.locator('.pf-promo-hero')
const foto = (page: Page) => hero(page).locator('figure img')
const fuenteAncha = (page: Page) => hero(page).locator('figure picture source')

/** Rutas de las URLs de un srcset (las del build de astro, /_astro/...). */
const rutas = (srcset: string) => srcset.split(',').map((c) => new URL(c.trim().split(/\s+/)[0], 'http://x').pathname)
const ruta = (url: string) => new URL(url, 'http://x').pathname

/** Rutas de todo lo que la página pide al cargarse. */
async function abrir(page: Page, path: string) {
  const pedidas: string[] = []
  page.on('request', (r) => pedidas.push(ruta(r.url())))
  await page.goto(path)
  await expect(foto(page)).toHaveJSProperty('complete', true)
  return pedidas
}

for (const ancho of [1024, 1440, 1920]) {
  test(`desktop ${ancho} px: the wide cover fills the hero edge to edge, without the blurred background`, async ({ page, isMobile }) => {
    test.skip(isMobile, 'desktop widths')
    await page.setViewportSize({ width: ancho, height: 900 })
    const pedidas = await abrir(page, CON_ANCHA)
    const ancha = rutas((await fuenteAncha(page).getAttribute('srcset'))!)
    expect(ancha).toContain(ruta(await foto(page).evaluate((img: HTMLImageElement) => img.currentSrc)))

    await expect(hero(page)).not.toHaveClass(/pf-promo-entera/)
    await expect(hero(page).locator('.pf-promo-fondo')).toHaveCount(0)
    await expect(foto(page)).toHaveCSS('object-fit', 'cover')
    // A sangre: la foto ocupa toda la caja del hero (la caja es el <figure>, PRI-555).
    const { w, fw } = await foto(page).evaluate((img: HTMLImageElement) => ({ w: img.offsetWidth, fw: img.closest('figure')!.clientWidth }))
    expect(w).toBe(fw)
    expect(fw).toBe(ancho - (await page.evaluate(() => window.innerWidth - document.documentElement.clientWidth)))

    // Una sola descarga: desktop no pide la portada de siempre.
    const portada = [ruta((await foto(page).getAttribute('src'))!), ...rutas((await foto(page).getAttribute('srcset'))!)]
    expect(pedidas.filter((p) => portada.includes(p))).toEqual([])
  })
}

test('mobile: the usual cover, and the wide one is never downloaded', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'mobile only')
  const pedidas = await abrir(page, CON_ANCHA)
  const ancha = rutas((await fuenteAncha(page).getAttribute('srcset'))!)
  const portada = rutas((await foto(page).getAttribute('srcset'))!)
  expect(portada).toContain(ruta(await foto(page).evaluate((img: HTMLImageElement) => img.currentSrc)))
  expect(pedidas.filter((p) => ancha.includes(p))).toEqual([])
})

test('each screen preloads only its own cover', async ({ page }) => {
  await page.goto(CON_ANCHA)
  const preloads = page.locator('head link[rel=preload][as=image]')
  await expect(preloads).toHaveCount(2)
  await expect(preloads.nth(0)).toHaveAttribute('media', '(max-width: 47.99rem)')
  await expect(preloads.nth(0)).toHaveAttribute('imagesrcset', (await foto(page).getAttribute('srcset'))!)
  await expect(preloads.nth(1)).toHaveAttribute('media', '(min-width: 48rem)')
  await expect(preloads.nth(1)).toHaveAttribute('imagesrcset', (await fuenteAncha(page).getAttribute('srcset'))!)
})

test('the wide cover stays out of the photo modal and the share preview', async ({ page }) => {
  await page.goto(CON_ANCHA)
  const ancha = rutas((await fuenteAncha(page).getAttribute('srcset'))!)
  // La vista previa al compartir es la portada de siempre (en JPEG, PRI-525), no la ancha.
  expect(ancha).not.toContain(ruta((await page.locator('meta[property="og:image"]').getAttribute('content'))!))
  // Niños tiene solo su portada: sin Más fotos. En /promos, su foto abre el modal con esa portada, nunca con la ancha.
  await expect(page.locator('#mas-fotos')).toHaveCount(0)
  await page.goto('/promos/')
  const fotos: { src: string }[] = JSON.parse((await page.locator('main a[data-foto]').last().getAttribute('data-foto'))!).fotos
  expect(fotos).toHaveLength(1)
  expect(fotos.map((f) => ruta(f.src)).filter((p) => ancha.includes(p))).toEqual([])
})

test('a wide cover from another host is dropped: the promo looks as without one', async ({ page }) => {
  await page.goto('/promos/e2e-camisetas-equipos')
  await expect(fuenteAncha(page)).toHaveCount(0)
  const preloads = page.locator('head link[rel=preload][as=image]')
  await expect(preloads).toHaveCount(1)
  await expect(preloads).not.toHaveAttribute('media', /.+/)
  await expect(page.locator('img[src*="e2e-proyecto-ajeno"], img[srcset*="e2e-proyecto-ajeno"]')).toHaveCount(0)
})

test('the list, the home popup and the other promos keep the usual cover', async ({ page }) => {
  await page.goto('/promos/e2e-gorras-ninos')
  const ancha = rutas((await fuenteAncha(page).getAttribute('srcset'))!)
  for (const path of ['/promos/', '/', '/promos/e2e-2x1-gorras']) {
    await page.goto(path)
    const srcs = await page.locator('img').evaluateAll((imgs) => imgs.flatMap((i) => [i.getAttribute('src') ?? '', i.getAttribute('srcset') ?? '']))
    expect(srcs.flatMap((s) => (s ? s.split(',').map((c) => new URL(c.trim().split(/\s+/)[0], 'http://x').pathname) : [])).filter((p) => ancha.includes(p))).toEqual([])
  }
})
