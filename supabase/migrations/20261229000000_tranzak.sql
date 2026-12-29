-- Confirmation automatique des paiements Tranzak (MonCash et NatCash).

-- Appelée seulement par le serveur, après contrôle du paiement chez Tranzak.
-- Peut être appelée plusieurs fois pour la même transaction : l'accès n'est ouvert qu'une fois.
create function public.confirm_gateway_payment(
  p_order uuid, p_provider public.payment_provider, p_transaction text, p_amount integer
) returns text
language plpgsql security definer set search_path = '' as $$
declare
  o public.orders;
  v_payment uuid;
begin
  select * into o from public.orders where id = p_order for update;
  if not found then raise exception 'ORDER_NOT_FOUND'; end if;
  if o.amount_htg <> p_amount then raise exception 'AMOUNT_MISMATCH'; end if;

  if exists (select 1 from public.payments where order_id = p_order and provider = p_provider and lower(reference) = lower(p_transaction)) then
    return 'already_confirmed';
  end if;
  insert into public.payments (order_id, provider, reference) values (p_order, p_provider, p_transaction) returning id into v_payment;

  -- Commande déjà payée par une autre transaction : elle reste en attente, un administrateur rembourse.
  if o.status <> 'open' then return 'duplicate'; end if;
  perform public.review_payment(v_payment, true);
  return 'paid';
end;
$$;
revoke all on function public.confirm_gateway_payment(uuid, public.payment_provider, text, integer) from public, anon, authenticated;
grant execute on function public.confirm_gateway_payment(uuid, public.payment_provider, text, integer) to service_role;

-- Les numéros de transaction ne sont plus tapés à la main : un étudiant ne peut pas réserver celui d'un autre.
revoke execute on function public.submit_payment(uuid, public.payment_provider, text) from authenticated;
