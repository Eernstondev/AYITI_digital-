-- Archiver : la formation quitte le site, l'équipe peut la remettre en vente.
-- Supprimer : elle quitte aussi l'administration. Dans les deux cas, les étudiants inscrits gardent leur accès.
alter table public.courses add column archived_at timestamptz, add column deleted_at timestamptz;
alter table public.courses add constraint courses_hidden_check check (not is_published or (archived_at is null and deleted_at is null));

-- Sans étudiant ni commande, la formation est vraiment effacée ('deleted'). Sinon elle est gardée pour eux ('kept').
create function public.remove_course(p_course uuid) returns text
language plpgsql security definer set search_path = '' as $$
begin
  if not private.has_role('admin') then raise exception 'FORBIDDEN' using errcode = '42501'; end if;
  perform 1 from public.courses where id = p_course and deleted_at is null for update;
  if not found then raise exception 'COURSE_NOT_FOUND'; end if;
  if exists (select 1 from public.enrollments where course_id = p_course) or exists (select 1 from public.orders where course_id = p_course) then
    -- L'adresse est libérée : une nouvelle formation peut reprendre le même nom.
    update public.courses set deleted_at = now(), is_published = false, slug = left(slug, 60) || '-' || left(id::text, 8) where id = p_course;
    return 'kept';
  end if;
  delete from public.courses where id = p_course;
  return 'deleted';
end;
$$;

-- Offrir une formation à un étudiant, ou reprendre une formation offerte. Un achat ne se retire pas ici.
create function public.set_access(p_user uuid, p_course uuid, p_open boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not private.has_role('admin') then raise exception 'FORBIDDEN' using errcode = '42501'; end if;
  if p_open then
    if not exists (select 1 from public.courses where id = p_course and deleted_at is null) then raise exception 'COURSE_NOT_FOUND'; end if;
    insert into public.enrollments (user_id, course_id, lifetime) values (p_user, p_course, true)
    on conflict (user_id, course_id) do update set lifetime = true;
  else
    if exists (select 1 from public.orders where user_id = p_user and course_id = p_course and status = 'paid') then raise exception 'PAID_COURSE' using errcode = 'P0002'; end if;
    delete from public.enrollments where user_id = p_user and course_id = p_course;
  end if;
  insert into public.audit_log (actor_id, action, table_name, new_data)
  values (auth.uid(), case when p_open then 'INSERT' else 'DELETE' end, 'enrollments', jsonb_build_object('user_id', p_user, 'course_id', p_course));
end;
$$;

create function public.student_email(p_user uuid) returns text
language plpgsql stable security definer set search_path = '' as $$
begin
  if not private.has_role('admin') then return null; end if;
  return (select email from auth.users where id = p_user);
end;
$$;

-- Chiffres de l'accueil de l'administration. Les ventes sont réservées aux administrateurs.
create function public.admin_overview() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  v_today date := (now() at time zone 'America/Port-au-Prince')::date;
  v_sales jsonb;
begin
  if not private.has_role('admin', 'academic') then raise exception 'FORBIDDEN' using errcode = '42501'; end if;
  if private.has_role('admin') then
    with paid as (
      select o.amount_htg, o.user_id, o.course_id, p.reviewed_at, (p.reviewed_at at time zone 'America/Port-au-Prince')::date as day
      from public.orders o join public.payments p on p.order_id = o.id and p.status = 'approved' where o.status = 'paid'
    )
    select jsonb_build_object(
      'total', (select coalesce(sum(amount_htg), 0) from paid),
      'count', (select count(*) from paid),
      'month', (select coalesce(sum(amount_htg), 0) from paid where day >= date_trunc('month', v_today)::date),
      'days', (select jsonb_agg(jsonb_build_object('day', d::date, 'amount', (select coalesce(sum(amount_htg), 0) from paid where day = d::date)) order by d)
               from generate_series(v_today - 29, v_today, interval '1 day') d),
      'recent', (select coalesce(jsonb_agg(r), '[]') from (
         select paid.user_id, btrim(s.first_name || ' ' || s.last_name) as name, coalesce(c.title, 'Abonnement') as title, paid.amount_htg as amount, paid.reviewed_at as at
         from paid left join public.profiles s on s.id = paid.user_id left join public.courses c on c.id = paid.course_id order by paid.reviewed_at desc limit 5) r)
    ) into v_sales;
  end if;
  return jsonb_build_object(
    'sales', v_sales,
    'students', (select count(*) from public.profiles),
    'new_students', (select count(*) from public.profiles where created_at > now() - interval '7 days'),
    'waiting', (select count(*) from public.payments where status = 'pending'),
    'drafts', (select count(*) from public.courses where not is_published and archived_at is null and deleted_at is null),
    'empty', (select count(*) from public.courses c where is_published and not private.course_ready(c.id)),
    'top', (select coalesce(jsonb_agg(t), '[]') from (
      select c.id, c.title, count(*) as students from public.enrollments e join public.courses c on c.id = e.course_id
      where c.deleted_at is null group by c.id order by count(*) desc, c.title limit 5) t)
  );
end;
$$;

revoke all on function public.remove_course(uuid), public.set_access(uuid, uuid, boolean), public.student_email(uuid), public.admin_overview() from public, anon;
grant execute on function public.remove_course(uuid), public.set_access(uuid, uuid, boolean), public.student_email(uuid), public.admin_overview() to authenticated;
