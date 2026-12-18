-- Permite que qualquer conta permanente membro aprove propostas.
-- Visitantes anônimos continuam em modo de leitura; apenas o organizador pode recusar.
-- Execute uma vez no SQL Editor do Supabase depois de security_invites.sql.

begin;

create or replace function public.decide_group_suggestion(
  p_suggestion_id uuid,
  p_status text
)
returns boolean
language plpgsql
security definer
set search_path = ''
set row_security = off
as $$
declare
  v_s public.suggestions%rowtype;
  v_new_item_id text;
begin
  if not public.is_registered_user() then
    raise exception 'Somente contas permanentes podem decidir propostas.'
      using errcode = '42501';
  end if;

  if p_status not in ('approved', 'rejected') then
    raise exception 'Decisão inválida.';
  end if;

  select s.*
    into v_s
    from public.suggestions s
   where s.id = p_suggestion_id
   for update;

  if not found then
    raise exception 'Proposta não encontrada.';
  end if;

  if not public.is_group_member(v_s.group_id) then
    raise exception 'Você não participa deste grupo.'
      using errcode = '42501';
  end if;

  if v_s.status <> 'pending' then
    raise exception 'Esta proposta já foi processada.';
  end if;

  if p_status = 'rejected' then
    if not public.is_group_owner(v_s.group_id) then
      raise exception 'Somente o organizador pode recusar propostas.'
        using errcode = '42501';
    end if;
  else
    if v_s.kind = 'add' then
      v_new_item_id := 'proposal-' || v_s.id::text;
      insert into public.items (
        id, group_id, name, category, quantity, item_number, purchase_stop,
        price_economic, price_base, price_premium, optional_key,
        is_active, is_shopping_item, note, created_by
      ) values (
        v_new_item_id, v_s.group_id, v_s.title, coalesce(nullif(btrim(v_s.category), ''), 'Outro'),
        coalesce(nullif(btrim(v_s.quantity), ''), 'A definir'),
        v_s.item_number, v_s.purchase_stop,
        v_s.proposed_price, v_s.proposed_price, v_s.proposed_price, null,
        true, true, coalesce(nullif(btrim(v_s.details), ''), 'Item adicionado por sugestão do grupo.'),
        (select auth.uid())
      )
      on conflict (id) do nothing;

    elsif v_s.kind = 'remove' then
      if v_s.item_id is null then
        raise exception 'A proposta não está vinculada a um produto.';
      end if;

      update public.items
         set is_active = false
       where id = v_s.item_id
         and group_id = v_s.group_id;

      if not found then
        raise exception 'O produto original não foi encontrado.';
      end if;

    elsif v_s.kind = 'edit' then
      if v_s.item_id is null then
        raise exception 'A proposta não está vinculada a um produto.';
      end if;

      update public.items
         set name = v_s.title,
             quantity = coalesce(nullif(btrim(v_s.quantity), ''), quantity),
             price_economic = coalesce(v_s.proposed_price, price_economic),
             price_base = coalesce(v_s.proposed_price, price_base),
             price_premium = coalesce(v_s.proposed_price, price_premium)
       where id = v_s.item_id
         and group_id = v_s.group_id;

      if not found then
        raise exception 'O produto original não foi encontrado.';
      end if;
    else
      raise exception 'Tipo de proposta não reconhecido.';
    end if;
  end if;

  update public.suggestions
     set status = p_status,
         decided_by = (select auth.uid()),
         decided_at = now()
   where id = v_s.id;

  return true;
end;
$$;

revoke all on function public.decide_group_suggestion(uuid, text) from public, anon;
grant execute on function public.decide_group_suggestion(uuid, text) to authenticated;

commit;
