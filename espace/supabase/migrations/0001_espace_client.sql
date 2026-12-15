-- Espace client LP Design : schéma, sécurité (RLS) et stockage des fichiers.
-- À exécuter une fois dans Supabase : SQL Editor → coller ce fichier → Run.

-- ───────────────────────── Profils ─────────────────────────
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  full_name text,
  role text not null default 'client' check (role in ('client', 'admin')),
  created_at timestamptz not null default now()
);

-- Un profil est créé automatiquement à chaque nouvel utilisateur (invitation).
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data ->> 'full_name', ''))
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- ───────────────────────── Sites ─────────────────────────
create table if not exists public.sites (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  name text not null,
  domain text,
  plan text not null default 'concierge' check (plan in ('aucun', 'concierge', 'gerant')),
  reseaux text not null default 'aucun' check (reseaux in ('aucun', 'essentiel', 'actif')),
  pages text[] not null default array['Accueil', 'Horaires', 'Tarifs', 'Contact'],
  umami_website_id text,
  created_at timestamptz not null default now()
);
create index if not exists sites_owner_idx on public.sites (owner_id);

-- ───────────────────────── Demandes ─────────────────────────
create table if not exists public.requests (
  id uuid primary key default gen_random_uuid(),
  site_id uuid not null references public.sites (id) on delete cascade,
  author_id uuid not null references public.profiles (id),
  kind text not null check (kind in ('modification', 'contenu', 'bug', 'autre')),
  title text not null check (char_length(title) between 1 and 140),
  page text,
  current_content text,
  new_content text check (char_length(new_content) <= 5000),
  wants text[] not null default '{}',
  status text not null default 'recue' check (status in ('recue', 'en_cours', 'a_valider', 'en_ligne', 'refusee')),
  preview_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists requests_site_idx on public.requests (site_id, created_at desc);
create index if not exists requests_status_idx on public.requests (status);

create table if not exists public.request_files (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.requests (id) on delete cascade,
  path text not null,
  name text not null,
  kind text not null default 'client' check (kind in ('client', 'apercu')),
  uploaded_by uuid not null references public.profiles (id),
  created_at timestamptz not null default now()
);

create table if not exists public.request_messages (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.requests (id) on delete cascade,
  author_id uuid not null references public.profiles (id),
  body text not null check (char_length(body) between 1 and 3000),
  created_at timestamptz not null default now()
);

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$ begin new.updated_at = now(); return new; end $$;
drop trigger if exists requests_touch on public.requests;
create trigger requests_touch before update on public.requests
  for each row execute function public.touch_updated_at();

-- Quota : le Concierge a droit à 3 demandes de modification par mois civil.
create or replace function public.check_quota()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  v_plan text; v_count int;
begin
  if new.kind <> 'modification' or public.is_admin() then return new; end if;
  select plan into v_plan from public.sites where id = new.site_id;
  if v_plan = 'concierge' then
    select count(*) into v_count from public.requests
      where site_id = new.site_id and kind = 'modification'
        and created_at >= date_trunc('month', now());
    if v_count >= 3 then
      raise exception 'QUOTA_ATTEINT' using hint = 'Le Concierge inclut 3 demandes de modification par mois.';
    end if;
  elsif v_plan = 'aucun' then
    raise exception 'SANS_ABONNEMENT';
  end if;
  return new;
end $$;
drop trigger if exists requests_quota on public.requests;
create trigger requests_quota before insert on public.requests
  for each row execute function public.check_quota();

-- Le client valide un aperçu : seule transition qu'il peut faire lui-même.
create or replace function public.approve_request(p_id uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  update public.requests r set status = 'en_cours'
  from public.sites s
  where r.id = p_id and r.site_id = s.id and s.owner_id = auth.uid() and r.status = 'a_valider';
  if not found then raise exception 'NON_AUTORISE'; end if;
  insert into public.request_messages (request_id, author_id, body)
  values (p_id, auth.uid(), '✓ Aperçu validé, vous pouvez publier.');
end $$;

-- ───────────────────────── Sécurité (RLS) ─────────────────────────
alter table public.profiles enable row level security;
alter table public.sites enable row level security;
alter table public.requests enable row level security;
alter table public.request_files enable row level security;
alter table public.request_messages enable row level security;

drop policy if exists "profil lisible" on public.profiles;
create policy "profil lisible" on public.profiles for select using (id = auth.uid() or public.is_admin());
drop policy if exists "profil admin" on public.profiles;
create policy "profil admin" on public.profiles for update using (public.is_admin());

drop policy if exists "sites lisibles" on public.sites;
create policy "sites lisibles" on public.sites for select using (owner_id = auth.uid() or public.is_admin());
drop policy if exists "sites admin" on public.sites;
create policy "sites admin" on public.sites for all using (public.is_admin()) with check (public.is_admin());

create or replace function public.owns_site(p_site uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.sites where id = p_site and owner_id = auth.uid());
$$;
create or replace function public.can_see_request(p_req uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select public.is_admin() or exists (
    select 1 from public.requests r join public.sites s on s.id = r.site_id
    where r.id = p_req and s.owner_id = auth.uid());
$$;

drop policy if exists "demandes lisibles" on public.requests;
create policy "demandes lisibles" on public.requests for select using (public.is_admin() or public.owns_site(site_id));
drop policy if exists "demandes creees par le client" on public.requests;
create policy "demandes creees par le client" on public.requests for insert
  with check ((public.owns_site(site_id) and author_id = auth.uid() and status = 'recue') or public.is_admin());
drop policy if exists "demandes admin" on public.requests;
create policy "demandes admin" on public.requests for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "fichiers lisibles" on public.request_files;
create policy "fichiers lisibles" on public.request_files for select using (public.can_see_request(request_id));
drop policy if exists "fichiers ajoutes" on public.request_files;
create policy "fichiers ajoutes" on public.request_files for insert
  with check (public.can_see_request(request_id) and uploaded_by = auth.uid() and (kind = 'client' or public.is_admin()));

drop policy if exists "messages lisibles" on public.request_messages;
create policy "messages lisibles" on public.request_messages for select using (public.can_see_request(request_id));
drop policy if exists "messages ajoutes" on public.request_messages;
create policy "messages ajoutes" on public.request_messages for insert
  with check (public.can_see_request(request_id) and author_id = auth.uid());

-- ───────────────────────── Stockage des fichiers ─────────────────────────
-- Bucket privé ; chemin : <site_id>/<request_id>/<fichier>
insert into storage.buckets (id, name, public, file_size_limit)
values ('uploads', 'uploads', false, 52428800)
on conflict (id) do nothing;

drop policy if exists "uploads lecture" on storage.objects;
create policy "uploads lecture" on storage.objects for select
  using (bucket_id = 'uploads' and (public.is_admin() or public.owns_site(((storage.foldername(name))[1])::uuid)));
drop policy if exists "uploads ecriture" on storage.objects;
create policy "uploads ecriture" on storage.objects for insert
  with check (bucket_id = 'uploads' and (public.is_admin() or public.owns_site(((storage.foldername(name))[1])::uuid)));

-- ───────────────────────── Premier administrateur ─────────────────────────
-- Après votre première connexion, exécutez (avec votre e-mail) :
--   update public.profiles set role = 'admin' where email = 'vous@exemple.fr';
