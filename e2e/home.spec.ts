import { devices, expect, test } from '@playwright/test'
import { ADDRESS } from '../src/lib/business'

// PRI-413: fixed copy lives on the build with empty content tables, so a client edit can't turn these red.
test.use({ baseURL: 'http://localhost:4232' })

// PRI-129 ("B ajustada"): the business data shows up once, and WhatsApp has one generic entry (the floating button)
// plus the hero call to action. The header carries no WhatsApp button anymore.
test('home: address and hours once, map visible, WhatsApp only in the hero and the floating button', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1, name: 'Bienvenido a Serflow' })).toBeVisible()

  const visitanos = page.locator('#visitanos')
  await expect(visitanos.getByTitle('Mapa de Serflow en Cartagena')).toBeAttached()
  await expect(page.getByText(ADDRESS!, { exact: true })).toHaveCount(1)
  await expect(page.getByText('Lunes a sábado')).toHaveCount(1)

  await expect(page.locator('header a[href*="wa.me"]')).toHaveCount(0)
  await expect(page.locator('main a[href*="wa.me"]')).toHaveCount(1)
  await expect(page.getByRole('link', { name: 'Escríbenos por WhatsApp' }).last()).toBeVisible()
})

test('header "Visítanos" goes to the map', async ({ page, isMobile }) => {
  await page.goto('/')
  if (isMobile) await page.getByLabel('Abrir menú').click()
  await page.getByRole('link', { name: 'Visítanos' }).filter({ visible: true }).first().click()
  await expect(page).toHaveURL(/#visitanos$/)
  await expect(page.locator('#visitanos')).toBeInViewport()
})

// PRI-563: con reducir movimiento el carrusel sigue, con un fundido: sin zoom ni desplazamiento. La barra de la foto
// que se ve está llena y las demás vacías, sin irse llenando (PRI-286).
test('with reduced motion the hero photos change with a fade, without zoom, and only the bar of the one showing is full', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const slides = page.locator('.hero-carousel figure')
  // El reloj del carrusel, quieto en un instante (ms desde que arrancó).
  const en = (ms: number) => page.evaluate((ms) => document.querySelectorAll('.hero-carousel *').forEach((el) => el.getAnimations().forEach((a) => (a.pause(), (a.currentTime = ms)))), ms)
  await en(500)
  await expect(slides.first()).toHaveCSS('opacity', '1')
  await expect(slides.first().locator('img')).toBeVisible()
  await expect(slides.nth(1)).toHaveCSS('opacity', '0')
  await expect(slides.first().locator('img')).toHaveCSS('animation-name', 'none')
  // Cambian: la animación de la segunda corre y solo mueve la opacidad.
  const props = await slides.nth(1).evaluate((f) =>
    f.getAnimations().flatMap((a) => (a.effect as KeyframeEffect).getKeyframes().flatMap((k) => Object.keys(k).filter((p) => !['offset', 'computedOffset', 'easing', 'composite'].includes(p)))),
  )
  expect(new Set(props)).toEqual(new Set(['opacity']))
  const bars = page.locator('.hero-carousel .anim-bar')
  await expect(bars).toHaveCount(4)
  await expect(bars.first()).toHaveCSS('transform', 'none')
  await expect(bars.nth(1)).toHaveCSS('transform', 'matrix(0, 0, 0, 1, 0, 0)')
  await expect(bars.first()).toHaveCSS('animation-name', /^sf-bar-quieta-/)

  // Cuando le toca a la segunda: ella se ve y su barra está llena.
  await en(6500)
  await expect(slides.nth(1)).toHaveCSS('opacity', '1')
  await expect(slides.first()).toHaveCSS('opacity', '0')
  await expect(bars.nth(1)).toHaveCSS('transform', 'none')
  await expect(bars.first()).toHaveCSS('transform', 'matrix(0, 0, 0, 1, 0, 0)')
})

// PRI-432: el carrusel se pausa con el mouse encima o con el foco del teclado, y sigue cuando se van.
test('hero carousel pauses under the mouse and on keyboard focus', async ({ page, isMobile }) => {
  test.skip(isMobile, 'mouse and keyboard')
  await page.goto('/')
  const hero = page.locator('.hero-carousel')
  const slide = hero.locator('.anim-slide').first()
  await expect(slide).toHaveCSS('animation-play-state', 'running')
  for (let i = 0; i < 20 && !(await hero.evaluate((h) => h.contains(document.activeElement))); i++) await page.keyboard.press('Tab')
  await expect(slide).toHaveCSS('animation-play-state', 'paused')
  await page.evaluate(() => (document.activeElement as HTMLElement).blur())
  await expect(slide).toHaveCSS('animation-play-state', 'running')
  await hero.hover()
  await expect(slide).toHaveCSS('animation-play-state', 'paused')
})

// PRI-432: en el celular el :hover se queda pegado después de un toque; tocar el hero no detiene el carrusel.
for (const nombre of ['Pixel 7', 'iPhone 13'] as const) {
  test.describe(`hero carousel on ${nombre}`, () => {
    const { defaultBrowserType: _, ...dispositivo } = devices[nombre]
    test.use(dispositivo)

    test('a tap on the hero after scrolling does not stop it', async ({ page }, info) => {
      test.skip(info.project.name !== 'mobile', 'one run per device')
      await page.goto('/')
      const hero = page.locator('.hero-carousel')
      const slide = hero.locator('.anim-slide').first()
      await page.evaluate(() => scrollTo(0, 120))
      await expect.poll(() => page.evaluate(() => scrollY)).toBe(120)
      const box = (await hero.boundingBox())!
      // Sobre la foto, lejos del texto y del botón.
      await page.touchscreen.tap(box.x + box.width - 30, box.y + box.height * 0.45)
      await expect(slide).toHaveCSS('animation-play-state', 'running')
    })
  })
}

// PRI-286: portada nueva. Hero a sangre en carrusel (las 4 fotos), Diseña la tuya arriba, sin ticker ni "Nuevo", y
// Visítanos al final con el mapa plegado.
test('hero carousel full-bleed with 4 photos, sections in the new order, folded map', async ({ page }) => {
  await page.goto('/')
  const hero = page.locator('.hero-carousel')
  const box = (await hero.boundingBox())!
  expect(box.x).toBe(0)
  expect(box.width).toBeCloseTo(page.viewportSize()!.width, 0)
  await expect(hero.locator('figure img')).toHaveCount(4)
  await expect(hero.locator('.anim-bar')).toHaveCount(4)
  await expect(hero.locator('figcaption')).toHaveCount(0)

  const ys = []
  for (const id of ['#personaliza-titulo', '#que-hacemos', '#disponible', '#quienes-somos', '#visitanos']) {
    ys.push((await page.locator(id).boundingBox())!.y)
  }
  expect(ys).toEqual([...ys].sort((a, b) => a - b))
  expect(ys[0]).toBeGreaterThan(box.y + box.height)

  await expect(page.locator('.anim-ticker')).toHaveCount(0)
  await expect(page.locator('main').getByText('Nuevo', { exact: true })).toHaveCount(0)
  await expect(page.getByRole('link', { name: 'Diseñar mi prenda' })).toHaveAttribute('href', '/personaliza/')
  // Mapa plegado: el de Google no se pinta hasta tocarlo.
  await expect(page.locator('#visitanos details')).not.toHaveAttribute('open')
  await expect(page.locator('#visitanos').getByTitle('Mapa de Serflow en Cartagena')).toBeHidden()
})

// PRI-414: la foto de "Diseña la tuya" se renderiza dos veces (celular y desktop) y una siempre está en display: none.
// filter visible descarta esa y también una foto de 0x0, que es el bug: debe quedar exactamente una con tamaño.
for (const width of [390, 768]) {
  test(`"Diseña la tuya" shows its photo at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 })
    await page.goto('/')
    const fotos = page.locator('section[aria-labelledby="personaliza-titulo"] img')
    await expect(fotos.filter({ visible: true })).toHaveCount(1)
  })
}
