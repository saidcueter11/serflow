// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import react from '@astrojs/react'
import sitemap from '@astrojs/sitemap'
import { readFile, writeFile } from 'node:fs/promises'
import sharp from 'sharp'
import { loadEnv } from 'vite'
import { loadBusinessOverrides } from './src/lib/business-overrides.mjs'
import { esUrlPermitida, hostDeFotos } from './src/lib/fotos-host.mjs'
import { MARCA_REDIRECTS, itemSitemap, loadSeoBuild } from './src/lib/seo-build.mjs'
import { SITE_URL } from './src/lib/site.mjs'

// PRI-127: serflow-admin lee /build.json para saber si ya salió lo publicado. La hora se toma aquí, antes de leer
// Supabase: con la del final del build, uno que leyó los datos antes de publicar haría decir "Ya salió" al panel.
const builtAt = new Date().toISOString()

// PRI-150, PRI-421: el build solo decodifica JPEG, PNG y WebP. sharp 0.34.4 tenía avisos de RCE en los demás decodificadores
// y mira los bytes, no el tipo declarado. El bloqueo es de todo el proceso, así que también cubre la optimización de Astro.
sharp.block({ operation: ['VipsForeignLoadHeif', 'VipsForeignLoadSvg', 'VipsForeignLoadNsgif', 'VipsForeignLoadTiff', 'VipsForeignLoadVips'] })

// PRI-413: datos del negocio editables. business.ts los lee también en la isla del personalizador, así que van inyectados
// al compilar y no en una consulta por componente. Sin datos, se usan los valores del código. Si la lectura falla, el build
// falla como con el catálogo y queda lo publicado; dev, check y preview siguen con los valores del código.
const env = loadEnv(process.env.NODE_ENV ?? 'production', process.cwd(), 'PUBLIC_')
const business = await loadBusinessOverrides(env.PUBLIC_SUPABASE_URL, env.PUBLIC_SUPABASE_ANON_KEY).catch((err) => {
  if (process.argv.includes('build')) throw err
  console.warn(`[site_settings] usando los datos del código: ${err.message}`)
  return {}
})

const fotosHost = hostDeFotos(env)

// PRI-525: lastmod y fotos (PRI-563) del sitemap y 301 de las URLs viejas de las fotos. Mismo manejo que los datos del negocio.
const seo = await loadSeoBuild(env.PUBLIC_SUPABASE_URL, env.PUBLIC_SUPABASE_ANON_KEY, (url) => esUrlPermitida(url, env)).catch((err) => {
  if (process.argv.includes('build')) throw err
  console.warn(`[seo] sin lastmod, fotos ni redirects de slugs: ${err.message}`)
  return { lastmod: new Map(), fotos: new Map(), redirects: [] }
})

// https://astro.build/config
export default defineConfig({
  site: `${SITE_URL}/`,
  image: {
    // PRI-423: solo el proyecto propio. Un proyecto ajeno de Supabase podría responder distinto cuando Astro vuelve a bajar la foto.
    remotePatterns: fotosHost ? [{ protocol: 'https', hostname: fotosHost }] : [],
  },
  // PRI-555: la fuente sale del sitio (src/assets/fonts, OFL), no de Google: sin dos dominios más antes del primer pintado
  // y con un fallback de métricas ajustadas (size-adjust), así el texto no se mueve cuando llega. Solo el subset latin
  // de Google (cubre el español; lo que no traiga sale en el fallback); Layout.astro la precarga.
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'Plus Jakarta Sans',
      cssVariable: '--font-jakarta',
      fallbacks: ['sans-serif'],
      options: {
        variants: [
          {
            src: ['./src/assets/fonts/plus-jakarta-sans-latin.woff2'],
            weight: '400 700',
            style: 'normal',
            display: 'swap',
          },
        ],
      },
    },
  ],
  prefetch: {
    // Touch has no hover: prefetch visible links so a tap doesn't wait on the network (PRI-120).
    // Astro falls back to tap on 2G/saveData.
    defaultStrategy: 'viewport',
    prefetchAll: true,
  },
  vite: {
    plugins: [tailwindcss()],
    define: { __SITE_BUSINESS__: JSON.stringify(business) },
    // PRI-436: el worker que quita fondos es un módulo (onnxruntime-web es ESM).
    worker: { format: 'es' },
  },
  server: {
    allowedHosts: true,
    port: 4231,
  },

  integrations: [
    react(),
    sitemap({ serialize: (item) => itemSitemap(item, seo) }),
    {
      name: 'build-json',
      hooks: {
        'astro:build:done': async ({ dir }) => {
          await writeFile(new URL('build.json', dir), JSON.stringify({ builtAt }))
          // PRI-525: un 301 por cada URL vieja de una foto (product_slug_redirects). PRI-563: en la marca de public/_redirects,
          // antes de la regla general de /products, que si no la gana y la manda en dos saltos.
          const redirects = new URL('_redirects', dir)
          const reglas = await readFile(redirects, 'utf8')
          if (!reglas.includes(MARCA_REDIRECTS)) throw new Error(`public/_redirects sin la línea "${MARCA_REDIRECTS}"`)
          await writeFile(redirects, reglas.replace(MARCA_REDIRECTS, [MARCA_REDIRECTS, ...seo.redirects].join('\n')))
        },
      },
    },
  ]
});