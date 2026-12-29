-- Une leçon est prête quand elle a un texte, une vidéo, un PDF ou un exercice.
-- Une formation sans leçon prête reste visible avec « Bientôt » : elle ne peut être ni achetée ni commencée.

alter table public.lessons add column is_ready boolean not null default false;

create function private.sync_lesson_ready() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'DELETE' then
    update public.lessons set is_ready = false where id = old.lesson_id;
  else
    update public.lessons
    set is_ready = btrim(new.body) <> '' or new.video_path is not null or new.pdf_path is not null or new.quiz <> '[]'::jsonb
    where id = new.lesson_id;
  end if;
  return null;
end;
$$;
revoke all on function private.sync_lesson_ready() from public;
create trigger lesson_contents_ready after insert or update or delete on public.lesson_contents
  for each row execute function private.sync_lesson_ready();

update public.lesson_contents set body = body;

create function private.course_ready(p_course uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.lessons l join public.modules m on m.id = l.module_id where m.course_id = p_course and l.is_ready);
$$;
revoke all on function private.course_ready(uuid) from public;

create or replace function public.enroll(p_course uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  c public.courses;
begin
  if auth.uid() is null then raise exception 'NOT_AUTHENTICATED'; end if;
  select * into c from public.courses where id = p_course and is_published;
  if not found then raise exception 'COURSE_NOT_FOUND'; end if;
  if c.price_htg > 0 and not (c.in_subscription and private.has_subscription()) then
    raise exception 'PAYMENT_REQUIRED';
  end if;
  if not private.course_ready(p_course) then raise exception 'COURSE_NOT_READY'; end if;
  insert into public.enrollments (user_id, course_id, lifetime)
  values (auth.uid(), p_course, c.price_htg = 0) on conflict do nothing;
end;
$$;

-- Le montant est toujours calculé ici, jamais envoyé par le navigateur.
create or replace function public.create_order(p_course uuid default null, p_plan uuid default null) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_amount integer;
  v_order uuid;
begin
  if auth.uid() is null then raise exception 'NOT_AUTHENTICATED'; end if;
  if num_nonnulls(p_course, p_plan) <> 1 then raise exception 'INVALID_ORDER'; end if;
  if p_course is not null then
    select price_htg into v_amount from public.courses where id = p_course and is_published and price_htg > 0;
    if exists (select 1 from public.enrollments where user_id = auth.uid() and course_id = p_course and lifetime) then
      raise exception 'ALREADY_OWNED';
    end if;
    if v_amount is not null and not private.course_ready(p_course) then raise exception 'COURSE_NOT_READY'; end if;
  else
    select price_htg into v_amount from public.plans where id = p_plan and is_active;
  end if;
  if v_amount is null then raise exception 'NOT_FOR_SALE'; end if;

  select id into v_order from public.orders
  where user_id = auth.uid() and status = 'open' and amount_htg = v_amount
    and course_id is not distinct from p_course and plan_id is not distinct from p_plan
  limit 1;
  if v_order is null then
    insert into public.orders (user_id, course_id, plan_id, amount_htg)
    values (auth.uid(), p_course, p_plan, v_amount) returning id into v_order;
  end if;
  return v_order;
end;
$$;
