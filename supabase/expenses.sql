-- Controle de gastos compartilhados do Réveillon na chácara.
-- Execute este arquivo uma única vez no SQL Editor do Supabase.
-- Não reexecute supabase/schema.sql para instalar esta funcionalidade.

create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups(id) on delete cascade,
  description text not null check (char_length(trim(description)) between 1 and 100),
  amount numeric(12,2) not null check (amount > 0),
  expense_type text not null check (expense_type in ('common','alcohol')),
  expense_date date not null default current_date,
  paid_by text not null check (char_length(trim(paid_by)) between 1 and 60),
  created_by uuid references auth.users(id) on delete set null,
  created_name text not null,
  created_at timestamptz not null default now()
);

create index if not exists expenses_group_date_idx
  on public.expenses(group_id, expense_date desc, created_at desc);

alter table public.expenses enable row level security;
revoke all on public.expenses from anon, authenticated;
grant select, insert, delete on public.expenses to authenticated;

drop policy if exists "authenticated users can read expenses" on public.expenses;
create policy "authenticated users can read expenses"
  on public.expenses for select to authenticated using (true);

drop policy if exists "members can create expenses" on public.expenses;
create policy "members can create expenses"
  on public.expenses for insert to authenticated
  with check (
    (select auth.uid()) = created_by
    and exists (
      select 1 from public.group_members gm
      where gm.group_id = expenses.group_id
        and gm.user_id = (select auth.uid())
    )
  );

drop policy if exists "creators or owner can delete expenses" on public.expenses;
create policy "creators or owner can delete expenses"
  on public.expenses for delete to authenticated
  using (
    created_by = (select auth.uid())
    or public.is_group_owner(group_id)
  );

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'expenses'
  ) then
    alter publication supabase_realtime add table public.expenses;
  end if;
end
$$;
