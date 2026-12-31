-- Demandes pour rejoindre un département, événements et billetterie.

-- ==================== Rejoindre un département ====================
create table public.department_requests (
  id uuid primary key default gen_random_uuid(),
  department text not null check (department in ('academy', 'developers', 'ai-lab', 'innovation', 'creative', 'community')),
  first_name text not null check (char_length(first_name) between 1 and 60),
  last_name text not null check (char_length(last_name) between 1 and 60),
  email text not null check (email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(email) <= 254),
  phone text not null check (phone ~ '^\+?[0-9]{8,15}$'),
  message text not null default '' check (char_length(message) <= 2000),
  created_at timestamptz not null default now(),
  handled_at timestamptz
);
create index on public.department_requests (created_at desc);
alter table public.department_requests enable row level security;
create policy "demandes: lecture" on public.department_requests for select to authenticated using ((select private.has_role('admin')));
create policy "demandes: suivi" on public.department_requests for update to authenticated using ((select private.has_role('admin'))) with check ((select private.has_role('admin')));

create function public.join_department(p_department text, p_first text, p_last text, p_email text, p_phone text, p_message text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  -- Contre les envois automatiques : 3 par adresse et 100 en tout, par heure.
  if (select count(*) from public.department_requests where created_at > now() - interval '1 hour' and lower(email) = lower(btrim(p_email))) >= 3
    or (select count(*) from public.department_requests where created_at > now() - interval '1 hour') >= 100 then
    raise exception 'TOO_MANY';
  end if;
  insert into public.department_requests (department, first_name, last_name, email, phone, message)
  values (p_department, btrim(p_first), btrim(p_last), btrim(p_email), regexp_replace(p_phone, '[^0-9+]', '', 'g'), btrim(p_message));
end;
$$;

-- ==================== Événements ====================
create table public.events (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{3,100}$'),
  title text not null check (char_length(title) between 3 and 120),
  kind text not null default 'meeting' check (kind in ('meeting', 'training')),
  description text not null default '' check (char_length(description) <= 3000),
  place text not null default '' check (char_length(place) <= 200),
  starts_at timestamptz not null,
  ends_at timestamptz,
  is_published boolean not null default false,
  sales_open boolean not null default true,
  cancelled_at timestamptz,
  door_key uuid not null unique default gen_random_uuid(), -- adresse secrète du scanner
  created_at timestamptz not null default now(),
  check (ends_at is null or ends_at > starts_at)
);

create table public.ticket_types (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 40),
  price_htg integer not null check (price_htg between 0 and 1000000),
  places integer not null check (places between 1 and 100000),
  position integer not null default 0,
  unique (event_id, name)
);

create table public.tickets (
  id uuid primary key default gen_random_uuid(),
  code text not null unique default upper(left(replace(gen_random_uuid()::text, '-', ''), 12)), -- contenu du QR
  event_id uuid not null references public.events (id) on delete restrict,
  type_id uuid not null references public.ticket_types (id) on delete restrict,
  people integer not null check (people between 1 and 5),
  first_name text not null check (char_length(first_name) between 1 and 60),
  last_name text not null check (char_length(last_name) between 1 and 60),
  email text not null default '' check (email = '' or (email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(email) <= 254)),
  phone text not null check (phone ~ '^\+?[0-9]{8,15}$'),
  amount_htg integer not null check (amount_htg >= 0),
  status text not null default 'pending' check (status in ('pending', 'paid', 'cancelled')),
  method text not null check (method in ('moncash', 'natcash', 'cash', 'free')),
  transaction text unique,
  extra_transaction text, -- deuxième paiement reçu pour le même ticket, à rembourser
  is_test boolean not null default false, -- payé avec une clé d'essai : aucun argent reçu
  entered integer not null default 0,
  entered_at timestamptz,
  sent_at timestamptz,
  created_at timestamptz not null default now(),
  paid_at timestamptz,
  check (entered between 0 and people)
);
create index on public.tickets (event_id, created_at desc);
create index on public.tickets (type_id, status);

alter table public.events enable row level security;
alter table public.ticket_types enable row level security;
alter table public.tickets enable row level security;
create policy "evenements: gestion" on public.events for all to authenticated using ((select private.has_role('admin'))) with check ((select private.has_role('admin')));
create policy "tarifs: gestion" on public.ticket_types for all to authenticated using ((select private.has_role('admin'))) with check ((select private.has_role('admin')));
create policy "tickets: lecture" on public.tickets for select to authenticated using ((select private.has_role('admin')));
create policy "tickets: envoi" on public.tickets for update to authenticated using ((select private.has_role('admin'))) with check ((select private.has_role('admin')));

-- Places vendues, plus celles gardées 20 minutes pendant un paiement (Tranzak ferme un paiement après 15 minutes).
create function private.places_taken(p_type uuid) returns integer
language sql stable security definer set search_path = '' as $$
  select coalesce(sum(people), 0)::int from public.tickets
  where type_id = p_type and (status = 'paid' or (status = 'pending' and created_at > now() - interval '20 minutes'));
$$;

-- Ce que tout le monde peut voir : les événements publiés et pas encore finis, ou celui demandé.
create function public.event_board(p_slug text default null) returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'slug', e.slug, 'title', e.title, 'kind', e.kind, 'description', e.description, 'place', e.place, 'starts_at', e.starts_at, 'ends_at', e.ends_at,
    'cancelled', e.cancelled_at is not null,
    'open', e.sales_open and e.cancelled_at is null and now() < coalesce(e.ends_at, e.starts_at + interval '3 hours'),
    'types', (select coalesce(jsonb_agg(jsonb_build_object('id', t.id, 'name', t.name, 'price', t.price_htg, 'left', greatest(t.places - private.places_taken(t.id), 0)) order by t.position, t.price_htg), '[]')
              from public.ticket_types t where t.event_id = e.id)
  ) order by e.starts_at), '[]')
  from public.events e
  where e.is_published and (e.slug = p_slug or (p_slug is null and now() < coalesce(e.ends_at, e.starts_at + interval '3 hours')));
$$;

-- ==================== Vente ====================
create function private.new_ticket(p_type uuid, p_people integer, p_first text, p_last text, p_email text, p_phone text, p_method text) returns public.tickets
language plpgsql security definer set search_path = '' as $$
declare
  t public.ticket_types;
  k public.tickets;
begin
  -- La ligne est bloquée : deux personnes ne peuvent pas prendre la dernière place.
  select * into t from public.ticket_types where id = p_type for update;
  if not found then raise exception 'CLOSED'; end if;
  if p_people is null or p_people not between 1 and 5 then raise exception 'BAD_GROUP'; end if;
  if private.places_taken(p_type) + p_people > t.places then raise exception 'SOLD_OUT'; end if;
  insert into public.tickets (event_id, type_id, people, first_name, last_name, email, phone, amount_htg, method, status, paid_at)
  values (t.event_id, p_type, p_people, btrim(p_first), btrim(p_last), btrim(coalesce(p_email, '')), regexp_replace(p_phone, '[^0-9+]', '', 'g'), t.price_htg * p_people,
    case when t.price_htg = 0 then 'free' else p_method end,
    case when t.price_htg = 0 or p_method = 'cash' then 'paid' else 'pending' end,
    case when t.price_htg = 0 or p_method = 'cash' then now() end)
  returning * into k;
  return k;
end;
$$;

-- Appelée par le serveur du site quand un visiteur achète.
create function public.book_ticket(p_type uuid, p_people integer, p_first text, p_last text, p_email text, p_phone text, p_method text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  e public.events;
  k public.tickets;
  v_phone text := regexp_replace(p_phone, '[^0-9+]', '', 'g');
begin
  select ev.* into e from public.events ev join public.ticket_types t on t.event_id = ev.id where t.id = p_type;
  if not found or not e.is_published or not e.sales_open or e.cancelled_at is not null or now() >= coalesce(e.ends_at, e.starts_at + interval '3 hours') then
    raise exception 'CLOSED';
  end if;
  if p_method not in ('moncash', 'natcash') then raise exception 'BAD_METHOD'; end if;
  -- Une personne ne peut pas bloquer les places : 3 réservations sans payer, ou 3 tickets gratuits.
  if (select count(*) from public.tickets where event_id = e.id and phone = v_phone
      and ((status = 'pending' and created_at > now() - interval '20 minutes') or (status = 'paid' and method = 'free'))) >= 3 then
    raise exception 'TOO_MANY';
  end if;
  k := private.new_ticket(p_type, p_people, p_first, p_last, p_email, p_phone, p_method);
  return jsonb_build_object('id', k.id, 'code', k.code, 'amount', k.amount_htg, 'paid', k.status = 'paid', 'title', e.title);
end;
$$;

-- Appelée par le serveur après contrôle du paiement chez Tranzak. Peut être rappelée sans risque.
create function public.confirm_ticket_payment(p_ticket uuid, p_provider text, p_transaction text, p_amount integer, p_test boolean) returns text
language plpgsql security definer set search_path = '' as $$
declare
  k public.tickets;
begin
  select * into k from public.tickets where id = p_ticket for update;
  if not found then return 'not_ticket'; end if;
  if k.amount_htg <> p_amount then raise exception 'AMOUNT_MISMATCH'; end if;
  if p_transaction in (k.transaction, k.extra_transaction) then return 'already_confirmed'; end if;
  if k.status <> 'pending' then
    update public.tickets set extra_transaction = p_transaction where id = k.id;
    return 'duplicate';
  end if;
  update public.tickets set status = 'paid', method = p_provider, transaction = p_transaction, is_test = p_test, paid_at = now() where id = k.id;
  return 'paid';
end;
$$;

-- Le ticket que l'acheteur ouvre avec son adresse secrète.
create function public.ticket_card(p_code text)
returns table (code text, event text, slug text, kind text, place text, starts_at timestamptz, ends_at timestamptz, type text, people integer, name text, phone text, amount_htg integer, entered integer, is_test boolean, cancelled boolean)
language sql stable security definer set search_path = '' as $$
  select k.code, e.title, e.slug, e.kind, e.place, e.starts_at, e.ends_at, t.name, k.people, k.first_name || ' ' || k.last_name, k.phone, k.amount_htg, k.entered, k.is_test,
    k.status = 'cancelled' or e.cancelled_at is not null
  from public.tickets k join public.events e on e.id = k.event_id join public.ticket_types t on t.id = k.type_id
  where k.code = upper(p_code) and k.status <> 'pending';
$$;

-- ==================== Entrée ====================
create function public.door_event(p_door uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('title', e.title, 'starts_at', e.starts_at,
    'expected', (select coalesce(sum(people), 0) from public.tickets where event_id = e.id and status = 'paid'),
    'entered', (select coalesce(sum(entered), 0) from public.tickets where event_id = e.id and status = 'paid'))
  from public.events e where e.door_key = p_door;
$$;

-- Sans p_people, un ticket de groupe demande d'abord combien de personnes entrent.
create function public.door_scan(p_door uuid, p_code text, p_people integer default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_event uuid;
  k public.tickets;
  v_type text;
  v_in integer;
  v_result text;
begin
  select id into v_event from public.events where door_key = p_door;
  if not found then return jsonb_build_object('result', 'closed'); end if;
  select * into k from public.tickets where code = upper(p_code) for update;
  if not found then return jsonb_build_object('result', 'unknown'); end if;
  if k.event_id <> v_event then return jsonb_build_object('result', 'other_event'); end if;
  select name into v_type from public.ticket_types where id = k.type_id;
  v_in := coalesce(p_people, case when k.people = 1 then 1 end);
  v_result := case
    when k.status = 'cancelled' then 'cancelled'
    when k.status = 'pending' then 'unpaid'
    when k.entered >= k.people then 'used'
    when v_in is null then 'choose'
    when v_in < 1 or v_in > k.people - k.entered then 'choose'
    else 'ok' end;
  if v_result = 'ok' then
    update public.tickets set entered = entered + v_in, entered_at = now() where id = k.id returning * into k;
  end if;
  return jsonb_build_object('result', v_result, 'code', k.code, 'name', k.first_name || ' ' || k.last_name, 'type', v_type, 'people', k.people, 'entered', k.entered, 'at', k.entered_at, 'now', v_in, 'test', k.is_test);
end;
$$;

-- Pour une personne qui n'a pas son QR : recherche par nom ou téléphone.
create function public.door_find(p_door uuid, p_query text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(x), '[]') from (
    select k.code, k.first_name || ' ' || k.last_name as name, right(k.phone, 4) as phone, k.people, k.entered
    from public.tickets k join public.events e on e.id = k.event_id
    where e.door_key = p_door and k.status = 'paid' and char_length(btrim(p_query)) >= 3
      and (strpos(lower(k.first_name || ' ' || k.last_name), lower(btrim(p_query))) > 0
        or strpos(lower(k.last_name || ' ' || k.first_name), lower(btrim(p_query))) > 0
        or (regexp_replace(p_query, '[^0-9]', '', 'g') ~ '^[0-9]{4,}$' and strpos(k.phone, regexp_replace(p_query, '[^0-9]', '', 'g')) > 0))
    order by k.last_name, k.first_name limit 8) x;
$$;

-- ==================== Administration ====================
create function public.sell_ticket(p_type uuid, p_people integer, p_first text, p_last text, p_email text, p_phone text) returns text
language plpgsql security definer set search_path = '' as $$
begin
  if not private.has_role('admin') then raise exception 'FORBIDDEN' using errcode = '42501'; end if;
  return (private.new_ticket(p_type, p_people, p_first, p_last, p_email, p_phone, 'cash')).code;
end;
$$;

create function public.change_ticket(p_ticket uuid, p_action text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not private.has_role('admin') then raise exception 'FORBIDDEN' using errcode = '42501'; end if;
  if p_action = 'cancel' then update public.tickets set status = 'cancelled' where id = p_ticket;
  elsif p_action = 'reset' then update public.tickets set entered = 0, entered_at = null where id = p_ticket;
  else raise exception 'BAD_ACTION';
  end if;
end;
$$;

create function public.event_stats() returns table (event_id uuid, places bigint, sold bigint, entered bigint, revenue bigint, test_tickets bigint, to_refund bigint)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not private.has_role('admin') then raise exception 'FORBIDDEN' using errcode = '42501'; end if;
  return query select e.id,
    (select coalesce(sum(t.places), 0) from public.ticket_types t where t.event_id = e.id),
    coalesce(sum(k.people) filter (where k.status = 'paid'), 0), coalesce(sum(k.entered) filter (where k.status = 'paid'), 0),
    coalesce(sum(k.amount_htg) filter (where k.status = 'paid' and not k.is_test), 0), count(*) filter (where k.status = 'paid' and k.is_test),
    count(*) filter (where k.extra_transaction is not null)
    from public.events e left join public.tickets k on k.event_id = e.id group by e.id;
end;
$$;

create trigger audit after insert or update or delete on public.events for each row execute function private.audit();
create trigger audit after update on public.tickets for each row execute function private.audit();

-- ==================== Droits ====================
revoke all on public.department_requests, public.events, public.ticket_types, public.tickets from anon, authenticated;
grant select on public.department_requests, public.tickets to authenticated;
grant update (handled_at) on public.department_requests to authenticated;
grant update (sent_at) on public.tickets to authenticated;
grant select, insert, update, delete on public.events, public.ticket_types to authenticated;

revoke all on function private.places_taken(uuid), private.new_ticket(uuid, integer, text, text, text, text, text) from public;
revoke all on function public.join_department(text, text, text, text, text, text), public.event_board(text), public.ticket_card(text), public.door_event(uuid),
  public.door_scan(uuid, text, integer), public.door_find(uuid, text), public.book_ticket(uuid, integer, text, text, text, text, text),
  public.confirm_ticket_payment(uuid, text, text, integer, boolean), public.sell_ticket(uuid, integer, text, text, text, text), public.change_ticket(uuid, text), public.event_stats()
  from public, anon, authenticated;
grant execute on function public.join_department(text, text, text, text, text, text), public.event_board(text), public.ticket_card(text), public.door_event(uuid),
  public.door_scan(uuid, text, integer), public.door_find(uuid, text) to anon, authenticated;
grant execute on function public.book_ticket(uuid, integer, text, text, text, text, text), public.confirm_ticket_payment(uuid, text, text, integer, boolean) to service_role;
grant select on public.tickets to service_role;
grant execute on function public.sell_ticket(uuid, integer, text, text, text, text), public.change_ticket(uuid, text), public.event_stats() to authenticated;
