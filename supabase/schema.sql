-- =====================================================================
--  Ton profil façon 2006 — schéma Supabase
--  À coller dans Supabase > SQL Editor > New query, puis "Run".
-- =====================================================================

-- ---------- 1. Le profil (une seule ligne, la tienne) -----------------
create table if not exists public.profile (
  id          int primary key default 1 check (id = 1),
  owner       uuid not null references auth.users(id) on delete cascade,
  data        jsonb not null default '{}'::jsonb,
  custom_css  text  not null default '',
  custom_html text  not null default '',
  views       bigint not null default 0,
  updated_at  timestamptz not null default now()
);

alter table public.profile enable row level security;

drop policy if exists "profil lisible par tous" on public.profile;
create policy "profil lisible par tous"
  on public.profile for select using (true);

drop policy if exists "seul le proprio modifie" on public.profile;
create policy "seul le proprio modifie"
  on public.profile for update to authenticated
  using (auth.uid() = owner) with check (auth.uid() = owner);

-- date de "dernière connexion" mise à jour à chaque sauvegarde
create or replace function public.touch_profile() returns trigger
language plpgsql as $$
begin
  if current_user in ('authenticated', 'anon') then
    new.views := old.views;        -- le compteur ne se modifie que par add_view()
    new.updated_at := now();       -- sauvegarde depuis l'éditeur
  end if;
  return new;
end $$;

drop trigger if exists touch_profile on public.profile;
create trigger touch_profile before update on public.profile
  for each row execute function public.touch_profile();

-- compteur de visites (appelé par la page publique)
create or replace function public.add_view() returns bigint
language plpgsql security definer set search_path = public as $$
declare v bigint;
begin
  update public.profile set views = views + 1 where id = 1 returning views into v;
  return v;
end $$;
revoke all on function public.add_view() from public;
grant execute on function public.add_view() to anon, authenticated;

-- ---------- 2. Les commentaires des visiteurs -------------------------
create table if not exists public.comments (
  id         bigint generated always as identity primary key,
  author     text not null check (char_length(btrim(author)) between 1 and 40),
  link       text check (link   is null or (char_length(link)   <= 300 and link   ~* '^https?://')),
  avatar     text check (avatar is null or (char_length(avatar) <= 500 and avatar ~* '^https://')),
  body       text not null check (char_length(btrim(body)) between 1 and 2000),
  created_at timestamptz not null default now()
);

alter table public.comments enable row level security;

drop policy if exists "commentaires lisibles par tous" on public.comments;
create policy "commentaires lisibles par tous"
  on public.comments for select using (true);

drop policy if exists "tout le monde peut commenter" on public.comments;
create policy "tout le monde peut commenter"
  on public.comments for insert to anon, authenticated with check (true);

drop policy if exists "le proprio supprime" on public.comments;
create policy "le proprio supprime"
  on public.comments for delete to authenticated
  using (auth.uid() = (select owner from public.profile where id = 1));

-- anti-spam simple : date forcée + 5 commentaires max par minute (tous visiteurs confondus)
create or replace function public.comments_guard() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.created_at := now();
  if (select count(*) from public.comments
      where created_at > now() - interval '1 minute') >= 5 then
    raise exception 'Trop de commentaires d''un coup, réessaie dans une minute.';
  end if;
  return new;
end $$;

drop trigger if exists comments_guard on public.comments;
create trigger comments_guard before insert on public.comments
  for each row execute function public.comments_guard();

-- ---------- 3. Stockage des images et des MP3 -------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 52428800, array[
  'image/png','image/jpeg','image/gif','image/webp','image/x-icon','image/vnd.microsoft.icon',
  'audio/mpeg','audio/mp3','audio/mp4','audio/x-m4a','audio/aac','audio/wav','audio/x-wav','audio/ogg'
])
on conflict (id) do nothing;

drop policy if exists "media: proprio ajoute" on storage.objects;
create policy "media: proprio ajoute" on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and auth.uid() = (select owner from public.profile where id = 1));

drop policy if exists "media: proprio modifie" on storage.objects;
create policy "media: proprio modifie" on storage.objects for update to authenticated
  using (bucket_id = 'media' and auth.uid() = (select owner from public.profile where id = 1));

drop policy if exists "media: proprio supprime" on storage.objects;
create policy "media: proprio supprime" on storage.objects for delete to authenticated
  using (bucket_id = 'media' and auth.uid() = (select owner from public.profile where id = 1));

-- =====================================================================
--  DERNIÈRE ÉTAPE (après avoir créé ton compte dans Authentication > Users) :
--  remplace l'adresse ci-dessous par la tienne, puis exécute SEULEMENT ces lignes.
-- =====================================================================
-- insert into public.profile (owner)
-- select id from auth.users where email = 'ton-email@exemple.com'
-- on conflict (id) do update set owner = excluded.owner;
