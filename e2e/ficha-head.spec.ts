import { expect, test, type Page } from '@playwright/test'
import { MODAL } from './promos/scenarios.mjs'

// PRI-555: el <head> de una ficha. La description (meta, og y JSON-LD) es la que escribió el admin; sin ella, una plantilla
// con el nombre del producto, distinta en cada ficha. Sin precio no hay offers. Contra el catálogo sembrado de 4240.
test.use({ baseURL: 'http://localhost:4240' })
test.skip(({ isMobile }) => isMobile, 'Same HTML on both viewports')

const { categoria, completa, vacia, cero } = MODAL
const ficha = (slug: string) => `/catalogo/${categoria.slug}/${slug}/`

async function head(page: Page, slug: string) {
  await page.goto(ficha(slug))
  const meta = (sel: string) => page.locator(`head meta[${sel}]`).getAttribute('content')
  const lds = (await page.locator('script[type="application/ld+json"]').allTextContents()).map((t) => JSON.parse(t))
  return {
    description: await meta('name="description"'),
    og: await meta('property="og:description"'),
    twitter: await meta('name="twitter:description"'),
    product: lds.find((l) => l['@type'] === 'Product'),
  }
}

test('with a description, the head uses it everywhere and offers carries the price', async ({ page }) => {
  const h = await head(page, completa.slug)
  expect(h.description).toBe(completa.description)
  expect(h.og).toBe(completa.description)
  expect(h.twitter).toBe(completa.description)
  expect(h.product.description).toBe(completa.description)
  expect(h.product.offers).toMatchObject({ '@type': 'Offer', priceCurrency: 'COP', price: completa.price })
})

test('without a description or price, a template with the product name and no offers', async ({ page }) => {
  // Sin nombre: el de la foto ("Modal de prueba N.º 7").
  const sinDatos = await head(page, vacia.slug)
  expect(sinDatos.description).toMatch(new RegExp(`^${categoria.label} N\\.º ${vacia.legacy_id}: un trabajo de ${categoria.label} hecho en el taller de Serflow`))
  expect(sinDatos.og).toBe(sinDatos.description)
  expect(sinDatos.product.description).toBe(sinDatos.description)
  expect(sinDatos.product).not.toHaveProperty('offers')

  // Descripción en blanco y precio en cero: tampoco cuentan. La plantilla cambia con el nombre: no es la misma en cada ficha.
  const enCero = await head(page, cero.slug)
  expect(enCero.description).toContain(cero.name)
  expect(enCero.description).not.toBe(sinDatos.description)
  expect(enCero.product).not.toHaveProperty('offers')
})

// PRI-563: el título dice dónde, si cabe en los 60 caracteres que muestra Google; y el sitemap lleva las fotos de la ficha.
test('the product title says Cartagena when it fits in 60 characters, and the sitemap lists its photos', async ({ page, request }) => {
  await page.goto(ficha(completa.slug))
  await expect(page).toHaveTitle(`${completa.name} en Cartagena — Serflow`)
  // Un nombre largo no cabe con la ciudad: solo el nombre.
  await page.goto(ficha(cero.slug))
  await expect(page).toHaveTitle(`${cero.name} — Serflow`)

  const sitemap = await (await request.get('/sitemap-0.xml')).text()
  const url = (slug: string) => sitemap.match(new RegExp(`<url><loc>[^<]+${ficha(slug)}</loc>.*?</url>`))?.[0] ?? ''
  const fotos = (slug: string) => [...url(slug).matchAll(/<image:image><image:loc>([^<]+)<\/image:loc><\/image:image>/g)].map((m) => m[1])
  // La completa tiene 3 fotos; la vacía, 1. Todas del host de Supabase, por https.
  expect(fotos(completa.slug)).toHaveLength(3)
  expect(fotos(vacia.slug)).toHaveLength(1)
  for (const f of fotos(completa.slug)) expect(f).toMatch(/^https:\/\/[^/]+\.supabase\.co\//)
  // Las páginas que no son fichas no llevan fotos.
  expect(sitemap.match(/<url><loc>[^<]+\/catalogo\/<\/loc>.*?<\/url>/)?.[0]).not.toContain('image:image')
})
