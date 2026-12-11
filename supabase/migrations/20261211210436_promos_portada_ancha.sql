-- PRI-13: portada ancha de la promo, un recorte 2:1 de la misma foto que la portada (banner_url o la primera foto) para
-- el hero de /promos/<slug>/ desde 48rem. La escribe serflow-admin (misma URL pública del bucket que banner_url); null =
-- sin portada ancha, el sitio muestra la portada de siempre. Idempotente y aditivo. promos no tiene grant por columnas
-- (solo products, 20261108054500): anon ya lee la columna nueva con el grant de tabla y la policy de filas activas.

alter table public.promos add column if not exists banner_wide_url text;
