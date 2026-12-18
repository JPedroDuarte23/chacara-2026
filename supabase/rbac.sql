-- RBAC: visitantes autenticados anonimamente podem consultar, mas não alterar dados.
-- Contas permanentes (e-mail/senha) podem participar. O organizador mantém as ações administrativas.
-- Execute depois de schema.sql e expenses.sql. Seguro para reexecução.

create or replace function public.is_registered_user()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select coalesce((select auth.jwt())->>'is_anonymous', 'true') = 'false';
$$;

revoke all on function public.is_registered_user() from public, anon;
grant execute on function public.is_registered_user() to authenticated;

-- Visitantes podem criar seu vínculo inicial para entrar e consultar o grupo,
-- mas não podem alterar o próprio perfil depois de entrar.
drop policy if exists "users can update their own membership" on public.group_members;
create policy "users can update their own membership" on public.group_members
  for update to authenticated
  using (public.is_registered_user() and (select auth.uid()) = user_id)
  with check (public.is_registered_user() and (select auth.uid()) = user_id);

-- O catálogo oficial continua sendo editável somente pelo organizador,
-- mas a conta do organizador precisa ser permanente.
drop policy if exists "owner can insert items" on public.items;
create policy "owner can insert items" on public.items
  for insert to authenticated
  with check (public.is_registered_user() and public.is_group_owner(group_id));

drop policy if exists "owner can update items" on public.items;
create policy "owner can update items" on public.items
  for update to authenticated
  using (public.is_registered_user() and public.is_group_owner(group_id))
  with check (public.is_registered_user() and public.is_group_owner(group_id));

drop policy if exists "owner can delete items" on public.items;
create policy "owner can delete items" on public.items
  for delete to authenticated
  using (public.is_registered_user() and public.is_group_owner(group_id));

-- Propostas: leitura continua liberada; criação e moderação exigem conta permanente.
drop policy if exists "users can create own suggestions" on public.suggestions;
create policy "users can create own suggestions" on public.suggestions
  for insert to authenticated
  with check (public.is_registered_user() and (select auth.uid()) = created_by);

drop policy if exists "owner can decide suggestions" on public.suggestions;
create policy "owner can decide suggestions" on public.suggestions
  for update to authenticated
  using (public.is_registered_user() and public.is_group_owner(group_id))
  with check (public.is_registered_user() and public.is_group_owner(group_id));

-- Votos: visitantes podem ver o placar, mas somente contas permanentes votam.
drop policy if exists "users can cast own votes" on public.votes;
create policy "users can cast own votes" on public.votes
  for insert to authenticated
  with check (public.is_registered_user() and (select auth.uid()) = user_id);

drop policy if exists "users can update own votes" on public.votes;
create policy "users can update own votes" on public.votes
  for update to authenticated
  using (public.is_registered_user() and (select auth.uid()) = user_id)
  with check (public.is_registered_user() and (select auth.uid()) = user_id);

-- Comentários: leitura pública aos membros autenticados; escrita somente com conta.
drop policy if exists "users can add own comments" on public.comments;
create policy "users can add own comments" on public.comments
  for insert to authenticated
  with check (public.is_registered_user() and (select auth.uid()) = user_id);

-- Checklist: visitantes visualizam o estado, contas permanentes podem atualizar.
drop policy if exists "authenticated users can write checks" on public.shopping_checks;
create policy "authenticated users can write checks" on public.shopping_checks
  for insert to authenticated
  with check (public.is_registered_user() and checked_by = (select auth.uid()));

drop policy if exists "authenticated users can update checks" on public.shopping_checks;
create policy "authenticated users can update checks" on public.shopping_checks
  for update to authenticated
  using (public.is_registered_user())
  with check (public.is_registered_user() and checked_by = (select auth.uid()));

-- Desabilita a reivindicação da organização por uma sessão anônima.
create or replace function public.claim_group_owner(p_slug text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  claimed_id uuid;
begin
  if auth.uid() is null or not public.is_registered_user() then
    return false;
  end if;

  update public.groups
     set owner_id = (select auth.uid())
   where slug = p_slug and owner_id is null
   returning id into claimed_id;

  if claimed_id is not null then
    return true;
  end if;

  return exists (
    select 1 from public.groups
    where slug = p_slug and owner_id = (select auth.uid())
  );
end;
$$;

revoke all on function public.claim_group_owner(text) from public, anon;
grant execute on function public.claim_group_owner(text) to authenticated;

-- A tabela expenses é opcional na instalação inicial. Atualiza suas políticas
-- somente se expenses.sql já tiver sido executado.
do $$
begin
  if to_regclass('public.expenses') is not null then
    execute 'drop policy if exists "members can create expenses" on public.expenses';
    execute $policy$
      create policy "members can create expenses" on public.expenses
      for insert to authenticated
      with check (
        public.is_registered_user()
        and (select auth.uid()) = created_by
        and exists (
          select 1 from public.group_members gm
          where gm.group_id = expenses.group_id
            and gm.user_id = (select auth.uid())
        )
      )
    $policy$;

    execute 'drop policy if exists "creators or owner can delete expenses" on public.expenses';
    execute $policy$
      create policy "creators or owner can delete expenses" on public.expenses
      for delete to authenticated
      using (
        public.is_registered_user()
        and (
          created_by = (select auth.uid())
          or public.is_group_owner(group_id)
        )
      )
    $policy$;
  end if;
end
$$;
