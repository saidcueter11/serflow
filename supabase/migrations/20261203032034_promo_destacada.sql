-- PRI-571: la promo principal sale en el popup de la portada. Solo una puede estar marcada (índice único parcial).
-- PRI-572 (serflow-admin) la cambia con set_promo_destacada: desmarca la anterior y marca la nueva en una sola llamada.
-- Lectura pública: la columna entra por la policy "Public can read active promos" (sin grants por columna en promos).
-- Idempotente.

alter table public.promos add column if not exists destacada boolean not null default false;

create unique index if not exists promos_una_destacada on public.promos (destacada) where destacada;

-- Security invoker: corre con los permisos de quien llama, así que pasa por la policy
-- "Authenticated can manage promos". Primero desmarca y luego marca, porque el índice se revisa fila por fila.
create or replace function public.set_promo_destacada(p_id uuid, p_on boolean)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if p_on then
    update public.promos set destacada = false where destacada and id <> p_id;
  end if;
  update public.promos set destacada = p_on where id = p_id;
  if not found then
    raise exception 'promo % not found', p_id using errcode = 'P0002';
  end if;
end;
$$;

revoke execute on function public.set_promo_destacada(uuid, boolean) from public, anon;
grant execute on function public.set_promo_destacada(uuid, boolean) to authenticated;
