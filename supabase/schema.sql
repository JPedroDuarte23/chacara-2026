-- Réveillon na Chácara — schema inicial do Supabase
-- Execute este arquivo uma vez no SQL Editor do projeto Supabase.
-- O front-end usa somente a chave publicável (anon). NUNCA use service_role no navegador.

create extension if not exists pgcrypto;

create table if not exists public.groups (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  start_date date not null default date '2026-12-30',
  end_date date not null default date '2027-01-03',
  people integer not null default 12 check (people > 0),
  owner_id uuid references auth.users(id) on delete set null,
  rest_economic numeric(12,2) not null default 1447.60,
  rest_base numeric(12,2) not null default 1713.69,
  rest_premium numeric(12,2) not null default 1997.47,
  created_at timestamptz not null default now()
);

alter table public.items add column if not exists item_number integer;
alter table public.items add column if not exists purchase_stop text;

create table if not exists public.group_members (
  group_id uuid not null references public.groups(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 28),
  joined_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (group_id, user_id)
);

create table if not exists public.items (
  id text primary key,
  group_id uuid not null references public.groups(id) on delete cascade,
  name text not null,
  category text not null default 'Outro',
  quantity text,
  item_number integer,
  purchase_stop text,
  price_economic numeric(12,2),
  price_base numeric(12,2),
  price_premium numeric(12,2),
  optional_key text,
  is_active boolean not null default true,
  is_shopping_item boolean not null default true,
  already_acquired boolean not null default false,
  note text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

alter table public.items add column if not exists already_acquired boolean not null default false;

create table if not exists public.suggestions (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups(id) on delete cascade,
  kind text not null check (kind in ('add','remove','edit')),
  item_id text references public.items(id) on delete set null,
  target_name text,
  title text not null,
  details text,
  quantity text,
  item_number integer,
  purchase_stop text,
  category text,
  proposed_price numeric(12,2) check (proposed_price is null or proposed_price >= 0),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_name text,
  created_by uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  decided_by uuid references auth.users(id) on delete set null,
  decided_at timestamptz
);

create table if not exists public.votes (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups(id) on delete cascade,
  suggestion_id uuid not null references public.suggestions(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  value smallint not null check (value in (-1,1)),
  created_at timestamptz not null default now(),
  unique (suggestion_id, user_id)
);

create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups(id) on delete cascade,
  suggestion_id uuid not null references public.suggestions(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  display_name text not null,
  body text not null check (char_length(body) between 1 and 300),
  created_at timestamptz not null default now()
);

create table if not exists public.shopping_checks (
  group_id uuid not null references public.groups(id) on delete cascade,
  item_id text not null references public.items(id) on delete cascade,
  checked boolean not null default false,
  checked_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now(),
  primary key (group_id, item_id)
);

create index if not exists items_group_active_idx on public.items(group_id, is_active);
create index if not exists suggestions_group_status_idx on public.suggestions(group_id, status, created_at desc);
create index if not exists votes_suggestion_idx on public.votes(suggestion_id);
create index if not exists comments_suggestion_idx on public.comments(suggestion_id, created_at);

-- RLS: somente usuários autenticados (neste app, sessões anônimas do Supabase) acessam o quadro.
alter table public.groups enable row level security;
alter table public.group_members enable row level security;
alter table public.items enable row level security;
alter table public.suggestions enable row level security;
alter table public.votes enable row level security;
alter table public.comments enable row level security;
alter table public.shopping_checks enable row level security;

revoke all on public.groups, public.group_members, public.items, public.suggestions, public.votes, public.comments, public.shopping_checks from anon, authenticated;
grant select on public.groups to authenticated;
grant select, insert, update on public.group_members to authenticated;
grant select, insert, update, delete on public.items to authenticated;
grant select, insert, update on public.suggestions to authenticated;
grant select, insert, update on public.votes to authenticated;
grant select, insert on public.comments to authenticated;
grant select, insert, update on public.shopping_checks to authenticated;

-- Helpers de autorização. O usuário que assumir o grupo pode moderar propostas e editar o catálogo oficial.
create or replace function public.is_group_owner(p_group_id uuid)
returns boolean
language sql
stable
as $$
  select exists (
    select 1 from public.groups g
    where g.id = p_group_id and g.owner_id = (select auth.uid())
  );
$$;

create or replace function public.claim_group_owner(p_slug text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  claimed_id uuid;
begin
  if auth.uid() is null then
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

revoke all on function public.is_group_owner(uuid) from public, anon;
grant execute on function public.is_group_owner(uuid) to authenticated;
revoke all on function public.claim_group_owner(text) from public, anon;
grant execute on function public.claim_group_owner(text) to authenticated;

-- Groups
 drop policy if exists "authenticated users can read groups" on public.groups;
create policy "authenticated users can read groups" on public.groups for select to authenticated using (true);

-- Members: qualquer participante do link pode ver a lista de apelidos; só altera o próprio perfil.
drop policy if exists "authenticated users can read members" on public.group_members;
create policy "authenticated users can read members" on public.group_members for select to authenticated using (true);
drop policy if exists "users can add their own membership" on public.group_members;
create policy "users can add their own membership" on public.group_members for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "users can update their own membership" on public.group_members;
create policy "users can update their own membership" on public.group_members for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Catalog: leitura do grupo; escrita apenas pelo organizador.
drop policy if exists "authenticated users can read items" on public.items;
create policy "authenticated users can read items" on public.items for select to authenticated using (true);
drop policy if exists "owner can insert items" on public.items;
create policy "owner can insert items" on public.items for insert to authenticated with check (public.is_group_owner(group_id));
drop policy if exists "owner can update items" on public.items;
create policy "owner can update items" on public.items for update to authenticated using (public.is_group_owner(group_id)) with check (public.is_group_owner(group_id));
drop policy if exists "owner can delete items" on public.items;
create policy "owner can delete items" on public.items for delete to authenticated using (public.is_group_owner(group_id));

-- Sugestões: todos leem e criam; somente o organizador altera o status.
drop policy if exists "authenticated users can read suggestions" on public.suggestions;
create policy "authenticated users can read suggestions" on public.suggestions for select to authenticated using (true);
drop policy if exists "users can create own suggestions" on public.suggestions;
create policy "users can create own suggestions" on public.suggestions for insert to authenticated with check ((select auth.uid()) = created_by);
drop policy if exists "owner can decide suggestions" on public.suggestions;
create policy "owner can decide suggestions" on public.suggestions for update to authenticated using (public.is_group_owner(group_id)) with check (public.is_group_owner(group_id));

-- Votos: todos veem o placar, cada participante altera somente o próprio voto.
drop policy if exists "authenticated users can read votes" on public.votes;
create policy "authenticated users can read votes" on public.votes for select to authenticated using (true);
drop policy if exists "users can cast own votes" on public.votes;
create policy "users can cast own votes" on public.votes for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "users can update own votes" on public.votes;
create policy "users can update own votes" on public.votes for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Comentários: todos leem; cada participante envia comentários em seu próprio nome.
drop policy if exists "authenticated users can read comments" on public.comments;
create policy "authenticated users can read comments" on public.comments for select to authenticated using (true);
drop policy if exists "users can add own comments" on public.comments;
create policy "users can add own comments" on public.comments for insert to authenticated with check ((select auth.uid()) = user_id);

-- Checklist: qualquer participante pode marcar/desmarcar itens comuns.
drop policy if exists "authenticated users can read checks" on public.shopping_checks;
create policy "authenticated users can read checks" on public.shopping_checks for select to authenticated using (true);
drop policy if exists "authenticated users can write checks" on public.shopping_checks;
create policy "authenticated users can write checks" on public.shopping_checks for insert to authenticated with check ((select auth.uid()) is not null);
drop policy if exists "authenticated users can update checks" on public.shopping_checks;
create policy "authenticated users can update checks" on public.shopping_checks for update to authenticated using ((select auth.uid()) is not null) with check ((select auth.uid()) is not null);

-- Cria o grupo. Os 59 itens abaixo somam o orçamento-base integral, sem saldo oculto.
insert into public.groups (slug,name,start_date,end_date,people,rest_economic,rest_base,rest_premium)
values ('reveillon-chacara-2026','Réveillon na chácara',date '2026-12-30',date '2027-01-03',12,0,0,0)
on conflict (slug) do update set
  name=excluded.name,
  start_date=excluded.start_date,
  end_date=excluded.end_date,
  people=excluded.people,
  rest_economic=excluded.rest_economic,
  rest_base=excluded.rest_base,
  rest_premium=excluded.rest_premium;

-- Catálogo completo: 59 itens, valores-base e paradas conforme cotação detalhada fornecida.
delete from public.items where group_id in (select id from public.groups where slug='reveillon-chacara-2026');
insert into public.items (id,group_id,name,category,quantity,item_number,purchase_stop,price_economic,price_base,price_premium,optional_key,is_active,is_shopping_item,note)
select v.id,g.id,v.name,v.category,v.quantity,v.item_number,v.purchase_stop,null,v.base,null,v.optional_key,true,true,v.note
from public.groups g
cross join (values
 ('item-01','Picanha Bovina (peça a vácuo)','Carnes do Churrasco','3,0 kg',1,'2 · Swift / Vácuo',224.70,null,'Parada de compra: 2 · Swift / Vácuo.'),
 ('item-02','Bife Ancho / Entrecôte (peça a vácuo)','Carnes do Churrasco','3,0 kg',2,'2 · Swift / Vácuo',179.70,null,'Parada de compra: 2 · Swift / Vácuo.'),
 ('item-03','Maminha (1,5 kg) + Fraldinha (1,5 kg) a vácuo','Carnes do Churrasco','3,0 kg',3,'2 · Swift / Vácuo',158.70,null,'Parada de compra: 2 · Swift / Vácuo.'),
 ('item-04','Baby Beef ou Bife de Chorizo (peça a vácuo)','Carnes do Churrasco','2,0 kg',4,'2 · Swift / Vácuo',131.80,null,'Parada de compra: 2 · Swift / Vácuo.'),
 ('item-05','Bananinha Bovina / Entrecostela (a vácuo)','Carnes do Churrasco','1,5 kg',5,'2 · Swift / Vácuo',71.85,null,'Parada de compra: 2 · Swift / Vácuo.'),
 ('item-06','Tulipa de Frango / Meio da Asa congelada lacrada','Carnes do Churrasco','3,0 kg',6,'2 · Swift / Vácuo',86.70,null,'Parada de compra: 2 · Swift / Vácuo.'),
 ('item-07','Espetinho de Coração de Frango Temperado lacrado','Carnes do Churrasco','1,0 kg (1 emb.)',7,'2 · Swift / Vácuo',57.90,null,'Parada de compra: 2 · Swift / Vácuo.'),
 ('item-08','Medalhão de Frango com Bacon congelado lacrado','Carnes do Churrasco','1,0 kg (2×500 g)',8,'2 · Swift / Vácuo',53.80,null,'Parada de compra: 2 · Swift / Vácuo.'),
 ('item-09','Panceta Suína Temperada (peça a vácuo)','Carnes do Churrasco','1,0 kg',9,'2 · Swift / Vácuo',31.90,null,'Parada de compra: 2 · Swift / Vácuo.'),
 ('item-10','Linguiça de Pernil Recheada c/ Queijo Coalho a vácuo','Carnes do Churrasco','1,0 kg',10,'1 · Atacarejo',29.79,null,'Parada de compra: 1 · Atacarejo.'),
 ('item-11','Linguiça Toscana tradicional a vácuo','Carnes do Churrasco','1,5 kg',11,'1 · Atacarejo',26.85,null,'Parada de compra: 1 · Atacarejo.'),
 ('item-12','Queijo Coalho em Espeto (49 espetos)','Churrasco & Brasa','7 pct (49 un.)',12,'1 · Atacarejo',125.30,null,'Parada de compra: 1 · Atacarejo.'),
 ('item-13','Pão de Alho Tradicional/Bolinha (25 un.)','Churrasco & Brasa','5 pct (25 un.)',13,'1 · Atacarejo',59.50,null,'Parada de compra: 1 · Atacarejo.'),
 ('item-14','Carvão Vegetal 5 kg (1/turno + 1 reserva)','Churrasco & Brasa','5 sacos (25 kg)',14,'1 · Atacarejo',149.50,null,'Parada de compra: 1 · Atacarejo.'),
 ('item-15','Sal Grosso 1 kg (2 pct) + Acendedor Gel 500 g + Fósforo','Churrasco & Brasa','1 kit brasa',15,'1 · Atacarejo',18.28,null,'Parada de compra: 1 · Atacarejo.'),
 ('item-16','Arroz Branco Tipo 1 (Churrasco 7/12 + Strogonoff)','Churrasco & Brasa','1 pct (2 kg)',16,'1 · Atacarejo',11.59,null,'Parada de compra: 1 · Atacarejo.'),
 ('item-17','Farofa Pronta Tradicional 400 g','Churrasco & Brasa','1 pct (400 g)',17,'1 · Atacarejo',6.49,null,'Parada de compra: 1 · Atacarejo.'),
 ('item-18','Kit Molhos: Alho 500 ml + Pimenta/Tasty + Barbecue','Churrasco & Brasa','3 frascos',18,'1 · Atacarejo',32.59,'molhos','Parada de compra: 1 · Atacarejo.'),
 ('item-19','Kit Chimichurri (3 sachês 20 g) + Azeite Extra Virgem 500 ml','Churrasco & Brasa','1 kit (3+1)',19,'1 · Atacarejo',38.27,'molhos','Parada de compra: 1 · Atacarejo.'),
 ('item-20','Suco Néctar Comum 1 L (Café da manhã / dia a dia)','Bebidas & Gelo','17 un. (17,0 L)',20,'1 · Atacarejo',149.43,null,'Parada de compra: 1 · Atacarejo.'),
 ('item-21','Suco de Laranja Natural One 1,7 L (Refeições)','Bebidas & Gelo','6 un. (10,2 L)',21,'1 · Atacarejo',83.94,null,'Parada de compra: 1 · Atacarejo.'),
 ('item-22','Suco de Uva Integral 1,5 L (Refeições)','Bebidas & Gelo','4 un. (6,0 L)',22,'1 · Atacarejo',63.60,null,'Parada de compra: 1 · Atacarejo.'),
 ('item-23','Refrigerante 2 L (Coca-Cola / Guaraná Antarctica)','Bebidas & Gelo','7 un. (14,0 L)',23,'1 · Atacarejo',80.43,null,'Parada de compra: 1 · Atacarejo.'),
 ('item-24','Água Mineral sem Gás 1,5 L','Bebidas & Gelo','30 un. (45,0 L)',24,'1 · Atacarejo',65.70,null,'Parada de compra: 1 · Atacarejo.'),
 ('item-25','Gelo Comum em Cubos 5 kg (25 kg chegada + 25 kg 01/01)','Bebidas & Gelo','10 sacos (50 kg)',25,'3 · Hortifrúti/Gelo',119.00,null,'Parada de compra: 3 · Hortifrúti/Gelo.'),
 ('item-26','Pão de Forma Pullman Tradicional 480 g','Café da Manhã','6 pct',26,'1 · Atacarejo',47.94,null,'Parada de compra: 1 · Atacarejo.'),
 ('item-27','Requeijão Cremoso Tradicional 200 g','Café da Manhã','6 potes',27,'1 · Atacarejo',50.94,null,'Parada de compra: 1 · Atacarejo.'),
 ('item-28','Margarina Cremosa com Sal 500 g','Café da Manhã','2 potes',28,'1 · Atacarejo',18.18,null,'Parada de compra: 1 · Atacarejo.'),
 ('item-29','Leite Integral UHT 1 L (p/ ~6 integrantes)','Café da Manhã','6 L',29,'1 · Atacarejo',31.14,null,'Parada de compra: 1 · Atacarejo.'),
 ('item-30','Achocolatado em Pó 400 g (Nescau / Toddy)','Café da Manhã','1 un. (400 g)',30,'1 · Atacarejo',8.99,null,'Parada de compra: 1 · Atacarejo.'),
 ('item-31','Café Solúvel Granulado 200 g (dispensa filtro/coador)','Café da Manhã','1 vidro (200 g)',31,'1 · Atacarejo',35.90,null,'Parada de compra: 1 · Atacarejo.'),
 ('item-32','Pão de Queijo Congelado 1 kg (1 kg/manhã × 4 dias)','Café da Manhã','4 pct (4,0 kg)',32,'1 · Atacarejo',91.60,'paes-queijo','Parada de compra: 1 · Atacarejo.'),
 ('item-33','Salsicha Hot Dog (Pacote 3 kg)','Hot Dog, Strogonoff & Burger','1 pct (3,0 kg)',33,'1 · Atacarejo',31.90,null,'Parada de compra: 1 · Atacarejo.'),
 ('item-34','Pão de Hot Dog (30 unidades)','Hot Dog, Strogonoff & Burger','3 pct (30 un.)',34,'1 · Atacarejo',35.97,null,'Parada de compra: 1 · Atacarejo.'),
 ('item-35','Molho de Tomate Tradicional 300 g (Hot Dog + Strogonoff)','Hot Dog, Strogonoff & Burger','4 sachês',35,'1 · Atacarejo',11.96,null,'Parada de compra: 1 · Atacarejo.'),
 ('item-36','Batata Palha Tradicional/Extrafina (Hot Dog + Strogonoff)','Hot Dog, Strogonoff & Burger','2 pct (800 g)',36,'1 · Atacarejo',31.98,null,'Parada de compra: 1 · Atacarejo.'),
 ('item-37','Milho Verde em Conserva 170 g (Hot Dog)','Hot Dog, Strogonoff & Burger','2 un. (170 g)',37,'1 · Atacarejo',5.58,'milho','Parada de compra: 1 · Atacarejo.'),
 ('item-38','Filé de Peito de Frango Congelado IQF (Strogonoff s/ champ.)','Hot Dog, Strogonoff & Burger','3,0 kg (3×1 kg)',38,'1 · Atacarejo',59.70,null,'Parada de compra: 1 · Atacarejo.'),
 ('item-39','Creme de Leite 200 g (Strogonoff)','Hot Dog, Strogonoff & Burger','6 cx',39,'1 · Atacarejo',22.14,null,'Parada de compra: 1 · Atacarejo.'),
 ('item-40','Ketchup (2×397 g) + Mostarda (1×255 g)','Hot Dog, Strogonoff & Burger','3 frascos',40,'1 · Atacarejo',37.70,null,'Parada de compra: 1 · Atacarejo.'),
 ('item-41','Maionese Tradicional 500 g (Hot Dog + Burger)','Hot Dog, Strogonoff & Burger','2 potes',41,'1 · Atacarejo',23.98,null,'Parada de compra: 1 · Atacarejo.'),
 ('item-42','Hambúrguer Bovino Congelado 150–180 g (24 un.)','Hot Dog, Strogonoff & Burger','24 un.',42,'2 · Swift / Vácuo',165.36,null,'Parada de compra: 2 · Swift / Vácuo.'),
 ('item-43','Pão de Hambúrguer Tradicional / Brioche (24 un.)','Hot Dog, Strogonoff & Burger','4 pct (24 un.)',43,'1 · Atacarejo',56.76,null,'Parada de compra: 1 · Atacarejo.'),
 ('item-44','Queijo Cheddar Fatiado Polenghi (32 fatias)','Hot Dog, Strogonoff & Burger','2 emb.',44,'1 · Atacarejo',53.80,null,'Parada de compra: 1 · Atacarejo.'),
 ('item-45','Batata Pré-Frita Congelada 2 kg (Hambúrguer)','Hot Dog, Strogonoff & Burger','1 pct (2,0 kg)',45,'1 · Atacarejo',24.90,'batatas','Parada de compra: 1 · Atacarejo.'),
 ('item-46','Tomate (1,2 kg Vinagrete 7/12 + 0,5 kg Burger)','Hortifrúti','1,7 kg',46,'3 · Hortifrúti/Gelo',19.55,null,'Parada de compra: 3 · Hortifrúti/Gelo.'),
 ('item-47','Cebola (0,5 kg Vinagrete + 0,8 kg Cozinha)','Hortifrúti','1,3 kg',47,'3 · Hortifrúti/Gelo',10.27,null,'Parada de compra: 3 · Hortifrúti/Gelo.'),
 ('item-48','Pimentão Verde (0,3 kg) + Cheiro-Verde (1 maço) + Alface (2 pés)','Hortifrúti','1 kit frescos',48,'3 · Hortifrúti/Gelo',16.50,null,'Parada de compra: 3 · Hortifrúti/Gelo.'),
 ('item-49','Batata Inglesa para Purê (Hot Dog)','Hortifrúti','1,5 kg',49,'3 · Hortifrúti/Gelo',10.35,'batatas','Parada de compra: 3 · Hortifrúti/Gelo.'),
 ('item-50','Leite Condensado 395 g (Pavê de Bis)','Sobremesa (Pavê de Bis)','3 cx',50,'1 · Atacarejo',19.47,'pave','Parada de compra: 1 · Atacarejo.'),
 ('item-51','Creme de Leite 200 g (Pavê de Bis)','Sobremesa (Pavê de Bis)','4 cx',51,'1 · Atacarejo',14.76,'pave','Parada de compra: 1 · Atacarejo.'),
 ('item-52','Chocolate Meio Amargo (barras p/ Ganache)','Sobremesa (Pavê de Bis)','3 barras',52,'1 · Atacarejo',32.97,'pave','Parada de compra: 1 · Atacarejo.'),
 ('item-53','Chocolate Bis Lacta 100,8 g','Sobremesa (Pavê de Bis)','2 cx',53,'1 · Atacarejo',14.98,'pave','Parada de compra: 1 · Atacarejo.'),
 ('item-54','Biscoito Maizena 300–350 g','Sobremesa (Pavê de Bis)','1 pct',54,'1 · Atacarejo',4.70,'pave','Parada de compra: 1 · Atacarejo.'),
 ('item-55','Kit Despensa (Óleo 900 ml + Vinagre + Sal Ref. + Açúcar + Alho)','Despensa & Limpeza','1 kit básico',55,'1 · Atacarejo',29.97,null,'Parada de compra: 1 · Atacarejo.'),
 ('item-56','Papel Toalha (3 rolos) + Guardanapos (4 pct c/ 50 un.)','Despensa & Limpeza','1 kit papel',56,'1 · Atacarejo',24.90,null,'Parada de compra: 1 · Atacarejo.'),
 ('item-57','Papel Alumínio (2 rolos) + Filme PVC','Despensa & Limpeza','1 kit cozinha',57,'1 · Atacarejo',17.90,null,'Parada de compra: 1 · Atacarejo.'),
 ('item-58','Sacos de Lixo Reforçados 100 L (2 pct) + Detergente (2) + Esponja','Despensa & Limpeza','1 kit limpeza',58,'1 · Atacarejo',38.40,null,'Parada de compra: 1 · Atacarejo.'),
 ('item-59','Papel Higiênico Folha Dupla (Fardo 16 rolos — 5 dias / 12 pess.)','Despensa & Limpeza','1 fardo (16 un.)',59,'1 · Atacarejo',24.40,null,'Parada de compra: 1 · Atacarejo.')
) as v(id,name,category,quantity,item_number,purchase_stop,base,optional_key,note)
where g.slug='reveillon-chacara-2026'
on conflict (id) do update set
  group_id=excluded.group_id,name=excluded.name,category=excluded.category,quantity=excluded.quantity,
  item_number=excluded.item_number,purchase_stop=excluded.purchase_stop,
  price_economic=excluded.price_economic,price_base=excluded.price_base,price_premium=excluded.price_premium,
  optional_key=excluded.optional_key,note=excluded.note,is_active=true,is_shopping_item=true;

-- Bebidas que já foram compradas: aparecem como concluídas, sem entrar no orçamento.
insert into public.items (id,group_id,name,category,quantity,already_acquired,is_active,is_shopping_item,note)
select v.id,g.id,v.name,'Bebidas já compradas',v.quantity,true,true,true,v.note
from public.groups g
cross join (values
 ('stock-smirnoff','Smirnoff','1 garrafa de 1,75 L','Estoque comprado antecipadamente · fora do orçamento.'),
 ('stock-absolut','Absolut Original','1 garrafa de 1 L','Estoque comprado antecipadamente · fora do orçamento.'),
 ('stock-vanilla','Absolut Vanilla','1 garrafa de 750 ml','Estoque comprado antecipadamente · fora do orçamento.'),
 ('stock-jack','Jack Daniel’s','2 garrafas de 1 L','Estoque comprado antecipadamente · fora do orçamento.'),
 ('stock-jim','Jim Beam White','1 garrafa de 1 L','Estoque comprado antecipadamente · fora do orçamento.'),
 ('stock-malibu','Malibu','1 garrafa de 750 ml','Estoque comprado antecipadamente · fora do orçamento.'),
 ('stock-licor43','Licor 43','3 garrafas de 700 ml','Estoque comprado antecipadamente · fora do orçamento.'),
 ('stock-ballena','Ballena','1 garrafa de 750 ml','Estoque comprado antecipadamente · fora do orçamento.'),
 ('stock-doncream','Don Luiz / Don Cream','1 garrafa de 750 ml','Estoque comprado antecipadamente · fora do orçamento.'),
 ('stock-espumante','Espumante Garibaldi','2 garrafas de 750 ml','Brinde da virada · fora do orçamento.'),
 ('stock-baly','Energético Baly','24 litros','Estoque comprado antecipadamente · fora do orçamento.')
) as v(id,name,quantity,note)
where g.slug='reveillon-chacara-2026'
on conflict (id) do update set
  group_id=excluded.group_id,name=excluded.name,quantity=excluded.quantity,
  already_acquired=true,is_active=true,note=excluded.note;

-- Publicação Realtime para atualizar listas, votos e comentários nos navegadores conectados.
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='items') then alter publication supabase_realtime add table public.items; end if;
    if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='suggestions') then alter publication supabase_realtime add table public.suggestions; end if;
    if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='votes') then alter publication supabase_realtime add table public.votes; end if;
    if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='comments') then alter publication supabase_realtime add table public.comments; end if;
    if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='shopping_checks') then alter publication supabase_realtime add table public.shopping_checks; end if;
    if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='group_members') then alter publication supabase_realtime add table public.group_members; end if;
    if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='groups') then alter publication supabase_realtime add table public.groups; end if;
  end if;
end $$;
