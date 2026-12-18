-- Chácara 2026 — hardening de RLS + convites individuais
-- Migração incremental: NÃO recria tabelas do planejamento e NÃO apaga dados.
-- Pré-requisitos: schema.sql e expenses.sql já executados.
-- Execute somente depois de publicar a versão do app que usa redeem_group_invite().
-- A migração remove as policies antigas das tabelas listadas e cria políticas restritivas.

begin;

-- Confirma que a estrutura esperada existe antes de alterar qualquer política.
do $$
begin
  if to_regclass('public.groups') is null
     or to_regclass('public.group_members') is null
     or to_regclass('public.items') is null
     or to_regclass('public.suggestions') is null
     or to_regclass('public.votes') is null
     or to_regclass('public.comments') is null
     or to_regclass('public.shopping_checks') is null
     or to_regclass('public.expenses') is null then
    raise exception 'Estrutura incompleta. Confirme schema.sql e expenses.sql antes desta migração.';
  end if;
end
$$;

-- Convites: somente hash do token fica armazenado; o token puro é exibido uma única vez.
create table if not exists public.group_invites (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups(id) on delete cascade,
  token_hash text not null unique,
  created_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  max_uses integer not null default 1 check (max_uses between 1 and 20),
  uses integer not null default 0 check (uses >= 0),
  revoked_at timestamptz,
  constraint group_invites_expiry_check check (expires_at > created_at)
);
create index if not exists group_invites_group_idx
  on public.group_invites(group_id, created_at desc);

alter table public.group_invites enable row level security;
revoke all on public.group_invites from anon, authenticated;

-- Helpers SECURITY DEFINER evitam recursão de RLS ao consultar group_members/groups.
create or replace function public.is_registered_user()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(((select auth.jwt())->>'is_anonymous')::boolean, false) = false
     and (select auth.uid()) is not null;
$$;

create or replace function public.is_group_member(p_group_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
set row_security = off
as $$
  select exists (
    select 1
    from public.group_members gm
    where gm.group_id = p_group_id
      and gm.user_id = (select auth.uid())
  );
$$;

create or replace function public.is_group_owner(p_group_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
set row_security = off
as $$
  select exists (
    select 1
    from public.groups g
    where g.id = p_group_id
      and g.owner_id = (select auth.uid())
  );
$$;

create or replace function public.is_suggestion_in_group(p_suggestion_id uuid, p_group_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
set row_security = off
as $$
  select exists (
    select 1 from public.suggestions s
    where s.id = p_suggestion_id and s.group_id = p_group_id
  );
$$;

create or replace function public.is_item_in_group(p_item_id text, p_group_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
set row_security = off
as $$
  select exists (
    select 1 from public.items i
    where i.id = p_item_id and i.group_id = p_group_id
  );
$$;

revoke all on function public.is_registered_user() from public, anon;
revoke all on function public.is_group_member(uuid) from public, anon;
revoke all on function public.is_group_owner(uuid) from public, anon;
revoke all on function public.is_suggestion_in_group(uuid,uuid) from public, anon;
revoke all on function public.is_item_in_group(text,uuid) from public, anon;
grant execute on function public.is_registered_user() to authenticated;
grant execute on function public.is_group_member(uuid) to authenticated;
grant execute on function public.is_group_owner(uuid) to authenticated;
grant execute on function public.is_suggestion_in_group(uuid,uuid) to authenticated;
grant execute on function public.is_item_in_group(text,uuid) to authenticated;


-- A função antiga de reivindicação também precisa respeitar o convite/membership.
-- Impede que alguém reivindique um grupo apenas conhecendo seu slug.
create or replace function public.claim_group_owner(p_slug text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $
declare
  v_group_id uuid;
  v_claimed_id uuid;
begin
  if (select auth.uid()) is null or not public.is_registered_user() then
    return false;
  end if;

  select g.id into v_group_id
  from public.groups g
  where g.slug = p_slug;

  if v_group_id is null or not public.is_group_member(v_group_id) then
    return false;
  end if;

  update public.groups
  set owner_id = (select auth.uid())
  where id = v_group_id and owner_id is null
  returning id into v_claimed_id;

  return v_claimed_id is not null
    or public.is_group_owner(v_group_id);
end;
$;

revoke all on function public.claim_group_owner(text) from public, anon;
grant execute on function public.claim_group_owner(text) to authenticated;

-- Criação de convite: somente organizador permanente. O token puro retorna uma única vez.
create or replace function public.create_group_invite(
  p_group_id uuid,
  p_valid_days integer default 7,
  p_max_uses integer default 1
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_token text;
begin
  if not public.is_registered_user()
     or not public.is_group_owner(p_group_id) then
    raise exception 'Sem permissão para criar convites.' using errcode = '42501';
  end if;

  if p_valid_days is null or p_valid_days < 1 or p_valid_days > 30 then
    raise exception 'A validade deve ser entre 1 e 30 dias.';
  end if;
  if p_max_uses is null or p_max_uses < 1 or p_max_uses > 20 then
    raise exception 'O limite de usos deve ser entre 1 e 20.';
  end if;

  v_token := encode(extensions.gen_random_bytes(32), 'hex');

  insert into public.group_invites
    (group_id, token_hash, created_by, expires_at, max_uses)
  values
    (p_group_id, encode(extensions.digest(v_token, 'sha256'), 'hex'),
     (select auth.uid()), now() + make_interval(days => p_valid_days), p_max_uses);

  return v_token;
end;
$$;

-- Resgate atômico: valida o token, cria membership e consome uso na mesma transação.
create or replace function public.redeem_group_invite(
  p_slug text,
  p_token text,
  p_display_name text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_group_id uuid;
  v_invite_id uuid;
  v_uses integer;
  v_max_uses integer;
begin
  if (select auth.uid()) is null or not public.is_registered_user() then
    raise exception 'Entre com uma conta Google ou e-mail para usar um convite.' using errcode = '42501';
  end if;

  if p_slug is null or length(p_slug) > 100
     or p_token is null or length(p_token) <> 64
     or p_display_name is null
     or length(trim(p_display_name)) < 1
     or length(trim(p_display_name)) > 28 then
    raise exception 'Convite ou apelido inválido.';
  end if;

  select g.id into v_group_id
  from public.groups g
  where g.slug = p_slug;

  if v_group_id is null then
    raise exception 'Grupo não encontrado.';
  end if;

  select gi.id, gi.uses, gi.max_uses
    into v_invite_id, v_uses, v_max_uses
  from public.group_invites gi
  where gi.group_id = v_group_id
    and gi.token_hash = encode(extensions.digest(p_token, 'sha256'), 'hex')
    and gi.revoked_at is null
    and gi.expires_at > now()
    and gi.uses < gi.max_uses
  for update;

  if v_invite_id is null then
    raise exception 'Convite inválido, expirado, revogado ou já utilizado.';
  end if;

  insert into public.group_members (group_id, user_id, display_name)
  values (v_group_id, (select auth.uid()), trim(p_display_name))
  on conflict (group_id, user_id)
  do update set display_name = excluded.display_name, updated_at = now();

  update public.group_invites
  set uses = uses + 1
  where id = v_invite_id;

  return v_group_id;
end;
$$;

create or replace function public.revoke_group_invite(p_invite_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_changed integer;
begin
  update public.group_invites gi
  set revoked_at = now()
  where gi.id = p_invite_id
    and gi.revoked_at is null
    and public.is_registered_user()
    and public.is_group_owner(gi.group_id);

  get diagnostics v_changed = row_count;
  return v_changed = 1;
end;
$$;

revoke all on function public.create_group_invite(uuid,integer,integer) from public, anon;
revoke all on function public.redeem_group_invite(text,text,text) from public, anon;
revoke all on function public.revoke_group_invite(uuid) from public, anon;
grant execute on function public.create_group_invite(uuid,integer,integer) to authenticated;
grant execute on function public.redeem_group_invite(text,text,text) to authenticated;
grant execute on function public.revoke_group_invite(uuid) to authenticated;

-- Remover TODAS as policies antigas das tabelas protegidas.
-- Isso evita que policies permissivas antigas continuem liberando acesso por OR.
do $$
declare
  t text;
  p record;
begin
  foreach t in array array[
    'groups','group_members','items','suggestions','votes',
    'comments','shopping_checks','expenses','group_invites'
  ]
  loop
    for p in
      select policyname
      from pg_policies
      where schemaname = 'public' and tablename = t
    loop
      execute format('drop policy %I on public.%I', p.policyname, t);
    end loop;
  end loop;
end
$$;

-- Garantir RLS e privilégios mínimos no PostgREST.
alter table public.groups enable row level security;
alter table public.group_members enable row level security;
alter table public.items enable row level security;
alter table public.suggestions enable row level security;
alter table public.votes enable row level security;
alter table public.comments enable row level security;
alter table public.shopping_checks enable row level security;
alter table public.expenses enable row level security;
alter table public.group_invites enable row level security;

revoke all on public.groups, public.group_members, public.items, public.suggestions,
  public.votes, public.comments, public.shopping_checks, public.expenses,
  public.group_invites from anon, authenticated;

grant select on public.groups, public.group_members, public.items, public.suggestions,
  public.votes, public.comments, public.shopping_checks, public.expenses to authenticated;
grant insert, update, delete on public.items to authenticated;
grant insert, update on public.suggestions, public.votes, public.shopping_checks to authenticated;
grant insert on public.comments, public.expenses to authenticated;

-- GROUPS: somente membros consultam o grupo.
create policy groups_read_members
on public.groups for select to authenticated
using (public.is_group_member(id));

-- MEMBERS: somente membros consultam apelidos; cada conta permanente altera o próprio apelido.
-- Não há INSERT/DELETE direto. A única entrada é redeem_group_invite().
create policy group_members_read_members
on public.group_members for select to authenticated
using (public.is_group_member(group_id));

create policy group_members_update_self
on public.group_members for update to authenticated
using (
  public.is_group_member(group_id)
  and user_id = (select auth.uid())
  and public.is_registered_user()
)
with check (
  public.is_group_member(group_id)
  and user_id = (select auth.uid())
  and public.is_registered_user()
);

-- ITEMS: membros leem; somente organizador permanente altera o catálogo.
create policy items_read_members
on public.items for select to authenticated
using (public.is_group_member(group_id));

create policy items_insert_owner
on public.items for insert to authenticated
with check (public.is_registered_user() and public.is_group_owner(group_id));

create policy items_update_owner
on public.items for update to authenticated
using (public.is_registered_user() and public.is_group_owner(group_id))
with check (public.is_registered_user() and public.is_group_owner(group_id));

create policy items_delete_owner
on public.items for delete to authenticated
using (public.is_registered_user() and public.is_group_owner(group_id));

-- SUGGESTIONS: membros leem e contas permanentes criam em seu próprio nome.
create policy suggestions_read_members
on public.suggestions for select to authenticated
using (public.is_group_member(group_id));

create policy suggestions_insert_members
on public.suggestions for insert to authenticated
with check (
  public.is_registered_user()
  and public.is_group_member(group_id)
  and created_by = (select auth.uid())
);

create policy suggestions_update_owner
on public.suggestions for update to authenticated
using (public.is_registered_user() and public.is_group_owner(group_id))
with check (public.is_registered_user() and public.is_group_owner(group_id));

-- VOTES: vínculo entre sugestão e grupo precisa corresponder.
create policy votes_read_members
on public.votes for select to authenticated
using (public.is_group_member(group_id));

create policy votes_insert_members
on public.votes for insert to authenticated
with check (
  public.is_registered_user()
  and public.is_group_member(group_id)
  and user_id = (select auth.uid())
  and public.is_suggestion_in_group(suggestion_id, group_id)
);

create policy votes_update_own
on public.votes for update to authenticated
using (
  public.is_registered_user()
  and public.is_group_member(group_id)
  and user_id = (select auth.uid())
  and public.is_suggestion_in_group(suggestion_id, group_id)
)
with check (
  public.is_registered_user()
  and public.is_group_member(group_id)
  and user_id = (select auth.uid())
  and public.is_suggestion_in_group(suggestion_id, group_id)
);

-- COMMENTS: membros leem; contas permanentes comentam em seu próprio nome.
create policy comments_read_members
on public.comments for select to authenticated
using (public.is_group_member(group_id));

create policy comments_insert_members
on public.comments for insert to authenticated
with check (
  public.is_registered_user()
  and public.is_group_member(group_id)
  and user_id = (select auth.uid())
  and public.is_suggestion_in_group(suggestion_id, group_id)
);

-- CHECKLIST: somente membros permanentes podem alterar; item precisa pertencer ao grupo.
create policy checks_read_members
on public.shopping_checks for select to authenticated
using (public.is_group_member(group_id));

create policy checks_insert_members
on public.shopping_checks for insert to authenticated
with check (
  public.is_registered_user()
  and public.is_group_member(group_id)
  and checked_by = (select auth.uid())
  and public.is_item_in_group(item_id, group_id)
);

create policy checks_update_members
on public.shopping_checks for update to authenticated
using (public.is_registered_user() and public.is_group_member(group_id))
with check (
  public.is_registered_user()
  and public.is_group_member(group_id)
  and checked_by = (select auth.uid())
  and public.is_item_in_group(item_id, group_id)
);

-- EXPENSES: somente membros leem; contas permanentes lançam; autor ou organizador remove.
create policy expenses_read_members
on public.expenses for select to authenticated
using (public.is_group_member(group_id));

create policy expenses_insert_members
on public.expenses for insert to authenticated
with check (
  public.is_registered_user()
  and public.is_group_member(group_id)
  and created_by = (select auth.uid())
);

create policy expenses_delete_creator_or_owner
on public.expenses for delete to authenticated
using (
  public.is_registered_user()
  and public.is_group_member(group_id)
  and (
    created_by = (select auth.uid())
    or public.is_group_owner(group_id)
  )
);

commit;

-- Pós-migração: confira policies e confirme que não há acesso anon.
-- select tablename, policyname, cmd, roles, qual, with_check
-- from pg_policies where schemaname='public' order by tablename, policyname;
