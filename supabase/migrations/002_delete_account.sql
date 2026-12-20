-- Chacun peut supprimer son propre compte, et seulement le sien. La sauvegarde part avec (on delete cascade).
create function public.delete_my_account() returns void language sql security definer set search_path = '' as $$
  delete from auth.users where id = (select auth.uid());
$$;
revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
