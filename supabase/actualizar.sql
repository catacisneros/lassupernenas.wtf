-- Pone la base al día: perfiles, viajes, uñas y recos.
-- Pega todo esto en Supabase > SQL Editor y dale Run, después de schema.sql.
-- Se puede correr las veces que sea: no borra ni repite nada.

-- PERFILES: foto y estado. Cada quien edita solo lo suyo.
alter table public.perfiles add column if not exists estado text, add column if not exists foto text;
alter table public.perfiles drop constraint if exists nombre_valido, drop constraint if exists estado_valido, drop constraint if exists foto_valida;
alter table public.perfiles
  add constraint nombre_valido check (char_length(btrim(nombre)) between 1 and 30) not valid,
  add constraint estado_valido check (char_length(estado) <= 80),
  add constraint foto_valida check (foto like id::text || '/%');
grant update (nombre, estado, foto) on public.perfiles to authenticated;
drop policy if exists "editar mi perfil" on public.perfiles;
create policy "editar mi perfil" on public.perfiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

-- VIAJES: varios, con fechas para saber cuáles ya pasaron.
do $$ begin
  if to_regclass('public.viajes') is null then
    create table public.viajes (
      id bigint generated always as identity primary key,
      lugar text,
      fechas text,
      presupuesto text,
      notas text,
      itinerario jsonb,
      creado timestamptz not null default now()
    );
    -- Trae el viaje que ya estaba guardado. La tabla vieja (proximo_viaje) queda intacta de respaldo.
    insert into public.viajes (lugar, fechas, presupuesto, notas, itinerario)
    select lugar, fechas, presupuesto, notas, itinerario from public.proximo_viaje;
  end if;
end $$;
alter table public.viajes add column if not exists desde date, add column if not exists hasta date;
alter table public.viajes drop constraint if exists fechas_en_orden;
alter table public.viajes add constraint fechas_en_orden check (hasta >= desde);

-- UÑAS: las nuestras, y las ideas de cada semana.
create table if not exists public.unas (
  id bigint generated always as identity primary key,
  autor uuid not null default auth.uid() references public.perfiles on delete cascade,
  foto text not null check (foto like autor::text || '/%'),
  fecha date not null default current_date,
  nota text check (char_length(nota) <= 200),
  creado timestamptz not null default now()
);
create table if not exists public.inspo (
  semana date primary key,
  ideas jsonb,
  creado timestamptz not null default now()
);

-- RECOS. La categoría es texto libre: la lista vive en lib/recos.ts.
create table if not exists public.recos (
  id bigint generated always as identity primary key,
  autor uuid not null default auth.uid() references public.perfiles on delete cascade,
  categoria text not null check (char_length(categoria) <= 30),
  titulo text not null check (char_length(btrim(titulo)) between 1 and 200),
  nota text check (char_length(nota) <= 500),
  enlace text check (enlace ~* '^https?://'),
  imagen text check (imagen ~* '^https://'),
  creado timestamptz not null default now()
);

-- PERMISOS: solo el grupo entra; lo que publica cada quien solo lo borra ella.
alter table public.viajes enable row level security;
alter table public.unas enable row level security;
alter table public.inspo enable row level security;
alter table public.recos enable row level security;
grant select, insert, update, delete on public.viajes to authenticated;
grant select, insert, delete on public.unas, public.recos to authenticated;
grant select, insert, update on public.inspo to authenticated;

drop policy if exists "viajes del grupo" on public.viajes;
create policy "viajes del grupo" on public.viajes for all to authenticated
  using (public.es_supernena()) with check (public.es_supernena());
drop policy if exists "inspo del grupo" on public.inspo;
create policy "inspo del grupo" on public.inspo for all to authenticated
  using (public.es_supernena()) with check (public.es_supernena());

drop policy if exists "ver uñas" on public.unas;
create policy "ver uñas" on public.unas for select to authenticated using (public.es_supernena());
drop policy if exists "subir uñas" on public.unas;
create policy "subir uñas" on public.unas for insert to authenticated with check (public.es_supernena() and autor = auth.uid());
drop policy if exists "borrar mis uñas" on public.unas;
create policy "borrar mis uñas" on public.unas for delete to authenticated using (autor = auth.uid());

drop policy if exists "ver recos" on public.recos;
create policy "ver recos" on public.recos for select to authenticated using (public.es_supernena());
drop policy if exists "recomendar" on public.recos;
create policy "recomendar" on public.recos for insert to authenticated with check (public.es_supernena() and autor = auth.uid());
drop policy if exists "borrar mis recos" on public.recos;
create policy "borrar mis recos" on public.recos for delete to authenticated using (autor = auth.uid());

-- Avisa a la API que hay tablas nuevas.
notify pgrst, 'reload schema';
