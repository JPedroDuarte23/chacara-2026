-- Lista administrativa de convites: nunca retorna o token nem seu hash.
-- Execute depois de security_invites.sql.
create or replace function public.list_group_invites(p_group_id uuid)
returns table (
  invite_id uuid,
  created_at timestamptz,
  expires_at timestamptz,
  max_uses integer,
  uses integer,
  revoked_at timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select gi.id, gi.created_at, gi.expires_at, gi.max_uses, gi.uses, gi.revoked_at
  from public.group_invites gi
  where gi.group_id = p_group_id
    and public.is_registered_user()
    and public.is_group_owner(p_group_id)
  order by gi.created_at desc;
$$;

revoke all on function public.list_group_invites(uuid) from public, anon;
grant execute on function public.list_group_invites(uuid) to authenticated;
