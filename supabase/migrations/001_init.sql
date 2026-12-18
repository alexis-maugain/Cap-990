-- Sauvegarde par utilisateur : chacun ne lit et n'écrit que sa propre ligne.
create table public.user_state (
  user_id uuid primary key references auth.users on delete cascade,
  data jsonb not null check (pg_column_size(data) < 8000000),
  updated_at timestamptz not null default now()
);
alter table public.user_state enable row level security;
create policy "lire le sien" on public.user_state for select to authenticated using ((select auth.uid()) = user_id);
create policy "creer le sien" on public.user_state for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "modifier le sien" on public.user_state for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Questions générées : seules les questions vérifiées sont visibles dans l'app. L'écriture est réservée au serveur.
create table public.items (
  id text primary key, part int not null check (part between 5 and 7), payload jsonb not null,
  status text not null default 'draft' check (status in ('draft','verified','rejected')), review jsonb, created_at timestamptz not null default now()
);
alter table public.items enable row level security;
create policy "lire les questions verifiees" on public.items for select to anon, authenticated using (status = 'verified');

-- Limite d'usage du coach IA : 30 questions par jour et par personne.
create table public.coach_usage (user_id uuid references auth.users on delete cascade, day date not null default current_date, n int not null default 0, primary key (user_id, day));
alter table public.coach_usage enable row level security;
create function public.use_coach(uid uuid) returns boolean language sql security definer set search_path = '' as $$
  insert into public.coach_usage as c (user_id, n) values (uid, 1) on conflict (user_id, day) do update set n = c.n + 1 where c.n < 30 returning true;
$$;
revoke execute on function public.use_coach(uuid) from public, anon, authenticated;
grant execute on function public.use_coach(uuid) to service_role;
