-- Admin functions: only the owner's confirmed account, checked against auth.users (not just the email claim in the token).
create or replace function public.hx_is_owner() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(lower(auth.jwt() ->> 'email'), '') = 'kernddf@gmail.com'
     and exists (select 1 from auth.users u where u.id = auth.uid() and lower(u.email) = 'kernddf@gmail.com' and u.email_confirmed_at is not null);
$$;
revoke all on function public.hx_is_owner() from public, anon, authenticated;
-- hx_admin_stats() and hx_admin_feedback_done(bigint) now start with: if not public.hx_is_owner() then raise exception 'not allowed'; end if;
revoke all on function public.hx_admin_stats() from public, anon;
revoke all on function public.hx_admin_feedback_done(bigint) from public, anon;
grant execute on function public.hx_admin_stats() to authenticated;
grant execute on function public.hx_admin_feedback_done(bigint) to authenticated;
