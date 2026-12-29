-- ==================== Certificat ====================
-- La durée et le niveau sont ceux du jour de la remise, même si la formation change ensuite.
alter table public.certificates add column level public.course_level, add column hours numeric(5, 1);
update public.certificates c set level = k.level, hours = k.hours from public.courses k where k.id = c.course_id;

create or replace function private.issue_certificate(p_course uuid) returns text
language plpgsql security definer set search_path = '' as $$
declare
  c public.courses;
  v_name text;
  v_code text;
  v_number text;
begin
  select number into v_number from public.certificates where user_id = auth.uid() and course_id = p_course;
  if found then return v_number; end if;
  select btrim(first_name || ' ' || last_name) into v_name from public.profiles where id = auth.uid();
  if coalesce(v_name, '') = '' then raise exception 'NAME_REQUIRED'; end if;
  select * into c from public.courses where id = p_course;
  select code into v_code from public.categories where id = c.category_id;
  insert into public.certificates (number, user_id, course_id, student_name, course_title, level, hours)
  values (format('AYD-%s-%s-%s', to_char(now() at time zone 'America/Port-au-Prince', 'YYYY'), v_code,
                 upper(left(replace(gen_random_uuid()::text, '-', ''), 8))),
          auth.uid(), p_course, v_name, c.title, c.level, c.hours)
  returning number into v_number;
  return v_number;
end;
$$;

create function public.certificate_card(p_number text)
returns table (number text, student_name text, course_title text, issued_at timestamptz, level public.course_level, hours numeric, is_valid boolean)
language sql stable security definer set search_path = '' as $$
  select c.number, c.student_name, c.course_title, c.issued_at, c.level, c.hours, c.revoked_at is null
  from public.certificates c where c.number = upper(btrim(p_number));
$$;

-- ==================== Messages du formulaire de contact ====================
create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  email text not null check (email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(email) <= 254),
  message text not null check (char_length(message) between 5 and 5000),
  created_at timestamptz not null default now(),
  handled_at timestamptz
);
create index on public.contact_messages (created_at desc);
alter table public.contact_messages enable row level security;
create policy "messages: lecture" on public.contact_messages for select to authenticated using ((select private.has_role('admin')));
create policy "messages: suivi" on public.contact_messages for update to authenticated using ((select private.has_role('admin'))) with check ((select private.has_role('admin')));

create function public.send_message(p_name text, p_email text, p_message text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  -- Contre les envois automatiques : 3 par adresse et 60 en tout, par heure.
  if (select count(*) from public.contact_messages where created_at > now() - interval '1 hour' and lower(email) = lower(btrim(p_email))) >= 3
    or (select count(*) from public.contact_messages where created_at > now() - interval '1 hour') >= 60 then
    raise exception 'TOO_MANY_MESSAGES';
  end if;
  insert into public.contact_messages (name, email, message) values (btrim(p_name), btrim(p_email), btrim(p_message));
end;
$$;

-- ==================== Équipe ====================
create function public.team_list() returns table (user_id uuid, name text, email text, role public.app_role)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not private.has_role('super_admin') then raise exception 'FORBIDDEN' using errcode = '42501'; end if;
  return query select r.user_id, btrim(p.first_name || ' ' || p.last_name), u.email::text, r.role
    from public.user_roles r join auth.users u on u.id = r.user_id left join public.profiles p on p.id = r.user_id order by r.role, 2;
end;
$$;

create function public.add_member(p_email text, p_role public.app_role) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid;
begin
  if not private.has_role('super_admin') or p_role = 'super_admin' then raise exception 'FORBIDDEN' using errcode = '42501'; end if;
  select id into v_user from auth.users where lower(email) = lower(btrim(p_email)) and email_confirmed_at is not null;
  if v_user is null then raise exception 'USER_NOT_FOUND' using errcode = 'P0002'; end if;
  insert into public.user_roles (user_id, role) values (v_user, p_role) on conflict do nothing;
  if p_role = 'instructor' then
    insert into public.instructors (user_id, name)
    select v_user, coalesce(nullif(btrim(first_name || ' ' || last_name), ''), 'Formateur') from public.profiles where id = v_user
    on conflict (user_id) do nothing;
  end if;
end;
$$;

-- ==================== Espace formateur ====================
alter table public.courses add column submitted_at timestamptz; -- le formateur demande la publication

create function private.my_instructor() returns uuid
language sql stable security definer set search_path = '' as $$
  select i.id from public.instructors i where i.user_id = (select auth.uid()) and private.has_role('instructor');
$$;

create function public.create_my_course(p_title text, p_slug text, p_category uuid) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_id uuid;
begin
  if private.my_instructor() is null then raise exception 'FORBIDDEN' using errcode = '42501'; end if;
  insert into public.courses (title, slug, category_id, instructor_id, language, price_htg)
  values (btrim(p_title), p_slug, p_category, private.my_instructor(), 'fr', 0) returning id into v_id;
  return v_id;
end;
$$;

-- Le prix, la publication et le type de certificat restent à l'administration.
create function public.save_my_course(p_course uuid, p_title text, p_summary text, p_description text, p_objectives text[], p_skills text[],
  p_prerequisites text, p_level public.course_level, p_language text, p_hours numeric) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not private.can_edit_course(p_course) then raise exception 'FORBIDDEN' using errcode = '42501'; end if;
  update public.courses set title = btrim(p_title), summary = p_summary, description = p_description, objectives = p_objectives, skills = p_skills,
    prerequisites = p_prerequisites, level = p_level, language = p_language, hours = p_hours where id = p_course;
end;
$$;

create function public.submit_course(p_course uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not private.can_edit_course(p_course) then raise exception 'FORBIDDEN' using errcode = '42501'; end if;
  update public.courses set submitted_at = now() where id = p_course and not is_published;
end;
$$;

create function public.save_exam(p_course uuid, p_count int, p_minutes int, p_pass int, p_strict boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not private.can_edit_course(p_course) then raise exception 'FORBIDDEN' using errcode = '42501'; end if;
  update public.courses set exam_count = p_count, exam_minutes = p_minutes, pass_percent = p_pass, exam_strict = p_strict where id = p_course;
end;
$$;

-- ==================== Devoirs ====================
create table public.assignments (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 140),
  instructions text not null default '',
  file_path text,
  due_at timestamptz,
  is_required boolean not null default false, -- doit être accepté avant l'examen ou le certificat
  created_at timestamptz not null default now()
);
create index on public.assignments (course_id);

create table public.submissions (
  id uuid primary key default gen_random_uuid(),
  assignment_id uuid not null references public.assignments (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  body text not null default '' check (char_length(body) <= 20000),
  file_path text,
  file_name text,
  submitted_at timestamptz not null default now(),
  status text not null default 'sent' check (status in ('sent', 'accepted', 'redo')),
  grade smallint check (grade between 0 and 100),
  feedback text not null default '',
  graded_at timestamptz,
  unique (assignment_id, user_id),
  check (btrim(body) <> '' or file_path is not null)
);
create index on public.submissions (user_id);

create function private.course_of_assignment(p_assignment uuid) returns uuid
language sql stable security definer set search_path = '' as $$
  select course_id from public.assignments where id = p_assignment;
$$;

alter table public.assignments enable row level security;
alter table public.submissions enable row level security;
create policy "devoirs: lecture" on public.assignments for select to authenticated using (private.can_learn(course_id) or private.can_edit_course(course_id));
create policy "devoirs: ajout" on public.assignments for insert to authenticated with check (private.can_edit_course(course_id));
create policy "devoirs: modification" on public.assignments for update to authenticated using (private.can_edit_course(course_id)) with check (private.can_edit_course(course_id));
create policy "devoirs: suppression" on public.assignments for delete to authenticated using (private.can_edit_course(course_id));
create policy "remises: lecture" on public.submissions for select to authenticated
  using (user_id = (select auth.uid()) or private.can_edit_course(private.course_of_assignment(assignment_id)));

-- L'étudiant peut remplacer son travail tant qu'il n'est pas accepté.
create function public.submit_assignment(p_assignment uuid, p_body text, p_file text, p_name text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not private.can_learn(private.course_of_assignment(p_assignment)) then raise exception 'NO_ACCESS'; end if;
  if p_file is not null and p_file not like p_assignment || '/' || auth.uid() || '/%' then raise exception 'INVALID_FILE'; end if;
  insert into public.submissions (assignment_id, user_id, body, file_path, file_name)
  values (p_assignment, auth.uid(), coalesce(p_body, ''), p_file, left(p_name, 200))
  on conflict (assignment_id, user_id) do update set body = excluded.body, file_path = excluded.file_path, file_name = excluded.file_name,
    submitted_at = now(), status = 'sent', grade = null, graded_at = null
  where public.submissions.status <> 'accepted';
  if not found then raise exception 'ALREADY_ACCEPTED'; end if;
end;
$$;

create function public.grade_submission(p_submission uuid, p_accept boolean, p_grade int, p_feedback text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.submissions s set status = case when p_accept then 'accepted' else 'redo' end, grade = p_grade, feedback = left(coalesce(p_feedback, ''), 5000), graded_at = now()
  where s.id = p_submission and private.can_edit_course(private.course_of_assignment(s.assignment_id));
  if not found then raise exception 'FORBIDDEN' using errcode = '42501'; end if;
end;
$$;

-- Toutes les leçons finies, et tous les devoirs obligatoires acceptés.
create or replace function private.lessons_done(p_course uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.lessons l join public.modules m on m.id = l.module_id where m.course_id = p_course)
    and not exists (
      select 1 from public.lessons l join public.modules m on m.id = l.module_id
      where m.course_id = p_course and l.is_required and not exists (
        select 1 from public.lesson_progress p
        where p.lesson_id = l.id and p.user_id = (select auth.uid()) and p.completed_at is not null))
    and not exists (
      select 1 from public.assignments a where a.course_id = p_course and a.is_required and not exists (
        select 1 from public.submissions s where s.assignment_id = a.id and s.user_id = (select auth.uid()) and s.status = 'accepted'));
$$;

-- Étudiants d'une formation, pour son formateur : le nom et les résultats, sans téléphone ni e-mail.
create function public.course_students(p_course uuid)
returns table (user_id uuid, name text, since timestamptz, done bigint, total bigint, score smallint, waiting bigint, certified boolean)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not private.can_edit_course(p_course) then raise exception 'FORBIDDEN' using errcode = '42501'; end if;
  return query
  select e.user_id, coalesce(nullif(btrim(p.first_name || ' ' || p.last_name), ''), 'Sans nom'), e.created_at,
    (select count(*) from public.lesson_progress g join public.lessons l on l.id = g.lesson_id join public.modules m on m.id = l.module_id
      where g.user_id = e.user_id and m.course_id = p_course and l.is_ready and g.completed_at is not null),
    (select count(*) from public.lessons l join public.modules m on m.id = l.module_id where m.course_id = p_course and l.is_ready),
    (select max(x.score_percent) from public.exam_attempts x where x.user_id = e.user_id and x.course_id = p_course),
    (select count(*) from public.submissions s join public.assignments a on a.id = s.assignment_id where s.user_id = e.user_id and a.course_id = p_course and s.status = 'sent'),
    exists (select 1 from public.certificates c where c.user_id = e.user_id and c.course_id = p_course and c.revoked_at is null)
  from public.enrollments e left join public.profiles p on p.id = e.user_id where e.course_id = p_course order by e.created_at desc limit 500;
end;
$$;

-- ==================== Droits ====================
revoke all on public.contact_messages, public.assignments, public.submissions from anon, authenticated;
grant select on public.contact_messages to authenticated;
grant update (handled_at) on public.contact_messages to authenticated;
grant select, insert, update, delete on public.assignments to authenticated;
grant select on public.submissions to authenticated;
revoke all on function private.my_instructor(), private.course_of_assignment(uuid) from public;
grant execute on function private.course_of_assignment(uuid) to authenticated;

revoke all on function public.certificate_card(text), public.send_message(text, text, text), public.team_list(), public.add_member(text, public.app_role),
  public.create_my_course(text, text, uuid),
  public.save_my_course(uuid, text, text, text, text[], text[], text, public.course_level, text, numeric), public.submit_course(uuid),
  public.save_exam(uuid, int, int, int, boolean), public.submit_assignment(uuid, text, text, text), public.grade_submission(uuid, boolean, int, text),
  public.course_students(uuid) from public, anon, authenticated;
grant execute on function public.certificate_card(text), public.send_message(text, text, text) to anon, authenticated;
grant execute on function public.team_list(), public.add_member(text, public.app_role), public.create_my_course(text, text, uuid),
  public.save_my_course(uuid, text, text, text, text[], text[], text, public.course_level, text, numeric), public.submit_course(uuid),
  public.save_exam(uuid, int, int, int, boolean), public.submit_assignment(uuid, text, text, text), public.grade_submission(uuid, boolean, int, text),
  public.course_students(uuid) to authenticated;

-- ==================== Fichiers des devoirs ====================
-- <devoir>/consigne/<fichier> pour le formateur, <devoir>/<étudiant>/<fichier> pour chaque remise.
insert into storage.buckets (id, name, public) values ('devoirs', 'devoirs', false);

create function private.assignment_course_from_path(p_name text) returns uuid
language sql stable security definer set search_path = '' as $$
  select private.course_of_assignment(case when split_part(p_name, '/', 1) ~ '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$' then split_part(p_name, '/', 1)::uuid end);
$$;
revoke all on function private.assignment_course_from_path(text) from public;
grant execute on function private.assignment_course_from_path(text) to authenticated;

create policy "ayd: lire un devoir" on storage.objects for select to authenticated using (bucket_id = 'devoirs' and (
  split_part(name, '/', 2) = (select auth.uid())::text
  or private.can_edit_course(private.assignment_course_from_path(name))
  or (split_part(name, '/', 2) = 'consigne' and private.can_learn(private.assignment_course_from_path(name)))));
create policy "ayd: deposer un devoir" on storage.objects for insert to authenticated with check (bucket_id = 'devoirs' and (
  (split_part(name, '/', 2) = (select auth.uid())::text and private.can_learn(private.assignment_course_from_path(name)))
  or (split_part(name, '/', 2) = 'consigne' and private.can_edit_course(private.assignment_course_from_path(name)))));
