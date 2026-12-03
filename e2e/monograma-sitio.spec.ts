import { expect, test, type Page } from '@playwright/test'
import { MODAL } from './promos/scenarios.mjs'

// PRI-562: la S de Serflow (Monograma) grande y quieta en el 404 y detrás del contenido del pie ("pie B"). La del
// brillo sigue sola en la ficha; la portada no tiene otra S que la del pie. Contra el catálogo sembrado de 4240.
test.use({ baseURL: 'http://localhost:4240' })

const ficha = `/catalogo/${MODAL.categoria.slug}/${MODAL.completa.slug}/`
const sinScrollDeLado = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)
/** Las S de la página por variante, cada una con si es decorativa y si se mueve. */
const eses = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll('.monograma')].map((el) => ({
      variante: el.getAttribute('data-variante'),
      oculta: el.getAttribute('aria-hidden') === 'true',
      quieta: [getComputedStyle(el), getComputedStyle(el, '::before')].every((s) => s.animationName === 'none'),
    })),
  )

test('the 404 shows a large still S behind the title', async ({ page }) => {
  expect((await page.goto('/no-existe'))?.status()).toBe(404)
  const s = page.locator('.pf-pagina-titulo > .monograma')
  await expect(s).toHaveAttribute('data-variante', 'quieta')
  await expect(s).toHaveAttribute('aria-hidden', 'true')
  expect((await s.boundingBox())!.height).toBeGreaterThan(150)
  expect(await eses(page)).toEqual([
    { variante: 'quieta', oculta: true, quieta: true },
    { variante: 'quieta', oculta: true, quieta: true },
  ])
  // El texto va encima de la S.
  await expect(page.getByRole('heading', { level: 1, name: 'Esta página no existe' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Ir al inicio' })).toBeVisible()
  expect(await sinScrollDeLado(page)).toBe(true)
})

for (const [pagina, url, esperadas] of [
  ['home', '/', ['quieta']],
  ['catalog', '/catalogo/', ['quieta']],
  ['product page', ficha, ['brillo', 'quieta']],
] as const) {
  test(`the footer of the ${pagina} has a large still S behind its content`, async ({ page }) => {
    await page.goto(url)
    const pie = page.locator('footer')
    const s = pie.locator('.monograma')
    await expect(s).toHaveAttribute('data-variante', 'quieta')
    await expect(s).toHaveAttribute('aria-hidden', 'true')
    const [caja, logo] = [(await s.boundingBox())!, (await pie.getByRole('img', { name: 'Serflow' }).boundingBox())!]
    // Grande (no un sello junto al logo) y dentro del pie.
    expect(caja.height).toBeGreaterThan(logo.height * 5)
    const borde = (await pie.boundingBox())!
    expect(caja.x).toBeGreaterThanOrEqual(borde.x)
    expect(caja.x + caja.width).toBeLessThanOrEqual(borde.x + borde.width)
    expect(caja.y).toBeGreaterThanOrEqual(borde.y)
    expect(caja.y + caja.height).toBeLessThanOrEqual(borde.y + borde.height)
    expect((await eses(page)).map((e) => e.variante)).toEqual(esperadas)
    expect((await eses(page)).find((e) => e.variante === 'quieta')?.quieta).toBe(true)
    // No tapa nada: cada link del pie (texto e íconos) recibe el toque encima de la S.
    for (const link of await pie.getByRole('link').all()) await link.click({ trial: true })
    expect(await sinScrollDeLado(page)).toBe(true)
  })
}
