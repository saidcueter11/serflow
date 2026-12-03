# Software factory - serflow

Auditoría de partida: doc de Tempo "Software Factory Readiness Audit — serflow". Bases montadas en el PR #25 (CI + E2E).

## Reglas para agentes

Las leen los agentes de Tempo (Producto, Diseño, Feature Builder, Bug Fixer, PR Reviewer, Seguridad) antes de cada run y mandan sobre su prompt. Cambiar una regla = editar esta sección por PR. Hechos verificables, no aspiraciones: cada comando y ruta debe existir.

### Producto
- Catálogo web público de **Serflow**, tienda de prendas personalizadas en Cartagena, Colombia. Prod: https://serflowctg.com/ (dominio en `src/lib/site.mjs`; `serflowctg.netlify.app` redirige ahí)
- Usuarios: clientes que llegan sobre todo desde el celular, ven categorías y productos y piden por WhatsApp (`wa.me/573156481243`). No hay carrito, cuentas, pagos ni checkout: el CTA de cada producto abre WhatsApp con el link y la foto visible.
- El contenido (categorías, productos, promos, imágenes) se administra en el repo hermano `saidcueter11/serflow-admin` (Next.js) contra la misma Supabase. Un feature que necesita datos nuevos suele ser un par de PRs: este repo + serflow-admin (ver PR #20 y serflow-admin#11). Los agentes de este proyecto solo tocan este repo; si hace falta el lado admin, lo dicen en el issue.
- Principios: rápido en móvil, sitio estático (Astro SSG, se reconstruye en cada deploy), copy cercano en español de Colombia. Anti-patrones: agregar backend o lógica de servidor, librerías pesadas en el cliente, romper el flujo a WhatsApp.
- Dueño y único decisor: Said (no hay cliente externo). El producto va a cambiar: el backlog se arma desde cero en el board de Tempo. Los GitHub Issues anteriores (#8-#23) son históricos; no se trabajan ni se migran salvo que Said lo pida.

### Git y PRs
- Rama base: `master`. Ramas: `<feat|fix|docs|chore>/<ID>-<slug>` desde `origin/master`.
- Un PR por cambio, contra `master`. Si el cambio trae una migración nueva o necesita un cambio en serflow-admin, el cuerpo del PR lo dice arriba de todo.
- Commits y título del PR en inglés, conventional commits (`feat:`, `fix:`, `chore:`, `docs:`). El ID del issue va en el título. Cuerpo del PR en español o inglés, con qué cambió, cómo se probó y el link del deploy preview de Netlify.
- Todo PR que no esté listo para mergear va como draft (`gh pr create --draft`). `gh pr ready` solo con todo verde en el head y las revisiones al día.
- Solo Said mergea. Ningún agente mergea ni hace push a `master`.

### Verificación
- Local (todo permitido, son rápidos):
  - `npm run check` (astro check, typecheck)
  - `npm test` (Vitest, specs `src/**/*.test.ts`)
  - `npm run build && npm run e2e` (Playwright contra `astro preview` en http://localhost:4231). El build necesita `.env` con `PUBLIC_SUPABASE_URL` y `PUBLIC_SUPABASE_ANON_KEY` (ver `.env.example`); el build tarda ~2 min por el procesamiento de imágenes.
- CI (GitHub Actions), `ci` y `e2e` son gate para mergear:
  - Dónde corre: `ubuntu-latest` por defecto; con la variable del repo `CI_RUNS_ON=["self-hosted","macOS"]` todos los jobs corren en el Mac de Said (runner `said-mac-serflow`). Borrar la variable vuelve a GitHub.
  - `.github/workflows/ci.yml`, job `ci`: `npm run check` + `npm test`. Corre en PR y en push a `master`.
  - `.github/workflows/e2e.yml`, job `e2e`: build + `npm run e2e`. Corre en PR. Reporte en el artifact `playwright-report`.
  - `.github/workflows/supabase-migrations.yml`: job `dry-run` en PRs que tocan `supabase/` (lista las migraciones que se aplicarían en prod, con un rol de solo lectura; no corre en PRs de forks) y job `apply` en push a `master` (`supabase db push`, environment `production`).
- Netlify también publica un deploy preview por PR (`deploy-preview-<N>--serflowctg.netlify.app`); úsalo para capturas y QA visual.
- E2E: Playwright, specs en `e2e/`, proyectos `desktop` (Desktop Chrome) y `mobile` (Pixel 7). Sin auth (sitio público). Sin mocks: leen la Supabase real a través del build; promos y contenido editable se siembran con el proxy de `e2e/promos/server.mjs`, sin escribir en la base. Rojo antes / verde después: correr el spec nuevo local contra `master` (rojo) y contra la rama (verde), y pegar ambos resultados en el PR.
- Los specs importan `test` y `expect` de `e2e/fixtures/test.ts`, no de `@playwright/test`: da por visto el popup de promo de la portada (PRI-571), que es modal y taparía los clics. Solo `e2e/promo-popup.spec.ts` lo prueba.
- No usar `waitForTimeout`; esperar con `expect(...)` sobre elementos o URL. CI reintenta 2 veces; un test que pasa en reintento se reporta como flaky en el PR.
- Flakes conocidos: ninguno todavía.
- Excepciones sin E2E: cambios solo de docs, workflows o config. Se declaran en el cuerpo del PR con "Sin E2E: <motivo>".

### Datos y prod
- Una sola base: Supabase de prod. El sitio, los deploy previews, CI y el dev local leen la misma base con la anon key, solo lectura (RLS).
- Todo SQL nuevo va en `supabase/migrations/<YYYYMMDDHHMMSS>_<nombre>.sql` (Supabase CLI; hora UTC, posterior a la última migración), nunca suelto en `supabase/` ni en el SQL editor. Idempotente (`if not exists`, `drop policy if exists`) y aditivo (sin borrar ni renombrar columnas que el sitio o serflow-admin usen).
- Las migraciones se aplican solas al mergear a `master` (`supabase-migrations.yml`). Los agentes escriben el archivo y revisan el dry-run del PR, pero nunca corren `supabase db push`, `link` ni `migration repair` contra prod. Una migración ya mergeada no se edita: se corrige con una nueva. Todo PR con migración es zona sensible y pasa por Seguridad.
- Fuente única de migraciones para la base compartida con serflow-admin: si serflow-admin necesita un cambio de esquema, la migración se escribe en este repo.
- Storage: el `SELECT` sobre `storage.objects` va siempre `to authenticated`, nunca `to public`. Un bucket `public = true` sirve sus URLs sin esa policy, y con ella cualquiera lista los archivos con la anon key (PRI-426).
- Nunca correr `npm run phase1:seed` (`scripts/seed-supabase.mjs`): escribe en prod con la service-role key.
- Datos de prueba: no hay; los E2E usan el catálogo real y no deben depender de un producto específico (navegar por links, no por slugs fijos).
- Convenciones: solo se muestra lo que tiene `is_active = true`; orden por `sort_order`; las URLs usan `slug` (`/products/<categoría>`, `/catalogo/<categoría>/<slug>`, `/promos/<slug>`); `products.price` existe (nullable): solo el modal de la foto y la ficha del producto lo muestran, si el admin lo puso (PRI-433, PRI-529); el muro, la portada y el mensaje de WhatsApp no. La anon key no lee `stock` (PRI-424: grant por columnas); una columna nueva de `products` que el sitio deba leer necesita su `grant select (<col>) ... to anon` en una migración, y el sitio nunca pide `select('*')` de `products`. La portada abre a 1 s un popup (`PromoPopup`, PRI-571) con la promo `promos.destacada` si sigue vigente o, si no, la primera vigente; solo una puede estar destacada (índice único parcial) y serflow-admin la cambia con la RPC `set_promo_destacada`. "Disponible ahora" en la portada muestra solo los productos activos con `products.available_now` (PRI-123), que el cliente prende y apaga a mano en serflow-admin, sin vencimiento; sin ninguno, la portada no muestra la sección ni su link en la nav. Los E2E de esa sección van contra los builds sembrados (4232, 4240), nunca contra el real de 4231.

### Secretos
- Nunca imprimir ni commitear `SUPABASE_SERVICE_ROLE_KEY` (solo existe para el seed; no está en CI ni Netlify como variable del sitio).
- `PUBLIC_SUPABASE_URL` y `PUBLIC_SUPABASE_ANON_KEY` son públicas por diseño (van en el bundle); viven en Netlify y como secrets del repo para `e2e.yml`. `.env` está en `.gitignore`.
- `supabase-migrations.yml` usa dos secrets, nunca se imprimen ni se usan en otro workflow ni con `pull_request_target`:
  - `SUPABASE_DB_URL` (rol `postgres`, escritura total sobre prod): solo en el environment `production`, limitado a `master`; nunca como secret del repo.
  - `SUPABASE_DB_URL_RO` (rol `migrations_ro`, solo lee el historial de migraciones): secret del repo para el dry-run de los PRs.

### Zonas sensibles (disparan revisión de Seguridad)
- `supabase/**` (en especial `supabase/migrations/**`), `scripts/**`, `src/lib/supabase.ts`, `.github/workflows/**`, `netlify.toml`, `astro.config.mjs`, `package.json` (dependencias nuevas), y cualquier `set:html` o construcción de URLs con texto del usuario (`src/components/ContactForm.astro`, `src/components/ProductPreview.astro`), y `src/lib/business-overrides.mjs` y `src/lib/site-content.ts` (validan al leer los datos del admin).
- Modelo de amenaza: la anon key es pública, así que RLS es la única barrera. El público solo debe poder leer filas activas de `categories`, `products`, `promos`, `site_media`, `garment_colors` (y las `garment_photos` de sus colores activos), `hero_slides`, `service_cards`, `about_reasons`, las filas de `site_settings` y `site_sections`, y los buckets públicos de imágenes; escribir es solo para usuarios autenticados (serflow-admin). Toda policy nueva se revisa contra eso. El build solo baja fotos del host del proyecto propio (`src/lib/fotos-host.mjs`, `image.remotePatterns` y el filtro de `src/lib/products.ts`) y solo decodifica JPEG, PNG y WebP (`sharp.block` en `astro.config.mjs`). El texto del usuario que va a WhatsApp siempre pasa por `encodeURIComponent`.

### Diseño
- Serflow no vende por la web: el catálogo es un portafolio de trabajos (sin carrito; el precio sale solo en el modal y en la ficha cuando el admin lo pone, PRI-433) y los pedidos van por WhatsApp.
- Tocar una foto en el muro o en "Disponible ahora" lleva a la ficha del producto, `/catalogo/<categoría>/<slug>/` (PRI-529, `FichaProducto`), y la foto crece hasta su galería (view transition, `src/scripts/movimiento.ts`). El modal de foto (`PhotoModal`, `src/scripts/photo-modal.ts`) queda para las fotos de las promos. La ficha es: galería con lupa y visor, nombre, precio si lo hay, colores, descripción, pedir por WhatsApp (BarraPedir en el celular, sin WhatsAppFab) y "Más de <categoría>". Las viejas `/products/<categoría>/<slug>` redirigen ahí con 301 (`public/_redirects`).
- Design system de Serflow (PRI-121; oro viejo y sistema medido, PRI-286). "Noche caribe" es el nombre viejo: ya no describe el sistema, aunque siga en comentarios y canvases. Fuente de verdad: los canvases de `tempo/designs/design-system/` (foundations, buttons, labels, cards, media, business-info, states, app-shell, motion, personalizador). Antes de crear o revisar UI, consultar `asset_list` (Tempo) y reutilizar lo que hay; el tablero "Design System Debt" de cada familia que lo tenga dice qué falta migrar.
- Tokens en `src/styles/tokens.css` (lo importan `global.css` y el host del canvas). Usar las clases Tailwind de los tokens (`bg-primary` = fondo, `bg-surface`, `bg-surface-2`, `border-line`, `text-ink`, `text-muted`, `text-accent` = oro viejo `#C9A24A`, marca y único acento, `text-ok`, `text-danger`, `rounded-tile`, `rounded-card`, `font-display`, `font-body`, `fabric`). Nada de hex sueltos ni duraciones fijas. Fuente: una sola familia, Plus Jakarta Sans variable 400-700 (`font-display` y `font-body`); `font-titan`/`font-vend-sans` son legado.
- Sistema medido de la portada aprobada (canvas `portada-final`, valores medidos en heirest.com): rejilla, aire entre secciones y escala de letra con las variables `--pf-*` de `src/styles/tokens.css`, cada valor en 1280 / 390. Cada página es `<div class="pf"><main class="pf-v">`; las secciones usan `Section` (`.pf-sec`, `.pf-c`).
- Componentes nuevos en `src/components/ui/` (React estático: Astro los renderiza sin `client:*`, 0 KB de JS; sin hooks ni estado). La única isla es `PersonalizaPage` en `/personaliza` (`client:load`), con los componentes del personalizador. Controles de Tempo en `tempo/controls.ts` (el sitio no depende de `tempo-sdk`).
- Datos del negocio (WhatsApp, correo, horarios, dirección, mapa, redes) solo en `src/lib/business.ts`; para links de WhatsApp usar `whatsappUrl()`. El cliente los edita desde serflow-admin (tabla `site_settings`): `astro.config.mjs` lee y valida la fila al arrancar el build (`src/lib/business-overrides.mjs`) y los valores del código son el respaldo.
- Contenido de la portada editable desde serflow-admin (`src/lib/site-content.ts`): `site_sections`, `hero_slides`, `service_cards` y `about_reasons`. Lo vacío o inválido usa el texto del código, en `src/components/home/HomePage.tsx` y `src/pages/index.astro`. Los E2E que fijan ese texto van contra el build con tablas vacías (puerto 4232), para que una edición del cliente no ponga rojo el CI.
- Fotos: mientras llegan las del cliente se usan fotos de ejemplo del catálogo actual (`src/assets/images/`), nunca stock genérico ajeno al taller; se reemplazan cuando lleguen las reales. `PhotoSlot` sigue ocultándose si no recibe `src`. Una sola mascota visible por página. Las fotos que publica el admin se leen en el build y pasan siempre por `fotoRemota` (`src/lib/medios-build.ts`): valida la foto antes de pedírsela a Astro; si no sirve, se usa la del repo y el build no se cae.
- Mobile-first. Viewports de referencia: Pixel 7 y desktop (los mismos proyectos de Playwright).
- Motion con los tokens de duración, sin animaciones que bloqueen la navegación; respetar `prefers-reduced-motion`.
- Copy en español de Colombia, tono cercano e informal. Accesibilidad mínima: `alt` en imágenes, `aria-label` en botones con solo ícono, contraste sobre el fondo oscuro.
- App local: `npm run dev` en http://localhost:4231.

### Comunicación y tablero
- El board de Tempo es uno solo para toda la organización (prefijo `PRI-`) y lo comparten otros proyectos. Todo issue de serflow lleva el label `proj:serflow`: al crear uno, pásalo siempre; al buscar, filtra por él (vista "Serflow"). Nunca toques issues sin ese label.
- Canal de reporte: comentario en el issue de Tempo (no hay Slack conectado). Si algo necesita decisión de Said, el comentario empieza con "Decisión:".
- Stages que se usan: `new-idea`, `scoping`, `spec-concept-design`, `ready-for-dev`, `backlog`, `implementation`, `pr-review`, `merged`, `deployed-production`, `wont-do`, `duplicate`.
