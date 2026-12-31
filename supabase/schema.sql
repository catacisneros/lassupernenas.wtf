-- Pega todo esto en Supabase > SQL Editor y dale Run (una sola vez).

create table public.perfiles (
  id uuid primary key references auth.users on delete cascade,
  nombre text not null
);

-- Solo quien está en "perfiles" puede ver o tocar algo, aunque alguien más logre registrarse.
create function public.es_supernena() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.perfiles where id = (select auth.uid())) $$;

create table public.posts (
  id bigint generated always as identity primary key,
  autor uuid not null default auth.uid() references public.perfiles on delete cascade,
  texto text,
  enlace text check (enlace ~* '^https?://'),
  foto text,
  creado timestamptz not null default now(),
  check (coalesce(texto, enlace, foto) is not null)
);

create table public.reacciones (
  post bigint not null references public.posts on delete cascade,
  autor uuid not null default auth.uid() references public.perfiles on delete cascade,
  emoji text not null check (char_length(emoji) <= 8),
  primary key (post, autor, emoji)
);

-- Una sola fila: el próximo viaje.
create table public.proximo_viaje (
  id int primary key default 1 check (id = 1),
  lugar text,
  fechas text,
  presupuesto text,
  notas text,
  itinerario jsonb
);

alter table public.perfiles enable row level security;
alter table public.posts enable row level security;
alter table public.reacciones enable row level security;
alter table public.proximo_viaje enable row level security;

grant select on public.perfiles to authenticated;
grant select, insert, delete on public.posts, public.reacciones to authenticated;
grant select, insert, update on public.proximo_viaje to authenticated;

create policy "ver perfiles" on public.perfiles for select to authenticated using (public.es_supernena());

create policy "ver posts" on public.posts for select to authenticated using (public.es_supernena());
create policy "publicar" on public.posts for insert to authenticated with check (public.es_supernena() and autor = auth.uid());
create policy "borrar lo mío" on public.posts for delete to authenticated using (autor = auth.uid());

create policy "ver reacciones" on public.reacciones for select to authenticated using (public.es_supernena());
create policy "reaccionar" on public.reacciones for insert to authenticated with check (public.es_supernena() and autor = auth.uid());
create policy "quitar mi reacción" on public.reacciones for delete to authenticated using (autor = auth.uid());

create policy "viaje del grupo" on public.proximo_viaje for all to authenticated
  using (public.es_supernena()) with check (public.es_supernena());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fotos', 'fotos', false, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'image/gif']);

create policy "ver fotos" on storage.objects for select to authenticated
  using (bucket_id = 'fotos' and public.es_supernena());
create policy "subir fotos" on storage.objects for insert to authenticated
  with check (bucket_id = 'fotos' and public.es_supernena() and (storage.foldername(name))[1] = auth.uid()::text);

-- Después de crear los 3 usuarios en Authentication > Users, corre esto por cada persona:
-- insert into public.perfiles (id, nombre) select id, 'Apodo' from auth.users where email = 'usuario@lassupernenas.wtf';
