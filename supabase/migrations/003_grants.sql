-- Droits écrits noir sur blanc : ne dépend pas des réglages par défaut du projet Supabase.
revoke all on public.user_state, public.items, public.coach_usage from anon, authenticated;
grant select, insert, update on public.user_state to authenticated;
grant select on public.items to anon, authenticated;
grant all on public.user_state, public.items, public.coach_usage to service_role;
